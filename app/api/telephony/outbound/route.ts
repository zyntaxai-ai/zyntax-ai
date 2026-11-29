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

    // Niche-specific AI greeting script (TwiML)
    const scripts: Record<string, string> = {
      dental: `Hello! This is the Zyntax A I Receptionist calling on behalf of ${businessName}. We noticed a missed call from this number. Would you like to book a priority dental appointment or emergency exam today?`,
      realestate: `Hello! This is the Zyntax A I Concierge calling from ${businessName}. We saw your property inquiry come in. Are you looking to schedule a private tour or get pricing details?`,
      consulting: `Hello! This is the Zyntax A I Assistant calling on behalf of ${businessName}. We missed your call earlier. Let us lock in a quick discovery consultation slot for you.`
    };

    const greeting = scripts[niche] || scripts.dental;
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna-Neural">${greeting}</Say>
  <Pause length="1"/>
  <Say voice="Polly.Joanna-Neural">Thank you for testing Zyntax A I. Have a great day!</Say>
</Response>`;

    // Clean phone number format (+91 or +1)
    const cleanedTo = phone.replace(/[^\d+]/g, "");
    const toNumber = cleanedTo.startsWith("+") ? cleanedTo : `+1${cleanedTo}`;

    const params = new URLSearchParams();
    params.append("To", toNumber);
    params.append("From", fromNumber);
    params.append("Twiml", twiml);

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
      message: `Calling ${toNumber} now!`
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
