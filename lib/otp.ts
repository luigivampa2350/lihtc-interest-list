import { prisma } from './prisma';
import { OtpType } from '@prisma/client';

const OTP_TTL_MINUTES = 10;

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function createOtp(prospectId: string, type: OtpType): Promise<string> {
  // Invalidate any previous unused codes of the same type
  await prisma.otpCode.updateMany({
    where: { prospectId, type, usedAt: null },
    data: { usedAt: new Date() },
  });

  const code = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.otpCode.create({ data: { prospectId, type, code, expiresAt } });
  return code;
}

export async function verifyOtp(
  prospectId: string,
  type: OtpType,
  code: string
): Promise<boolean> {
  const record = await prisma.otpCode.findFirst({
    where: {
      prospectId,
      type,
      code,
      usedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) return false;

  await prisma.otpCode.update({ where: { id: record.id }, data: { usedAt: new Date() } });
  return true;
}
