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
        ? "Namaste! This call is recorded for quality purposes. Main Zyntax AI se bol raha hoon, Smile Care Dental Clinic ke liye. Kya aapko abhi daant mein tez dard ya sujan hai, ya aap routine checkup slot book karna chahte hain?"
        : "Hello! This call is recorded for quality assurance. I am calling from Zyntax AI for Smile Care Dental Clinic. Are you experiencing severe tooth pain or swelling right now, or would you like to book a routine checkup?"
      : isHinglish
      ? "Namaste! This call is recorded for quality purposes. Main Zyntax AI se bol raha hoon, Skyline Properties ke liye. Aapne humari property listing dekhi thi—kya aap 2 ya 3 BHK flat kharidne ke liye dekh rahe hain, aur aapka approximate budget range kya hai?"
      : "Hello! This call is recorded for quality assurance. I am calling from Zyntax AI for Skyline Properties regarding your property inquiry. Are you looking to buy or rent, and what is your approximate budget range?";

    const followUpScript = isDental
      ? isHinglish
        ? "Samajh gaya. Maine aapke liye aaj sham 5 baje ka priority slot reserve kar diya hai aur doctor ko emergency alert bhej diya hai. Clinic location aur confirmation link aapke WhatsApp aur SMS par bhej diya gaya hai. Dhanyavaad!"
        : "Understood. I have reserved a priority slot for you today at 5 PM and alerted the doctor on duty. Clinic location and confirmation details have been sent to your phone. Thank you!"
      : isHinglish
      ? "Bahut badhiya! Maine aapki requirement ko Hot Lead mark kar diya hai. Is budget range ke best options ka PDF brochure aur Google Maps location aapko bhej diya gaya hai, aur Saturday subah 11 baje ki site visit schedule kar di gayi hai. Dhanyavaad!"
      : "Great! I have tagged your inquiry as a priority Hot Lead. The property PDF brochure and Google Maps location pin have been sent to your phone, and your site visit is scheduled for Saturday at 11 AM. Thank you!";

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
