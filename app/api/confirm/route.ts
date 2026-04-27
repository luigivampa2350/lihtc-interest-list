import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { log } from '@/lib/audit';

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  if (!token) return NextResponse.json({ error: 'Missing token.' }, { status: 400 });

  const record = await prisma.confirmToken.findUnique({
    where: { token },
    include: { prospect: true },
  });

  if (!record) return NextResponse.json({ error: 'Invalid or expired link.' }, { status: 404 });
  if (record.usedAt) return NextResponse.json({ error: 'This link has already been used.' }, { status: 410 });
  if (record.expiresAt < new Date()) return NextResponse.json({ error: 'This link has expired.' }, { status: 410 });

  const now = new Date();

  await prisma.$transaction([
    prisma.confirmToken.update({ where: { id: record.id }, data: { usedAt: now } }),
    prisma.prospect.update({
      where: { id: record.prospectId },
      data: {
        status: 'ACTIVE',
        lastConfirmedAt: now,
        reconfirmSentAt: null,
      },
    }),
  ]);

  await log('PROSPECT_RECONFIRMED', record.prospectId, { token });

  return NextResponse.redirect(new URL(`/confirm/${token}?success=1`, req.url));
}
