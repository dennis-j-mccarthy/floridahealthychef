import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { emailInquiry } from "@/lib/contactEmail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please provide a valid email address." },
      { status: 400 }
    );
  }
  if (!message) {
    return NextResponse.json(
      { ok: false, error: "Please include a message." },
      { status: 400 }
    );
  }

  const inquiry = {
    firstName: String(body.firstName ?? "").trim(),
    lastName: String(body.lastName ?? "").trim(),
    email,
    phone: String(body.phone ?? "").trim(),
    service: String(body.service ?? "").trim(),
    message,
  };

  // Saved first so nothing is lost if email fails; it shows in /admin either way.
  await prisma.contactMessage.create({ data: inquiry });

  // Then emailed to Beth (Resend). A failure is logged, not shown to the visitor.
  await emailInquiry(inquiry);

  return NextResponse.json({ ok: true });
}
