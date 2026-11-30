import { NextResponse } from "next/server";

// In-memory daily rate limit per normalized phone number (resets every 24h)
const dailyDemoCalls = new Map<string, string>();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      phone,
      niche = "dental",
      businessName = "Zyntax AI Demo",
      consent = false
    } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required." }, { status: 400 });
    }

    if (!consent) {
      return NextResponse.json(
        { error: "Explicit caller consent is required before initiating a test call." },
        { status: 400 }
      );
    }

    const cleanedTo = phone.replace(/[^\d+]/g, "");
    const toNumber = cleanedTo.startsWith("+") ? cleanedTo : `+1${cleanedTo}`;

    if (toNumber.length < 10 || toNumber.length > 16) {
      return NextResponse.json(
        { error: "Please enter a valid international phone number (e.g., +919876543210)." },
        { status: 400 }
      );
    }

    // Enforce max 1 demo call per phone number per UTC day
    const today = new Date().toISOString().slice(0, 10);
    if (dailyDemoCalls.get(toNumber) === today) {
      return NextResponse.json(
        {
          error: "Rate limit reached: Only 1 live demo call per phone number per day is permitted."
        },
        { status: 429 }
      );
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Twilio credentials are not configured on the server."
        },
        { status: 500 }
      );
    }

    const origin = new URL(req.url).origin;
    const webhookUrl = `${origin}/api/telephony/inbound?niche=${encodeURIComponent(
      niche
    )}&business=${encodeURIComponent(businessName)}`;

    const params = new URLSearchParams();
    params.append("To", toNumber);
    params.append("From", fromNumber);
    params.append("Url", webhookUrl);
    params.append("Method", "POST");

    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`;
    const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");

    const response = await fetch(twilioUrl, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: params.toString()
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          error: data.message || "Twilio call failed.",
          code: data.code
        },
        { status: response.status }
      );
    }

    dailyDemoCalls.set(toNumber, today);

    return NextResponse.json({
      success: true,
      callSid: data.sid,
      message: `Calling ${toNumber} now! Answer your phone to hear the AI greeting.`
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
