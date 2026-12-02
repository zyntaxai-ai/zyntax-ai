import { NextRequest, NextResponse } from "next/server";

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return false;
  }
  if (entry.count >= 5) return true;
  entry.count += 1;
  return false;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Demo rate limit reached. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { to, consent, niche = "dental", language = "hinglish" } = body;

    if (!consent) {
      return NextResponse.json(
        { error: "Mandatory consent is required before placing an automated call." },
        { status: 400 }
      );
    }

    if (!to || !/^\+[1-9]\d{7,14}$/.test(to.trim())) {
      return NextResponse.json(
        { error: "Enter a valid phone number with country code (e.g., +919876543210)." },
        { status: 400 }
      );
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        { error: "Twilio credentials are not configured on the server." },
        { status: 500 }
      );
    }

    const isDental = niche === "dental";
    const isHinglish = language === "hinglish";

    const introScript = isDental
      ? isHinglish
        ? "Namaste! Main Zyntax AI ka automated AI assistant bol raha hoon, Smile Care Dental Clinic ki taraf se, aur yeh call quality ke liye record ki ja rahi hai. Kya aapko abhi daant mein tez dard ya sujan hai, ya aap routine checkup slot book karna chahte hain?"
        : "Hello! I am an automated AI assistant calling from Zyntax AI on behalf of Smile Care Dental Clinic, and this call is recorded for quality assurance. Are you experiencing severe tooth pain or swelling right now, or would you like to book a routine checkup?"
      : isHinglish
      ? "Namaste! Main Zyntax AI ka automated AI assistant bol raha hoon, Skyline Properties ki taraf se, aur yeh call quality ke liye record ki ja rahi hai. Aapne humari property listing dekhi thi—kya aap flat kharidne ke liye dekh rahe hain ya rent ke liye, aur aapka approximate budget range kya hai?"
      : "Hello! I am an automated AI assistant calling from Zyntax AI on behalf of Skyline Properties, and this call is recorded for quality assurance. Regarding your recent property inquiry, are you looking to buy or rent, and what is your approximate budget range?";

    const followUpScript = isDental
      ? isHinglish
        ? "Samajh gaya. Maine aapki request note kar li hai aur clinic staff ko priority alert bhej diya hai taaki woh aapka slot confirm kar sakein. Clinic location aur details aapke phone par bhej di gayi hain. Dhanyavaad!"
        : "Understood. I have logged your request and alerted the clinic front-desk staff so they can confirm your priority slot. Clinic location and details have been sent to your phone. Thank you!"
      : isHinglish
      ? "Bahut badhiya! Maine aapki requirement ko priority lead mark kar diya hai. Is budget range ke options ki details aur location pin aapko bhej di gayi hai, aur site visit ke liye humari team aapke calendar slot par connect karegi. Dhanyavaad!"
      : "Great! I have marked your inquiry as a priority lead. Property details and location pin have been sent to your phone, and our advisor will confirm your preferred site visit slot. Thank you!";

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" timeout="4" speechTimeout="auto">
    <Say voice="Polly.Aditi">${escapeXml(introScript)}</Say>
  </Gather>
  <Say voice="Polly.Aditi">${escapeXml(followUpScript)}</Say>
</Response>`;

    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`;
    const params = new URLSearchParams();
    params.append("To", to.trim());
    params.append("From", fromNumber);
    params.append("Twiml", twiml);

    const twilioRes = await fetch(twilioUrl, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: params.toString()
    });

    const twilioData = await twilioRes.json();

    if (!twilioRes.ok) {
      return NextResponse.json(
        { error: twilioData.message || "Twilio failed to initiate the demo call." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      callSid: twilioData.sid,
      niche,
      language
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
