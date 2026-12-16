// DayWrap v8.0 â Full v7.0 Intelligence, Dialogue, Milestones & Vault Engine + v8.0 Personal Guide, Horoscope/EWMA Predictions & Brain Energizer Quiz

export const THEMES = [
  { id: "aurora-neon", name: "Aurora Neon", bg: "#090d16", card: "#111827", text: "#f8fafc", muted: "#94a3b8", accent: "#22d3ee", accent2: "#a3e635" },
  { id: "editorial-prism", name: "Editorial Prism", bg: "#faf7f2", card: "#ffffff", text: "#18181b", muted: "#52525b", accent: "#e11d48", accent2: "#2563eb" },
  { id: "tactile-clay", name: "Tactile Clay", bg: "#efe8de", card: "#f8f4ee", text: "#292524", muted: "#78716c", accent: "#d97706", accent2: "#059669" },
  { id: "design-dna", name: "Design DNA", bg: "#0f172a", card: "#1e293b", text: "#f1f5f9", muted: "#94a3b8", accent: "#38bdf8", accent2: "#f472b6" },
  { id: "lime-editorial", name: "Lime Editorial", bg: "#d6f36a", card: "#131722", text: "#f8fafc", muted: "#cbd5e1", accent: "#d6f36a", accent2: "#38bdf8" },
  { id: "nord-atelier", name: "Nord Atelier", bg: "#2e3440", card: "#3b4252", text: "#eceff4", muted: "#d8dee9", accent: "#88c0d0", accent2: "#a3be8c" },
  { id: "amber-forge", name: "Amber Forge", bg: "#18120e", card: "#261d17", text: "#fef3c7", muted: "#d6c5b3", accent: "#f59e0b", accent2: "#fb7185" },
  { id: "obsidian-telemetry", name: "Obsidian Telemetry", bg: "#09090b", card: "#18181b", text: "#fafafa", muted: "#a1a1aa", accent: "#a3e635", accent2: "#34d399" },
  { id: "light-pro", name: "Light Pro", bg: "#f1f5f9", card: "#ffffff", text: "#0f172a", muted: "#475569", accent: "#2563eb", accent2: "#0ea5e9" },
  { id: "editorial_dark", name: "Editorial Dark", bg: "#161b22", card: "#21262d", text: "#f8fafc", muted: "#8b949e", accent: "#c8f55a", accent2: "#38bdf8" },
  { id: "electric_lime", name: "Electric Lime", bg: "#111315", card: "#1a1d21", text: "#f9fafb", muted: "#9ca3af", accent: "#a3e635", accent2: "#facc15" },
  { id: "focus_cobalt", name: "Focus Cobalt", bg: "#f5f7fb", card: "#ffffff", text: "#0f172a", muted: "#64748b", accent: "#1d4ed8", accent2: "#0284c7" },
  { id: "explorer_peach", name: "Explorer Peach", bg: "#fff1e6", card: "#ffffff", text: "#1e1b4b", muted: "#6b7280", accent: "#f97316", accent2: "#6366f1" },
  { id: "multitasker_sunset", name: "Multitasker Sunset", bg: "#1f1224", card: "#2d1a36", text: "#fdf2f8", muted: "#d8b4fe", accent: "#fb7185", accent2: "#a3e635" },
  { id: "builder_sage", name: "Builder Sage", bg: "#ecf3ee", card: "#ffffff", text: "#143023", muted: "#4b6356", accent: "#15803d", accent2: "#ea580c" },
  { id: "cyber_mint", name: "Cyber Mint", bg: "#041614", card: "#0b2622", text: "#ecfdf5", muted: "#6ee7b7", accent: "#2dd4bf", accent2: "#a3e635" },
  { id: "terracotta_studio", name: "Terracotta Studio", bg: "#261612", card: "#36201a", text: "#fff7ed", muted: "#fed7aa", accent: "#ea580c", accent2: "#fbbf24" },
  { id: "midnight_synth", name: "Midnight Synth", bg: "#0d0620", card: "#190d38", text: "#f5f3ff", muted: "#c4b5fd", accent: "#e879f9", accent2: "#22d3ee" }
];

export const ARCHETYPES = [
  {
    id: "THE MINIMALIST MONK",
    tagline: "Still water, zero clutter, razor-clean tab discipline.",
    prop: "Levitation Lotus & Singing Bowl",
    energyCue: "Serene Flow State"
  },
  {
    id: "THE DEEP ARCHITECT",
    tagline: "Long, deliberate build blocks with minimal context switches.",
    prop: "Holographic Blueprint Cube",
    energyCue: "Deep Structural Focus"
  },
  {
    id: "THE CURIOUS EXPLORER",
    tagline: "Follows high-signal rabbit holes across fresh domains.",
    prop: "Celestial Astrolabe",
    energyCue: "Discovery Momentum"
  },
  {
    id: "THE TAB WRANGLER",
    tagline: "Juggles sprawling browser constellations with fearless energy.",
    prop: "Orbiting Tab Constellation",
    energyCue: "High-Throughput Triage"
  },
  {
    id: "THE NIGHT OWL",
    tagline: "Finds peak creative clarity after sunset.",
    prop: "Lunar Crescent Lantern",
    energyCue: "After-Hours Surge"
  },
  {
    id: "THE HYPER-SPRINT RUNNER",
    tagline: "Fast, decisive bursts with rapid domain execution.",
    prop: "Chrono Velocity Core",
    energyCue: "Rapid Cadence"
  }
];

export const DIALOGUE_MODES = [
  { id: "zen-sage", label: "ðª· Zen Sage", badge: "MINDFUL & WISE" },
  { id: "witty-roast", label: "ð Witty & Humorous", badge: "SHARP & PLAYFUL" },
  { id: "oracle-seer", label: "ð® Horoscope & Oracle", badge: "COSMIC & PREDICTIVE" },
  { id: "tactical-coach", label: "â¡ Tactical Guide", badge: "HIGH-SIGNAL ACTION" },
  { id: "intel-analyst", label: "ð§  Telemetry Oracle", badge: "DATA & FORECAST" }
];

export const ZODIAC_SIGNS = [
  { id: "aries", name: "Aries", glyph: "â", element: "Fire", window: "14:00â16:00", cue: "Channel bold momentum into one flagship task before opening extra tabs." },
  { id: "taurus", name: "Taurus", glyph: "â", element: "Earth", window: "10:00â12:00", cue: "Steady, unhurried blocks compound cleanly todayâprotect your calm pace." },
  { id: "gemini", name: "Gemini", glyph: "â", element: "Air", window: "15:00â17:00", cue: "Capture bright side-threads in your Snooze Vault instead of splitting focus." },
  { id: "cancer", name: "Cancer", glyph: "â", element: "Water", window: "09:00â11:00", cue: "A tidy tab bar keeps mental energy grounded and restorative." },
  { id: "leo", name: "Leo", glyph: "â", element: "Fire", window: "17:00â19:00", cue: "Finish one signature artifact you will feel proud to share tonight." },
  { id: "virgo", name: "Virgo", glyph: "â", element: "Earth", window: "08:30â10:30", cue: "Clean architecture and crisp closures turn small minutes into mastery." },
  { id: "libra", name: "Libra", glyph: "â", element: "Air", window: "13:00â15:00", cue: "Balance deep reading with intentional pauses away from noisy feeds." },
  { id: "scorpio", name: "Scorpio", glyph: "â", element: "Water", window: "20:00â22:00", cue: "Deep research mode favors quality over tab countâgo all-in on one source." },
  { id: "sagittarius", name: "Sagittarius", glyph: "â", element: "Fire", window: "11:00â13:00", cue: "Explore wide horizons, then distill your best discovery in the Learning Log." },
  { id: "capricorn", name: "Capricorn", glyph: "â", element: "Earth", window: "09:30â11:30", cue: "Quiet discipline builds the strongest long-term streak." },
  { id: "aquarius", name: "Aquarius", glyph: "â", element: "Air", window: "16:00â18:00", cue: "Connect unexpected ideas across domains for a breakthrough insight." },
  { id: "pisces", name: "Pisces", glyph: "â", element: "Water", window: "19:00â21:00", cue: "Creative synthesis flows best when notifications and clutter stay muted." }
];

export const DEFAULT_PERSONAL_PROFILE = {
  displayName: "",
  role: "",
  focusGoal: "",
  sleepTargetHour: 23,
  priorityNote: ""
};

export const DEFAULT_CARD_BLOCKS = ["header", "milestone", "score", "stats", "sites", "quote"];

export const DEFAULT_RULES = {
  deepArchitectMinMinutes: 90,
  deepArchitectMaxDomains: 6,
  explorerMinDomains: 12,
  nightOwlMinRatioPct: 35,
  monkMaxTabs: 5,
  monkMaxSwitches: 12
};

export function classifyDomainCategory(domain = "") {
  const d = String(domain || "").toLowerCase();
  if (!d) return "Other";
  if (/(github|gitlab|stackoverflow|developer\.mozilla|docs\.|localhost|vercel|netlify|npmjs|pypi|rust-lang|python\.org)/.test(d)) return "Build & Code";
  if (/(arxiv|wikipedia|coursera|edx|udemy|khanacademy|medium|substack|notion|readwise|scholar)/.test(d)) return "Learn & Read";
  if (/(figma|dribbble|behance|framer|canva|linear|trello|asana|miro)/.test(d)) return "Design & Plan";
  if (/(youtube|netflix|spotify|twitch|vimeo|soundcloud)/.test(d)) return "Media & Audio";
  if (/(x\.com|twitter|facebook|instagram|linkedin|reddit|threads|discord|slack|whatsapp|telegram)/.test(d)) return "Social & Comms";
  if (/(amazon|flipkart|ebay|shopify|etsy|ikea|myntra)/.test(d)) return "Shopping";
  return "Web & Research";
}

export function splitIntervalByDayAndHour(startMs, endMs) {
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return [];
  const slices = [];
  let cursor = startMs;
  while (cursor < endMs) {
    const dt = new Date(cursor);
    const nextHour = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), dt.getHours() + 1, 0, 0, 0).getTime();
    const sliceEnd = Math.min(endMs, nextHour);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    slices.push({
      dayKey: `${yyyy}-${mm}-${dd}`,
      hour: dt.getHours(),
      ms: sliceEnd - cursor
    });
    cursor = sliceEnd;
  }
  return slices;
}

export function evaluateArchetype(metrics = {}, settings = {}) {
  const override = settings.archetypeOverride;
  if (override && override !== "AUTO") {
    const found = ARCHETYPES.find((a) => a.id === override);
    if (found) return { ...found, reason: "Manual override active" };
  }

  const rules = { ...DEFAULT_RULES, ...(settings.archetypeRules || {}) };
  const activeMins = (metrics.activeMs || 0) / 60000;
  const uniqueDomains = Number(metrics.uniqueDomains || 0);
  const openTabs = Number(metrics.openTabs || 0);
  const zombieCount = Number(metrics.zombieCount || 0);
  const nightRatioPct = Math.round((Number(metrics.nightRatio || 0)) * 100);
  const switches = Number(metrics.switches || 0);

  if (
    openTabs <= Number(rules.monkMaxTabs) &&
    zombieCount === 0 &&
    switches <= Number(rules.monkMaxSwitches) &&
    uniqueDomains <= 5
  ) {
    return {
      ...ARCHETYPES[0],
      reason: `Serene discipline: ${openTabs} open tabs, 0 zombies, ${switches} switches`
    };
  }
  if (nightRatioPct >= Number(rules.nightOwlMinRatioPct) && activeMins >= 25) {
    return {
      ...ARCHETYPES[4],
      reason: `${nightRatioPct}% of active browsing happened after 21:00`
    };
  }
  if (zombieCount >= 6 || openTabs >= 18) {
    return {
      ...ARCHETYPES[3],
      reason: `Managing ${openTabs} open tabs (${zombieCount} dormant zombies)`
    };
  }
  if (activeMins >= Number(rules.deepArchitectMinMinutes) && uniqueDomains <= Number(rules.deepArchitectMaxDomains)) {
    return {
      ...ARCHETYPES[1],
      reason: `${Math.round(activeMins)}m deep session across ${uniqueDomains} focused domains`
    };
  }
  if (uniqueDomains >= Number(rules.explorerMinDomains)) {
    return {
      ...ARCHETYPES[2],
      reason: `Explored ${uniqueDomains} distinct domains today`
    };
  }
  if (switches >= 28 && activeMins >= 30) {
    return {
      ...ARCHETYPES[5],
      reason: `${switches} rapid transitions across ${Math.round(activeMins)}m`
    };
  }
  return {
    ...ARCHETYPES[0],
    reason: `Calm footprint (${openTabs} tabs, ${uniqueDomains} domains)`
  };
}

export function evaluateMilestones(dayKey = "", settings = {}) {
  const m = settings.milestones || {};
  if (!m.enabled) return null;
  const parts = String(dayKey || "").split("-");
  if (parts.length !== 3) return null;
  const targetMmDd = `${parts[1]}-${parts[2]}`;

  const events = [];
  const checkDate = (isoStr, label, badge, themeHint, icon) => {
    if (!isoStr || typeof isoStr !== "string") return;
    const p = isoStr.split("-");
    if (p.length >= 3 && `${p[1]}-${p[2]}` === targetMmDd) {
      const yearNum = Number(p[0]);
      const currentYear = Number(parts[0]);
      const years = Number.isFinite(yearNum) && currentYear > yearNum ? currentYear - yearNum : null;
      events.push({ label, badge, themeHint, icon, years });
    }
  };

  checkDate(m.birthday, m.personName ? `${m.personName}'s Birthday` : "Birthday Celebration", "BIRTHDAY EDITION", "aurora-neon", "ð");
  checkDate(m.anniversary, "Special Anniversary", "ANNIVERSARY EDITION", "editorial-prism", "âš");
  if (Array.isArray(m.customDates)) {
    m.customDates.forEach((item) => {
      if (item && item.date && item.title) {
        checkDate(item.date, item.title, item.badge || "MILESTONE EDITION", "amber-forge", item.icon || "ð");
      }
    });
  }
  return events.length ? events[0] : null;
}

export function computeArchetypeCompatibility(archA = "THE MINIMALIST MONK", archB = "THE DEEP ARCHITECT") {
  if (archA === archB) {
    return {
      score: 94,
      headline: "Harmonic Resonance",
      note: `Dual ${archA} cadence creates effortless rhythmâremember to schedule a fresh spark break.`
    };
  }
  const pair = [archA, archB].sort().join(" :: ");
  const matrix = {
    "THE DEEP ARCHITECT :: THE MINIMALIST MONK": {
      score: 96,
      headline: "Zen Blueprint Mastery",
      note: "The Monk strips away every distraction while the Architect builds enduring systems."
    },
    "THE CURIOUS EXPLORER :: THE MINIMALIST MONK": {
      score: 86,
      headline: "Curated Horizon",
      note: "The Explorer gathers bright discoveries; the Monk distills only the signal worth keeping."
    },
    "THE MINIMALIST MONK :: THE TAB WRANGLER": {
      score: 82,
      headline: "Chaos Meets Calm",
      note: "High-volume tab triage balanced by serene single-tab clarity."
    },
    "THE DEEP ARCHITECT :: THE CURIOUS EXPLORER": {
      score: 90,
      headline: "Spark + Structure",
      note: "Wide research turns directly into shipped output."
    }
  };
  return matrix[pair] || {
    score: 85,
    headline: "Complementary Cadence",
    note: `${archA} pairs distinct pacing with ${archB} for balanced daily momentum.`
  };
}

export function getTimeOfDayContext(hour = new Date().getHours()) {
  const h = ((Number(hour) % 24) + 24) % 24;
  if (h >= 21 || h < 5) {
    return {
      period: "late-night",
      label: "Late Night",
      icon: "ð",
      isLateNight: true,
      alertnessTip: "Late-night hours (21:00â05:00) test alertnessâtake the Brain Energizer & Sleepiness Quiz or wind down if eyelids feel heavy.",
      activities: [
        "ð Take the 30s Late-Night Sleepiness & Brain Spark Quiz before starting another rabbit hole",
        "ð€ Vault dormant tabs into the Snooze Vault and set a calm wind-down cutoff",
        "ð Jot a 1-sentence capture note for tomorrow so your mind can let go cleanly"
      ]
    };
  }
  if (h >= 5 && h < 12) {
    return {
      period: "morning",
      label: "Morning",
      icon: "ð",
      isLateNight: false,
      alertnessTip: "Morning clarity is prime for your highest-leverage single task before inbox or tab sprawl begins.",
      activities: [
        "ð Lock onto 1 flagship morning block with minimal tabs open",
        "ð§­ Check your zodiac peak window and protect your first 60 focused minutes",
        "â Keep social/news feeds batched until your primary morning artifact moves forward"
      ]
    };
  }
  if (h >= 12 && h < 17) {
    return {
      period: "afternoon",
      label: "Afternoon",
      icon: "âïž",
      isLateNight: false,
      alertnessTip: "Afternoon dip check: watch for context-switch creep and run a brisk brain energizer if focus fades.",
      activities: [
        "â¡ Run a 25â45m focused sprint or test sharp focus with the Brain Energizer Quiz",
        "ð§¹ Snooze stale afternoon tabs before switching between build and research",
        "ð¿ Take a 3-minute posture/eye reset away from bright screens"
      ]
    };
  }
  return {
    period: "evening",
    label: "Evening",
    icon: "ð",
    isLateNight: false,
    alertnessTip: "Evening transition: consolidate wins in your Learning Log and trim open tabs toward a calm close.",
    activities: [
      "ð Review today's top domains, Focus/Calm scores, and EWMA tomorrow forecast",
      "âïž Log one key takeaway in the Studio Lab Learning Log",
      "ð Taper high-stimulation feeds as you approach your sleep target"
    ]
  };
}

export function generateBrainEnergizerQuiz(seedOffset = 0, hour = new Date().getHours()) {
  const ctx = getTimeOfDayContext(hour);
  const bank = [
    {
      id: "math-1",
      tag: "Mental Math",
      prompt: "Quick spark: What is (18 Ã 4) â 17?",
      options: ["55", "59", "61"],
      answer: "55",
      explain: "18 Ã 4 = 72, and 72 â 17 = 55."
    },
    {
      id: "seq-1",
      tag: "Pattern Logic",
      prompt: "Next in sequence: 3, 6, 12, 24, ?",
      options: ["36", "48", "54"],
      answer: "48",
      explain: "Each step doubles the previous value (24 Ã 2 = 48)."
    },
    {
      id: "ratio-1",
      tag: "Focus Ratio",
      prompt: "A 60-minute block has 45m deep work and 15m break. What % was deep work?",
      options: ["65%", "75%", "80%"],
      answer: "75%",
      explain: "45 / 60 = 0.75 = 75% deep work ratio."
    },
    {
      id: "logic-1",
      tag: "Clarity Check",
      prompt: "If you snooze 6 zombie tabs and close 4 more, how many tabs are cleared?",
      options: ["6", "8", "10"],
      answer: "10",
      explain: "6 snoozed + 4 closed = 10 tabs cleared from active clutter."
    },
    {
      id: "math-2",
      tag: "Sprint Arithmetic",
      prompt: "What is 145 + 88?",
      options: ["223", "233", "243"],
      answer: "233",
      explain: "145 + 80 = 225, plus 8 = 233."
    },
    {
      id: "seq-2",
      tag: "Cadence Series",
      prompt: "Complete the pattern: 5, 9, 17, 33, ?",
      options: ["57", "65", "66"],
      answer: "65",
      explain: "Each term is (previous Ã 2) â 1: (33 Ã 2) â 1 = 65."
    }
  ];
  const idx = Math.abs(Number(seedOffset || 0) + Number(hour || 0)) % bank.length;
  return {
    ...bank[idx],
    timeContext: ctx
  };
}

export function buildPersonalGuideSummary({
  dayData = {},
  context = {},
  settings = {},
  intelligence = {},
  zodiac = {},
  hour = new Date().getHours()
}) {
  const profile = { ...DEFAULT_PERSONAL_PROFILE, ...(settings.personalProfile || {}) };
  const timeCtx = getTimeOfDayContext(hour);
  const mins = Math.max(0, Math.round(Number(dayData.activeMs || 0) / 60000));
  const openTabs = Number(context.openTabs || 0);
  const zombies = Number(context.zombieCount || 0);
  const focus = Number(intelligence.focusIndex ?? 85);
  const calm = Number(intelligence.calmIndex ?? 90);
  const forecast = Number(intelligence.forecastScore ?? 88);
  const topDomain = intelligence.siteEntries?.[0]?.[0] || "your primary workspace";
  const namePrefix = profile.displayName ? `${profile.displayName}, ` : "";
  const goalClause = profile.focusGoal ? ` toward "${profile.focusGoal}"` : "";

  let nextMove = `Protect a focused block around ${zodiac.window || "10:00â12:00"} on ${topDomain}${goalClause}.`;
  if (timeCtx.isLateNight && (focus < 65 || zombies > 0)) {
    nextMove = `${namePrefix}it is ${timeCtx.label} (${String(hour).padStart(2, "0")}:00). Run the quick alertness quiz, vault ${zombies} dormant tab(s), or wrap up for rest.`;
  } else if (zombies > 0) {
    nextMove = `${namePrefix}you have ${zombies} dormant zombie tab(s) and ${openTabs} open tabs. Snooze them to keep Calm (${calm}/100) high${goalClause}.`;
  } else if (mins < 30) {
    nextMove = `${namePrefix}${mins}m logged so far today. Start one 25â50m single-domain block${goalClause} to lift tomorrow's EWMA forecast (${forecast}/100).`;
  }

  return {
    namePrefix,
    profile,
    timeContext: timeCtx,
    nextMove,
    activities: timeCtx.activities,
    predictionSummary: `EWMA Tomorrow Forecast ${forecast}/100 Â· Focus ${focus}/100 Â· Calm ${calm}/100 Â· ${zodiac.glyph || "â"} ${zodiac.name || "Virgo"} (${zodiac.window || "08:30â10:30"})`
  };
}

export function buildCharacterConversationFeed({
  dayData = {},
  context = {},
  settings = {},
  intelligence = {},
  zodiac = {}
}) {
  const mode = settings.dialogueMode || "zen-sage";
  const profile = { ...DEFAULT_PERSONAL_PROFILE, ...(settings.personalProfile || {}) };
  const timeCtx = getTimeOfDayContext(new Date().getHours());
  const mins = Math.max(0, Math.round(Number(dayData.activeMs || 0) / 60000));
  const openTabs = Number(context.openTabs || 0);
  const zombies = Number(context.zombieCount || 0);
  const switches = Number(dayData.switches || 0);
  const focus = Number(intelligence.focusIndex ?? 85);
  const calm = Number(intelligence.calmIndex ?? 90);
  const forecast = Number(intelligence.forecastScore ?? 88);
  const peakStr = `${String(intelligence.peakHour ?? 10).padStart(2, "0")}:00`;
  const topDomain = intelligence.siteEntries?.[0]?.[0] || "your primary workspace";
  const zSign = zodiac.name || "Virgo";
  const zGlyph = zodiac.glyph || "â";
  const burnoutRisk = Math.max(4, Math.min(92, Math.round(switches * 1.4 + openTabs * 2.2 - calm * 0.45)));
  const flowVelocity = Math.max(12, Math.min(99, Math.round(focus * 0.65 + calm * 0.35)));
  const who = profile.displayName ? `${profile.displayName} (${profile.role || "Explorer"})` : (profile.role || "you");
  const goalLine = profile.focusGoal ? ` Active goal: "${profile.focusGoal}".` : "";

  const linesByMode = {
    "zen-sage": [
      {
        role: "Speech Bubble",
        text: openTabs <= 5 && zombies === 0
          ? `${timeCtx.icon} ${timeCtx.label} stillness for ${who}: ${openTabs} open tabs and zero zombies.${goalLine}`
          : `${timeCtx.icon} ${timeCtx.label} notice for ${who}: ${openTabs} tabs and ${zombies} zombies. Breathe once, vault the noise, and return to stillness.${goalLine}`
      },
      {
        role: "Personal Guide",
        text: `${timeCtx.activities[0]} Â· Protect your ${peakStr} peak window and ${zSign} window (${zodiac.window || "09:00â11:00"}).`
      },
      {
        role: "Intelligence Prediction",
        text: `Flow Velocity sits at ${flowVelocity}/100 with Burnout Risk at ${burnoutRisk}%. Tomorrow's EWMA trajectory points to ${forecast}/100.`
      },
      {
        role: "Cosmic & Wit Note",
        text: `${zGlyph} ${zSign} (${zodiac.element || "Earth"}) favors quiet precision during ${timeCtx.label.toLowerCase()}. Even a singing bowl knows when to stop ringing.`
      }
    ],
    "witty-roast": [
      {
        role: "Speech Bubble",
        text: zombies > 0
          ? `Hey ${who}, ${zombies} zombie tabs are haunting your ${timeCtx.label.toLowerCase()} browser like ghosts at a midnight tea party. Banish them?`
          : `Zero zombie tabs for ${who} in ${timeCtx.label.toLowerCase()}?! Either pure Monk discipline or a dramatic tab purge.`
      },
      {
        role: "Humorous Reality Check",
        text: `You logged ${mins}m active time and ${switches} tab switches today.${goalLine} Most "just checking one quick thing" tabs stay open way longer than promised.`
      },
      {
        role: "Prediction & Guide",
        text: `Prediction: opening 12 more tabs on ${topDomain} during ${timeCtx.label.toLowerCase()} raises clutter fast. Forecast score: ${forecast}/100.`
      },
      {
        role: "Cosmic Punchline",
        text: `${zGlyph} ${zSign} says your stars align around ${peakStr}âright after your coffee decides to actually kick in.`
      }
    ],
    "oracle-seer": [
      {
        role: "Speech Bubble",
        text: `The astral ledger shimmers with ${zGlyph} ${zSign} currents (${zodiac.element || "Earth"}) this ${timeCtx.label.toLowerCase()} for ${who}. Calm reads ${calm}/100.`
      },
      {
        role: "Horoscope Prediction",
        text: `Horoscope Forecast: Between ${zodiac.window || "10:00â12:00"}, align your sharpest gaze with ${topDomain}${goalLine}`
      },
      {
        role: "Intelligence Divination",
        text: `Tomorrow's EWMA oracle foresees a ${forecast}/100 clarity index, with a ${burnoutRisk}% strain ripple if switches climb past ${switches + 10}.`
      },
      {
        role: "Personal Guide",
        text: `${timeCtx.alertnessTip}`
      }
    ],
    "tactical-coach": [
      {
        role: "Speech Bubble",
        text: `${timeCtx.icon} ${timeCtx.label} tactical readout for ${who}: Focus ${focus}/100, Calm ${calm}/100, active ${mins}m.${goalLine}`
      },
      {
        role: "Actionable Guide",
        text: `1) Vault dormant tabs. 2) ${timeCtx.activities[0].replace(/^[^\s]+\s/, "")}. 3) Log a takeaway in Lab.`
      },
      {
        role: "Predictive Telemetry",
        text: `EWMA forecast projects ${forecast}/100 tomorrow; cutting switches by 20% can ease Burnout Risk toward ${Math.max(5, burnoutRisk - 10)}%.`
      },
      {
        role: "Field Note",
        text: `Peak output window is ${peakStr} Â· ${zGlyph} ${zSign} window ${zodiac.window || "09:00â11:00"}.`
      }
    ],
    "intel-analyst": [
      {
        role: "Speech Bubble",
        text: `Local telemetry (${timeCtx.label}): ${mins}m active across ${intelligence.uniqueDomains || 0} domains Â· Hop-chain ${intelligence.hopChain || 1} Â· Calm ${calm}/100.`
      },
      {
        role: "Predictive Model",
        text: `EWMA smoothing yields ${forecast}/100 tomorrow forecast, Flow Velocity ${flowVelocity}/100, and Strain/Burnout Risk ${burnoutRisk}%.`
      },
      {
        role: "Personal Guide",
        text: `Top domain: ${topDomain} Â· Peak: ${peakStr}${profile.focusGoal ? ` Â· Goal: ${profile.focusGoal}` : ""}. ${timeCtx.alertnessTip}`
      },
      {
        role: "Zodiac & Milestone Sync",
        text: `${zGlyph} ${zSign} (${zodiac.window || "08:30â10:30"})${intelligence.milestone ? ` Â· Milestone: ${intelligence.milestone.label}` : " Â· 100% local chrome.storage.local"}.`
      }
    ]
  };

  const activeFeed = linesByMode[mode] || linesByMode["zen-sage"];
  return {
    mode,
    burnoutRisk,
    flowVelocity,
    timeContext: timeCtx,
    bubbleText: activeFeed[0].text,
    entries: activeFeed
  };
}

export function computeLocalIntelligence(dayData = {}, context = {}, settings = {}) {
  const activeMs = Number(dayData.activeMs || 0);
  const hourlyMs = Array.isArray(dayData.hourlyMs) && dayData.hourlyMs.length === 24
    ? dayData.hourlyMs.map((n) => Number(n || 0))
    : new Array(24).fill(0);
  const sites = dayData.sites && typeof dayData.sites === "object" ? dayData.sites : {};
  const siteEntries = Object.entries(sites).sort((a, b) => b[1] - a[1]);
  const uniqueDomains = siteEntries.length;
  const switches = Number(dayData.switches || 0);
  const rescuedCount = Number(dayData.rescuedCount || 0);
  const openTabs = Number(context.openTabs || 0);
  const zombieCount = Number(context.zombieCount || 0);

  const nightMs = hourlyMs.slice(21, 24).reduce((a, b) => a + b, 0) + hourlyMs.slice(0, 5).reduce((a, b) => a + b, 0);
  const nightRatio = activeMs > 0 ? nightMs / activeMs : 0;

  let peakHour = 10;
  let peakVal = -1;
  hourlyMs.forEach((v, idx) => {
    if (v > peakVal) {
      peakVal = v;
      peakHour = idx;
    }
  });

  const activeMins = activeMs / 60000;
  const switchPenalty = activeMins > 0 ? Math.min(35, (switches / Math.max(1, activeMins / 10)) * 4.5) : 0;
  const zombiePenalty = Math.min(20, zombieCount * 2.5);
  const depthBonus = Math.min(25, activeMins * 0.22);
  const rescueBonus = Math.min(12, rescuedCount * 3);
  const focusIndex = Math.max(12, Math.min(99, Math.round(62 + depthBonus + rescueBonus - switchPenalty - zombiePenalty)));

  const calmIndex = Math.max(10, Math.min(99, Math.round(100 - openTabs * 2.4 - zombieCount * 5 - switches * 0.7 + rescueBonus)));
  const burnoutRisk = Math.max(4, Math.min(92, Math.round(switches * 1.4 + openTabs * 2.2 - calmIndex * 0.45)));
  const hopChain = Math.max(1, Math.min(18, Math.round(uniqueDomains * 0.65 + switches * 0.12)));

  const categories = {};
  siteEntries.forEach(([dom, ms]) => {
    const cat = classifyDomainCategory(dom);
    categories[cat] = (categories[cat] || 0) + Number(ms || 0);
  });

  const archetype = evaluateArchetype(
    { activeMs, uniqueDomains, openTabs, zombieCount, nightRatio, switches },
    settings
  );

  const milestone = evaluateMilestones(dayData.dayKey, settings);

  const historyScores = Array.isArray(context.recentFocusScores) && context.recentFocusScores.length
    ? context.recentFocusScores
    : [focusIndex];
  let ewma = historyScores[0];
  for (let i = 1; i < historyScores.length; i += 1) {
    ewma = 0.42 * historyScores[i] + 0.58 * ewma;
  }
  const forecastScore = Math.max(20, Math.min(99, Math.round(ewma + (calmIndex >= 75 ? 3 : 0))));

  const quotes = [
    { text: "Simplicity is about subtracting the obvious and adding the meaningful.", author: "John Maeda" },
    { text: "Where attention goes, energy flows.", author: "James Redfield" },
    { text: "Silence the noise of twenty open tabs, and one clear thought becomes unstoppable.", author: "DayWrap Zen Ledger" },
    { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
    { text: "The ability to simplify means to eliminate the unnecessary so that the necessary may speak.", author: "Hans Hofmann" },
    { text: "A calm mind sees clearly; a crowded browser only sees forty-seven 'maybe later's.", author: "DayWrap Monk Notes" },
    { text: "Finish one real thing before opening another tab promising enlightenment.", author: "DayWrap Field Guide" }
  ];
  const dayHash = String(dayData.dayKey || "2026-12-14").split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const quote = milestone
    ? { text: `Celebrating ${milestone.label} â every focused day writes a brighter chapter.`, author: "DayWrap Milestone Edition" }
    : quotes[dayHash % quotes.length];

  const wittyLines = [
    `Your tabs aren't hoarding themselvesâ${openTabs} open tabs and ${uniqueDomains} domains later, you're running a boutique browser library.`,
    `${Math.round(activeMins)}m of active screen time and Peak Hour ${String(peakHour).padStart(2, "0")}:00: proof that curiosity rarely checks its watch.`,
    `Calm Index ${calmIndex}/100, Focus ${focusIndex}/100âeven a calm monk respects a well-timed stretch and water break.`,
    `Hop chain at ${hopChain} across ${uniqueDomains} domains: you started with one question and politely toured the neighborhood.`
  ];
  const profileName = settings.personalProfile?.displayName ? `${settings.personalProfile.displayName} Â· ` : "";
  const oneLiner = milestone
    ? `${milestone.icon} ${milestone.badge}: ${milestone.label}${milestone.years ? ` (${milestone.years} yrs)` : ""}!`
    : archetype.id === "THE MINIMALIST MONK"
      ? `${profileName}Zen mastery: ${openTabs} open tabs, ${calmIndex}/100 Calm Indexâzero tab hoarding.`
      : `${profileName}${wittyLines[dayHash % wittyLines.length]}`;

  const chapters = [
    "CHAPTER I Â· CLEAR HORIZON",
    "CHAPTER II Â· CURIOUS PATHFINDER",
    "CHAPTER III Â· STEADY ARCHITECT",
    "CHAPTER IV Â· GOLDEN EVENING"
  ];
  const storyArcChapter = chapters[dayHash % chapters.length];
  const focusVsRabbitHoleXray =
    hopChain >= 6 && uniqueDomains >= 5
      ? `Curiosity trail (${hopChain} hops across ${uniqueDomains} domains): intentional explorationâcap at 2 more branches before locking in.`
      : focusIndex >= 70
        ? `Deep-focus momentum (${focusIndex}/100 focus vs. ${burnoutRisk}% strain): steady foreground rhythm with low tab friction.`
        : `Gentle pacing (${calmIndex}/100 calm Â· ${openTabs} open tabs): a short breather or tab sanctuary reset keeps flow light.`;
  const timeCapsuleNote = `7-day baseline ready Â· EWMA trajectory ${forecastScore}/100 Â· Plot twist unlocked: ${chapters[(dayHash + 1) % chapters.length].split("Â·")[1].trim()}.`;

  const surprises = [
    "ðª· Zen Breath Bonus: Closing 3+ tabs in a single session boosted your Calm Index.",
    "â¡ Peak Window Lock: Your top 60-minute block accounted for over 40% of today's focus.",
    "ð§­ Clean Trail: Zero circular tab loops detected during your primary focus hour.",
    "âš Milestone Aura: Special personal dates automatically unlock celebratory card frames."
  ];
  const surprise = surprises[dayHash % surprises.length];

  const zodiac = ZODIAC_SIGNS.find((z) => z.id === (settings.zodiacSign || "virgo")) || ZODIAC_SIGNS[5];
  const partialIntel = {
    focusIndex,
    calmIndex,
    hopChain,
    peakHour,
    nightRatioPct: Math.round(nightRatio * 100),
    uniqueDomains,
    siteEntries,
    categories,
    archetype,
    milestone,
    forecastScore,
    quote,
    oneLiner,
    surprise,
    storyArcChapter,
    focusVsRabbitHoleXray,
    timeCapsuleNote
  };

  const conversationFeed = buildCharacterConversationFeed({
    dayData,
    context: { ...context, openTabs, zombieCount },
    settings,
    intelligence: partialIntel,
    zodiac
  });

  const personalGuide = buildPersonalGuideSummary({
    dayData,
    context: { ...context, openTabs, zombieCount },
    settings,
    intelligence: partialIntel,
    zodiac
  });

  return {
    ...partialIntel,
    burnoutRisk: conversationFeed.burnoutRisk,
    flowVelocity: conversationFeed.flowVelocity,
    timeContext: conversationFeed.timeContext,
    personalGuide,
    conversationFeed
  };
}

export function buildSocialShareCaption({ dayKey = "", dayData = {}, intelligence = {}, hideSites = false } = {}) {
  const mins = Math.max(0, Math.round(Number(dayData.activeMs || 0) / 60000));
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  const timeStr = hrs > 0 ? `${hrs}h ${rem}m` : `${rem}m`;
  const arch = intelligence.archetype?.id || "THE MINIMALIST MONK";
  const focus = intelligence.focusIndex ?? 85;
  const calm = intelligence.calmIndex ?? 90;
  const forecast = intelligence.forecastScore ?? 88;
  const topSite = !hideSites && Array.isArray(intelligence.siteEntries) && intelligence.siteEntries[0]
    ? ` Â· Top: ${intelligence.siteEntries[0][0]}`
    : "";
  const milestoneLine = intelligence.milestone ? `
${intelligence.milestone.icon} ${intelligence.milestone.label}` : "";
  return `DayWrap v10.0.1 (${dayKey || "Today"}) â ${arch}
â± ${timeStr} focus Â· ð¯ ${focus}/100 Focus Â· ðª· ${calm}/100 Calm Â· ð® ${forecast}/100 EWMA${topSite}${milestoneLine}
#DayWrap #FocusFlow #DigitalMinimalism`;
}

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function exportFullStateAsXml(vaultState = {}) {
  const serialized = JSON.stringify(vaultState || {});
  const exportedAt = new Date().toISOString();
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<DayWrapVaultBackup version="8.0.0" exportedAt="${escapeXml(exportedAt)}">`,
    `  <SchemaVersion>8.0.0</SchemaVersion>`,
    `  <ExportedAt>${escapeXml(exportedAt)}</ExportedAt>`,
    `  <PayloadJson><![CDATA[${serialized.replace(/\]\]>/g, "]]]]><![CDATA[>")}]]></PayloadJson>`,
    `</DayWrapVaultBackup>`
  ].join("");
}

export function parseFullStateFromXml(xmlText = "") {
  const raw = String(xmlText || "").trim();
  const cdataMatch = raw.match(/<PayloadJson>\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*<\/PayloadJson>/i);
  if (cdataMatch) {
    const restored = cdataMatch[1].replace(/\]\]><!\[CDATA\[/g, "]]>");
    return JSON.parse(restored);
  }
  const tagMatch = raw.match(/<PayloadJson>([\s\S]*?)<\/PayloadJson>/i);
  if (tagMatch) {
    const unescaped = tagMatch[1]
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, "&");
    return JSON.parse(unescaped);
  }
  throw new Error("Invalid DayWrap XML backup format");
}
