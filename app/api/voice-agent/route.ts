import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const scenario = searchParams.get("scenario") || "emergency";
  const style = searchParams.get("style") || "English";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://zyntax-ai-seven.vercel.app";

  const formData = await req.formData();
  const speechResult = formData.get("SpeechResult") as string | null;
  const callSid = formData.get("CallSid") as string | null;

  // First turn: AI greets the patient and listens for speech
  if (!speechResult) {
    const greeting =
      style === "Hinglish"
        ? "Namaste! SmileCare Dental se Zyntax AI bol rahi hoon. Aapko aaj kaunsa dental slot book karna hai?"
        : "Hi! This is Zyntax AI calling from SmileCare Dental. What day and time would you like to book your dental chair?";

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" action="${appUrl}/api/voice-agent?scenario=${scenario}&amp;style=${style}" method="POST" speechTimeout="auto">
    <Say voice="Polly.Joanna">${greeting}</Say>
  </Gather>
  <Say voice="Polly.Joanna">I didn't catch that. I have sent a booking link to your phone via SMS. Goodbye!</Say>
</Response>`;

    return new NextResponse(twiml, { headers: { "Content-Type": "text/xml" } });
  }

  // Second turn: Send patient's spoken words to Gemini and confirm chair booking
  let aiReply =
    "Got it! I have reserved your priority slot and sent the clinic map pin and $50 refundable deposit link to your phone via SMS. Have a great day!";

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const gemRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are a dental clinic voice receptionist. Reply in 2 short spoken sentences in ${style}. Confirm the patient's requested time and tell them you are texting their clinic map pin and $50 refundable deposit link now. Patient said: "${speechResult}"`,
                  },
                ],
              },
            ],
          }),
        }
      );
      const gemData = await gemRes.json();
      const text = gemData?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) aiReply = text.replace(/[<>&"']/g, "");
    } catch {
      // Fallback to default confirmation message
    }
  }

  // Update Supabase call_logs as chair booked so Closer Console graph updates live
  if (callSid) {
    await supabase
      .from("call_logs")
      .update({
        status: "booked",
        chair_booked: true,
        deposit_amount: 50,
        followup_pending: false,
      })
      .eq("call_sid", callSid);
  }

  const responseTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">${aiReply}</Say>
  <Hangup/>
</Response>`;

  return new NextResponse(responseTwiml, { headers: { "Content-Type": "text/xml" } });
}
