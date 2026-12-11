const DAY = 86_400_000;
const MAX_TICK = 60_000;
const DEFAULT_DAY = () => ({ activeMs: 0, sites: {}, tabsOpened: 0, tabsClosed: 0 });
const state = { active: null, focused: false, idle: true, meta: {} };
let flushChain = Promise.resolve();

const dayKey = date => {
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

async function flushNow(now = Date.now()) {
  const active = state.active;
  if (!active || !state.focused || state.idle) return;
  const elapsed = Math.max(0, Math.min(now - active.lastAt, MAX_TICK));
  if (!elapsed) return;

  const days = await readDays();
  let cursor = active.lastAt;
  const end = cursor + elapsed;
  while (cursor < end) {
    const date = new Date(cursor);
    const nextMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
    const sliceEnd = Math.min(end, nextMidnight);
    const key = dayKey(date);
    const day = days[key] || DEFAULT_DAY();
    const slice = sliceEnd - cursor;
    day.activeMs += slice;
    if (active.domain) day.sites[active.domain] = (day.sites[active.domain] || 0) + slice;
    days[key] = day;
    cursor = sliceEnd;
  }
  await writeDays(days);
  active.lastAt = now;
}
function flush(now = Date.now()) {
  const task = flushChain.then(() => flushNow(now));
  flushChain = task.catch(error => console.error("DayWrap flush failed", error));
  return task;
}

async function setActive(tabId, windowId) {
  await flush();
  let domain = null;
  try { domain = domainOf((await chrome.tabs.get(tabId)).url); } catch {}
  const now = Date.now();
  state.active = { tabId, windowId, domain, lastAt: now };
  const key = String(tabId);
  const meta = state.meta[key] || { openedAt: now, lastActiveAt: now };
  meta.lastActiveAt = now;
  state.meta[key] = meta;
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
  const timeout = Math.max(1, Math.min(120, Number(saved.idleTimeoutMinutes) || 60));
  chrome.idle.setDetectionInterval(timeout * 60);
  state.idle = (await chrome.idle.queryState(timeout * 60)) !== "active";
  const win = await chrome.windows.getLastFocused();
  state.focused = win?.focused === true;

  // Existing tabs predate tracking. Start their age/last-active clocks now
  // rather than treating a missing timestamp as an ancient inactive tab.
  const tabs = await chrome.tabs.query({});
  const now = Date.now();
  for (const tab of tabs) {
    if (tab.id == null) continue;
    const key = String(tab.id);
    if (!state.meta[key]) state.meta[key] = { openedAt: now, lastActiveAt: now };
  }
  const liveIds = new Set(tabs.map(tab => String(tab.id)));
  for (const key of Object.keys(state.meta)) if (!liveIds.has(key)) delete state.meta[key];
  await chrome.storage.local.set({ tabMeta: state.meta });
  await refreshActive();
  await chrome.alarms.create("daywrap-minute", { periodInMinutes: 1 });
}

// The service worker evaluates this file on each worker start. Keep one
// initialization path; install/startup listeners would race this initialization.
chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === "daywrap-minute") flush().catch(console.error);
});
chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  if (state.focused && !state.idle) setActive(tabId, windowId).catch(console.error);
});
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (change.url && state.active?.tabId === tabId) {
    flush().then(() => {
      if (state.active?.tabId === tabId) {
        state.active.domain = domainOf(change.url);
        state.active.lastAt = Date.now();
      }
    }).catch(console.error);
  }
});
chrome.tabs.onCreated.addListener(async tab => {
  const now = Date.now();
  state.meta[String(tab.id)] = { openedAt: now, lastActiveAt: now };
  await chrome.storage.local.set({ tabMeta: state.meta });
  const days = await readDays(), key = dayKey(new Date(now)), day = days[key] || DEFAULT_DAY();
  day.tabsOpened++; days[key] = day; await writeDays(days);
});
chrome.tabs.onRemoved.addListener(async tabId => {
  if (state.active?.tabId === tabId) { await flush(); state.active = null; }
  delete state.meta[String(tabId)];
  await chrome.storage.local.set({ tabMeta: state.meta });
  const days = await readDays(), key = dayKey(), day = days[key] || DEFAULT_DAY();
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
      const [days, settings, tabs] = await Promise.all([
        readDays(),
        chrome.storage.local.get("hideSites"),
        chrome.tabs.query({})
      ]);
      const today = days[dayKey()] || DEFAULT_DAY();
      const sites = Object.entries(today.sites).sort((a, b) => b[1] - a[1]);
      const now = Date.now();
      const zombieCount = tabs.filter(tab => {
        const meta = state.meta[String(tab.id)];
        return meta && now - meta.openedAt >= DAY && now - meta.lastActiveAt >= DAY;
      }).length;
      sendResponse({
        ok: true, today, sites: sites.slice(0, 5), tabCount: tabs.length,
        zombieCount, days, hideSites: settings.hideSites === true
      });
    })().catch(error => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === "DAYWRAP_SETTINGS") {
    const idleTimeoutMinutes = Math.max(1, Math.min(120, Number(message.idleTimeoutMinutes) || 60));
    chrome.storage.local.set({
      idleTimeoutMinutes,
      hideSites: message.hideSites === true
    }).then(async () => {
      chrome.idle.setDetectionInterval(idleTimeoutMinutes * 60);
      const idleState = await chrome.idle.queryState(idleTimeoutMinutes * 60);
      state.idle = idleState !== "active";
      if (state.idle) { await flush(); state.active = null; }
      else await refreshActive();
      sendResponse({ ok: true });
    }).catch(error => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
});
init().catch(console.error);
