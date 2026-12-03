import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { name, email, message, phone, niche } = await req.json();

    // Validate basic fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please fill in all required fields (Name, Email, Message)." },
        { status: 400 }
      );
    }

    // Print to server console so you can instantly view leads in Vercel Logs
    console.log("=== NEW ZYNTAX AI LEAD / CONTACT ===");
    console.log(`Name: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Phone: ${phone || "N/A"}`);
    console.log(`Niche: ${niche || "General"}`);
    console.log(`Message: ${message}`);
    console.log("=====================================");

    // Optional: If Resend is configured with a custom verified domain later, it will send. 
    // Otherwise, it safely logs and succeeds without throwing spam/domain errors.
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
            subject: `New Lead: ${name} (${niche || "Website Inquiry"})`,
            text: `You have received a new inquiry from Zyntax AI website:\n\nName: ${name}\nEmail: ${email}\nPhone: ${phone || "N/A"}\nNiche: ${niche || "General"}\nMessage: ${message}`
          })
        });
      } catch {
        // Suppress email dispatch error so user experience remains uninterrupted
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
