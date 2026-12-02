import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message = "" } = await req.json();
    const q = String(message).toLowerCase();

    const openAiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    // 1. If OpenAI API key is added in Vercel
    if (openAiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are Zyntax AI Concierge. Answer concisely in English or Hinglish. Plans: Solo ($99/mo), Starter ($199/mo), Growth ($299/mo - unlocks vAdvance), Enterprise ($599/mo). 7-day free pilot, no card required. Official contact: zyntaxai@gmail.com."
            },
            { role: "user", content: message }
          ],
          max_tokens: 180
        })
      });
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content;
      if (reply) return NextResponse.json({ reply });
    }

    // 2. If Gemini API key is added in Vercel
    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are Zyntax AI assistant. Keep reply under 3 short sentences. Plans: Solo ($99/mo), Starter ($199/mo), Growth ($299/mo - unlocks vAdvance), Enterprise ($599/mo). 7-day free pilot with no card. Contact: zyntaxai@gmail.com. User question: ${message}`
                  }
                ]
              }
            ]
          })
        }
      );
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) return NextResponse.json({ reply });
    }

    // 3. Built-in Smart Fallback (works before API key is added)
    let fallback =
      "Zyntax AI answers inbound calls 24/7 in Hinglish & English, books calendar slots, and sends SMS/location follow-ups. Start a 7-Day Free Pilot with no card required, or email zyntaxai@gmail.com!";

    if (q.includes("price") || q.includes("plan") || q.includes("cost") || q.includes("dollar")) {
      fallback =
        "Our plans start at $99/mo (Solo), $199/mo (Starter), $299/mo (Growth — unlocks vAdvance), and $599/mo (Enterprise). Both USD ($) and INR (₹) payments are supported after sign-up.";
    } else if (q.includes("advance") || q.includes("beta") || q.includes("version")) {
      fallback =
        "Beta 2.0 is included free during your 7-Day Pilot. Upgrading to Growth ($299/mo) or Enterprise ($599/mo) automatically unlocks Zyntax AI vAdvance with 6-month patient recall and fast inquiry follow-up.";
    } else if (q.includes("contact") || q.includes("email") || q.includes("support")) {
      fallback =
        "You can reach our team directly at zyntaxai@gmail.com or use the Contact page form—your message is delivered straight to our inbox.";
    }

    return NextResponse.json({ reply: fallback });
  } catch {
    return NextResponse.json({
      reply: "Please reach out to zyntaxai@gmail.com and our team will assist you right away."
    });
  }
}
