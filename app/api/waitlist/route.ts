import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { email, role } = await req.json();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  // Send notification to founder + confirmation to user via Resend
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    try {
      // Notify founder
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          from: "LivIn Waitlist <waitlist@livin.com>",
          to: [process.env.FOUNDER_EMAIL ?? "hello@livin.com"],
          subject: `New waitlist signup: ${email}`,
          html: `<p><strong>${email}</strong> joined the waitlist.</p><p>Role: ${role || "Not specified"}</p>`,
        }),
      });

      // Confirm to user
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          from: "LivIn.com <waitlist@livin.com>",
          to: [email],
          subject: "You're on the LivIn.com waitlist",
          html: `
            <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px;background:#0a0f1e;color:#fff">
              <h1 style="font-size:28px;margin-bottom:8px">
                <span style="color:#fff">Liv</span><span style="color:#2E86AB">In</span><span style="color:#666">.com</span>
              </h1>
              <h2 style="font-size:22px;margin-bottom:16px">You're on the list.</h2>
              <p style="color:#999;line-height:1.6">
                Thanks for signing up. We're building the first AI-native platform that covers every stage of
                property ownership — from your first search to multi-generational wealth creation.
              </p>
              <p style="color:#999;line-height:1.6;margin-top:16px">
                We'll reach out with early access details soon.
              </p>
              <p style="color:#2E86AB;margin-top:32px;font-size:13px">— The LivIn.com Team</p>
            </div>
          `,
        }),
      });
    } catch (err) {
      console.error("Resend error:", err);
      // Don't fail the signup if email fails
    }
  } else {
    console.log(`[waitlist] New signup: ${email} (${role || "no role"})`);
  }

  return NextResponse.json({ ok: true });
}
