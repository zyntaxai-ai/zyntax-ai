import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { phone, scenario, style } = await req.json();

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://zyntax-ai-seven.vercel.app";

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        { error: "Missing Twilio credentials in Vercel Environment Variables." },
        { status: 500 }
      );
    }

    // Voice script based on scenario & style
    const script =
      scenario === "recall"
        ? style === "Hinglish"
          ? "Namaste! Main Zyntax AI bol rahi hoon SmileCare Dental se. Aapke 6-month dental checkup ka reminder hai. Maine aapke phone par booking aur deposit link SMS kar diya hai. Dhanyavaad!"
          : "Hello! This is Zyntax AI calling from SmileCare Dental regarding your 6-month hygiene checkup. I have just sent your priority chair booking link via text message. Thank you!"
        : style === "Hinglish"
        ? "Namaste! SmileCare Dental emergency desk se Zyntax AI bol rahi hoon. Dr. Miller ka 4:30 PM slot lock karne ke liye maine aapke phone par clinic map pin aur deposit link bhej diya hai."
        : "Hello! This is Zyntax AI from SmileCare Dental. To lock your 4:30 PM emergency consultation chair, I have just texted your clinic map pin and refundable deposit link.";

    const twiml = `<Response><Say voice="Polly.Joanna">${script}</Say></Response>`;

    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`;
    const params = new URLSearchParams({
      To: phone,
      From: fromNumber,
      Twiml: twiml,
      StatusCallback: `${appUrl}/api/call-status`,
      StatusCallbackEvent: "completed",
      StatusCallbackMethod: "POST",
    });

    const twilioRes = await fetch(twilioUrl, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const twilioData = await twilioRes.json();

    if (!twilioRes.ok) {
      return NextResponse.json(
        { error: twilioData.message || "Twilio call failed" },
        { status: 500 }
      );
    }

    // Log call in Supabase so Closer Console updates live
    await supabase.from("call_logs").insert({
      phone,
      scenario: scenario || "emergency",
      style: style || "English",
      status: "in-progress",
      chair_booked: true,
      deposit_amount: 50,
      followup_pending: false,
      call_sid: twilioData.sid,
    });

    return NextResponse.json({ success: true, sid: twilioData.sid });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to trigger demo call" },
      { status: 500 }
    );
  }
}
