const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff"
};

const DOWNLOAD_ASSET = "daywrap-v10.0-io-fixed.zip";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

async function hashVisitorId(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function readCounts(db) {
  const [visitors, downloads] = await Promise.all([
    db.prepare("SELECT COUNT(*) AS total FROM visitors").first(),
    db.prepare("SELECT COUNT(DISTINCT visitor_hash) AS total FROM downloads WHERE asset = ?").bind(DOWNLOAD_ASSET).first()
  ]);
  return {
    visitorCount: Number(visitors?.total || 0),
    downloadCount: Number(downloads?.total || 0)
  };
}

export async function onRequestGet({ env }) {
  if (!env.DAYWRAP_METRICS) return json({ error: "Metrics are temporarily unavailable." }, 503);
  try {
    return json(await readCounts(env.DAYWRAP_METRICS));
  } catch {
    return json({ error: "Metrics are temporarily unavailable." }, 503);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DAYWRAP_METRICS) return json({ error: "Metrics are temporarily unavailable." }, 503);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return json({ error: "Invalid origin." }, 403);

  let payload;
  try { payload = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const visitorId = typeof payload?.visitorId === "string" ? payload.visitorId : "";
  const event = payload?.event;
  if (!/^[a-f0-9-]{32,36}$/i.test(visitorId)) return json({ error: "Invalid visitor token." }, 400);
  if (event !== "visit" && event !== "download") return json({ error: "Unsupported event." }, 400);
  if (event === "download" && payload?.asset !== DOWNLOAD_ASSET) return json({ error: "Unsupported download." }, 400);

  try {
    const visitorHash = await hashVisitorId(visitorId);
    const now = Math.floor(Date.now() / 1000);
    await env.DAYWRAP_METRICS.prepare(
      "INSERT INTO visitors (visitor_hash, first_seen, last_seen) VALUES (?, ?, ?) ON CONFLICT(visitor_hash) DO UPDATE SET last_seen = excluded.last_seen"
    ).bind(visitorHash, now, now).run();

    if (event === "download") {
      await env.DAYWRAP_METRICS.prepare(
        "INSERT OR IGNORE INTO downloads (visitor_hash, asset, downloaded_at) VALUES (?, ?, ?)"
      ).bind(visitorHash, DOWNLOAD_ASSET, now).run();
    }
    return json(await readCounts(env.DAYWRAP_METRICS));
  } catch {
    return json({ error: "Metrics are temporarily unavailable." }, 503);
  }
}
