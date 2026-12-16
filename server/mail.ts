import { createTransport } from 'nodemailer';

/** Send an account verification link. Without SMTP configured, log it server-side. */
export async function sendVerificationEmail(to: string, verifyUrl: string): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.MAIL_FROM?.trim() || 'Cardlash <no-reply@localhost>';

  if (!host) {
    console.log(`[verify-email] for ${to}: ${verifyUrl}`);
    return;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = createTransport({
    host,
    port,
    secure: port === 465,
    auth: user ? { user, pass } : undefined,
  });
  await transporter.sendMail({
    from,
    to,
    subject: 'Verify your Cardlash email',
    text: `Verify your email (link valid 1 hour):\n${verifyUrl}\n\nIf you did not create an account, ignore this email.`,
  });
}
