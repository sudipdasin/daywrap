import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const _ieSource = fs.readFileSync(new URL("../intelligence_engine.js", import.meta.url), "utf8");
const _ie = await import("data:text/javascript;base64," + Buffer.from(_ieSource, "utf8").toString("base64"));
const {
  splitIntervalByDayAndHour,
  computeLocalIntelligence,
  buildSocialShareCaption,
  exportFullStateAsXml,
  parseFullStateFromXml,
  getTimeOfDayContext,
  generateBrainEnergizerQuiz
} = _ie;

test("splitIntervalByDayAndHour splits across midnight cleanly", () => {
  const start = new Date(2026, 11, 13, 23, 50, 0).getTime();
  const end = new Date(2026, 11, 14, 0, 15, 0).getTime();
  const slices = splitIntervalByDayAndHour(start, end);
  assert.equal(slices.length, 2);
  assert.equal(slices[0].dayKey, "2026-12-13");
  assert.equal(slices[1].dayKey, "2026-12-14");
});

test("evaluateArchetype and dialogue modes work end-to-end", () => {
  const intel = computeLocalIntelligence(
    {
      dayKey: "2026-12-14",
      activeMs: 80 * 60000,
      hourlyMs: new Array(24).fill(0).map((_, h) => (h === 10 ? 80 * 60000 : 0)),
      sites: { "github.com": 80 * 60000 },
      switches: 3,
      rescuedCount: 1
    },
    { openTabs: 2, zombieCount: 0 },
    { dialogueMode: "witty-roast", milestones: { enabled: true, personName: "Sudip", birthday: "1995-12-14" } }
  );
  assert.equal(intel.archetype.id, "THE MINIMALIST MONK");
  assert.equal(intel.conversationFeed.mode, "witty-roast");
  assert.ok(intel.conversationFeed.entries.length >= 4);
  const cap = buildSocialShareCaption({ dayKey: "2026-12-14", dayData: { activeMs: 80 * 60000 }, intelligence: intel });
  assert.ok(cap.includes("DayWrap v10.0.1"));
});

test("XML full backup round-trip preserves full vault state", () => {
  const sample = { version: "8.0.0", goals: [{ id: "g1", title: "Test Goal", done: true }], settings: { theme: "aurora-neon" } };
  const xml = exportFullStateAsXml(sample);
  const restored = parseFullStateFromXml(xml);
  assert.equal(restored.version, "8.0.0");
  assert.equal(restored.goals[0].title, "Test Goal");
  assert.equal(restored.settings.theme, "aurora-neon");
});

test("v8.0 personal guide, time-of-day context and brain energizer quiz work", () => {
  const ctx = getTimeOfDayContext(23);
  assert.equal(ctx.isLateNight, true);
  assert.ok(Array.isArray(ctx.activities) && ctx.activities.length >= 3);
  const quiz = generateBrainEnergizerQuiz(1, 23);
  assert.ok(quiz.options.includes(quiz.answer));
  const intel = computeLocalIntelligence(
    { dayKey: "2026-12-14", activeMs: 45 * 60000, hourlyMs: new Array(24).fill(0), sites: { "github.com": 45 * 60000 }, switches: 2, rescuedCount: 0 },
    { openTabs: 2, zombieCount: 0 },
    { personalProfile: { displayName: "Sudip", focusGoal: "Ship v10.0.1" } }
  );
  assert.equal(intel.personalGuide.profile.displayName, "Sudip");
  assert.equal(intel.personalGuide.namePrefix, "Sudip, ");
});


test("popup JSON and XML exports use the background vault contract", () => {
  const popup = fs.readFileSync(new URL("../popup.js", import.meta.url), "utf8");
  const background = fs.readFileSync(new URL("../background.js", import.meta.url), "utf8");
  assert.match(popup, /DAYWRAP_EXPORT_VAULT/);
  assert.match(popup, /JSON\.stringify\(response\.vault/);
  assert.match(popup, /exportFullStateAsXml\(response\.vault\)/);
  assert.match(background, /case "DAYWRAP_EXPORT_VAULT"/);
  assert.doesNotMatch(popup, /DAYWRAP_EXPORT_FULL_STATE/);
  assert.doesNotMatch(popup, /buildFullStateXml/);
  assert.match(popup, /parseFullStateFromXml\(text\)/);
  assert.match(popup, /DAYWRAP_IMPORT_VAULT/);
  assert.match(popup, /Import failed:/);
});

test("background initializes its heartbeat after browser startup", () => {
  const background = fs.readFileSync(new URL("../background.js", import.meta.url), "utf8");
  assert.match(background, /chrome\.runtime\.onStartup\.addListener\(initializeDayWrap\)/);
});

test("background refuses to track while the browser window is unfocused", () => {
  const background = fs.readFileSync(new URL("../background.js", import.meta.url), "utf8");
  assert.match(background, /chrome\.windows\.getLastFocused\(\)/);
  assert.match(background, /if \(!focusedWindow\?\.focused\)/);
});
