import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { message = "" } = await req.json();
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const openAiKey = process.env.OPENAI_API_KEY?.trim();

    const systemPrompt =
      "You are Zyntax AI Concierge, a helpful and friendly AI assistant for Zyntax AI (an automated AI voice receptionist and booking closer for Dental Clinics and Real Estate teams). Reply naturally in the user's language (English or Hinglish). Keep answers concise (2-4 short sentences). Key details: 7-Day Free Pilot with no credit card required; Plans: Solo ($99/mo or ₹8,999), Starter ($199/mo or ₹16,500), Growth ($299/mo or ₹24,900 - unlocks Zyntax AI vAdvance), Enterprise ($599/mo or ₹49,900). Official support email: zyntaxai@gmail.com.";

    // 1. Try OpenAI if configured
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
            { role: "system", content: systemPrompt },
            { role: "user", content: message }
          ],
          max_tokens: 200
        })
      });
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content;
      if (reply) return NextResponse.json({ reply });
    }

    // 2. Dynamically fetch available Gemini models for this API key
    if (geminiKey) {
      const encodedKey = encodeURIComponent(geminiKey);
      let candidateModels: string[] = [
        "models/gemini-2.5-flash",
        "models/gemini-2.5-flash-lite",
        "models/gemini-2.0-flash"
      ];

      try {
        const listRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodedKey}`
        );
        const listData = await listRes.json();
        if (Array.isArray(listData?.models)) {
          const validFlashModels = listData.models
            .filter(
              (m: { name?: string; supportedGenerationMethods?: string[] }) =>
                m.name &&
                m.name.includes("gemini") &&
                Array.isArray(m.supportedGenerationMethods) &&
                m.supportedGenerationMethods.includes("generateContent")
            )
            .map((m: { name: string }) => m.name);

          if (validFlashModels.length > 0) {
            // Prefer flash models first
            const flashFirst = [
              ...validFlashModels.filter((n: string) => n.includes("flash")),
              ...validFlashModels.filter((n: string) => !n.includes("flash"))
            ];
            candidateModels = flashFirst.slice(0, 4);
          }
        }
      } catch {
        // Use default candidateModels if list call fails
      }

      let lastError = "";
      for (const modelName of candidateModels) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/${modelName}:generateContent?key=${encodedKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }]
                }
              ]
            })
          }
        );

        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (reply) {
          return NextResponse.json({ reply });
        }

        lastError = data?.error?.message || `HTTP ${res.status}`;
      }

      return NextResponse.json({
        reply: `Gemini API error (${lastError}). Please verify your key in Google AI Studio or email zyntaxai@gmail.com.`
      });
    }

    return NextResponse.json({
      reply:
        "GEMINI_API_KEY is not detected on the server yet. Please check Vercel Environment Variables and redeploy."
    });
  } catch (err: unknown) {
    return NextResponse.json({
      reply: `Server error: ${err instanceof Error ? err.message : "Unknown error"}`
    });
  }
}
