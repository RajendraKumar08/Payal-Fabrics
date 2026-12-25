import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid email request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ message: "Invalid email request." }, { status: 400 });
  }

  const { to, subject, message } = body as Record<string, unknown>;
  const recipient = typeof to === "string" ? to.trim() : "";
  const emailSubject = typeof subject === "string" && subject.trim() ? subject.trim() : "Order Confirmed";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return NextResponse.json({ message: "A valid recipient email is required." }, { status: 400 });
  }
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ message: "Email content is required." }, { status: 400 });
  }

  const gmailPassword = process.env.GMAIL_APP_PASSWORD;
  const gmailUser = process.env.GMAIL_USER || "myphonestorage1rkdbp@gmail.com";
  if (!gmailPassword) {
    return NextResponse.json({ message: "GMAIL_APP_PASSWORD is not configured." }, { status: 500 });
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailPassword,
    },
  });

  try {
    await transporter.sendMail({
      from: `Payal Fabrics <${gmailUser}>`,
      to: recipient,
      subject: emailSubject,
      html: message,
    });

    return NextResponse.json({ message: "Email sent successfully." });
  } catch (error) {
    const errorCode =
      typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
        ? error.code
        : undefined;
    console.error("Email delivery failed:", errorCode || "SMTP error");
    return NextResponse.json(
      {
        message: "Order confirmed, but the confirmation email could not be sent. Please contact support.",
        ...(errorCode ? { code: errorCode } : {}),
      },
      { status: 502 }
    );
  }
}
