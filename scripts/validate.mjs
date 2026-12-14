import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const failures = [];
const passed = [];

function ok(message) { passed.push(message); }
function fail(message) { failures.push(message); }
function exists(relativePath) { return fs.existsSync(path.join(root, relativePath)); }
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

for (const required of ["extension/manifest.json", "extension/popup.html", "site/index.html", "docs/PRIVACY.md"]) {
  if (exists(required)) ok("required file: " + required);
  else fail("missing required file: " + required);
}

try {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "extension/manifest.json"), "utf8"));
  if (manifest.manifest_version !== 3) fail("extension manifest must use Manifest V3");
  else ok("Manifest V3 manifest parses");
  for (const relative of [
    manifest.background && manifest.background.service_worker,
    manifest.action && manifest.action.default_popup,
    manifest.options_page,
    ...(manifest.icons ? Object.values(manifest.icons) : [])
  ].filter(Boolean)) {
    if (exists(path.join("extension", relative))) ok("manifest asset: " + relative);
    else fail("manifest references missing asset: " + relative);
  }
} catch (error) {
  fail("manifest JSON invalid: " + error.message);
}

for (const htmlPath of [...walk(path.join(root, "extension")), ...walk(path.join(root, "site"))].filter((file) => file.endsWith(".html"))) {
  const html = fs.readFileSync(htmlPath, "utf8");
  const baseDir = path.dirname(htmlPath);
  const refs = [...html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1]);
  for (const ref of refs) {
    if (/^(?:https?:|data:|#|mailto:|tel:|javascript:|\/\/)/i.test(ref)) continue;
    const clean = ref.split(/[?#]/, 1)[0];
    if (!clean) continue;
    const target = clean.startsWith("/")
      ? path.join(root, "site", clean.slice(1))
      : path.resolve(baseDir, clean);
    if (fs.existsSync(target)) ok("HTML asset: " + path.relative(root, target));
    else fail("broken local HTML reference in " + path.relative(root, htmlPath) + ": " + ref);
  }
}

for (const jsPath of [...walk(path.join(root, "extension")), ...walk(path.join(root, "site"))].filter((file) => file.endsWith(".js"))) {
  const check = spawnSync(process.execPath, ["--check", jsPath], { encoding: "utf8" });
  if (check.status === 0) ok("JavaScript syntax: " + path.relative(root, jsPath));
  else fail("JavaScript syntax error in " + path.relative(root, jsPath) + ": " + (check.stderr || check.stdout));
}

const forbiddenFiles = walk(root).filter((file) =>
  /(^|\/)(\.env(?:\..*)?|id_rsa|id_ed25519|credentials\.json)$/i.test(file) &&
  !file.includes(path.sep + ".git" + path.sep)
);
if (forbiddenFiles.length) fail("potential secret/config files tracked: " + forbiddenFiles.map((file) => path.relative(root, file)).join(", "));
else ok("no obvious environment or private-key files in workspace");

for (const message of passed) console.log("PASS  " + message);
for (const message of failures) console.error("FAIL  " + message);
console.log("\nDayWrap validation: " + passed.length + " passed, " + failures.length + " failed.");
if (failures.length) process.exit(1);
