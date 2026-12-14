import { exportFullStateAsXml, parseFullStateFromXml } from "./intelligence_engine.js";

function sendMsg(payload) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(payload, (res) => resolve(res || { ok: false }));
  });
}

function formatDuration(ms) {
  const mins = Math.max(0, Math.round(Number(ms || 0) / 60000));
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return hrs > 0 ? `${hrs}h ${rem}m` : `${rem}m`;
}

function renderLab(data) {
  if (!data || !data.ok) return;
  const { day, intelligence, zodiac, settings } = data;

  const dateSel = document.getElementById("lab-date");
  dateSel.replaceChildren();
  data.availableDates.forEach((dk) => {
    const opt = document.createElement("option");
    opt.value = dk;
    opt.textContent = dk === data.todayKey ? `${dk} (Today)` : dk;
    if (dk === data.selectedDate) opt.selected = true;
    dateSel.appendChild(opt);
  });

  document.getElementById("kpi-time").textContent = formatDuration(day.activeMs);
  document.getElementById("kpi-focus").textContent = String(intelligence.focusIndex);
  document.getElementById("kpi-calm").textContent = String(intelligence.calmIndex);
  document.getElementById("kpi-forecast").textContent = String(intelligence.forecastScore);
  document.getElementById("kpi-burnout").textContent = `${intelligence.burnoutRisk ?? 12}%`;

  document.getElementById("badge-archetype").textContent = intelligence.archetype.id;
  document.getElementById("badge-zodiac").textContent = `${zodiac.glyph} ${zodiac.name} Â· ${zodiac.window}`;
  document.getElementById("badge-tabs").textContent = `${data.openTabs} Open Tabs Â· ${data.zombies.length} Zombies`;
  document.getElementById("badge-milestone").textContent = intelligence.milestone
    ? `${intelligence.milestone.icon} ${intelligence.milestone.label}`
    : (settings.milestones?.enabled ? "ð Milestones Armed" : "ð Milestones Off");

  const diag = document.getElementById("telemetry-diagnostics");
  diag.replaceChildren();
  const payloadBytes = new Blob([JSON.stringify(data)]).size;
  const rows = [
    ["Tracked Days Stored", `${data.availableDates.length} days`],
    ["Context Switches & Hops", `${day.switches || 0} switches Â· ${intelligence.hopChain || 1} hops`],
    ["Tabs Rescued / Vaulted", `${day.rescuedCount || 0} rescued Â· ${(data.snoozedVault || []).length} vaulted`],
    ["Local Footprint & Schema", `${(payloadBytes / 1024).toFixed(1)} KB Â· v8.0 JSON/XML`]
  ];
  rows.forEach(([k, v]) => {
    const item = document.createElement("div");
    item.className = "list-item";
    const s1 = document.createElement("span");
    s1.textContent = k;
    const s2 = document.createElement("strong");
    s2.textContent = v;
    item.append(s1, s2);
    diag.appendChild(item);
  });

  const rhythm = document.getElementById("rhythm-bars");
  rhythm.replaceChildren();
  const hourly = day.hourlyMs || new Array(24).fill(0);
  const maxH = Math.max(60000, ...hourly);
  hourly.forEach((ms, hr) => {
    const col = document.createElement("div");
    col.className = "r-col";
    const bar = document.createElement("div");
    bar.className = "r-bar";
    bar.style.height = `${Math.max(4, Math.round((ms / maxH) * 128))}px`;
    bar.title = `${String(hr).padStart(2, "0")}:00 â ${formatDuration(ms)}`;
    const lbl = document.createElement("span");
    lbl.className = "r-lbl";
    lbl.textContent = hr % 3 === 0 ? String(hr).padStart(2, "0") : "";
    col.append(bar, lbl);
    rhythm.appendChild(col);
  });

  const catBox = document.getElementById("category-bars");
  catBox.replaceChildren();
  const cats = Object.entries(intelligence.categories || {}).sort((a, b) => b[1] - a[1]);
  const totalCatMs = cats.reduce((acc, [, v]) => acc + v, 0) || 1;
  if (!cats.length) {
    const empty = document.createElement("div");
    empty.className = "list-item";
    empty.textContent = "Browse across categories to see live distribution.";
    catBox.appendChild(empty);
  } else {
    cats.forEach(([name, ms]) => {
      const pct = Math.round((ms / totalCatMs) * 100);
      const row = document.createElement("div");
      row.className = "cat-row";
      const head = document.createElement("div");
      head.className = "cat-head";
      const sName = document.createElement("span");
      sName.textContent = String(name);
      const sDur = document.createElement("span");
      sDur.textContent = `${formatDuration(ms)} (${pct}%)`;
      head.append(sName, sDur);
      const track = document.createElement("div");
      track.className = "cat-track";
      const fill = document.createElement("div");
      fill.className = "cat-fill";
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      row.append(head, track);
      catBox.appendChild(row);
    });
  }

  const goalsBox = document.getElementById("goals-list");
  goalsBox.replaceChildren();
  (data.goals || []).forEach((g) => {
    const item = document.createElement("div");
    item.className = "list-item";
    const lbl = document.createElement("label");
    lbl.style.display = "flex";
    lbl.style.gap = "8px";
    lbl.style.alignItems = "center";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = Boolean(g.done);
    cb.onchange = async () => renderLab(await sendMsg({ type: "DAYWRAP_TOGGLE_GOAL", id: g.id }));
    const txt = document.createElement("span");
    txt.textContent = g.title;
    if (g.done) txt.style.textDecoration = "line-through";
    lbl.append(cb, txt);
    item.appendChild(lbl);
    goalsBox.appendChild(item);
  });

  const learnBox = document.getElementById("learning-list");
  learnBox.replaceChildren();
  (data.learningLog || []).slice(0, 8).forEach((entry) => {
    const item = document.createElement("div");
    item.className = "list-item";
    const s1 = document.createElement("span");
    s1.textContent = entry.note;
    const s2 = document.createElement("strong");
    s2.textContent = entry.dayKey;
    item.append(s1, s2);
    learnBox.appendChild(item);
  });

  const domBox = document.getElementById("top-domains-list");
  domBox.replaceChildren();
  (intelligence.siteEntries || []).slice(0, 6).forEach(([dom, ms], idx) => {
    const item = document.createElement("div");
    item.className = "list-item";
    const s1 = document.createElement("span");
    s1.textContent = settings.hideSites ? `Masked Domain #${idx + 1}` : dom;
    const s2 = document.createElement("strong");
    s2.textContent = formatDuration(ms);
    item.append(s1, s2);
    domBox.appendChild(item);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  document.getElementById("lab-date").addEventListener("change", async (e) => {
    renderLab(await sendMsg({ type: "DAYWRAP_GET_STATE", dateKey: e.target.value }));
  });

  document.getElementById("add-goal-btn").addEventListener("click", async () => {
    const inp = document.getElementById("new-goal-input");
    if (!inp.value.trim()) return;
    renderLab(await sendMsg({ type: "DAYWRAP_ADD_GOAL", title: inp.value.trim() }));
    inp.value = "";
  });

  document.getElementById("add-learn-btn").addEventListener("click", async () => {
    const inp = document.getElementById("new-learn-input");
    if (!inp.value.trim()) return;
    renderLab(await sendMsg({ type: "DAYWRAP_ADD_LEARNING", note: inp.value.trim() }));
    inp.value = "";
  });

  document.getElementById("export-json-lab-btn").addEventListener("click", async () => {
    const res = await sendMsg({ type: "DAYWRAP_EXPORT_VAULT" });
    if (!res?.vault) return;
    const blob = new Blob([JSON.stringify(res.vault, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daywrap-v8-vault-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });

  document.getElementById("export-xml-lab-btn").addEventListener("click", async () => {
    const res = await sendMsg({ type: "DAYWRAP_EXPORT_VAULT" });
    if (!res?.vault) return;
    const blob = new Blob([exportFullStateAsXml(res.vault)], { type: "application/xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daywrap-v8-vault-${new Date().toISOString().slice(0, 10)}.xml`;
    a.click();
  });

  document.getElementById("import-vault-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = file.name.toLowerCase().endsWith(".xml") || text.trim().startsWith("<")
      ? parseFullStateFromXml(text)
      : JSON.parse(text);
    renderLab(await sendMsg({ type: "DAYWRAP_IMPORT_VAULT", vault: parsed }));
  });

  renderLab(await sendMsg({ type: "DAYWRAP_GET_STATE" }));
});
