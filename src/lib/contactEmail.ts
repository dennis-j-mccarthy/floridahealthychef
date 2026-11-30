// Emails a contact-form inquiry to Beth through Resend. The sending domain is
// joyfulwellnesswithbeth.com (already verified in Resend); Reply goes to the
// person who wrote in. Needs RESEND_API_KEY and CONTACT_TO_EMAIL; without
// them it does nothing and the inquiry is still saved for /admin.
// CONTACT_CC_EMAIL (default yogabeth@mac.com) gets a copy.

export type ContactInquiry = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  service: string;
  message: string;
};

// Every inquiry is also copied to Beth's own inbox (Dennis, 11/30).
const CC = process.env.CONTACT_CC_EMAIL ?? "yogabeth@mac.com";

const FROM = process.env.CONTACT_FROM_EMAIL || "Beautiful Foods by Beth <inquiries@joyfulwellnesswithbeth.com>";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function emailInquiry(q: ContactInquiry): Promise<"sent" | "skipped" | "failed"> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) return "skipped";

  const toList = to.split(",").map((s) => s.trim()).filter(Boolean);
  const ccList = CC.split(",").map((s) => s.trim()).filter(Boolean)
    .filter((c) => !toList.some((t) => t.toLowerCase() === c.toLowerCase()));

  const name = [q.firstName, q.lastName].filter(Boolean).join(" ") || q.email;
  const rows: [string, string][] = [
    ["Name", name],
    ["Email", q.email],
    ["Phone", q.phone || "—"],
    ["Interested in", q.service || "—"],
  ];
  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\n${q.message}\n\n— Sent from the contact form on floridahealthychef.com. Reply to this email to answer ${name}.`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1a1a2e;line-height:1.5">
<p style="margin:0 0 12px">New inquiry from the website.</p>
<table style="border-collapse:collapse;margin:0 0 16px">${rows
    .map(([k, v]) => `<tr><td style="padding:2px 14px 2px 0;color:#6b7280">${esc(k)}</td><td style="padding:2px 0">${esc(v)}</td></tr>`)
    .join("")}</table>
<p style="margin:0 0 16px;white-space:pre-wrap">${esc(q.message)}</p>
<p style="margin:0;color:#6b7280;font-size:13px">Sent from the contact form on floridahealthychef.com. Reply to this email to answer ${esc(name)}.</p>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: toList,
        ...(ccList.length ? { cc: ccList } : {}),
        reply_to: q.email,
        subject: `New inquiry from ${name}${q.service ? ` · ${q.service}` : ""}`,
        text,
        html,
      }),
    });
    if (!res.ok) {
      console.error("[contact] Resend refused:", res.status, (await res.text()).slice(0, 300));
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("[contact] Resend error:", err);
    return "failed";
  }
}
