import {
  splitIntervalByDayAndHour,
  computeLocalIntelligence,
  ZODIAC_SIGNS,
  DEFAULT_CARD_BLOCKS,
  DEFAULT_RULES,
  DEFAULT_PERSONAL_PROFILE
} from "./intelligence_engine.js";

const STORAGE_KEY = "daywrap_v8_state";
const LEGACY_KEYS = ["daywrap_v7_state", "daywrap_v6_state", "daywrap_v5_state"];

function todayKey(ts = Date.now()) {
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function defaultSettings() {
  return {
    theme: "aurora-neon",
    viewOrientation: "portrait",
    dialogueMode: "zen-sage",
    hideSites: true,
    idleTimeoutMinutes: 30,
    zombieHours: 24,
    recapHour: 21,
    recapMinute: 0,
    retentionDays: 180,
    zodiacSign: "virgo",
    horoscopeEnabled: true,
    particlesEnabled: true,
    soundEnabled: true,
    confettiEnabled: true,
    archetypeOverride: "AUTO",
    archetypeRules: { ...DEFAULT_RULES },
    personalProfile: { ...DEFAULT_PERSONAL_PROFILE },
    cardAspect: "1080x1350",
    cardBlocks: [...DEFAULT_CARD_BLOCKS],
    clashPartner: "THE DEEP ARCHITECT",
    milestones: {
      enabled: false,
      personName: "",
      birthday: "",
      anniversary: "",
      customDates: []
    }
  };
}

function defaultState() {
  const tk = todayKey();
  return {
    version: "8.0.0",
    settings: defaultSettings(),
    days: {
      [tk]: {
        dayKey: tk,
        activeMs: 0,
        hourlyMs: new Array(24).fill(0),
        sites: {},
        switches: 0,
        tabsOpened: 0,
        rescuedCount: 0
      }
    },
    tabMeta: {},
    snoozedVault: [],
    goals: [
      { id: "g1", title: "Maintain Minimalist Monk clarity (<= 5 tabs)", done: false },
      { id: "g2", title: "Complete 90m focused session in peak window", done: false }
    ],
    learningLog: [],
    activeSession: null
  };
}

function normalizeImportedVault(rawVault) {
  const base = defaultState();
  if (!rawVault || typeof rawVault !== "object") return base;
  const mergedDays = { ...(rawVault.days || {}) };
  const tk = todayKey();
  if (!mergedDays[tk]) {
    mergedDays[tk] = {
      dayKey: tk,
      activeMs: 0,
      hourlyMs: new Array(24).fill(0),
      sites: {},
      switches: 0,
      tabsOpened: 0,
      rescuedCount: 0
    };
  }
  return {
    ...base,
    ...rawVault,
    version: "8.0.0",
    days: mergedDays,
    snoozedVault: Array.isArray(rawVault.snoozedVault) ? rawVault.snoozedVault : [],
    goals: Array.isArray(rawVault.goals) && rawVault.goals.length ? rawVault.goals : base.goals,
    learningLog: Array.isArray(rawVault.learningLog) ? rawVault.learningLog : [],
    settings: {
      ...defaultSettings(),
      ...(rawVault.settings || {}),
      milestones: {
        ...defaultSettings().milestones,
        ...(rawVault.settings?.milestones || {})
      },
      archetypeRules: {
        ...defaultSettings().archetypeRules,
        ...(rawVault.settings?.archetypeRules || {})
      },
      personalProfile: {
        ...defaultSettings().personalProfile,
        ...(rawVault.settings?.personalProfile || {})
      }
    }
  };
}

async function getState() {
  const res = await chrome.storage.local.get([STORAGE_KEY, ...LEGACY_KEYS]);
  let st = res[STORAGE_KEY];
  if (!st) {
    for (const k of LEGACY_KEYS) {
      if (res[k]) {
        st = normalizeImportedVault(res[k]);
        await chrome.storage.local.set({ [STORAGE_KEY]: st });
        break;
      }
    }
  }
  if (!st) st = defaultState();
  st = normalizeImportedVault(st);
  return st;
}

async function saveState(st) {
  await chrome.storage.local.set({ [STORAGE_KEY]: st });
}

function extractDomain(url = "") {
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) return "";
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

async function flushActiveSession(st, now = Date.now()) {
  const sess = st.activeSession;
  if (!sess || !sess.domain || !sess.startedAt) return;
  const elapsed = Math.min(now - sess.startedAt, 30 * 60 * 1000);
  if (elapsed > 250) {
    const slices = splitIntervalByDayAndHour(sess.startedAt, sess.startedAt + elapsed);
    slices.forEach(({ dayKey, hour, ms }) => {
      if (!st.days[dayKey]) {
        st.days[dayKey] = {
          dayKey,
          activeMs: 0,
          hourlyMs: new Array(24).fill(0),
          sites: {},
          switches: 0,
          tabsOpened: 0,
          rescuedCount: 0
        };
      }
      st.days = st.days || {};
      st.days[dayKey] = st.days[dayKey] || {
        activeMs: 0,
        hourlyMs: Array(24).fill(0),
        sites: {}
      };
      if (!st.days[dayKey].hourlyMs) {
        st.days[dayKey].hourlyMs = Array(24).fill(0);
      }
      st.days[dayKey].activeMs = (st.days[dayKey].activeMs || 0) + ms;
      st.days[dayKey].hourlyMs[hour] = (st.days[dayKey].hourlyMs[hour] || 0) + ms;
      st.days[dayKey].sites = st.days[dayKey].sites || {};
      st.days[dayKey].sites[sess.domain] = (st.days[dayKey].sites[sess.domain] || 0) + ms;
    });
  }
  st.activeSession = { ...sess, startedAt: now };
}

async function syncActiveTab(reason = "event") {
  const st = await getState();
  const now = Date.now();

  try {
    const focusedWindow = await chrome.windows.getLastFocused();
    if (!focusedWindow?.focused) {
      st.activeSession = null;
      await saveState(st);
      return;
    }
    await flushActiveSession(st, now);
    const idleState = await chrome.idle.queryState(Math.max(15, (st.settings.idleTimeoutMinutes || 30) * 60));
    if (idleState !== "active") {
      st.activeSession = null;
      await saveState(st);
      return;
    }
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (tab && tab.url) {
      const dom = extractDomain(tab.url);
      if (tab.id) {
        st.tabMeta[tab.id] = { url: tab.url, title: tab.title || dom, lastActive: now };
      }
      if (dom) {
        if (st.activeSession && st.activeSession.domain !== dom) {
          const tk = todayKey(now);
          st.days[tk].switches = (st.days[tk].switches || 0) + 1;
        }
        st.activeSession = { tabId: tab.id, domain: dom, startedAt: now, reason };
      } else {
        st.activeSession = null;
      }
    } else {
      st.activeSession = null;
    }
  } catch {
    st.activeSession = null;
  }
  await saveState(st);
}

async function getZombieTabs(st) {
  const thresholdMs = Math.max(1, Number(st.settings.zombieHours || 24)) * 3600 * 1000;
  const now = Date.now();
  const tabs = await chrome.tabs.query({});
  const zombies = [];
  tabs.forEach((t) => {
    if (!t.id || t.active || t.pinned || !t.url || !/^https?:/.test(t.url)) return;
    const meta = st.tabMeta[t.id];
    const lastSeen = meta?.lastActive || t.lastAccessed || now;
    const dormantMs = now - lastSeen;
    if (dormantMs >= thresholdMs) {
      zombies.push({
        id: t.id,
        title: t.title || extractDomain(t.url) || "Untitled Tab",
        url: t.url,
        domain: extractDomain(t.url),
        dormantHours: Math.max(1, Math.round(dormantMs / 3600000))
      });
    }
  });
  return { openTabs: tabs.length, zombies };
}

async function buildPayload(requestedDate = null) {
  const st = await getState();
  await flushActiveSession(st, Date.now());
  await saveState(st);

  const tk = todayKey();
  const availableDates = Object.keys(st.days).sort().reverse();
  const selectedDate = requestedDate && st.days[requestedDate] ? requestedDate : tk;
  const dayData = st.days[selectedDate] || st.days[tk];
  const { openTabs, zombies } = await getZombieTabs(st);

  const recentFocusScores = availableDates.slice(0, 7).map((dk) => {
    const d = st.days[dk];
    return Math.min(99, Math.max(25, Math.round(55 + ((d?.activeMs || 0) / 60000) * 0.2)));
  });

  const intelligence = computeLocalIntelligence(
    dayData,
    { openTabs, zombieCount: zombies.length, recentFocusScores },
    st.settings
  );
  const zodiac = ZODIAC_SIGNS.find((z) => z.id === st.settings.zodiacSign) || ZODIAC_SIGNS[5];

  return {
    ok: true,
    todayKey: tk,
    selectedDate,
    availableDates,
    settings: st.settings,
    day: dayData,
    openTabs,
    zombies,
    snoozedVault: st.snoozedVault || [],
    goals: st.goals || [],
    learningLog: st.learningLog || [],
    intelligence,
    zodiac,
    allZodiacs: ZODIAC_SIGNS
  };
}

async function initializeDayWrap() {
  const st = await getState();
  await saveState(st);
  chrome.alarms.create("daywrap_heartbeat", { periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(initializeDayWrap);
chrome.runtime.onStartup.addListener(initializeDayWrap);

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "daywrap_heartbeat") {
    await syncActiveTab("heartbeat");
  }
});

chrome.tabs.onActivated.addListener(() => syncActiveTab("activated"));
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab?.active) {
    syncActiveTab("updated");
  }
});
chrome.tabs.onCreated.addListener(async () => {
  const st = await getState();
  const tk = todayKey();
  st.days[tk].tabsOpened = (st.days[tk].tabsOpened || 0) + 1;
  await saveState(st);
});
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    const st = await getState();
    await flushActiveSession(st, Date.now());
    st.activeSession = null;
    await saveState(st);
    return;
  }
  syncActiveTab("window_focus");
});
chrome.idle.onStateChanged.addListener(() => syncActiveTab("idle"));

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    const st = await getState();
    switch (msg?.type) {
      case "DAYWRAP_GET_STATE": {
        sendResponse(await buildPayload(msg.dateKey || null));
        return;
      }
      case "DAYWRAP_UPDATE_SETTINGS": {
        st.settings = normalizeImportedVault({
          ...st,
          settings: {
            ...st.settings,
            ...(msg.settings || {}),
            milestones: {
              ...st.settings.milestones,
              ...(msg.settings?.milestones || {})
            },
            archetypeRules: {
              ...st.settings.archetypeRules,
              ...(msg.settings?.archetypeRules || {})
            },
            personalProfile: {
              ...st.settings.personalProfile,
              ...(msg.settings?.personalProfile || {})
            }
          }
        }).settings;
        await saveState(st);
        sendResponse(await buildPayload(msg.dateKey || null));
        return;
      }
      case "DAYWRAP_ZAP_ZOMBIE": {
        if (msg.tabId) {
          try { await chrome.tabs.remove(Number(msg.tabId)); } catch {}
          const tk = todayKey();
          st.days[tk].rescuedCount = (st.days[tk].rescuedCount || 0) + 1;
          await saveState(st);
        }
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_SNOOZE_ZOMBIE": {
        if (msg.tab && msg.tab.url) {
          st.snoozedVault.unshift({
            id: `snz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title: msg.tab.title || msg.tab.url,
            url: msg.tab.url,
            domain: extractDomain(msg.tab.url),
            snoozedAt: Date.now()
          });
          if (msg.tab.id) {
            try { await chrome.tabs.remove(Number(msg.tab.id)); } catch {}
          }
          const tk = todayKey();
          st.days[tk].rescuedCount = (st.days[tk].rescuedCount || 0) + 1;
          await saveState(st);
        }
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_SNOOZE_ALL_ZOMBIES": {
        const { zombies } = await getZombieTabs(st);
        for (const z of zombies) {
          st.snoozedVault.unshift({
            id: `snz_${Date.now()}_${z.id}`,
            title: z.title,
            url: z.url,
            domain: z.domain,
            snoozedAt: Date.now()
          });
          try { await chrome.tabs.remove(Number(z.id)); } catch {}
        }
        const tk = todayKey();
        st.days[tk].rescuedCount = (st.days[tk].rescuedCount || 0) + zombies.length;
        await saveState(st);
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_RESTORE_SNOOZED": {
        const idx = st.snoozedVault.findIndex((item) => item.id === msg.id);
        if (idx !== -1) {
          const [item] = st.snoozedVault.splice(idx, 1);
          await chrome.tabs.create({ url: item.url, active: true });
          await saveState(st);
        }
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_TOGGLE_GOAL": {
        const g = st.goals.find((item) => item.id === msg.id);
        if (g) g.done = !g.done;
        await saveState(st);
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_ADD_GOAL": {
        if (msg.title) {
          st.goals.push({ id: `g_${Date.now()}`, title: String(msg.title).trim(), done: false });
          await saveState(st);
        }
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_ADD_LEARNING": {
        if (msg.note) {
          st.learningLog.unshift({
            id: `l_${Date.now()}`,
            dayKey: todayKey(),
            note: String(msg.note).trim(),
            tag: String(msg.tag || "Insight").trim()
          });
          await saveState(st);
        }
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_EXPORT_VAULT": {
        sendResponse({ ok: true, vault: st });
        return;
      }
      case "DAYWRAP_IMPORT_VAULT": {
        if (msg.vault && typeof msg.vault === "object") {
          const imported = normalizeImportedVault(msg.vault);
          await saveState(imported);
        }
        sendResponse(await buildPayload());
        return;
      }
      case "DAYWRAP_RESET_ALL": {
        const fresh = defaultState();
        await saveState(fresh);
        sendResponse(await buildPayload());
        return;
      }
      default:
        sendResponse({ ok: false, error: "Unknown message type" });
    }
  })();
  return true;
});
