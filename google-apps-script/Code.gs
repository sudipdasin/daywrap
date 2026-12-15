const OWNER_EMAIL = "das.consultancy.in@gmail.com";

function json(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "{}";
    const body = JSON.parse(raw);
    if (body.website) return json({ ok: true });
    const name = String(body.name || "").trim().slice(0, 100);
    const email = String(body.email || "").trim().slice(0, 254);
    const category = String(body.category || "General feedback").trim().slice(0, 80);
    const rating = String(body.rating || "").trim().slice(0, 8);
    const message = String(body.message || "").trim().slice(0, 4000);
    const theme = String(body.theme || "unknown").trim().slice(0, 60);
    const page = String(body.page || "/").trim().slice(0, 160);
    if (message.length < 8) return json({ ok: false, error: "Feedback is too short." });
    if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return json({ ok: false, error: "Invalid email address." });
    }
    if (body.consent !== "on") return json({ ok: false, error: "Consent is required." });

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) return json({ ok: false, error: "Please try again shortly." });
    try {
      const props = PropertiesService.getScriptProperties();
      const last = Number(props.getProperty("LAST_FEEDBACK_SENT") || 0);
      if (Date.now() - last < 3000) return json({ ok: false, error: "Please wait a moment before sending another message." });
      const subject = "DayWrap feedback: " + category;
      const text = [
        "New private DayWrap website feedback", "",
        "Name: " + (name || "Not provided"),
        "Email: " + (email || "Not provided"),
        "Category: " + category,
        "Rating: " + (rating || "Not provided"),
        "Theme: " + theme,
        "Page: " + page,
        "Received: " + new Date().toISOString(), "",
        "Feedback:", message
      ].join("\\n");
      MailApp.sendEmail({
        to: OWNER_EMAIL,
        subject: subject,
        body: text,
        replyTo: email || undefined,
        name: "DayWrap Feedback"
      });
      props.setProperty("LAST_FEEDBACK_SENT", String(Date.now()));
    } finally {
      lock.releaseLock();
    }
    return json({ ok: true });
  } catch (err) {
    console.error("DayWrap feedback delivery failed", err);
    return json({ ok: false, error: "Feedback could not be delivered. Please try again later." });
  }
}
