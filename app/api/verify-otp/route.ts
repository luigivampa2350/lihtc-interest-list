import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { verifyOtp } from '@/lib/otp';
import { sendWelcomeEmail } from '@/lib/email';
import { log } from '@/lib/audit';
import { OtpType } from '@prisma/client';

const schema = z.object({
  prospectId: z.string().min(1),
  emailCode: z.string().length(6),
  smsCode: z.string().length(6),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 422 });
  }

  const { prospectId, emailCode, smsCode } = parsed.data;

  const prospect = await prisma.prospect.findUnique({ where: { id: prospectId } });
  if (!prospect) {
    return NextResponse.json({ error: 'Prospect not found.' }, { status: 404 });
  }
  if (prospect.status === 'ACTIVE') {
    return NextResponse.json({ error: 'Already verified.' }, { status: 409 });
  }

  const [emailOk, smsOk] = await Promise.all([
    verifyOtp(prospectId, OtpType.EMAIL, emailCode),
    verifyOtp(prospectId, OtpType.SMS, smsCode),
  ]);

  // Update partial verifications
  if (emailOk && !prospect.emailVerified) {
    await prisma.prospect.update({ where: { id: prospectId }, data: { emailVerified: true } });
  }
  if (smsOk && !prospect.phoneVerified) {
    await prisma.prospect.update({ where: { id: prospectId }, data: { phoneVerified: true } });
  }

  if (!emailOk || !smsOk) {
    const which = !emailOk && !smsOk ? 'both codes are' : !emailOk ? 'the email code is' : 'the SMS code is';
    return NextResponse.json({ error: `Verification failed — ${which} incorrect or expired.` }, { status: 400 });
  }

  // Both verified — assign position and activate
  const position = await prisma.prospect.count({ where: { status: 'ACTIVE' } }) + 1;
  const now = new Date();

  await prisma.prospect.update({
    where: { id: prospectId },
    data: {
      status: 'ACTIVE',
      emailVerified: true,
      phoneVerified: true,
      position,
      lastConfirmedAt: now,
      reconfirmSentAt: null,
    },
  });

  await log('PROSPECT_ACTIVATED', prospectId, { position });

  // Fire welcome email (non-blocking)
  sendWelcomeEmail(prospect.email, prospect.name, position).catch(console.error);

  return NextResponse.json({ message: 'Verified! You are now on the active interest list.', position });
}
