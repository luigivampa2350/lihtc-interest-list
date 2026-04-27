import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = process.env.EMAIL_FROM ?? 'Interest List <noreply@yourdomain.com>';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export async function sendEmailOtp(to: string, name: string, code: string) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: `Your verification code: ${code}`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;max-width:520px;margin:0 auto;padding:40px 24px;background:#FBFBFD;">
        <img src="${SITE_URL}/logo.png" alt="Interest List" style="height:32px;margin-bottom:32px;" />
        <h1 style="font-size:22px;font-weight:600;color:#1d1d1f;margin:0 0 8px;">Verify your email</h1>
        <p style="font-size:15px;color:#6e6e73;margin:0 0 32px;">Hi ${name}, use the code below to verify your email address.</p>
        <div style="background:#f5f5f7;border-radius:12px;padding:24px;text-align:center;letter-spacing:8px;font-size:32px;font-weight:700;color:#1d1d1f;font-variant-numeric:tabular-nums;margin-bottom:32px;">
          ${code}
        </div>
        <p style="font-size:13px;color:#aeaeb2;">This code expires in 10 minutes. If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });
}

export async function sendReconfirmEmail(
  to: string,
  name: string,
  confirmToken: string,
  position: number
) {
  const link = `${SITE_URL}/confirm/${confirmToken}`;
  return resend.emails.send({
    from: FROM,
    to,
    subject: 'Action required — Confirm your place on the Interest List',
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;max-width:520px;margin:0 auto;padding:40px 24px;background:#FBFBFD;">
        <img src="${SITE_URL}/logo.png" alt="Interest List" style="height:32px;margin-bottom:32px;" />
        <h1 style="font-size:22px;font-weight:600;color:#1d1d1f;margin:0 0 8px;">Keep your spot — you have 7 days</h1>
        <p style="font-size:15px;color:#6e6e73;margin:0 0 8px;">Hi ${name},</p>
        <p style="font-size:15px;color:#6e6e73;margin:0 0 32px;">
          You're currently <strong style="color:#1d1d1f;">#${position}</strong> on the interest list.
          To keep your place, please confirm you're still interested by clicking the button below.
          If you don't confirm within 7 days, your spot will be released to the next person in line.
        </p>
        <a href="${link}" style="display:inline-block;background:#0071e3;color:#fff;font-size:15px;font-weight:600;padding:14px 28px;border-radius:980px;text-decoration:none;margin-bottom:32px;">
          Yes, I'm still interested →
        </a>
        <p style="font-size:13px;color:#aeaeb2;">
          Or copy this link: <a href="${link}" style="color:#0071e3;">${link}</a>
        </p>
      </div>
    `,
  });
}

export async function sendWelcomeEmail(to: string, name: string, position: number) {
  return resend.emails.send({
    from: FROM,
    to,
    subject: "You're on the Interest List!",
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text',sans-serif;max-width:520px;margin:0 auto;padding:40px 24px;background:#FBFBFD;">
        <img src="${SITE_URL}/logo.png" alt="Interest List" style="height:32px;margin-bottom:32px;" />
        <h1 style="font-size:22px;font-weight:600;color:#1d1d1f;margin:0 0 8px;">You're officially on the list.</h1>
        <p style="font-size:15px;color:#6e6e73;margin:0 0 8px;">Hi ${name},</p>
        <p style="font-size:15px;color:#6e6e73;margin:0 0 32px;">
          Your place is confirmed. You are currently <strong style="color:#1d1d1f;">#${position}</strong> on the interest list.
          We'll reach out when applications open or your position moves up significantly.
        </p>
        <p style="font-size:13px;color:#aeaeb2;">Every 60 days we'll send a quick re-confirmation to keep the list active and high-intent.</p>
      </div>
    `,
  });
}
