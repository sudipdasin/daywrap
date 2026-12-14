#!/usr/bin/env python3
"""DayWrap Hardened All-in-One Extension Audit & Log Generator.

Scans a target extension directory (defaulting to /home/sudipdasin/daywrap/gem/,
with automatic fallback to current directory if that path does not exist in an
isolated environment) and writes detailed audit log files in the current
directory for the current/latest version as well as forward-compatible future
version checks.

Run with Python (`python3 daywrap_full_error_audit.py ...`) or directly as an
executable (`./daywrap_full_error_audit.py ...`), NOT via `bash daywrap_full_error_audit.py`.
"""

from __future__ import annotations

import argparse
import ast
import datetime as dt
import hashlib
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

DEFAULT_TARGET_DIR = Path("/home/sudipdasin/daywrap/gem")

SKIP_DIRS = {
    ".git",
    ".hg",
    ".svn",
    "node_modules",
    "__pycache__",
    ".pytest_cache",
    ".venv",
    "venv",
    "dist",
    "build",
    "coverage",
}

MAX_SCAN_BYTES = 8 * 1024 * 1024  # 8 MB safety cap per file

SECRET_PATTERNS: list[tuple[str, str, re.Pattern[str]]] = [
    ("HIGH", "Hardcoded Bearer/JWT Token", re.compile(r"(?i)\b(bearer\s+[a-z0-9\-._~+/]+=*|eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,})\b")),
    ("HIGH", "Potential API / Secret Key Assignment", re.compile(r"""(?i)(api[_-]?key|secret[_-]?key|private[_-]?key|access[_-]?token)\s*[:=]\s*['"][a-zA-Z0-9_\-]{16,}['"]""")),
    ("HIGH", "Private Key Block", re.compile(r"-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----")),
]

SECURITY_PATTERNS: list[tuple[str, str, re.Pattern[str]]] = [
    ("HIGH", "innerHTML Assignment (XSS Risk)", re.compile(r"\.innerHTML\s*=")),
    ("HIGH", "outerHTML Assignment (XSS Risk)", re.compile(r"\.outerHTML\s*=")),
    ("HIGH", "insertAdjacentHTML Call (XSS Risk)", re.compile(r"\.insertAdjacentHTML\s*\(")),
    ("CRITICAL", "Dynamic eval() Execution", re.compile(r"(?<![a-zA-Z0-9_$])eval\s*\(")),
    ("CRITICAL", "Dynamic new Function() Execution", re.compile(r"\bnew\s+Function\s*\(")),
    ("HIGH", "document.write() Call", re.compile(r"\bdocument\.write\s*\(")),
    ("MEDIUM", "Wildcard Host/Origin Permission", re.compile(r"(<all_urls>|\*://\*/\*)")),
    ("MEDIUM", "External HTTP URL (Non-HTTPS)", re.compile(r"http://(?!localhost|127\.0\.0\.1|\[::1\])[a-zA-Z0-9.-]+")),
]

MV3_DEPRECATED_APIS: list[tuple[str, re.Pattern[str]]] = [
    ("chrome.extension.getBackgroundPage", re.compile(r"\bchrome\.extension\.getBackgroundPage\b")),
    ("chrome.extension.sendRequest", re.compile(r"\bchrome\.extension\.sendRequest\b")),
    ("chrome.extension.onRequest", re.compile(r"\bchrome\.extension\.onRequest\b")),
    ("chrome.browserAction API", re.compile(r"\bchrome\.browserAction\b")),
    ("chrome.pageAction API", re.compile(r"\bchrome\.pageAction\b")),
]

CONSOLE_LOG_RE = re.compile(r"\bconsole\.(log|debug|warn|error|info|trace)\s*\(")
TODO_FIXME_RE = re.compile(r"\b(TODO|FIXME|XXX|HACK)\b")
CHROME_API_RE = re.compile(r"\b(chrome\.[a-zA-Z0-9_.]+)")


@dataclass
class Finding:
    severity: str
    category: str
    file: str
    line: int
    message: str
    version_scope: str = "CURRENT+FUTURE"
    snippet: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {
            "severity": self.severity,
            "category": self.category,
            "file": self.file,
            "line": self.line,
            "message": self.message,
            "version_scope": self.version_scope,
            "snippet": self.snippet,
        }


@dataclass
class AuditReport:
    target_dir: str
    resolved_target_dir: str
    used_fallback_cwd: bool
    started_at: str
    finished_at: str
    detected_version: str
    manifest_version: int | None
    total_files_scanned: int = 0
    total_lines_scanned: int = 0
    file_inventory: list[dict[str, Any]] = field(default_factory=list)
    findings: list[Finding] = field(default_factory=list)
    tool_checks: list[dict[str, Any]] = field(default_factory=list)

    def add(
        self,
        severity: str,
        category: str,
        file: str,
        line: int,
        message: str,
        version_scope: str = "CURRENT+FUTURE",
        snippet: str = "",
    ) -> None:
        self.findings.append(
            Finding(
                severity=severity,
                category=category,
                file=file,
                line=max(1, line),
                message=message,
                version_scope=version_scope,
                snippet=snippet.strip()[:220],
            )
        )


def resolve_target_directory(requested: Path) -> tuple[Path, bool]:
    if requested.exists() and requested.is_dir():
        return requested.resolve(), False
    return Path.cwd().resolve(), True


def iter_scannable_files(root: Path) -> list[Path]:
    collected: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        dirnames[:] = sorted(
            d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".git")
        )
        for fname in sorted(filenames):
            fpath = Path(dirpath) / fname
            if fpath.is_symlink():
                continue
            collected.append(fpath)
    return collected


def read_text_safely(path: Path) -> tuple[str | None, str | None, int]:
    try:
        st = path.stat()
    except OSError as exc:
        return None, f"stat error: {exc}", 0

    if st.st_size > MAX_SCAN_BYTES:
        return None, f"skipped large file ({st.st_size} bytes > {MAX_SCAN_BYTES})", st.st_size

    try:
        raw = path.read_bytes()
    except OSError as exc:
        return None, f"read error: {exc}", st.st_size

    if b"\x00" in raw[:4096]:
        return None, "binary file", len(raw)

    try:
        return raw.decode("utf-8"), None, len(raw)
    except UnicodeDecodeError:
        try:
            return raw.decode("latin-1"), "decoded as latin-1 (non-UTF-8)", len(raw)
        except Exception as exc:
            return None, f"decode error: {exc}", len(raw)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    try:
        with path.open("rb") as fh:
            for chunk in iter(lambda: fh.read(65536), b""):
                h.update(chunk)
        return h.hexdigest()[:16]
    except OSError:
        return "unreadable"


def strip_js_comments_and_strings(code: str) -> str:
    out: list[str] = []
    i = 0
    n = len(code)
    state = "normal"
    quote = ""
    while i < n:
        ch = code[i]
        nxt = code[i + 1] if i + 1 < n else ""
        if state == "normal":
            if ch == "/" and nxt == "/":
                state = "line_comment"
                out.extend((" ", " "))
                i += 2
            elif ch == "/" and nxt == "*":
                state = "block_comment"
                out.extend((" ", " "))
                i += 2
            elif ch in ("'", '"', "`"):
                state = "string"
                quote = ch
                out.append(ch)
                i += 1
            else:
                out.append(ch)
                i += 1
        elif state == "line_comment":
            if ch == "\n":
                state = "normal"
                out.append("\n")
            else:
                out.append(" ")
            i += 1
        elif state == "block_comment":
            if ch == "*" and nxt == "/":
                state = "normal"
                out.extend((" ", " "))
                i += 2
            else:
                out.append("\n" if ch == "\n" else " ")
                i += 1
        elif state == "string":
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(code[i + 1])
                i += 2
            elif ch == quote:
                state = "normal"
                i += 1
            else:
                i += 1
    return "".join(out)


def check_brace_balance(stripped_code: str) -> list[tuple[str, int]]:
    pairs = {"{": "}", "(": ")", "[": "]"}
    closing = {v: k for k, v in pairs.items()}
    stack: list[tuple[str, int]] = []
    mismatches: list[tuple[str, int]] = []
    line = 1
    for ch in stripped_code:
        if ch == "\n":
            line += 1
            continue
        if ch in pairs:
            stack.append((ch, line))
        elif ch in closing:
            if not stack or stack[-1][0] != closing[ch]:
                mismatches.append((f"Unmatched closing '{ch}'", line))
                if stack:
                    stack.pop()
            else:
                stack.pop()
    for opener, op_line in stack:
        mismatches.append((f"Unclosed opening '{opener}'", op_line))
    return mismatches


def audit_manifest(root: Path, report: AuditReport) -> dict[str, Any] | None:
    manifest_path = root / "manifest.json"
    if not manifest_path.exists():
        report.add("CRITICAL", "Manifest", "manifest.json", 1, "Missing manifest.json in extension root.")
        return None

    text, err, _ = read_text_safely(manifest_path)
    if text is None:
        report.add("CRITICAL", "Manifest", "manifest.json", 1, f"Cannot read manifest.json: {err}")
        return None

    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        report.add("CRITICAL", "Manifest", "manifest.json", exc.lineno, f"Invalid JSON in manifest.json: {exc.msg}")
        return None

    if not isinstance(data, dict):
        report.add("CRITICAL", "Manifest", "manifest.json", 1, "manifest.json root must be a JSON object.")
        return None

    mv = data.get("manifest_version")
    report.manifest_version = mv if isinstance(mv, int) else None
    if isinstance(data.get("version"), str) and data["version"].strip():
        report.detected_version = data["version"].strip()

    if mv != 3:
        report.add(
            "HIGH",
            "Manifest / Future Compatibility",
            "manifest.json",
            1,
            f"manifest_version is {mv!r}; Chrome/Chromium extension ecosystems standardize on manifest_version 3.",
            version_scope="CURRENT+FUTURE",
        )

    for req_key in ("name", "version", "description"):
        if not data.get(req_key):
            report.add("MEDIUM", "Manifest", "manifest.json", 1, f"Recommended manifest field '{req_key}' is missing or empty.")

    bg = data.get("background")
    if isinstance(bg, dict):
        if "scripts" in bg and "service_worker" not in bg:
            report.add(
                "HIGH",
                "MV3 / Future Compatibility",
                "manifest.json",
                1,
                "background.scripts is deprecated in MV3; use background.service_worker.",
                version_scope="CURRENT+FUTURE",
            )
        sw = bg.get("service_worker")
        if sw and not (root / sw).exists():
            report.add("CRITICAL", "Manifest / Broken Reference", "manifest.json", 1, f"Service worker file '{sw}' does not exist.")
        if sw and bg.get("type") != "module":
            report.add(
                "INFO",
                "Future Readiness",
                "manifest.json",
                1,
                "Consider setting background.type='module' for clean ES module imports across future versions.",
                version_scope="FUTURE",
            )

    action = data.get("action") or data.get("browser_action")
    if isinstance(action, dict) and action.get("default_popup"):
        popup_rel = action["default_popup"]
        if not (root / popup_rel).exists():
            report.add("HIGH", "Manifest / Broken Reference", "manifest.json", 1, f"Popup file '{popup_rel}' does not exist.")

    icons = data.get("icons")
    if isinstance(icons, dict):
        for size_k, icon_rel in icons.items():
            if isinstance(icon_rel, str) and not (root / icon_rel).exists():
                report.add("MEDIUM", "Manifest / Broken Reference", "manifest.json", 1, f"Icon ({size_k}) '{icon_rel}' not found.")

    perms = data.get("permissions", [])
    if isinstance(perms, list) and "<all_urls>" in perms:
        report.add(
            "MEDIUM",
            "Security / Permissions",
            "manifest.json",
            1,
            "Broad '<all_urls>' permission requested; verify if scoped host/activeTab/storage permissions suffice.",
        )

    return data


def audit_html(rel_file: str, content: str, root: Path, file_dir: Path, report: AuditReport) -> None:
    lines = content.splitlines()
    asset_re = re.compile(r"""<(?:script|link|img|iframe)[^>]+(?:src|href)=["']([^"']+)["']""", re.IGNORECASE)
    inline_ev_re = re.compile(r"""\bon[a-z]+\s*=""", re.IGNORECASE)
    inline_script_re = re.compile(r"<script(?![^>]*\bsrc\b)[^>]*>", re.IGNORECASE)

    for idx, line in enumerate(lines, start=1):
        for m in asset_re.finditer(line):
            ref = m.group(1).strip()
            if not ref or ref.startswith(("http://", "https://", "data:", "blob:", "chrome-extension://", "#", "javascript:")):
                continue
            clean_ref = ref.split("?", 1)[0].split("#", 1)[0]
            if not clean_ref:
                continue
            cand1 = (file_dir / clean_ref).resolve()
            cand2 = (root / clean_ref.lstrip("/")).resolve()
            if not cand1.exists() and not cand2.exists():
                report.add(
                    "HIGH",
                    "HTML / Broken Asset Reference",
                    rel_file,
                    idx,
                    f"Referenced asset '{ref}' does not resolve on disk.",
                    snippet=line,
                )

        if inline_ev_re.search(line):
            report.add(
                "MEDIUM",
                "MV3 CSP / HTML",
                rel_file,
                idx,
                "Inline event handler attribute (on*=) detected; MV3 CSP blocks inline event handlers.",
                snippet=line,
            )

        if inline_script_re.search(line):
            report.add(
                "MEDIUM",
                "MV3 CSP / HTML",
                rel_file,
                idx,
                "Inline <script> block detected; move logic to an external module file for strict CSP compliance.",
                snippet=line,
            )


def audit_css(rel_file: str, content: str, file_dir: Path, root: Path, report: AuditReport) -> None:
    lines = content.splitlines()
    url_re = re.compile(r"""url\(\s*['"]?([^'")]+)['"]?\s*\)""", re.IGNORECASE)
    brace_depth = 0
    for idx, line in enumerate(lines, start=1):
        brace_depth += line.count("{") - line.count("}")
        if brace_depth < 0:
            report.add("MEDIUM", "CSS Syntax", rel_file, idx, "Unexpected '}' (negative brace depth).", snippet=line)
            brace_depth = 0

        for m in url_re.finditer(line):
            ref = m.group(1).strip()
            if not ref or ref.startswith(("data:", "http://", "https://", "blob:", "#")):
                continue
            clean_ref = ref.split("?", 1)[0].split("#", 1)[0]
            if clean_ref and not (file_dir / clean_ref).exists() and not (root / clean_ref.lstrip("/")).exists():
                report.add("MEDIUM", "CSS / Broken Asset Reference", rel_file, idx, f"CSS url('{ref}') target not found.", snippet=line)

    if brace_depth != 0:
        report.add("MEDIUM", "CSS Syntax", rel_file, len(lines) or 1, f"Unbalanced CSS braces (net depth {brace_depth}).")


def audit_js_or_ts(rel_file: str, content: str, report: AuditReport) -> None:
    lines = content.splitlines()
    stripped = strip_js_comments_and_strings(content)

    for api_name, pat in MV3_DEPRECATED_APIS:
        for idx, line in enumerate(lines, start=1):
            if pat.search(line):
                report.add(
                    "HIGH",
                    "MV3 / Future Compatibility",
                    rel_file,
                    idx,
                    f"Deprecated/removed MV3 API usage: {api_name}.",
                    version_scope="CURRENT+FUTURE",
                    snippet=line,
                )

    for idx, line in enumerate(lines, start=1):
        for sev, label, pat in SECURITY_PATTERNS:
            if pat.search(line):
                report.add(sev, f"Security / {label}", rel_file, idx, f"Detected {label}.", snippet=line)

        if CONSOLE_LOG_RE.search(line):
            report.add("INFO", "Code Hygiene", rel_file, idx, "console.* statement present (review before release).", snippet=line)

        if TODO_FIXME_RE.search(line):
            report.add("INFO", "Maintainability", rel_file, idx, "TODO/FIXME/HACK marker found.", snippet=line)

    for msg, ln in check_brace_balance(stripped):
        report.add("HIGH", "JS Syntax / Structure", rel_file, ln, msg)

    chrome_calls = list(CHROME_API_RE.finditer(stripped))
    if chrome_calls and "try" not in stripped and "catch" not in stripped:
        report.add(
            "INFO",
            "Runtime Resilience / Future Readiness",
            rel_file,
            1,
            "File uses chrome.* APIs without try/catch blocks; wrap runtime calls defensively for future browser releases.",
            version_scope="FUTURE",
        )


def audit_json_file(rel_file: str, content: str, report: AuditReport) -> None:
    if rel_file == "manifest.json":
        return
    try:
        json.loads(content)
    except json.JSONDecodeError as exc:
        report.add("HIGH", "JSON Syntax", rel_file, exc.lineno, f"Invalid JSON: {exc.msg}")


def audit_xml_file(rel_file: str, content: str, report: AuditReport) -> None:
    try:
        ET.fromstring(content)
    except ET.ParseError as exc:
        ln = exc.position[0] if getattr(exc, "position", None) else 1
        report.add("HIGH", "XML Syntax", rel_file, ln, f"Invalid XML: {exc}")


def audit_python_file(rel_file: str, content: str, report: AuditReport) -> None:
    try:
        ast.parse(content, filename=rel_file)
    except SyntaxError as exc:
        report.add("HIGH", "Python Syntax", rel_file, exc.lineno or 1, f"Python syntax error: {exc.msg}")


def shutil_which(cmd: str) -> str | None:
    for p in os.environ.get("PATH", "").split(os.pathsep):
        full = os.path.join(p, cmd)
        if os.path.isfile(full) and os.access(full, os.X_OK):
            return full
    return None


def run_external_node_checks(root: Path, report: AuditReport) -> None:
    node_bin = None
    for candidate in ("node", "/usr/bin/node", "/usr/local/bin/node"):
        if os.path.isfile(candidate) and os.access(candidate, os.X_OK):
            node_bin = candidate
            break
        found = shutil_which(candidate)
        if found:
            node_bin = found
            break

    if not node_bin:
        report.tool_checks.append({"tool": "node --check", "status": "skipped", "detail": "node not installed"})
        return

    js_files = [
        p for p in iter_scannable_files(root)
        if p.suffix.lower() in {".js", ".mjs"} and not p.name.endswith(".min.js")
    ]
    checked = 0
    errors = 0
    for jf in js_files:
        rel = str(jf.relative_to(root))
        try:
            proc = subprocess.run(
                [node_bin, "--check", str(jf)],
                capture_output=True,
                text=True,
                timeout=10,
            )
            checked += 1
            if proc.returncode != 0:
                errors += 1
                err_msg = (proc.stderr or proc.stdout or "node --check failed").strip().splitlines()[-1]
                report.add("CRITICAL", "JS Parse / Node Check", rel, 1, f"node --check error: {err_msg}")
        except Exception as exc:
            report.add("INFO", "Tool Check", rel, 1, f"Could not run node --check: {exc}")

    report.tool_checks.append(
        {"tool": "node --check", "status": "completed", "files_checked": checked, "syntax_errors": errors}
    )


def scan_extension(target_dir: Path, output_dir: Path) -> tuple[AuditReport, Path, Path]:
    started_dt = dt.datetime.now(dt.timezone.utc)
    resolved_dir, used_fallback = resolve_target_directory(target_dir)

    report = AuditReport(
        target_dir=str(target_dir),
        resolved_target_dir=str(resolved_dir),
        used_fallback_cwd=used_fallback,
        started_at=started_dt.isoformat(),
        finished_at="",
        detected_version="unknown",
        manifest_version=None,
    )

    if used_fallback:
        report.add(
            "INFO",
            "Environment / Path Fallback",
            ".",
            1,
            f"Target directory '{target_dir}' not found in current sandbox; scanned '{resolved_dir}' instead.",
            version_scope="CURRENT+FUTURE",
        )

    audit_manifest(resolved_dir, report)

    files = iter_scannable_files(resolved_dir)
    for fpath in files:
        rel_file = str(fpath.relative_to(resolved_dir))
        content, note, size_bytes = read_text_safely(fpath)
        line_count = len(content.splitlines()) if content is not None else 0
        report.total_files_scanned += 1
        report.total_lines_scanned += line_count
        report.file_inventory.append(
            {
                "path": rel_file,
                "bytes": size_bytes,
                "lines": line_count,
                "sha256_16": sha256_file(fpath),
                "note": note or "ok",
            }
        )

        if content is None:
            if note and not note.startswith("binary file"):
                report.add("INFO", "File Scan", rel_file, 1, note)
            continue

        for idx, line in enumerate(content.splitlines(), start=1):
            for sev, label, pat in SECRET_PATTERNS:
                if pat.search(line):
                    report.add(sev, f"Secret / Credential Scan ({label})", rel_file, idx, f"Matched {label}.", snippet=line)

        ext = fpath.suffix.lower()
        if ext in {".html", ".htm"}:
            audit_html(rel_file, content, resolved_dir, fpath.parent, report)
        elif ext == ".css":
            audit_css(rel_file, content, fpath.parent, resolved_dir, report)
        elif ext in {".js", ".mjs", ".ts", ".tsx", ".jsx"}:
            audit_js_or_ts(rel_file, content, report)
        elif ext == ".json":
            audit_json_file(rel_file, content, report)
        elif ext == ".xml":
            audit_xml_file(rel_file, content, report)
        elif ext == ".py":
            audit_python_file(rel_file, content, report)

    run_external_node_checks(resolved_dir, report)

    finished_dt = dt.datetime.now(dt.timezone.utc)
    report.finished_at = finished_dt.isoformat()

    severity_rank = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "INFO": 4}
    report.findings.sort(key=lambda f: (severity_rank.get(f.severity, 9), f.file, f.line))

    output_dir.mkdir(parents=True, exist_ok=True)
    safe_ver = re.sub(r"[^a-zA-Z0-9._-]", "_", report.detected_version)
    stamp = started_dt.strftime("%Y%m%d_%H%M%S")

    versioned_log = output_dir / f"daywrap_error_audit_v{safe_ver}_and_future_{stamp}.log"
    latest_log = output_dir / "daywrap_error_audit_latest_and_future.log"
    json_log = output_dir / "daywrap_error_audit_latest_and_future.json"

    log_text = format_detailed_log(report)
    versioned_log.write_text(log_text, encoding="utf-8")
    latest_log.write_text(log_text, encoding="utf-8")
    json_log.write_text(
        json.dumps(
            {
                "target_dir": report.target_dir,
                "resolved_target_dir": report.resolved_target_dir,
                "used_fallback_cwd": report.used_fallback_cwd,
                "started_at": report.started_at,
                "finished_at": report.finished_at,
                "detected_version": report.detected_version,
                "manifest_version": report.manifest_version,
                "total_files_scanned": report.total_files_scanned,
                "total_lines_scanned": report.total_lines_scanned,
                "tool_checks": report.tool_checks,
                "findings_count": len(report.findings),
                "findings": [f.to_dict() for f in report.findings],
                "file_inventory": report.file_inventory,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    return report, latest_log, versioned_log


def format_detailed_log(report: AuditReport) -> str:
    counts: dict[str, int] = {}
    for f in report.findings:
        counts[f.severity] = counts.get(f.severity, 0) + 1

    lines: list[str] = [
        "=" * 84,
        "DAYWRAP HARDENED EXTENSION ERROR AUDIT LOG (CURRENT VERSION + FUTURE VERSIONS)",
        "=" * 84,
        f"Requested Target Dir : {report.target_dir}",
        f"Resolved Target Dir  : {report.resolved_target_dir}",
        f"Fallback To CWD      : {report.used_fallback_cwd}",
        f"Detected Version     : {report.detected_version}",
        f"Manifest Version     : {report.manifest_version}",
        f"Started At (UTC)     : {report.started_at}",
        f"Finished At (UTC)    : {report.finished_at}",
        f"Files Scanned        : {report.total_files_scanned}",
        f"Total Lines Scanned  : {report.total_lines_scanned}",
        f"Total Findings       : {len(report.findings)}",
        "Severity Breakdown   : " + (", ".join(f"{k}={v}" for k, v in sorted(counts.items())) if counts else "NONE"),
        "-" * 84,
        "EXTERNAL TOOL CHECKS",
        "-" * 84,
    ]

    for tc in report.tool_checks:
        lines.append(f"  - {tc}")

    lines.extend([
        "-" * 84,
        "DETAILED FINDINGS (SORTED BY SEVERITY, FILE, LINE)",
        "-" * 84,
    ])

    if not report.findings:
        lines.append("  [PASS] No issues, warnings, or forward-compatibility risks detected.")
    else:
        for idx, f in enumerate(report.findings, start=1):
            lines.append(
                f"[{idx:03d}] [{f.severity}] [{f.version_scope}] {f.category} -> {f.file}:{f.line}"
            )
            lines.append(f"      Message : {f.message}")
            if f.snippet:
                lines.append(f"      Snippet : {f.snippet}")

    lines.extend([
        "-" * 84,
        "SCANNED FILE INVENTORY",
        "-" * 84,
    ])
    for item in report.file_inventory:
        lines.append(
            f"  {item['path']} | {item['bytes']} B | {item['lines']} L | sha256={item['sha256_16']} | {item['note']}"
        )

    lines.append("=" * 84)
    return "\n".join(lines) + "\n"


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Scan a browser extension directory and generate detailed audit logs for current and future versions."
    )
    parser.add_argument(
        "--target",
        type=Path,
        default=DEFAULT_TARGET_DIR,
        help=f"Extension folder to scan (default: {DEFAULT_TARGET_DIR})",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path("."),
        help="Directory where generated log files are written (default: current directory '.')",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    report, latest_log, versioned_log = scan_extension(args.target, args.output_dir)
    print(f"Audit complete. Version={report.detected_version} Findings={len(report.findings)}")
    print(f"Latest & Future log: {latest_log.resolve()}")
    print(f"Versioned log      : {versioned_log.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
