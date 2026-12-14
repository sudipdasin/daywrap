import {
  THEMES,
  ARCHETYPES,
  DIALOGUE_MODES,
  ZODIAC_SIGNS,
  DEFAULT_CARD_BLOCKS,
  computeArchetypeCompatibility,
  generateBrainEnergizerQuiz,
  buildSocialShareCaption,
  exportFullStateAsXml,
  parseFullStateFromXml
} from "./intelligence_engine.js";

const NARRATION_DWELL_MS = 5000;

let appState = null;
let dragSourceIdx = null;
let liveTelemetryTick = 0;
let bubbleIndex = 0;
let narrationPaused = false;
let dwellElapsedMs = 0;
let quizSeedOffset = 0;
let quizAnswered = false;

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

function playChime(enabled = true) {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(792, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.29);
  } catch {}
}

function launchConfetti(enabled = true) {
  if (!enabled) return;
  const canvas = document.getElementById("fx-confetti");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#22d3ee", "#a3e635", "#f59e0b", "#f472b6", "#38bdf8"];
  const pieces = Array.from({ length: 46 }, () => ({
    x: canvas.width * 0.5 + (Math.random() - 0.5) * 140,
    y: canvas.height * 0.35,
    vx: (Math.random() - 0.5) * 7.5,
    vy: -Math.random() * 6 - 2,
    size: 4 + Math.random() * 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 58
  }));
  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    pieces.forEach((p) => {
      if (p.life <= 0) return;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.life -= 1;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
    });
    if (alive) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(step);
}

function applyTheme(themeId) {
  const t = THEMES.find((item) => item.id === themeId) || THEMES[0];
  document.documentElement.setAttribute("data-theme", t.id);
  const root = document.documentElement.style;
  root.setProperty("--bg", t.bg);
  root.setProperty("--card", t.card);
  root.setProperty("--text", t.text);
  root.setProperty("--muted", t.muted);
  root.setProperty("--accent", t.accent);
  root.setProperty("--accent2", t.accent2);
}

function applyOrientation(orientation = "portrait") {
  const mode = orientation === "landscape" ? "landscape" : "portrait";
  document.documentElement.setAttribute("data-orientation", mode);
  document.body.setAttribute("data-orientation", mode);
  const icon = document.getElementById("orientation-icon");
  if (icon) {
    icon.replaceChildren();
    const ns = "http://www.w3.org/2000/svg";
    const rect = document.createElementNS(ns, "rect");
    if (mode === "landscape") {
      rect.setAttribute("x", "3");
      rect.setAttribute("y", "6");
      rect.setAttribute("width", "18");
      rect.setAttribute("height", "12");
      rect.setAttribute("rx", "2.5");
    } else {
      rect.setAttribute("x", "6");
      rect.setAttribute("y", "3");
      rect.setAttribute("width", "12");
      rect.setAttribute("height", "18");
      rect.setAttribute("rx", "2.5");
    }
    icon.appendChild(rect);
  }
}

/**
 * Expressive Living 2D/3D Layered Vector Character Stage
 * Features facial expression states (calm, focused, alert/late-night, witty),
 * dynamic body sway/breathing/arm motion, sacred orbits, and levitating lotus.
 */
let rafHandle = null;
let lastRafTs = 0;
let animClockSec = 0;
let fxParticles = [];
let lastFxTheme = "";

function ensureFxParticles(width, height, themeId) {
  if (!fxParticles.length || lastFxTheme !== themeId) {
    lastFxTheme = themeId;
    fxParticles = Array.from({ length: 28 }, (_, idx) => ({
      x: Math.random() * Math.max(100, width),
      y: Math.random() * Math.max(120, height),
      r: 1.1 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.2 - Math.random() * 0.45,
      phase: idx * 0.65,
      twinkleSpeed: 1.2 + Math.random() * 1.8,
      alt: idx % 2 === 1
    }));
  }
}

function renderFxParticlesFrame(dtSec) {
  const canvas = document.getElementById("fx-particles");
  if (!canvas) return;
  const enabled = Boolean(appState?.settings?.particlesEnabled);
  const w = canvas.width = window.innerWidth || 450;
  const h = canvas.height = window.innerHeight || 620;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (!enabled) {
    ctx.clearRect(0, 0, w, h);
    return;
  }

  const themeId = appState?.settings?.theme || "aurora-neon";
  ensureFxParticles(w, h, themeId);

  const rootStyle = getComputedStyle(document.documentElement);
  const accent = (rootStyle.getPropertyValue("--accent") || "#22d3ee").trim();
  const accent2 = (rootStyle.getPropertyValue("--accent2") || "#a3e635").trim();

  ctx.clearRect(0, 0, w, h);
  for (const p of fxParticles) {
    p.phase += dtSec * p.twinkleSpeed;
    p.x += p.vx * (dtSec * 60) + Math.sin(p.phase * 0.45) * 0.14;
    p.y += p.vy * (dtSec * 60);
    if (p.y < -10) {
      p.y = h + 8;
      p.x = Math.random() * w;
    }
    if (p.x < -10) p.x = w + 8;
    if (p.x > w + 10) p.x = -8;

    const alpha = 0.14 + 0.25 * (0.5 + 0.5 * Math.sin(p.phase));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.alt ? accent2 : accent;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderLivingVectorCharacter(data) {
  const mount = document.getElementById("vector-character-mount");
  if (!mount) return;
  const intel = data.intelligence || {};
  const calm = Number(intel.calmIndex ?? 90);
  const milestone = intel.milestone;

  const t = animClockSec;
  const breath = Math.sin(t * 2.0);
  const bodyBobY = breath * 2.6;
  const headTilt = Math.sin(t * 1.35) * 2.8;
  const headNodY = Math.cos(t * 2.7) * 1.1;
  const leftArmRot = -8 + Math.sin(t * 2.2) * 8;
  const rightArmRot = 6 - Math.sin(t * 2.2 + 0.8) * 6;
  const sashSwing = Math.sin(t * 2.4) * 2.2;
  const legBreathScaleX = 1 + breath * 0.015;

  const ns = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, text = null) => {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (text !== null && text !== undefined) {
      node.textContent = String(text);
    }
    return node;
  };

  const svg = el("svg", {
    viewBox: "0 0 320 206",
    width: "100%",
    height: "100%",
    preserveAspectRatio: "xMidYMid meet"
  });

  const defs = el("defs");

  const auraGrad = el("radialGradient", { id: "monkAuraGrad", cx: "50%", cy: "50%", r: "54%" });
  auraGrad.append(
    el("stop", { offset: "0%", "stop-color": "var(--accent)", "stop-opacity": "0.34" }),
    el("stop", { offset: "65%", "stop-color": "var(--accent2)", "stop-opacity": "0.12" }),
    el("stop", { offset: "100%", "stop-color": "var(--accent)", "stop-opacity": "0" })
  );

  const robeGrad = el("linearGradient", { id: "monkRobeGrad", x1: "15%", y1: "0%", x2: "85%", y2: "100%" });
  robeGrad.append(
    el("stop", { offset: "0%", "stop-color": "#fbbf24" }),
    el("stop", { offset: "58%", "stop-color": "#f59e0b" }),
    el("stop", { offset: "100%", "stop-color": "#b45309" })
  );

  const sashGrad = el("linearGradient", { id: "monkSashGrad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  sashGrad.append(
    el("stop", { offset: "0%", "stop-color": "#fb923c" }),
    el("stop", { offset: "100%", "stop-color": "#c2410c" })
  );

  const skinGrad = el("radialGradient", { id: "monkSkinGrad", cx: "40%", cy: "30%", r: "68%" });
  skinGrad.append(
    el("stop", { offset: "0%", "stop-color": "#fff7ed" }),
    el("stop", { offset: "65%", "stop-color": "#fde6c4" }),
    el("stop", { offset: "100%", "stop-color": "#e5b887" })
  );

  const lensGrad = el("linearGradient", { id: "monkLensGrad", x1: "0%", y1: "0%", x2: "100%", y2: "100%" });
  lensGrad.append(
    el("stop", { offset: "0%", "stop-color": "#ffffff", "stop-opacity": "0.35" }),
    el("stop", { offset: "100%", "stop-color": "var(--accent)", "stop-opacity": "0.08" })
  );

  defs.append(auraGrad, robeGrad, sashGrad, skinGrad, lensGrad);
  svg.appendChild(defs);

  // Soft backdrop aura & subtle ring (no stick!)
  const auraScale = 0.97 + breath * 0.03;
  svg.append(
    el("ellipse", { cx: "160", cy: "188", rx: "66", ry: "8", fill: "#000000", opacity: "0.28" }),
    el("g", {
      transform: `translate(160 104) scale(${auraScale.toFixed(3)}) translate(-160 -104)`
    }, [
      el("circle", { cx: "160", cy: "104", r: String(56 + Math.round(calm * 0.06)), fill: "url(#monkAuraGrad)" }),
      el("circle", {
        cx: "160",
        cy: "104",
        r: "52",
        fill: "none",
        stroke: "var(--accent)",
        "stroke-width": "0.9",
        "stroke-dasharray": "4 5",
        opacity: "0.35"
      })
    ])
  );

  // Full-body sitting young monk group
  const fullBody = el("g", {
    transform: `translate(0 ${bodyBobY.toFixed(2)})`
  });

  if (milestone && milestone.icon) {
    fullBody.appendChild(
      el("text", { x: "160", y: "16", "text-anchor": "middle", "font-size": "12" }, milestone.icon)
    );
  }

  // Sitting folded legs / cushion base at bottom (y ~ 154..186)
  const legsGroup = el("g", {
    transform: `translate(160 170) scale(${legBreathScaleX.toFixed(3)} 1) translate(-160 -170)`
  });
  legsGroup.append(
    el("ellipse", { cx: "160", cy: "176", rx: "56", ry: "11", fill: "#92400e", opacity: "0.42" }),
    el("path", {
      d: "M114 162 Q136 154 160 165 Q184 154 206 162 Q198 178 160 179 Q122 178 114 162 Z",
      fill: "url(#monkRobeGrad)",
      stroke: "#fef3c7",
      "stroke-opacity": "0.35",
      "stroke-width": "1"
    }),
    // Folded cloth slippers / sitting knees
    el("ellipse", { cx: "136", cy: "173", rx: "14", ry: "7.5", fill: "#fde6c4", stroke: "#b45309", "stroke-width": "0.9" }),
    el("ellipse", { cx: "184", cy: "173", rx: "14", ry: "7.5", fill: "#fde6c4", stroke: "#b45309", "stroke-width": "0.9" })
  );
  fullBody.appendChild(legsGroup);

  // Seated Robe Torso & V-Neck Collar
  fullBody.append(
    el("path", {
      d: "M130 98 C124 118, 118 142, 122 162 C142 169, 178 169, 198 162 C202 142, 196 118, 190 98 C176 89, 144 89, 130 98 Z",
      fill: "url(#monkRobeGrad)",
      stroke: "#fef3c7",
      "stroke-opacity": "0.38",
      "stroke-width": "1.1"
    }),
    // V-neck robe overlap
    el("path", {
      d: "M146 93 L160 116 L174 93",
      fill: "none",
      stroke: "#fef3c7",
      "stroke-opacity": "0.72",
      "stroke-width": "2.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    }),
    el("path", {
      d: "M149 94 L160 118 L171 94",
      fill: "none",
      stroke: "#92400e",
      "stroke-opacity": "0.45",
      "stroke-width": "1.3"
    })
  );

  // Left arm & hand (gentle open welcoming wave/gesture)
  const leftArm = el("g", {
    transform: `translate(131 103) rotate(${leftArmRot.toFixed(2)}) translate(-131 -103)`
  });
  leftArm.append(
    el("path", {
      d: "M131 103 L106 116 L112 132 L135 122 Z",
      fill: "url(#monkRobeGrad)",
      stroke: "#fef3c7",
      "stroke-opacity": "0.28",
      "stroke-width": "0.9"
    }),
    el("circle", { cx: "106", cy: "125", r: "5.2", fill: "url(#monkSkinGrad)" }),
    el("circle", { cx: "101.5", cy: "123", r: "1.5", fill: "url(#monkSkinGrad)" }),
    el("circle", { cx: "101", cy: "126.5", r: "1.5", fill: "url(#monkSkinGrad)" }),
    el("circle", { cx: "102.5", cy: "130", r: "1.5", fill: "url(#monkSkinGrad)" })
  );
  fullBody.appendChild(leftArm);

  // Right arm & hand resting calmly by robe side (no stick!)
  const rightArm = el("g", {
    transform: `translate(189 103) rotate(${rightArmRot.toFixed(2)}) translate(-189 -103)`
  });
  rightArm.append(
    el("path", {
      d: "M189 103 L214 116 L208 132 L185 122 Z",
      fill: "url(#monkRobeGrad)",
      stroke: "#fef3c7",
      "stroke-opacity": "0.28",
      "stroke-width": "0.9"
    }),
    el("circle", { cx: "213", cy: "126", r: "5", fill: "url(#monkSkinGrad)" })
  );
  fullBody.appendChild(rightArm);

  // Tied Sash Belt & Swaying Knot Ribbon
  const sashGroup = el("g", {
    transform: `translate(154 134) rotate(${sashSwing.toFixed(2)}) translate(-154 -134)`
  });
  sashGroup.append(
    el("rect", { x: "125", y: "128", width: "70", height: "11", rx: "5", fill: "url(#monkSashGrad)" }),
    el("rect", { x: "145", y: "126", width: "16", height: "15", rx: "4", fill: "#ea580c", stroke: "#fed7aa", "stroke-width": "0.8" }),
    el("path", {
      d: "M148 139 L137 156 L145 159 L153 141 Z",
      fill: "url(#monkSashGrad)"
    }),
    el("path", {
      d: "M156 140 L153 158 L161 159 L161 141 Z",
      fill: "#c2410c"
    })
  );
  fullBody.appendChild(sashGroup);

  // Cute Round Head, Ears, Round Glasses, Cheerful Calm Eyes & Rosy Cheeks
  const headGroup = el("g", {
    transform: `translate(160 ${(58 + headNodY).toFixed(2)}) rotate(${headTilt.toFixed(2)}) translate(-160 -58)`
  });

  // Ears
  headGroup.append(
    el("ellipse", { cx: "125.5", cy: "60", rx: "5.2", ry: "8.2", fill: "url(#monkSkinGrad)", stroke: "#d9a773", "stroke-width": "0.8" }),
    el("ellipse", { cx: "126.5", cy: "60", rx: "2.3", ry: "4.5", fill: "#e5b887" }),
    el("ellipse", { cx: "194.5", cy: "60", rx: "5.2", ry: "8.2", fill: "url(#monkSkinGrad)", stroke: "#d9a773", "stroke-width": "0.8" }),
    el("ellipse", { cx: "193.5", cy: "60", rx: "2.3", ry: "4.5", fill: "#e5b887" }),
    // Smooth rounded head
    el("ellipse", { cx: "160", cy: "58", rx: "35", ry: "36.5", fill: "url(#monkSkinGrad)" }),
    // Soft highlight on crown & rosy cheeks
    el("ellipse", { cx: "147", cy: "34", rx: "11", ry: "5", fill: "#ffffff", opacity: "0.35" }),
    el("ellipse", { cx: "139", cy: "64", rx: "6.5", ry: "3.6", fill: "#fb7185", opacity: "0.28" }),
    el("ellipse", { cx: "181", cy: "64", rx: "6.5", ry: "3.6", fill: "#fb7185", opacity: "0.28" }),
    // Gentle brows
    el("path", { d: "M141 44 Q146 41.5 151 44", fill: "none", stroke: "#5c3a21", "stroke-width": "1.5", "stroke-linecap": "round" }),
    el("path", { d: "M169 44 Q174 41.5 179 44", fill: "none", stroke: "#5c3a21", "stroke-width": "1.5", "stroke-linecap": "round" })
  );

  // Happy curved eyes (with periodic blink) + cute nose + polite smile
  const blinkPhase = t % 4.2;
  const isBlinking = blinkPhase > 4.02;
  if (isBlinking) {
    headGroup.append(
      el("line", { x1: "141", y1: "55", x2: "151", y2: "55", stroke: "#291d14", "stroke-width": "2.2", "stroke-linecap": "round" }),
      el("line", { x1: "169", y1: "55", x2: "179", y2: "55", stroke: "#291d14", "stroke-width": "2.2", "stroke-linecap": "round" })
    );
  } else {
    headGroup.append(
      el("path", { d: "M141 56.5 Q146 50.5 151 56.5", fill: "none", stroke: "#291d14", "stroke-width": "2.3", "stroke-linecap": "round" }),
      el("path", { d: "M169 56.5 Q174 50.5 179 56.5", fill: "none", stroke: "#291d14", "stroke-width": "2.3", "stroke-linecap": "round" })
    );
  }

  headGroup.append(
    // Cute rounded nose
    el("ellipse", { cx: "160", cy: "60", rx: "2.8", ry: "2.2", fill: "#e2ae7d" }),
    // Polite gentle smile
    el("path", { d: "M155.5 66.5 Q160 70.5 164.5 66.5", fill: "none", stroke: "#7c2d12", "stroke-width": "2", "stroke-linecap": "round" }),
    // Iconic big round glasses
    el("circle", { cx: "145.5", cy: "55.5", r: "12.5", fill: "url(#monkLensGrad)", stroke: "#1f2937", "stroke-width": "2.4" }),
    el("circle", { cx: "174.5", cy: "55.5", r: "12.5", fill: "url(#monkLensGrad)", stroke: "#1f2937", "stroke-width": "2.4" }),
    el("path", { d: "M158 55.5 Q160 53.8 162 55.5", fill: "none", stroke: "#1f2937", "stroke-width": "2.2", "stroke-linecap": "round" }),
    el("line", { x1: "126", y1: "55.5", x2: "133", y2: "55.5", stroke: "#1f2937", "stroke-width": "2.1", "stroke-linecap": "round" }),
    el("line", { x1: "187", y1: "55.5", x2: "194", y2: "55.5", stroke: "#1f2937", "stroke-width": "2.1", "stroke-linecap": "round" })
  );

  fullBody.appendChild(headGroup);
  svg.appendChild(fullBody);
  mount.replaceChildren(svg);
}

function startLiveAnimationEngine() {
  if (rafHandle) cancelAnimationFrame(rafHandle);
  lastRafTs = performance.now();

  const frame = (now) => {
    const dtSec = Math.min(0.05, Math.max(0.001, (now - lastRafTs) / 1000));
    lastRafTs = now;
    animClockSec += dtSec;
    liveTelemetryTick = Math.floor(animClockSec * 4);

    if (!narrationPaused && appState) {
      dwellElapsedMs += dtSec * 1000;
      if (dwellElapsedMs >= NARRATION_DWELL_MS) {
        dwellElapsedMs = 0;
        bubbleIndex += 1;
        renderCharacterDialogue(appState);
      } else {
        updateDwellUi();
      }
    } else if (appState) {
      updateDwellUi();
    }

    if (appState) {
      renderLivingVectorCharacter(appState);
    }
    renderFxParticlesFrame(dtSec);
    rafHandle = requestAnimationFrame(frame);
  };

  rafHandle = requestAnimationFrame(frame);
}

function updateDwellUi() {
  const pct = Math.min(100, Math.max(0, (dwellElapsedMs / NARRATION_DWELL_MS) * 100));
  const remSec = Math.max(0, (NARRATION_DWELL_MS - dwellElapsedMs) / 1000).toFixed(1);
  const bar = document.getElementById("dwell-bar");
  const timer = document.getElementById("bubble-timer");
  const pauseBtn = document.getElementById("pause-narration-btn");
  if (bar) bar.style.width = `${pct.toFixed(1)}%`;
  if (timer) timer.textContent = narrationPaused ? `PAUSED (${remSec}s)` : `${remSec}s`;
  if (pauseBtn) pauseBtn.textContent = narrationPaused ? "â¶" : "â¸";
}

function renderCharacterDialogue(data) {
  const intel = data.intelligence || {};
  const feed = intel.conversationFeed || { entries: [], bubbleText: "" };
  const modeMeta = DIALOGUE_MODES.find((m) => m.id === (data.settings?.dialogueMode || "zen-sage")) || DIALOGUE_MODES[0];

  document.getElementById("feed-mode-badge").textContent = modeMeta.badge;
  document.getElementById("aura-pulse-chip").textContent = `â¦ ${intel.flowVelocity ?? 88} FLOW`;

  const tCtx = intel.timeContext || { icon: "ð", label: "Morning" };
  const tpChip = document.getElementById("time-period-chip");
  if (tpChip) tpChip.textContent = `${tCtx.icon} ${tCtx.label.toUpperCase()}`;

  const entries = feed.entries || [];
  const activeEntry = entries[bubbleIndex % Math.max(1, entries.length)] || {
    role: "SPEECH BUBBLE",
    text: feed.bubbleText || "Stillness speaks: your mind breathes like clear mountain water."
  };
  document.getElementById("bubble-tag").textContent = activeEntry.role.toUpperCase();
  document.getElementById("speech-bubble-text").textContent = activeEntry.text;
  updateDwellUi();

  const listEl = document.getElementById("conversation-items");
  listEl.replaceChildren();
  entries.forEach((item) => {
    const row = document.createElement("div");
    row.className = "conv-line";
    const r = document.createElement("span");
    r.className = "conv-role";
    r.textContent = item.role;
    const t = document.createElement("div");
    t.textContent = item.text;
    row.append(r, t);
    listEl.appendChild(row);
  });

  // Personal Telemetry Guide & Time-of-Day Activities
  const guide = intel.personalGuide || { nextMove: "", activities: [], timeContext: tCtx, predictionSummary: "" };
  const gTitle = document.getElementById("guide-period-title");
  const gPred = document.getElementById("guide-prediction-pill");
  const gMove = document.getElementById("guide-next-move");
  const gList = document.getElementById("guide-activities-list");
  if (gTitle) gTitle.textContent = `${guide.timeContext?.icon || "ð§­"} ${guide.timeContext?.label.toUpperCase() || "PERSONAL"} GUIDE`;
  if (gPred) gPred.textContent = `EWMA ${intel.forecastScore ?? 88}/100`;
  if (gMove) gMove.textContent = guide.nextMove || "";
  if (gList) {
    gList.replaceChildren();
    (guide.activities || []).slice(0, 3).forEach((act) => {
      const li = document.createElement("li");
      li.textContent = act;
      gList.appendChild(li);
    });
  }

  // Forecast tab guide sync
  const fGuideCopy = document.getElementById("forecast-guide-copy");
  const fActivities = document.getElementById("forecast-activities");
  const fZBadge = document.getElementById("forecast-zodiac-badge");
  if (fGuideCopy) fGuideCopy.textContent = `${guide.predictionSummary || ""} Â· ${guide.nextMove || ""}`;
  if (fZBadge) fZBadge.textContent = `${data.zodiac?.glyph || "â"} ${data.zodiac?.name || "Virgo"} Â· ${data.zodiac?.window || "08:30â10:30"}`;
  if (fActivities) {
    fActivities.replaceChildren();
    (guide.activities || []).forEach((act) => {
      const li = document.createElement("li");
      li.textContent = act;
      fActivities.appendChild(li);
    });
  }

  renderEnergizerQuiz(tCtx);
}

function renderEnergizerQuiz(timeCtx) {
  const qTag = document.getElementById("quiz-context-tag");
  const qPrompt = document.getElementById("quiz-prompt");
  const qOpts = document.getElementById("quiz-options");
  const qFb = document.getElementById("quiz-feedback");
  if (!qPrompt || !qOpts) return;

  const quiz = generateBrainEnergizerQuiz(quizSeedOffset, new Date().getHours());
  if (qTag) {
    qTag.textContent = timeCtx?.isLateNight
      ? `ð LATE-NIGHT SLEEPINESS & BRAIN QUIZ (${quiz.tag})`
      : `ð§  BRAIN ENERGIZER QUIZ (${quiz.tag})`;
  }
  qPrompt.textContent = quiz.prompt;
  qOpts.replaceChildren();
  if (!quizAnswered && qFb) {
    qFb.textContent = timeCtx?.isLateNight
      ? "Late-night check: answer to test sharpness, or rest if sleepy."
      : "Tap an answer to spark focus.";
  }

  quiz.options.forEach((optVal) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-opt-btn";
    btn.textContent = optVal;
    btn.onclick = () => {
      quizAnswered = true;
      const isRight = optVal === quiz.answer;
      btn.classList.add(isRight ? "correct" : "wrong");
      playChime(appState?.settings?.soundEnabled);
      if (qFb) {
        if (isRight) {
          qFb.textContent = `â Sharp! ${quiz.explain} ${timeCtx?.isLateNight ? "Alert enough for a short wrap or rest." : "Mind primed for deep work."}`;
        } else {
          qFb.textContent = `â Answer: ${quiz.answer} (${quiz.explain}). ${timeCtx?.isLateNight ? "Feeling drowsy? Consider snoozing tabs and resting." : "Try another quick spark!"}`;
        }
      }
    };
    qOpts.appendChild(btn);
  });
}

function renderCardPreview(data, overrideSlide = null) {
  const canvas = document.getElementById("card-canvas");
  if (!canvas) return;
  const aspect = data.settings.cardAspect || "1080x1350";
  const dims = aspect === "1080x1080" ? [540, 540] : aspect === "1080x1920" ? [540, 960] : [540, 675];
  canvas.width = dims[0];
  canvas.height = dims[1];

  const ctx = canvas.getContext("2d");
  const theme = THEMES.find((t) => t.id === data.settings.theme) || THEMES[0];
  const intel = data.intelligence || {};
  const blocks = data.settings.cardBlocks || DEFAULT_CARD_BLOCKS;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, theme.bg);
  grad.addColorStop(1, theme.card);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = theme.accent + "33";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(canvas.width - 70, 90, 110, 0, Math.PI * 2);
  ctx.stroke();

  let y = 44;
  const pad = 34;

  const drawBlock = (blockId) => {
    if (blockId === "header") {
      ctx.fillStyle = theme.accent;
      ctx.font = "800 14px Inter, system-ui, sans-serif";
      ctx.fillText(`DAYWRAP v8.0 Â· ${data.selectedDate}`, pad, y);
      y += 28;
      ctx.fillStyle = theme.text;
      ctx.font = "900 24px Inter, system-ui, sans-serif";
      ctx.fillText(intel.archetype?.id || "THE MINIMALIST MONK", pad, y);
      y += 24;
    } else if (blockId === "milestone" && intel.milestone) {
      ctx.fillStyle = theme.accent2 + "26";
      ctx.fillRect(pad, y - 14, canvas.width - pad * 2, 34);
      ctx.fillStyle = theme.accent2;
      ctx.font = "800 13px Inter, system-ui, sans-serif";
      ctx.fillText(`${intel.milestone.icon} ${intel.milestone.badge}: ${intel.milestone.label}`, pad + 10, y + 7);
      y += 34;
    } else if (blockId === "score") {
      ctx.fillStyle = theme.accent;
      ctx.font = "900 46px Inter, system-ui, sans-serif";
      ctx.fillText(formatDuration(data.day?.activeMs || 0), pad, y + 36);
      ctx.fillStyle = theme.muted;
      ctx.font = "700 13px Inter, system-ui, sans-serif";
      ctx.fillText(`Focus ${intel.focusIndex ?? 85}/100 Â· Calm ${intel.calmIndex ?? 90}/100`, pad, y + 58);
      y += 78;
    } else if (blockId === "stats") {
      ctx.fillStyle = theme.text + "12";
      ctx.fillRect(pad, y, canvas.width - pad * 2, 54);
      ctx.fillStyle = theme.text;
      ctx.font = "800 14px Inter, system-ui, sans-serif";
      ctx.fillText(`Tabs: ${data.openTabs}   Â·   Domains: ${intel.uniqueDomains ?? 0}   Â·   Peak: ${String(intel.peakHour ?? 10).padStart(2, "0")}:00`, pad + 14, y + 32);
      y += 72;
    } else if (blockId === "sites") {
      ctx.fillStyle = theme.muted;
      ctx.font = "800 11px Inter, system-ui, sans-serif";
      ctx.fillText(overrideSlide === 3 ? "FORECAST & HOROSCOPE" : "TOP DESTINATIONS", pad, y);
      y += 18;
      if (overrideSlide === 3) {
        ctx.fillStyle = theme.text;
        ctx.font = "700 14px Inter, system-ui, sans-serif";
        ctx.fillText(`Tomorrow Forecast: ${intel.forecastScore ?? 88}/100 Â· ${data.zodiac?.glyph || "â"} ${data.zodiac?.name || "Virgo"}`, pad, y + 4);
        y += 36;
      } else {
        const list = (intel.siteEntries || []).slice(0, 3);
        if (!list.length) {
          ctx.fillStyle = theme.text;
          ctx.font = "600 13px Inter, system-ui, sans-serif";
          ctx.fillText("Serene zero-clutter session", pad, y + 4);
          y += 26;
        } else {
          list.forEach(([dom, ms], i) => {
            ctx.fillStyle = theme.text;
            ctx.font = "700 13px Inter, system-ui, sans-serif";
            const label = data.settings.hideSites ? `Focused Domain #${i + 1}` : dom;
            ctx.fillText(`${i + 1}. ${label} â ${formatDuration(ms)}`, pad, y + 4);
            y += 22;
          });
          y += 8;
        }
      }
    } else if (blockId === "quote" && intel.quote) {
      ctx.fillStyle = theme.muted;
      ctx.font = "italic 13px Georgia, serif";
      const snippet = `"${intel.quote.text.slice(0, 64)}${intel.quote.text.length > 64 ? "..." : ""}"`;
      ctx.fillText(snippet, pad, Math.min(canvas.height - 46, y + 12));
      y += 30;
    }
  };

  blocks.forEach(drawBlock);

  ctx.fillStyle = theme.muted;
  ctx.font = "700 11px Inter, system-ui, sans-serif";
  ctx.fillText("daywrap v8 Â· 100% local-first", pad, canvas.height - 20);
}

function renderBlockChips(data) {
  const wrap = document.getElementById("block-order-list");
  if (!wrap) return;
  const blocks = data.settings.cardBlocks || DEFAULT_CARD_BLOCKS;
  wrap.replaceChildren();
  blocks.forEach((b, idx) => {
    const chip = document.createElement("span");
    chip.className = "block-chip";
    chip.draggable = true;
    chip.textContent = `${idx + 1}. ${b} â`;
    chip.addEventListener("dragstart", () => { dragSourceIdx = idx; });
    chip.addEventListener("dragover", (e) => e.preventDefault());
    chip.addEventListener("drop", async () => {
      if (dragSourceIdx === null || dragSourceIdx === idx) return;
      const next = [...blocks];
      const [moved] = next.splice(dragSourceIdx, 1);
      next.splice(idx, 0, moved);
      dragSourceIdx = null;
      appState = await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { cardBlocks: next } });
      renderAll(appState);
    });
    chip.addEventListener("click", async () => {
      const next = [...blocks];
      const targetIdx = (idx + 1) % next.length;
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      appState = await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { cardBlocks: next } });
      renderAll(appState);
    });
    wrap.appendChild(chip);
  });
}

function renderAll(data) {
  if (!data || !data.ok) return;
  appState = data;
  const { settings, day, intelligence, zodiac } = data;

  applyTheme(settings.theme);
  applyOrientation(settings.viewOrientation);

  document.getElementById("zodiac-glyph").textContent = zodiac.glyph;
  document.getElementById("zodiac-label").textContent = zodiac.name;
  document.getElementById("zombie-badge").textContent = String(data.zombies.length);

  document.getElementById("archetype-pill").textContent = intelligence.archetype.id;
  document.getElementById("archetype-tagline").textContent = intelligence.archetype.tagline;

  const mBanner = document.getElementById("milestone-banner");
  if (intelligence.milestone) {
    mBanner.classList.remove("hidden");
    mBanner.textContent = `${intelligence.milestone.icon} ${intelligence.milestone.badge}: ${intelligence.milestone.label}`;
  } else {
    mBanner.classList.add("hidden");
  }

  const stageModeSel = document.getElementById("dialogue-mode-select");
  if (!stageModeSel.options.length) {
    DIALOGUE_MODES.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.label;
      stageModeSel.appendChild(opt);
    });
  }
  stageModeSel.value = settings.dialogueMode || "zen-sage";

  renderLivingVectorCharacter(data);
  renderCharacterDialogue(data);

  document.getElementById("date-label").textContent = data.selectedDate;
  document.getElementById("hero-time").textContent = formatDuration(day.activeMs);
  document.getElementById("focus-score").textContent = String(intelligence.focusIndex);
  document.getElementById("calm-score").textContent = String(intelligence.calmIndex);
  document.getElementById("strain-score").textContent = `${intelligence.burnoutRisk ?? 12}%`;
  document.getElementById("stat-tabs").textContent = String(data.openTabs);
  document.getElementById("stat-domains").textContent = String(intelligence.uniqueDomains);
  document.getElementById("stat-peak").textContent = `${String(intelligence.peakHour).padStart(2, "0")}:00`;
  document.getElementById("stat-hops").textContent = String(intelligence.hopChain);

  document.getElementById("one-liner").textContent = intelligence.oneLiner;
  document.getElementById("quote-box").textContent = `"${intelligence.quote.text}" â ${intelligence.quote.author}`;
  document.getElementById("surprise-box").textContent = intelligence.surprise;
  const chapEl = document.getElementById("v10-chapter-title");
  const xrayPill = document.getElementById("v10-xray-pill");
  const xraySum = document.getElementById("v10-xray-summary");
  if (chapEl) chapEl.textContent = intelligence.storyArcChapter || "CHAPTER I Â· CLEAR HORIZON";
  if (xrayPill) xrayPill.textContent = (intelligence.focusIndex || 85) >= 70 ? "DEEP FLOW" : "CALM TRAIL";
  if (xraySum) xraySum.textContent = `${intelligence.focusVsRabbitHoleXray || ""} ${intelligence.timeCapsuleNote || ""}`.trim();
  document.getElementById("quick-hide-sites").checked = Boolean(settings.hideSites);

  const sitesUl = document.getElementById("sites-list");
  sitesUl.replaceChildren();
  const topSites = intelligence.siteEntries.slice(0, 4);
  if (!topSites.length) {
    const li = document.createElement("li");
    li.textContent = "No sites recorded yet â browse normally to populate.";
    sitesUl.appendChild(li);
  } else {
    topSites.forEach(([dom, ms], i) => {
      const li = document.createElement("li");
      const s1 = document.createElement("span");
      s1.textContent = settings.hideSites ? `Masked Site #${i + 1}` : dom;
      const s2 = document.createElement("strong");
      s2.textContent = formatDuration(ms);
      li.append(s1, s2);
      sitesUl.appendChild(li);
    });
  }

  // Zombies & Vault
  const zList = document.getElementById("zombie-list");
  zList.replaceChildren();
  if (!data.zombies.length) {
    const empty = document.createElement("div");
    empty.className = "z-item";
    empty.textContent = "Zero zombie tabs â Minimalist Monk clarity!";
    zList.appendChild(empty);
  } else {
    data.zombies.forEach((z) => {
      const row = document.createElement("div");
      row.className = "z-item";
      const info = document.createElement("div");
      const t = document.createElement("div");
      t.className = "z-title";
      t.textContent = z.title;
      const m = document.createElement("div");
      m.className = "z-meta";
      m.textContent = `${z.domain} Â· dormant ${z.dormantHours}h`;
      info.append(t, m);

      const acts = document.createElement("div");
      acts.className = "z-actions";
      const snz = document.createElement("button");
      snz.className = "btn small";
      snz.textContent = "ð¤";
      snz.title = "Snooze to Vault";
      snz.onclick = async () => {
        playChime(settings.soundEnabled);
        launchConfetti(settings.confettiEnabled);
        renderAll(await sendMsg({ type: "DAYWRAP_SNOOZE_ZOMBIE", tab: z }));
      };
      const zap = document.createElement("button");
      zap.className = "btn small";
      zap.textContent = "âï¸";
      zap.title = "Close Tab";
      zap.onclick = async () => {
        playChime(settings.soundEnabled);
        launchConfetti(settings.confettiEnabled);
        renderAll(await sendMsg({ type: "DAYWRAP_ZAP_ZOMBIE", tabId: z.id }));
      };
      acts.append(snz, zap);
      row.append(info, acts);
      zList.appendChild(row);
    });
  }

  document.getElementById("vault-count").textContent = String(data.snoozedVault.length);
  const vList = document.getElementById("vault-list");
  vList.replaceChildren();
  data.snoozedVault.slice(0, 12).forEach((item) => {
    const row = document.createElement("div");
    row.className = "z-item";
    const t = document.createElement("div");
    t.className = "z-title";
    t.textContent = item.title;
    const rst = document.createElement("button");
    rst.className = "btn small";
    rst.textContent = "â»ï¸ Restore";
    rst.onclick = async () => renderAll(await sendMsg({ type: "DAYWRAP_RESTORE_SNOOZED", id: item.id }));
    row.append(t, rst);
    vList.appendChild(row);
  });

  // Forecast & Clash
  document.getElementById("forecast-score").textContent = `${intelligence.forecastScore} / 100`;
  document.getElementById("forecast-cue").textContent = intelligence.archetype.energyCue;
  const partnerSel = document.getElementById("clash-partner-select");
  if (!partnerSel.options.length) {
    ARCHETYPES.forEach((a) => {
      const opt = document.createElement("option");
      opt.value = a.id;
      opt.textContent = a.id;
      partnerSel.appendChild(opt);
    });
  }
  partnerSel.value = settings.clashPartner || "THE DEEP ARCHITECT";
  const clash = computeArchetypeCompatibility(intelligence.archetype.id, partnerSel.value);
  document.getElementById("clash-score").textContent = `${clash.score}%`;
  document.getElementById("clash-headline").textContent = clash.headline;
  document.getElementById("clash-note").textContent = clash.note;

  // Card Studio
  document.getElementById("card-aspect").value = settings.cardAspect || "1080x1350";
  renderBlockChips(data);
  renderCardPreview(data);

  // Settings Population
  const themeSel = document.getElementById("set-theme");
  if (!themeSel.options.length) {
    THEMES.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.name;
      themeSel.appendChild(opt);
    });
  }
  themeSel.value = settings.theme;

  const setModeSel = document.getElementById("set-dialogue-mode");
  if (!setModeSel.options.length) {
    DIALOGUE_MODES.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.label;
      setModeSel.appendChild(opt);
    });
  }
  setModeSel.value = settings.dialogueMode || "zen-sage";

  const archSel = document.getElementById("set-archetype");
  if (!archSel.options.length) {
    const autoOpt = document.createElement("option");
    autoOpt.value = "AUTO";
    autoOpt.textContent = "Auto (Live Computed)";
    archSel.appendChild(autoOpt);
    ARCHETYPES.forEach((a) => {
      const opt = document.createElement("option");
      opt.value = a.id;
      opt.textContent = a.id;
      archSel.appendChild(opt);
    });
  }
  archSel.value = settings.archetypeOverride || "AUTO";

  const zodSel = document.getElementById("set-zodiac");
  if (!zodSel.options.length) {
    ZODIAC_SIGNS.forEach((z) => {
      const opt = document.createElement("option");
      opt.value = z.id;
      opt.textContent = `${z.glyph} ${z.name}`;
      zodSel.appendChild(opt);
    });
  }
  zodSel.value = settings.zodiacSign || "virgo";

  document.getElementById("set-particles").checked = Boolean(settings.particlesEnabled);
  document.getElementById("set-sound").checked = Boolean(settings.soundEnabled);
  document.getElementById("set-confetti").checked = Boolean(settings.confettiEnabled);
  document.getElementById("set-horoscope").checked = Boolean(settings.horoscopeEnabled);

  const prof = settings.personalProfile || {};
  document.getElementById("set-profile-name").value = prof.displayName || "";
  document.getElementById("set-profile-role").value = prof.role || "";
  document.getElementById("set-profile-goal").value = prof.focusGoal || "";
  document.getElementById("set-profile-sleep").value = prof.sleepTargetHour ?? 23;

  const ms = settings.milestones || {};
  document.getElementById("set-milestones-enabled").checked = Boolean(ms.enabled);
  document.getElementById("milestone-fields").classList.toggle("disabled", !ms.enabled);
  document.getElementById("set-milestone-name").value = ms.personName || "";
  document.getElementById("set-milestone-birthday").value = ms.birthday || "";
  document.getElementById("set-milestone-anniversary").value = ms.anniversary || "";
  const firstCustom = Array.isArray(ms.customDates) && ms.customDates[0] ? ms.customDates[0] : {};
  document.getElementById("set-custom-title").value = firstCustom.title || "";
  document.getElementById("set-custom-date").value = firstCustom.date || "";

  const rules = settings.archetypeRules || {};
  document.getElementById("rule-monk-tabs").value = rules.monkMaxTabs ?? 5;
  document.getElementById("rule-arch-mins").value = rules.deepArchitectMinMinutes ?? 90;
  document.getElementById("rule-exp-doms").value = rules.explorerMinDomains ?? 12;
  document.getElementById("rule-night-pct").value = rules.nightOwlMinRatioPct ?? 35;
}

async function handleSocialShare(network) {
  if (!appState) return;
  const caption = buildSocialShareCaption({
    dayKey: appState.selectedDate,
    dayData: appState.day,
    intelligence: appState.intelligence,
    hideSites: appState.settings.hideSites
  });
  const encoded = encodeURIComponent(caption);
  const shareUrl = encodeURIComponent("https://daywrap.pages.dev");
  const statusEl = document.getElementById("social-status");

  try { await navigator.clipboard.writeText(caption); } catch {}

  const urls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${encoded}`,
    x: `https://twitter.com/intent/tweet?text=${encoded}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encoded}`,
    telegram: `https://t.me/share/url?url=${shareUrl}&text=${encoded}`,
    reddit: `https://www.reddit.com/submit?title=${encodeURIComponent("My DayWrap v8.0 Recap")}&text=${encoded}`,
    threads: `https://www.threads.net/intent/post?text=${encoded}`
  };

  if (network === "copy") {
    statusEl.textContent = "Caption copied!";
    return;
  }
  if (network === "native" && navigator.share) {
    try {
      await navigator.share({ title: "DayWrap v8.0", text: caption });
      statusEl.textContent = "Shared via system sheet";
      return;
    } catch {}
  }
  if (urls[network]) {
    statusEl.textContent = `Caption copied Â· Opening ${network}`;
    window.open(urls[network], "_blank", "noopener,noreferrer");
  }
}

async function collectSettingsFromForm() {
  const customTitle = document.getElementById("set-custom-title").value.trim();
  const customDate = document.getElementById("set-custom-date").value;
  return {
    theme: document.getElementById("set-theme").value,
    dialogueMode: document.getElementById("set-dialogue-mode").value,
    archetypeOverride: document.getElementById("set-archetype").value,
    zodiacSign: document.getElementById("set-zodiac").value,
    particlesEnabled: document.getElementById("set-particles").checked,
    soundEnabled: document.getElementById("set-sound").checked,
    confettiEnabled: document.getElementById("set-confetti").checked,
    horoscopeEnabled: document.getElementById("set-horoscope").checked,
    personalProfile: {
      displayName: document.getElementById("set-profile-name").value.trim(),
      role: document.getElementById("set-profile-role").value.trim(),
      focusGoal: document.getElementById("set-profile-goal").value.trim(),
      sleepTargetHour: Number(document.getElementById("set-profile-sleep").value || 23)
    },
    milestones: {
      enabled: document.getElementById("set-milestones-enabled").checked,
      personName: document.getElementById("set-milestone-name").value.trim(),
      birthday: document.getElementById("set-milestone-birthday").value,
      anniversary: document.getElementById("set-milestone-anniversary").value,
      customDates: customTitle && customDate ? [{ title: customTitle, date: customDate, icon: "ð", badge: "MILESTONE" }] : []
    },
    archetypeRules: {
      monkMaxTabs: Number(document.getElementById("rule-monk-tabs").value || 5),
      deepArchitectMinMinutes: Number(document.getElementById("rule-arch-mins").value || 90),
      explorerMinDomains: Number(document.getElementById("rule-exp-doms").value || 12),
      nightOwlMinRatioPct: Number(document.getElementById("rule-night-pct").value || 35)
    }
  };
}

document.addEventListener("DOMContentLoaded", async () => {
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`panel-${btn.dataset.tab}`)?.classList.add("active");
    });
  });

  document.getElementById("toggle-orientation").addEventListener("click", async () => {
    if (!appState) return;
    const next = appState.settings.viewOrientation === "landscape" ? "portrait" : "landscape";
    renderAll(await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { viewOrientation: next } }));
  });

  document.getElementById("open-lab-btn").addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") });
  });

  document.getElementById("dialogue-mode-select").addEventListener("change", async (e) => {
    bubbleIndex = 0;
    dwellElapsedMs = 0;
    renderAll(await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { dialogueMode: e.target.value } }));
  });

  document.getElementById("pause-narration-btn").addEventListener("click", () => {
    narrationPaused = !narrationPaused;
    updateDwellUi();
  });

  document.getElementById("cycle-bubble-btn").addEventListener("click", () => {
    bubbleIndex += 1;
    dwellElapsedMs = 0;
    playChime(appState?.settings?.soundEnabled);
    if (appState) renderCharacterDialogue(appState);
  });

  document.getElementById("next-quiz-btn").addEventListener("click", () => {
    quizSeedOffset += 1;
    quizAnswered = false;
    if (appState) renderEnergizerQuiz(appState.intelligence?.timeContext);
  });

  document.getElementById("zen-breath-btn").addEventListener("click", async () => {
    playChime(appState?.settings?.soundEnabled);
    launchConfetti(appState?.settings?.confettiEnabled);
    renderAll(await sendMsg({ type: "DAYWRAP_SNOOZE_ALL_ZOMBIES" }));
    document.getElementById("status-bar").textContent = "Zen Reset complete â dormant tabs vaulted!";
  });

  document.getElementById("predict-pulse-btn").addEventListener("click", () => {
    bubbleIndex += 1;
    dwellElapsedMs = 0;
    launchConfetti(appState?.settings?.confettiEnabled);
    if (appState) renderCharacterDialogue(appState);
    document.getElementById("status-bar").textContent = "Oracle & EWMA prediction refreshed!";
  });

  document.getElementById("jump-studio-btn").addEventListener("click", () => {
    document.querySelector('.tab[data-tab="card"]')?.click();
  });

  document.getElementById("open-zodiac-btn").addEventListener("click", () => {
    if (!appState) return;
    const z = appState.zodiac;
    document.getElementById("modal-zodiac-title").textContent = `${z.glyph} ${z.name} Cosmic Focus`;
    document.getElementById("modal-zodiac-window").textContent = `Peak Window: ${z.window} Â· ${z.element}`;
    document.getElementById("modal-zodiac-cue").textContent = z.cue;
    const grid = document.getElementById("modal-zodiac-grid");
    grid.replaceChildren();
    ZODIAC_SIGNS.forEach((sign) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = `${sign.glyph} ${sign.name}`;
      b.onclick = async () => {
        renderAll(await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { zodiacSign: sign.id } }));
        document.getElementById("zodiac-modal").classList.add("hidden");
      };
      grid.appendChild(b);
    });
    document.getElementById("zodiac-modal").classList.remove("hidden");
  });
  document.getElementById("close-zodiac-btn").addEventListener("click", () => {
    document.getElementById("zodiac-modal").classList.add("hidden");
  });

  document.getElementById("quick-hide-sites").addEventListener("change", async (e) => {
    renderAll(await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { hideSites: e.target.checked } }));
  });

  document.getElementById("snooze-all-btn").addEventListener("click", async () => {
    playChime(appState?.settings?.soundEnabled);
    launchConfetti(appState?.settings?.confettiEnabled);
    renderAll(await sendMsg({ type: "DAYWRAP_SNOOZE_ALL_ZOMBIES" }));
  });

  document.getElementById("clash-partner-select").addEventListener("change", async (e) => {
    renderAll(await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { clashPartner: e.target.value } }));
  });

  document.getElementById("card-aspect").addEventListener("change", async (e) => {
    renderAll(await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { cardAspect: e.target.value } }));
  });

  document.getElementById("download-png-btn").addEventListener("click", () => {
    const canvas = document.getElementById("card-canvas");
    const a = document.createElement("a");
    a.download = `daywrap-v8-${appState?.selectedDate || "today"}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  });

  document.getElementById("copy-png-btn").addEventListener("click", async () => {
    const canvas = document.getElementById("card-canvas");
    const caption = buildSocialShareCaption({
      dayKey: appState?.selectedDate,
      dayData: appState?.day,
      intelligence: appState?.intelligence,
      hideSites: appState?.settings?.hideSites
    });
    try { await navigator.clipboard.writeText(caption); } catch {}
    canvas.toBlob(async (blob) => {
      if (blob && navigator.clipboard && window.ClipboardItem) {
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          document.getElementById("social-status").textContent = "PNG + Caption copied!";
          return;
        } catch {}
      }
      document.getElementById("social-status").textContent = "Caption copied!";
    });
  });

  document.getElementById("export-carousel-btn").addEventListener("click", () => {
    if (!appState) return;
    [1, 2, 3].forEach((slideNum) => {
      renderCardPreview(appState, slideNum);
      const canvas = document.getElementById("card-canvas");
      const a = document.createElement("a");
      a.download = `daywrap-v8-${appState.selectedDate}-slide-${slideNum}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    });
    renderCardPreview(appState);
  });

  document.querySelectorAll(".soc-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleSocialShare(btn.dataset.net));
  });

  document.getElementById("set-milestones-enabled").addEventListener("change", (e) => {
    document.getElementById("milestone-fields").classList.toggle("disabled", !e.target.checked);
  });

  document.getElementById("save-settings-btn").addEventListener("click", async () => {
    const nextSettings = await collectSettingsFromForm();
    const updated = await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: nextSettings });
    renderAll(updated);
    if (updated?.intelligence?.milestone) {
      launchConfetti(updated.settings.confettiEnabled);
      playChime(updated.settings.soundEnabled);
    }
    document.getElementById("status-bar").textContent = "Saved locally to chrome.storage.local!";
  });

  const importMenuBtn = document.getElementById("import-menu-btn");
  const importSubmenu = document.getElementById("import-submenu");
  const exportMenuBtn = document.getElementById("export-menu-btn");
  const exportSubmenu = document.getElementById("export-submenu");
  const ioFeedback = document.getElementById("io-menu-feedback");

  const setIoStatus = (msg) => {
    if (ioFeedback) ioFeedback.textContent = msg;
    const sb = document.getElementById("status-bar");
    if (sb) sb.textContent = msg;
  };

  const closeAllIoMenus = () => {
    importSubmenu?.classList.add("hidden");
    exportSubmenu?.classList.add("hidden");
    importMenuBtn?.setAttribute("aria-expanded", "false");
    exportMenuBtn?.setAttribute("aria-expanded", "false");
  };

  importMenuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = importSubmenu?.classList.contains("hidden");
    closeAllIoMenus();
    if (willOpen && importSubmenu) {
      importSubmenu.classList.remove("hidden");
      importMenuBtn.setAttribute("aria-expanded", "true");
    }
  });

  exportMenuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = exportSubmenu?.classList.contains("hidden");
    closeAllIoMenus();
    if (willOpen && exportSubmenu) {
      exportSubmenu.classList.remove("hidden");
      exportMenuBtn.setAttribute("aria-expanded", "true");
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest?.("#io-menu-hub")) {
      closeAllIoMenus();
    }
  });

  document.getElementById("export-json-btn")?.addEventListener("click", async () => {
    closeAllIoMenus();
    const response = await sendMsg({ type: "DAYWRAP_EXPORT_VAULT" });
    if (!response?.ok || !response.vault) { setIoStatus("JSON export failed: backup data was not returned."); return; }
    const payload = JSON.stringify(response.vault, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daywrap-v10-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setIoStatus("Exported JSON backup via Export â Submenu â JSON.");
  });

  document.getElementById("export-xml-btn")?.addEventListener("click", async () => {
    closeAllIoMenus();
    const response = await sendMsg({ type: "DAYWRAP_EXPORT_VAULT" });
    if (!response?.ok || !response.vault) { setIoStatus("XML export failed: backup data was not returned."); return; }
    const xml = exportFullStateAsXml(response.vault);
    const blob = new Blob([xml], { type: "application/xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daywrap-v10-full-backup-${new Date().toISOString().slice(0, 10)}.xml`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setIoStatus("Exported XML backup via Export â Submenu â XML.");
  });

  const handleImportFile = async (file, expectedExt) => {
    closeAllIoMenus();
    if (!file) return;
    try {
      const text = await file.text();
      let parsedVault = null;
      const isXml = expectedExt === "xml" || file.name.toLowerCase().endsWith(".xml") || text.trim().startsWith("<");
      if (isXml) {
        parsedVault = parseFullStateFromXml(text);
      } else {
        parsedVault = JSON.parse(text);
      }
      if (!parsedVault || typeof parsedVault !== "object" || Array.isArray(parsedVault)) {
        throw new Error("The selected file does not contain a valid DayWrap vault.");
      }
      const updated = await sendMsg({ type: "DAYWRAP_IMPORT_VAULT", vault: parsedVault });
      if (!updated?.ok) throw new Error(updated?.error || "The extension could not restore this backup.");
      renderAll(updated);
      launchConfetti(updated?.settings?.confettiEnabled);
      setIoStatus(`Imported ${expectedExt.toUpperCase()} vault from ${file.name}.`);
    } catch (error) {
      setIoStatus(`Import failed: ${error?.message || "The backup could not be read."}`);
    }
  };

  document.getElementById("import-json-input")?.addEventListener("change", async (e) => {
    await handleImportFile(e.target.files?.[0], "json");
    e.target.value = "";
  });

  document.getElementById("import-xml-input")?.addEventListener("change", async (e) => {
    await handleImportFile(e.target.files?.[0], "xml");
    e.target.value = "";
  });

  document.getElementById("reset-all-btn").addEventListener("click", async () => {
    renderAll(await sendMsg({ type: "DAYWRAP_RESET_ALL" }));
  });

  document.getElementById("v10-winddown-btn")?.addEventListener("click", async () => {
    const nextTheme = appState?.settings?.theme === "nord-atelier" ? "aurora-neon" : "nord-atelier";
    const updated = await sendMsg({ type: "DAYWRAP_UPDATE_SETTINGS", settings: { theme: nextTheme } });
    renderAll(updated);
    playChime(updated?.settings?.soundEnabled);
    const note = document.getElementById("v10-sanctuary-status");
    if (note) note.textContent = `ð Focus Capsule active â shifted palette to ${nextTheme}.`;
  });

  document.getElementById("v10-sanctuary-btn")?.addEventListener("click", async () => {
    const updated = await sendMsg({ type: "DAYWRAP_SNOOZE_ALL_ZOMBIES" });
    renderAll(updated);
    playChime(updated?.settings?.soundEnabled);
    launchConfetti(updated?.settings?.confettiEnabled);
    const note = document.getElementById("v10-sanctuary-status");
    if (note) note.textContent = "ðï¸ Tab Sanctuary complete â dormant tabs tucked safely into your vault.";
  });

  document.addEventListener("keydown", (e) => {
    if (!e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === "n") {
      e.preventDefault();
      document.getElementById("cycle-bubble-btn")?.click();
    } else if (key === "q") {
      e.preventDefault();
      document.getElementById("next-quiz-btn")?.click();
    } else if (key === "s") {
      e.preventDefault();
      document.querySelector('.tab[data-tab="card"]')?.click();
    } else if (key === "z") {
      e.preventDefault();
      document.querySelector('.tab[data-tab="zombies"]')?.click();
    }
  });

  const initial = await sendMsg({ type: "DAYWRAP_GET_STATE" });
  renderAll(initial);
  startLiveAnimationEngine();
});
