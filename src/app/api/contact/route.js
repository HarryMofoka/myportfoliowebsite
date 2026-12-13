import { NextResponse } from "next/server";
import { checkRateLimit, verifySameOrigin } from "@lib/api-guard";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Cross-origin requests are not permitted." }, { status: 403 });
  }

  const rate = checkRateLimit(req, { key: "contact-form", limit: 8, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  try {
    const body = await req.json();
    if (typeof body?.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: `spam-${Date.now()}` }, { status: 200 });
    }

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json({ error: "Please enter your name (2-120 chars)." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (message.length < 10 || message.length > 2000) {
      return NextResponse.json(
        { error: "Please include a message between 10 and 2000 characters." },
        { status: 400 },
      );
    }

    const submission = {
      id: `inq_${Date.now().toString(36)}`,
      name,
      email,
      message,
      receivedAt: new Date().toISOString(),
      source: "myportfoliowebsite",
    };

    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    let deliveredVia = "local-log";
    if (webhookUrl) {
      const resp = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
        signal: AbortSignal.timeout(8000),
      });
      if (resp.ok) {
        deliveredVia = "webhook";
      }
    }

    return NextResponse.json({ ok: true, deliveredVia, submission }, { status: 201 });
  } catch (error) {
    console.error("Contact submission failed:", error);
    return NextResponse.json({ error: "Unable to process contact inquiry." }, { status: 500 });
  }
}
