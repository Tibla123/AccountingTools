// Vercel serverless function: emails website enquiries via Resend.
// Handles the Email option of the quote form.
// Requires the RESEND_API_KEY environment variable in Vercel.

const TO_EMAILS = ["thabang@accountingtoolz.co.za", "modise@accounting-t.com", "info@accountingtoolz.co.za"];
const FROM_EMAIL = "Accounting Tools <noreply@accountingtoolz.co.za>";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const clean = (value, max = 2000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid request body" }, { status: 400 });
    }

    const name = clean(body.name, 200);
    const email = clean(body.email, 200);
    const phone = clean(body.phone, 50);
    const business = clean(body.business, 200);
    const service = clean(body.service, 200);
    const pkg = clean(body.package, 200);
    const timeline = clean(body.timeline, 100);
    const message = clean(body.message, 5000);
    const subject = clean(body.subject, 200).replace(/[\r\n]+/g, " ");

    if (!name || !email) {
      return Response.json({ error: "Name and email are required" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "A valid email address is required" }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "Email service is not configured" }, { status: 500 });
    }

    const lines = [
      ["Name", name],
      ["Email", email],
      ["Phone", phone],
      ["Business", business],
      ["Service", service],
      ["Package", pkg],
      ["Timeline", timeline],
      ["Message", message],
    ].filter(([, v]) => v);

    const html = `
      <h2>New enquiry from ${escapeHtml(name)}</h2>
      <table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse;">
        ${lines
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 12px;border:1px solid #eee;"><strong>${k}:</strong> ${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`
          )
          .join("")}
      </table>
      <p style="font-family:Arial,sans-serif;font-size:12px;color:#999;margin-top:20px;">Sent from the Accounting Tools website contact form.</p>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: TO_EMAILS,
        reply_to: email,
        subject: subject || `New enquiry from ${name}`,
        html,
      }),
    });

    if (!res.ok) {
      console.error("Resend error:", res.status, await res.text());
      return Response.json({ error: "Email could not be sent" }, { status: 502 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("send-contact-email failed:", error);
    return Response.json({ error: "Unexpected error" }, { status: 500 });
  }
}
