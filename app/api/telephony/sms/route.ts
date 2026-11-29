import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const incomingText = String(formData.get("Body") || "").trim();
    const fromNumber = String(formData.get("From") || "");

    // Yahan apna custom reply message likho:
    const customReply = `Hi! Thanks for messaging Zyntax AI (${fromNumber}). We received: "${incomingText}". Reply BOOK to schedule your priority slot!`;

    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${customReply}</Message>
</Response>`;

    return new NextResponse(twiml, {
      status: 200,
      headers: { "Content-Type": "text/xml" }
    });
  } catch {
    const fallbackTwiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>Thanks for reaching out to Zyntax AI! Our team will connect with you shortly.</Message>
</Response>`;
    return new NextResponse(fallbackTwiml, {
      status: 200,
      headers: { "Content-Type": "text/xml" }
    });
  }
}
