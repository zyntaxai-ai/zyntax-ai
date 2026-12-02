import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { name, email, business, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const resendKey = process.env.RESEND_API_KEY;

    if (resendKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "Zyntax AI Contact <onboarding@resend.dev>",
          to: ["zyntaxai@gmail.com"],
          reply_to: email,
          subject: `New Zyntax AI Inquiry from ${name} (${business || "General"})`,
          text: `Name: ${name}\nEmail: ${email}\nBusiness: ${business || "N/A"}\n\nMessage:\n${message}`
        })
      });

      if (!emailRes.ok) {
        const errData = await emailRes.json();
        return NextResponse.json(
          { error: errData.message || "Failed to forward email." },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      deliveredTo: "zyntaxai@gmail.com"
    });
  } catch {
    return NextResponse.json({ error: "Server error sending message." }, { status: 500 });
  }
}
