import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { name, email, message, phone, niche } = await req.json();

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please fill in all required fields (Name, Email, Message)." },
        { status: 400 }
      );
    }

    // Log lead data to Vercel console/logs
    console.log("=== NEW ZYNTAX AI LEAD / CONTACT ===");
    console.log(`Name: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Phone: ${phone || "N/A"}`);
    console.log(`Niche: ${niche || "General"}`);
    console.log(`Message: ${message}`);
    console.log("=====================================");

    // Dispatch formatted email via Resend API
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: "Zyntax AI Lead Bot <onboarding@resend.dev>",
            to: ["zyntaxai@gmail.com"],
            reply_to: email,
            subject: `🚀 New Zyntax AI Lead: ${niche || "Website Inquiry"}`,
            text: `
-----------------------------------------
NEW INQUIRY RECEIVED FROM ZYNTAX AI
-----------------------------------------
• Name: ${name}
• Email: ${email}
• Phone: ${phone || "Not provided"}
• Industry Niche: ${niche || "General"}

Message / Details:
${message}
-----------------------------------------
`
          })
        });
      } catch {
        // Suppress delivery error to keep user experience uninterrupted
      }
    }

    return NextResponse.json({
      success: true,
      message: "Thank you! Your message has been received. Our team will contact you shortly."
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Server error processing contact form." },
      { status: 500 }
    );
  }
}
