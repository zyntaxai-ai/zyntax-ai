import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// In-memory rate limiter (resets on serverless cold start; upgrade to Upstash Redis at high traffic)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  if (record.count >= maxRequests) {
    return true;
  }

  record.count += 1;
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone, scenario, style, turnstileToken } = body;

    // 1. Optional Cloudflare Turnstile Bot Check (Activates automatically when TURNSTILE_SECRET_KEY is set in Vercel)
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (turnstileSecret) {
      if (!turnstileToken) {
        return NextResponse.json(
          { error: "Security verification required. Please complete the check." },
          { status: 400 }
        );
      }

      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: turnstileToken,
          }),
        }
      );
      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        return NextResponse.json(
          { error: "Bot verification failed. Please refresh and try again." },
          { status: 403 }
        );
      }
    }

    // 2. Strict E.164 Phone Validation
    if (!phone || typeof phone !== "string") {
      return NextResponse.json({ error: "Phone number is required." }, { status: 400 });
    }

    const cleanPhone = phone.trim().startsWith("+")
      ? phone.trim().replace(/[\s()-]/g, "")
      : `+1${phone.trim().replace(/\D/g, "")}`;

    if (!/^\+[1-9]\d{9,14}$/.test(cleanPhone)) {
      return NextResponse.json(
        { error: "Invalid phone number format. Include country code (e.g., +14155550199)." },
        { status: 400 }
      );
    }

    // 3. IP & Phone Rate Limiting (Protects Twilio Credits / Toll Fraud)
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-ip";

    const ipBlocked = checkRateLimit(`ip:${clientIp}`, 3, 60 * 60 * 1000); // Max 3 calls/hr per IP
    const phoneBlocked = checkRateLimit(`phone:${cleanPhone}`, 2, 24 * 60 * 60 * 1000); // Max 2 calls/day per phone

    if (ipBlocked || phoneBlocked) {
      return NextResponse.json(
        {
          error:
            "Demo call limit reached. Please try again later or request a pilot walkthrough.",
        },
        { status: 429 }
      );
    }

    // 4. Twilio Server Credentials Check
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "https://zyntax-ai-seven.vercel.app"
    ).replace(/\/$/, "");

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        { error: "Twilio credentials are not configured on the server." },
        { status: 500 }
      );
    }

    const safeScenario = ["emergency", "treatment", "recall", "realestate"].includes(scenario)
      ? scenario
      : "emergency";
    const safeStyle = style === "English + Español" ? "Spanish" : "English";

    const voiceWebhookUrl = `${appUrl}/api/voice-agent?scenario=${encodeURIComponent(
      safeScenario
    )}&style=${encodeURIComponent(safeStyle)}`;

    const twilioEndpoint = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`;
    const formParams = new URLSearchParams({
      To: cleanPhone,
      From: fromNumber,
      Url: voiceWebhookUrl,
      Method: "POST",
      StatusCallback: `${appUrl}/api/call-status`,
      StatusCallbackEvent: "completed",
      StatusCallbackMethod: "POST",
    });

    const twilioResponse = await fetch(twilioEndpoint, {
      method: "POST",
      headers: {
        Authorization:
          "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formParams.toString(),
    });

    const twilioData = await twilioResponse.json();

    if (!twilioResponse.ok) {
      return NextResponse.json(
        { error: twilioData.message || "Twilio rejected the outbound call." },
        { status: 502 }
      );
    }

    await supabase.from("call_logs").insert({
      phone: cleanPhone,
      scenario: safeScenario,
      direction: "outbound",
      status: "ringing",
      chair_booked: false,
      estimated_value: 0,
      verified_collected: 0,
      call_sid: twilioData.sid,
      is_demo: true,
    });

    return NextResponse.json({ success: true, sid: twilioData.sid });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to initiate demo call." },
      { status: 500 }
    );
  }
}
