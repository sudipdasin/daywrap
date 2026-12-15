const OWNER_EMAIL = "das.consultancy.in@gmail.com";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  const url = new URL(request.url);
  if (origin && origin !== url.origin) return json({ error: "Origin not allowed." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "Expected JSON." }, 415);
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 8000) return json({ error: "Feedback is too large." }, 413);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request." }, 400); }
  if (body.website) return json({ ok: true });

  const payload = {
    name: String(body.name || "").trim().slice(0, 100),
    email: String(body.email || "").trim().slice(0, 254),
    category: String(body.category || "General feedback").trim().slice(0, 80),
    rating: String(body.rating || "").trim().slice(0, 8),
    message: String(body.message || "").trim().slice(0, 4000),
    theme: String(body.theme || "unknown").trim().slice(0, 60),
    page: String(body.page || "/").trim().slice(0, 160),
    consent: body.consent === "on",
    website: ""
  };
  if (payload.message.length < 8) return json({ error: "Please add a little more detail." }, 400);
  if (payload.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) return json({ error: "Enter a valid email address." }, 400);
  if (!payload.consent) return json({ error: "Please confirm the feedback consent." }, 400);
  if (!env.MASTERCI_FEEDBACK_BROKER_URL || !/^https:\/\/[A-Za-z0-9.-]+\/api\/feedback\/submit$/.test(env.MASTERCI_FEEDBACK_BROKER_URL)) {
    return json({ error: "Feedback service is not connected yet. Please try again later." }, 503);
  }
  if (!env.MASTERCI_PROJECT_FEEDBACK_TOKEN || env.MASTERCI_PROJECT_FEEDBACK_TOKEN.length < 32) {
    return json({ error: "Feedback service is not connected yet. Please try again later." }, 503);
  }

  try {
    const upstream = await fetch(env.MASTERCI_FEEDBACK_BROKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + env.MASTERCI_PROJECT_FEEDBACK_TOKEN
      },
      body: JSON.stringify(payload),
      redirect: "follow"
    });
    const result = await upstream.json();
    if (!upstream.ok || result.ok !== true || result.recipient !== OWNER_EMAIL) {
      console.error("DayWrap feedback broker rejected", upstream.status, result.error || "unexpected response");
      return json({ error: result.error || "Email delivery failed. Please try again later." }, 502);
    }
    return json({ ok: true });
  } catch (error) {
    console.error("DayWrap feedback broker failed", error?.message || error);
    return json({ error: "Email delivery failed. Please try again later." }, 502);
  }
}
