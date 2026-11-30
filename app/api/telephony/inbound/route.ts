import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const niche = url.searchParams.get("niche") || "dental";
  const business = url.searchParams.get("business") || "Zyntax AI Partner";

  const prompts: Record<string, string> = {
    dental: `Hello! Thank you for calling ${business}. Please note this call may be recorded for scheduling accuracy. Our front desk is currently assisting patients. Please share your name and preferred appointment time, without sharing sensitive medical details.`,
    realestate: `Hello! You have reached ${business}. Please note this call may be recorded for quality and scheduling. Our advisors are currently on a property tour. Are you calling to schedule a site visit or ask about a listing?`,
    consulting: `Hello! Thanks for calling ${business}. Please note this call may be recorded for intake accuracy. Our team is currently in a client session. Would you like to schedule a discovery call, and what day works best for you?`
  };

  const openingLine = prompts[niche] || prompts.dental;
  const gatherAction = `${url.origin}/api/telephony/gather?niche=${encodeURIComponent(
    niche
  )}&business=${encodeURIComponent(business)}`;

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Gather input="speech" timeout="5" speechTimeout="auto" action="${gatherAction}" method="POST">
    <Say voice="Polly.Joanna-Neural">${openingLine}</Say>
  </Gather>
  <Say voice="Polly.Joanna-Neural">We did not catch that. Feel free to send a text message to this number, and reply STOP anytime to opt out. Goodbye!</Say>
</Response>`;

  return new NextResponse(twiml, {
    status: 200,
    headers: { "Content-Type": "text/xml" }
  });
}
