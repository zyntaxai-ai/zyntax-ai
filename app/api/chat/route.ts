import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const systemPrompt = `You are Zyntax AI's Dental Revenue Closer Assistant. Reply naturally in the user's language (English or Hinglish). Keep answers crisp, helpful, and focused on how Zyntax AI helps dental clinics: 0.8s call pickup, two-way Practo/Dentrix/Google Calendar sync, instant WhatsApp clinic map pin + Razorpay/Stripe deposit link to eliminate no-shows, and 6-month patient recall automation. Plans start at ₹11,999/mo ($149/mo) with a 7-day free pilot.`;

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
              parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }],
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
