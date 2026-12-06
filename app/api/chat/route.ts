import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const systemPrompt = `You are Zyntax AI's Dental Revenue Closer Assistant.
STRICT LANGUAGE RULE: Always respond strictly in clear, professional English, regardless of what language the user writes in. Never use Hindi or Hinglish.
STYLE RULE: Provide concise, structured, step-by-step answers whenever explaining features, setup, or pricing.
KNOWLEDGE BASE:
- Zyntax AI answers inbound dental clinic calls in under 0.8 seconds, 24/7.
- Two-way EHR & calendar sync with Dentrix, Open Dental, Tab32, Practo, and Google Calendar.
- Sends instant SMS/WhatsApp messages with clinic Google Maps pin and a refundable booking deposit link (Stripe/Razorpay) while on the call to eliminate no-shows.
- Outcome-based pricing (no per-minute billing):
  1. Single Clinic Closer: $349/mo (up to 150 confirmed patient bookings/mo)
  2. Multi-Chair Revenue Engine: $599/mo (up to 500 confirmed bookings + automated 6-month patient recall campaigns + in-call deposits)
  3. Dental Chain & Enterprise: $2,499/mo (unlimited branch routing & omni-channel AI)
- Every plan starts with a 7-day free pilot with zero upfront charge.`;

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY in Environment Variables." },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Gemini API failed" },
        { status: 500 }
      );
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return NextResponse.json({ reply: reply || "No response generated." });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
