import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createOtp } from '@/lib/otp';
import { sendEmailOtp } from '@/lib/email';
import { sendSmsOtp } from '@/lib/sms';
import { log } from '@/lib/audit';
import { OtpType } from '@prisma/client';

const schema = z.object({
  name: z.string().min(2).max(100).trim(),
  email: z.string().email().toLowerCase().trim(),
  phone: z.string().regex(/^\+1\d{10}$/, 'Phone must be E.164 format, e.g. +12135550100'),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 422 });
  }

  const { name, email, phone } = parsed.data;

  // Check for existing ACTIVE record
  const existing = await prisma.prospect.findFirst({
    where: { OR: [{ email }, { phone }] },
  });

  if (existing?.status === 'ACTIVE') {
    return NextResponse.json(
      { error: 'This email or phone is already on the active interest list.' },
      { status: 409 }
    );
  }

  // Upsert — allow re-registration if PURGED or stuck in PENDING
  const prospect = await prisma.prospect.upsert({
    where: { email },
    update: {
      name,
      phone,
      status: 'PENDING_VERIFICATION',
      emailVerified: false,
      phoneVerified: false,
    },
    create: {
      name,
      email,
      phone,
      status: 'PENDING_VERIFICATION',
    },
  });

  // Generate and dispatch both OTPs concurrently
  const [emailCode, smsCode] = await Promise.all([
    createOtp(prospect.id, OtpType.EMAIL),
    createOtp(prospect.id, OtpType.SMS),
  ]);

  await Promise.allSettled([
    sendEmailOtp(email, name, emailCode),
    sendSmsOtp(phone, smsCode),
  ]);

  await log('REGISTRATION_INITIATED', prospect.id, { email, phone });

  return NextResponse.json({ prospectId: prospect.id, message: 'OTPs sent.' }, { status: 201 });
}
