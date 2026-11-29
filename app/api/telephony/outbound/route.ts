import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { phone, niche = "dental", businessName = "Zyntax AI Demo" } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Twilio credentials missing in Vercel Environment Variables."
        },
        { status: 500 }
      );
    }

    // Clean phone number format (+91 or +1)
    const cleanedTo = phone.replace(/[^\d+]/g, "");
    const toNumber = cleanedTo.startsWith("+") ? cleanedTo : `+1${cleanedTo}`;

    // Use public URL instead of inline Twiml (required for Twilio Trial accounts)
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
          error: data.message || "Twilio call failed",
          code: data.code
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      callSid: data.sid,
      message: `Calling ${toNumber} now! Answer your phone to hear Zyntax AI.`
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
