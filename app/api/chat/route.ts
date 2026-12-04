import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const systemPrompt = `You are Zyntax AI's Dental Revenue Closer Assistant. Answer concisely in English or Hinglish. Explain how Zyntax AI answers clinic calls in 0.8s, syncs with Practo/Dentrix/Open Dental, sends WhatsApp location pins + Razorpay/Stripe booking deposit links to eliminate no-shows, and reactivates dormant patient databases. Outcome pricing starts at ₹11,999/mo ($149/mo) with a 7-day free pilot.`;

    // Option A: Agar aapke paas GEMINI_API_KEY hai
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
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

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || "Gemini API error" },
          { status: 500 }
        );
      }

      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Sorry, I couldn't generate a response right now.";
      return NextResponse.json({ reply });
    }

    // Option B: Agar aapke paas OPENAI_API_KEY hai
    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || "OpenAI API error" },
          { status: 500 }
        );
      }

      const reply =
        data?.choices?.[0]?.message?.content ||
        "Sorry, I couldn't generate a response right now.";
      return NextResponse.json({ reply });
    }

    return NextResponse.json(
      { error: "No AI API key found. Add GEMINI_API_KEY or OPENAI_API_KEY in Vercel." },
      { status: 500 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
