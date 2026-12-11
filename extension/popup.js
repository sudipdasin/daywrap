const $ = id => document.getElementById(id);
const fmt = ms => {
  const minutes = Math.floor(ms / 60000);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
};
let recap = null;
let settings = { hideSites: false, idleTimeoutMinutes: 60 };

function visibleSites(data) {
  return settings.hideSites ? [] : data.sites;
}
function drawCard(data) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080; canvas.height = 1350;
  const c = canvas.getContext("2d");
  c.fillStyle = "#d6f36a"; c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = "#20231e"; c.font = "500 28px monospace"; c.fillText("DAYWRAP ✳", 80, 95);
  c.textAlign = "right"; c.fillText("YOUR DAILY RECAP", 1000, 95); c.textAlign = "left";
  c.font = "500 25px monospace";
  c.fillText(new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase(), 80, 245);
  c.font = "700 112px Arial"; c.fillText("Your day,", 80, 405);
  c.font = "italic 700 112px Georgia"; c.fillText("wrapped.", 80, 520);
  c.font = "700 118px Arial"; c.fillText(fmt(data.today.activeMs), 80, 720);
  c.font = "28px Arial"; c.fillText("FOREGROUND BROWSER TIME", 80, 775);
  c.font = "500 27px monospace"; c.fillText(settings.hideSites ? "YOUR BROWSING, YOUR BUSINESS" : "WHERE YOU WENT", 80, 890);
  const entries = visibleSites(data).slice(0, 5);
  if (settings.hideSites) {
    c.font = "32px Arial"; c.fillText("Site names hidden", 80, 970);
  } else if (!entries.length) {
    c.font = "30px Arial"; c.fillText("No browsing data yet", 80, 970);
  } else {
    entries.forEach(([site, ms], i) => {
      const y = 960 + i * 62;
      c.font = "30px Arial"; c.fillText(`${String(i + 1).padStart(2, "0")}   ${site}`, 80, y);
      c.textAlign = "right"; c.font = "28px monospace"; c.fillText(fmt(ms), 1000, y); c.textAlign = "left";
    });
  }
  c.font = "500 22px monospace";
  c.fillText(`${data.tabCount} TABS OPEN  ·  ${data.zombieCount} ZOMBIE TABS`, 80, 1240);
  c.font = "20px monospace"; c.fillText("MADE WITH DAYWRAP  ·  YOUR DATA STAYS YOURS", 80, 1295);
  return canvas;
}
function render() {
  if (!recap) return;
  $("date").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
  $("time").textContent = fmt(recap.today.activeMs);
  $("tabs").textContent = recap.tabCount;
  $("zombies").textContent = recap.zombieCount;
  $("opened").textContent = recap.today.tabsOpened;
  $("sites").replaceChildren();
  $("sitesHeading").textContent = settings.hideSites ? "SITE NAMES HIDDEN" : "WHERE YOU WENT";
  const entries = visibleSites(recap);
  if (settings.hideSites) {
    const li = document.createElement("li"); li.textContent = "Your site names are hidden in this view and on exported cards."; $("sites").append(li);
  } else if (!entries.length) {
    const li = document.createElement("li"); li.textContent = "No browsing data yet — check back after a little browsing."; $("sites").append(li);
  } else {
    entries.forEach(([site, ms]) => {
      const li = document.createElement("li");
      li.textContent = `${site} — ${fmt(ms)}`;
      $("sites").append(li);
    });
  }
  $("hideSites").checked = settings.hideSites;
  $("idleTimeout").value = String(settings.idleTimeoutMinutes);
}
function load() {
  chrome.runtime.sendMessage({ type: "DAYWRAP_GET" }, response => {
    if (chrome.runtime.lastError || !response?.ok) {
      $("status").textContent = "Could not load today's recap. Reopen the popup to retry.";
      return;
    }
    recap = response;
    settings = {
      hideSites: response.hideSites === true,
      idleTimeoutMinutes: 60
    };
    chrome.storage.local.get("idleTimeoutMinutes", saved => {
      settings.idleTimeoutMinutes = Number(saved.idleTimeoutMinutes) || 60;
      render();
    });
  });
}
function saveSettings() {
  const next = {
    hideSites: $("hideSites").checked,
    idleTimeoutMinutes: Number($("idleTimeout").value)
  };
  chrome.runtime.sendMessage({ type: "DAYWRAP_SETTINGS", ...next }, response => {
    if (chrome.runtime.lastError || !response?.ok) {
      $("status").textContent = "Settings could not be saved. Please try again.";
      return;
    }
    settings = next;
    render();
    $("status").textContent = "Privacy and tracking settings saved on this device.";
  });
}
$("hideSites").addEventListener("change", saveSettings);
$("idleTimeout").addEventListener("change", saveSettings);
$("download").addEventListener("click", () => {
  if (!recap) return;
  const canvas = drawCard(recap);
  const link = document.createElement("a");
  link.download = "daywrap-daily-card.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  $("status").textContent = "Your 1080 × 1350 card is ready.";
});
load();
