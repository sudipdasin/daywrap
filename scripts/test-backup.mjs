import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const source = fs.readFileSync(new URL("../extension/background.js", import.meta.url), "utf8");
const match = source.match(/function validateBackup\\(data\\)\\s*\\{[\\s\\S]*?\\n\\}\\n(?=chrome\\.runtime\\.onMessage)/);
assert.ok(match, "validateBackup function must remain available in background.js");
const validateBackup = vm.runInNewContext("(" + match[0] + ")");
const valid = {
  schemaVersion: 1,
  days: {
    "2026-12-15": {
      activeSeconds: 3600,
      sites: { "example.com": 1200 },
      hourly: Array(24).fill(50),
      tabsOpened: 4,
      tabsClosed: 2
    }
  },
  settings: { hideSites: true, theme: "meadow", idleSeconds: 60, zombieHours: 24, retentionDays: 30 }
};

const result = validateBackup(valid);
assert.equal(result.days["2026-12-15"].activeSeconds, 3600);
assert.equal(result.days["2026-12-15"].hourly.length, 24);
assert.equal(result.settings.hideSites, true);

const legacy = validateBackup({ days: { "2026-12-14": { activeSeconds: 10, sites: {} } } });
assert.equal(legacy.days["2026-12-14"].hourly.length, 24, "legacy backups receive zeroed hourly buckets");

for (const [label, mutate] of [
  ["invalid calendar date", x => { x.days["2026-99-99"] = x.days["2026-12-15"]; delete x.days["2026-12-15"]; }],
  ["negative totals", x => { x.days["2026-12-15"].activeSeconds = -1; }],
  ["negative site duration", x => { x.days["2026-12-15"].sites["example.com"] = -1; }],
  ["wrong hourly bucket count", x => { x.days["2026-12-15"].hourly = [1, 2]; }],
  ["unsupported schema", x => { x.schemaVersion = 99; }],
  ["unknown theme", x => { x.settings.theme = "unlisted"; }],
  ["out-of-range settings", x => { x.settings.retentionDays = 99999; }]
]) {
  const bad = structuredClone(valid);
  mutate(bad);
  assert.throws(() => validateBackup(bad), undefined, label);
}

console.log("Backup validation tests: 9 passed, 0 failed.");
