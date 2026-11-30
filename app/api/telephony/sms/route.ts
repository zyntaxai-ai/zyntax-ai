import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const rawBody = String(formData.get("Body") || "").trim();
    const upperBody = rawBody.toUpperCase();

    let replyMessage =
      "Thanks for messaging Zyntax AI! We have logged your note and will confirm your scheduling request shortly. Reply STOP to opt out.";

    if (["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT"].includes(upperBody)) {
      replyMessage =
        "You have been unsubscribed from Zyntax AI automated SMS messages and will receive no further texts. Reply START to resubscribe.";
    } else if (["START", "YES", "UNSTOP"].includes(upperBody)) {
      replyMessage =
        "You have resubscribed to Zyntax AI scheduling SMS notifications. Reply STOP anytime to opt out.";
    } else if (upperBody === "HELP") {
      replyMessage =
        "Zyntax AI Scheduling Support: Reply with your preferred appointment time or reply STOP to opt out.";
    }

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${replyMessage}</Message>
</Response>`;

    return new NextResponse(twiml, {
      status: 200,
      headers: { "Content-Type": "text/xml" }
    });
  } catch {
    const fallbackTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>Thanks for reaching out! Reply STOP anytime to opt out.</Message>
</Response>`;
    return new NextResponse(fallbackTwiml, {
      status: 200,
      headers: { "Content-Type": "text/xml" }
    });
  }
}
