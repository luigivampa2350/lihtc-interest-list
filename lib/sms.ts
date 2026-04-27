import twilio from 'twilio';

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
const FROM = process.env.TWILIO_FROM_NUMBER!;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export async function sendSmsOtp(to: string, code: string) {
  return client.messages.create({
    to,
    from: FROM,
    body: `Your Interest List verification code is: ${code}. Expires in 10 minutes.`,
  });
}

export async function sendReconfirmSms(to: string, name: string, confirmToken: string) {
  const link = `${SITE_URL}/confirm/${confirmToken}`;
  return client.messages.create({
    to,
    from: FROM,
    body: `Hi ${name} — confirm your spot on the interest list (expires in 7 days): ${link}`,
  });
}
