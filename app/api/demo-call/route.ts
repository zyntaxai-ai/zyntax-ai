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

    const cleanPhone = phone.trim().startsWith("+")
      ? phone.trim().replace(/\s+/g, "")
      : `+91${phone.trim().replace(/\s+/g, "")}`;

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL || "https://zyntax-ai-seven.vercel.app";

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        { error: "Twilio credentials missing in Vercel Environment Variables." },
        { status: 500 }
      );
    }

    // Connects call directly to real-time conversational webhook
    const voiceWebhookUrl = `${appUrl}/api/voice-agent?scenario=${encodeURIComponent(
      scenario || "emergency"
    )}&style=${encodeURIComponent(style || "English")}`;

    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Calls.json`;
    const params = new URLSearchParams({
      To: cleanPhone,
      From: fromNumber,
      Url: voiceWebhookUrl,
      Method: "POST",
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
        { error: twilioData.message || "Twilio rejected outbound call." },
        { status: 500 }
      );
    }

    await supabase.from("call_logs").insert({
      phone: cleanPhone,
      scenario: scenario || "emergency",
      style: style || "English",
      status: "ringing",
      chair_booked: false,
      deposit_amount: 0,
      followup_pending: true,
      call_sid: twilioData.sid,
    });

    return NextResponse.json({ success: true, sid: twilioData.sid });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to initiate call" },
      { status: 500 }
    );
  }
}
