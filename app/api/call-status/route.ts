import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const callSid = formData.get("CallSid") as string;
    const toPhone = formData.get("To") as string;
    const callStatus = formData.get("CallStatus") as string;

    if (callSid) {
      await supabase
        .from("call_logs")
        .update({ status: callStatus || "completed" })
        .eq("call_sid", callSid);
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;
    const whatsappFrom = process.env.TWILIO_WHATSAPP_NUMBER; // Optional: e.g. "whatsapp:+14155238886"
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://zyntax-ai-seven.vercel.app";

    if (accountSid && authToken && fromNumber && toPhone && callStatus === "completed") {
      const smsBody = `SmileCare Dental (via Zyntax AI): Your priority chair is reserved! Complete your $50 refundable deposit here: ${appUrl}/billing | Clinic Map: https://maps.google.com`;

      const msgUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
      const authHeader =
        "Basic " + Buffer.from(`${accountSid}:${authToken}`).toString("base64");

      // Send Post-Call SMS
      await fetch(msgUrl, {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: toPhone,
          From: fromNumber,
          Body: smsBody,
        }).toString(),
      });

      // Send Post-Call WhatsApp if TWILIO_WHATSAPP_NUMBER is configured
      if (whatsappFrom) {
        await fetch(msgUrl, {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            To: `whatsapp:${toPhone}`,
            From: whatsappFrom,
            Body: smsBody,
          }).toString(),
        });
      }
    }

    return new NextResponse("<Response/>", {
      status: 200,
      headers: { "Content-Type": "text/xml" },
    });
  } catch {
    return new NextResponse("<Response/>", { status: 200 });
  }
}
