const MINUTE = 60_000;
const MAX_TICK = 60_000;
const DAY = 86_400_000;
const state = { active: null, focused: true, idle: false, meta: {} };

const dayKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
const domainOf = url => {
  try {
    const u = new URL(url);
    return ["http:", "https:"].includes(u.protocol) ? u.hostname.replace(/^www\./, "") : null;
  } catch { return null; }
};
async function readDays() {
  const data = await chrome.storage.local.get("days");
  return data.days || {};
}
async function writeDays(days) { await chrome.storage.local.set({ days }); }
async function flush(now = Date.now()) {
  const a = state.active;
  if (!a || !state.focused || state.idle) return;
  const elapsed = Math.max(0, Math.min(now - a.lastAt, MAX_TICK));
  if (!elapsed) return;
  const days = await readDays();
  const key = dayKey(new Date(a.lastAt));
  const day = days[key] || { activeMs: 0, sites: {}, tabsOpened: 0, tabsClosed: 0 };
  day.activeMs += elapsed;
  if (a.domain) day.sites[a.domain] = (day.sites[a.domain] || 0) + elapsed;
  days[key] = day;
  await writeDays(days);
  a.lastAt = now;
}
async function setActive(tabId, windowId) {
  await flush();
  let domain = null;
  try { domain = domainOf((await chrome.tabs.get(tabId)).url); } catch {}
  state.active = { tabId, windowId, domain, lastAt: Date.now() };
  const meta = state.meta[String(tabId)] || { openedAt: Date.now() };
  meta.lastActiveAt = Date.now();
  state.meta[String(tabId)] = meta;
  await chrome.storage.local.set({ tabMeta: state.meta });
}
async function refreshActive() {
  if (!state.focused || state.idle) { await flush(); state.active = null; return; }
  try {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (tab?.id != null) await setActive(tab.id, tab.windowId);
    else state.active = null;
  } catch { state.active = null; }
}
async function init() {
  const saved = await chrome.storage.local.get(["tabMeta", "idleTimeoutMinutes"]);
  state.meta = saved.tabMeta || {};
  chrome.idle.setDetectionInterval(Math.max(60, saved.idleTimeoutMinutes || 60));
  const idleState = await chrome.idle.queryState(Math.max(60, saved.idleTimeoutMinutes || 60));
  state.idle = idleState !== "active";
  const win = await chrome.windows.getLastFocused();
  state.focused = win?.focused === true;
  await refreshActive();
  await chrome.alarms.create("daywrap-minute", { periodInMinutes: 1 });
}
chrome.runtime.onInstalled.addListener(() => { init().catch(console.error); });
chrome.runtime.onStartup.addListener(() => { init().catch(console.error); });
chrome.alarms.onAlarm.addListener(alarm => { if (alarm.name === "daywrap-minute") flush().catch(console.error); });
chrome.tabs.onActivated.addListener(({ tabId, windowId }) => { if (state.focused && !state.idle) setActive(tabId, windowId).catch(console.error); });
chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (change.url && state.active?.tabId === tabId) {
    flush().then(() => { state.active.domain = domainOf(change.url); state.active.lastAt = Date.now(); }).catch(console.error);
  }
});
chrome.tabs.onCreated.addListener(async tab => {
  state.meta[String(tab.id)] = { openedAt: Date.now(), lastActiveAt: 0 };
  await chrome.storage.local.set({ tabMeta: state.meta });
  const days = await readDays(), key = dayKey(), day = days[key] || { activeMs: 0, sites: {}, tabsOpened: 0, tabsClosed: 0 };
  day.tabsOpened++; days[key] = day; await writeDays(days);
});
chrome.tabs.onRemoved.addListener(async tabId => {
  if (state.active?.tabId === tabId) { await flush(); state.active = null; }
  delete state.meta[String(tabId)];
  await chrome.storage.local.set({ tabMeta: state.meta });
  const days = await readDays(), key = dayKey(), day = days[key] || { activeMs: 0, sites: {}, tabsOpened: 0, tabsClosed: 0 };
  day.tabsClosed++; days[key] = day; await writeDays(days);
});
chrome.windows.onFocusChanged.addListener(async windowId => {
  await flush();
  state.focused = windowId !== chrome.windows.WINDOW_ID_NONE;
  state.active = null;
  if (state.focused) await refreshActive();
});
chrome.idle.onStateChanged.addListener(async newState => {
  await flush();
  state.idle = newState !== "active";
  state.active = null;
  if (!state.idle) await refreshActive();
});
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "DAYWRAP_GET") {
    (async () => {
      await flush();
      const days = await readDays();
      const today = days[dayKey()] || { activeMs: 0, sites: {}, tabsOpened: 0, tabsClosed: 0 };
      const sites = Object.entries(today.sites).sort((a,b) => b[1]-a[1]);
      const tabs = await chrome.tabs.query({});
      const zombieCount = tabs.filter(t => {
        const m = state.meta[String(t.id)];
        return m?.openedAt && Date.now() - m.openedAt >= DAY && Date.now() - (m.lastActiveAt || 0) >= DAY;
      }).length;
      sendResponse({ ok: true, today, sites: sites.slice(0, 5), tabCount: tabs.length, zombieCount, days });
    })().catch(error => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === "DAYWRAP_SETTINGS") {
    chrome.storage.local.set({ idleTimeoutMinutes: message.idleTimeoutMinutes, hideSites: !!message.hideSites })
      .then(() => sendResponse({ ok: true })).catch(error => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
});
init().catch(console.error);