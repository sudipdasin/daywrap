import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = process.cwd();
const siteRoot = path.join(root, "site");
const extensionRoot = path.join(root, "extension");
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "daywrap-chromium-"));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname);
  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const target = path.resolve(siteRoot, relative);
  if (target !== siteRoot && !target.startsWith(siteRoot + path.sep)) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  fs.readFile(target, (error, bytes) => {
    if (error) {
      res.writeHead(404).end("Not found");
      return;
    }
    res.writeHead(200, { "content-type": mime[path.extname(target)] || "application/octet-stream" });
    res.end(bytes);
  });
});

let context;
try {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const siteUrl = "http://127.0.0.1:" + address.port;

  context = await chromium.launchPersistentContext(profile, {
    headless: true,
    args: [
      "--disable-extensions-except=" + extensionRoot,
      "--load-extension=" + extensionRoot,
      "--no-first-run"
    ]
  });

  let worker = context.serviceWorkers()[0];
  if (!worker) worker = await context.waitForEvent("serviceworker", { timeout: 30000 });
  const extensionId = new URL(worker.url()).host;
  assert.match(extensionId, /^[a-p]{32}$/, "Manifest V3 service worker should load");
  console.log("PASS  Chromium loaded the DayWrap Manifest V3 service worker");

  const popup = await context.newPage();
  const popupErrors = [];
  popup.on("pageerror", (error) => popupErrors.push(error.message));
  await popup.goto("chrome-extension://" + extensionId + "/popup.html");
  await popup.locator("#time").waitFor({ state: "visible", timeout: 15000 });
  assert.match(await popup.locator("h1").innerText(), /Your day/i);
  assert.ok((await popup.locator("#theme option").count()) > 0, "Theme selector should be populated");
  console.log("PASS  Extension popup renders recap and theme controls");

  await popup.locator("#mask").check();
  await popup.waitForTimeout(250);
  const settings = await worker.evaluate(async () => (await chrome.storage.local.get("settings")).settings);
  assert.equal(settings.hideSites, true, "Privacy masking preference should persist");
  assert.deepEqual(popupErrors, [], "Extension popup should not throw page errors");
  console.log("PASS  Privacy masking preference persists through extension messaging");

  const home = await context.newPage();
  const siteErrors = [];
  home.on("pageerror", (error) => siteErrors.push(error.message));
  await home.goto(siteUrl + "/");
  assert.match(await home.title(), /DayWrap/i);
  const menu = home.locator(".menu-toggle");
  await menu.click();
  assert.equal(await menu.getAttribute("aria-expanded"), "true");
  assert.ok(await home.locator("#primary-nav").evaluate((node) => node.classList.contains("open")));
  console.log("PASS  Public site loads and responsive navigation opens");

  const demo = await context.newPage();
  await demo.goto(siteUrl + "/demo.html");
  assert.ok((await demo.locator("#archetype").innerText()).trim().length > 0);
  await demo.locator("#mask").check();
  assert.match(await demo.locator("#sites").innerText(), /Private sample site/);
  assert.deepEqual(siteErrors, [], "Public site should not throw page errors");
  console.log("PASS  Synthetic demo renders and masks sample site labels");
  console.log("\nDayWrap Chromium smoke tests: 4 passed.");
} finally {
  if (context) await context.close();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(profile, { recursive: true, force: true });
}
