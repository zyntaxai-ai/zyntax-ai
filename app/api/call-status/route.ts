import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyTwilioWebhook } from "@/lib/twilio-security";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  const formData = await req.formData();

  const isValidTwilio = await verifyTwilioWebhook(req, formData);
  if (!isValidTwilio) {
    return new NextResponse("Forbidden: Invalid Twilio Signature", { status: 403 });
  }

  const callSid = formData.get("CallSid") as string | null;
  const callStatus = (formData.get("CallStatus") as string) || "completed";
  const duration = Number(formData.get("CallDuration") || 0);

  if (callSid) {
    await supabase
      .from("call_logs")
      .update({
        status: callStatus,
        duration_seconds: duration,
      })
      .eq("call_sid", callSid);
  }

  return new NextResponse("OK", { status: 200 });
}
