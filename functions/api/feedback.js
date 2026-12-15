const OWNER_EMAIL = "das.consultancy.in@gmail.com";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  const url = new URL(request.url);
  if (origin && origin !== url.origin) return json({ error:"Origin not allowed." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error:"Expected JSON." }, 415);
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 8000) return json({ error:"Feedback is too large." }, 413);
  let body;
  try { body = await request.json(); } catch { return json({ error:"Invalid request." }, 400); }
  if (body.website) return json({ ok:true });
  const name = String(body.name || "").trim().slice(0,100);
  const email = String(body.email || "").trim().slice(0,254);
  const category = String(body.category || "General feedback").trim().slice(0,80);
  const rating = String(body.rating || "").trim().slice(0,8);
  const message = String(body.message || "").trim().slice(0,4000);
  const theme = String(body.theme || "unknown").trim().slice(0,60);
  const page = String(body.page || "/").trim().slice(0,160);
  if (message.length < 8) return json({ error:"Please add a little more detail." }, 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error:"Enter a valid email address." }, 400);
  if (body.consent !== "on") return json({ error:"Please confirm the feedback consent." }, 400);
  if (!env.EMAIL || !env.FEEDBACK_FROM) {
    return json({ error:"Email delivery is not configured yet. Please try again later." }, 503);
  }
  const subject = `DayWrap feedback: ${category}`;
  const text = [
    "New private DayWrap website feedback", "",
    `Name: ${name || "Not provided"}`,
    `Email: ${email || "Not provided"}`,
    `Category: ${category}`,
    `Rating: ${rating || "Not provided"}`,
    `Theme: ${theme}`,
    `Page: ${page}`,
    `Received: ${new Date().toISOString()}`, "",
    "Feedback:", message
  ].join("\n");
  const html = `<h2>New DayWrap feedback</h2><p><b>Name:</b> ${escapeHtml(name || "Not provided")}<br><b>Email:</b> ${escapeHtml(email || "Not provided")}<br><b>Category:</b> ${escapeHtml(category)}<br><b>Rating:</b> ${escapeHtml(rating || "Not provided")}<br><b>Theme:</b> ${escapeHtml(theme)}<br><b>Page:</b> ${escapeHtml(page)}</p><hr><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`;
  try {
    const result = await env.EMAIL.send({
      from: env.FEEDBACK_FROM,
      to: OWNER_EMAIL,
      replyTo: email || undefined,
      subject, text, html
    });
    return json({ ok:true, messageId:result.messageId });
  } catch (error) {
    console.error("DayWrap feedback email failed", error?.message || error);
    return json({ error:"Email delivery failed. Please try again later." }, 502);
  }
}
