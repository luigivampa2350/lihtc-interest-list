import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { log } from '@/lib/audit';
import { getServerSession } from 'next-auth';

const schema = z.object({
  prospectId: z.string().min(1),
  reason: z.string().min(10, 'Reason must be at least 10 characters').max(500).trim(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 422 });
  }

  const { prospectId, reason } = parsed.data;

  const prospect = await prisma.prospect.findUnique({ where: { id: prospectId } });
  if (!prospect) return NextResponse.json({ error: 'Prospect not found.' }, { status: 404 });
  if (prospect.status !== 'PURGED') {
    return NextResponse.json({ error: 'Prospect is not purged.' }, { status: 409 });
  }

  const position = await prisma.prospect.count({ where: { status: 'ACTIVE' } }) + 1;
  const now = new Date();

  await prisma.prospect.update({
    where: { id: prospectId },
    data: {
      status: 'ACTIVE',
      position,
      lastConfirmedAt: now,
      reconfirmSentAt: null,
      purgedAt: null,
      purgeReason: null,
      restoredAt: now,
      restoreReason: reason,
    },
  });

  await log('PROSPECT_RESTORED', prospectId, {
    reason,
    newPosition: position,
    restoredBy: session.user.email ?? 'admin',
  }, session.user.email ?? 'admin');

  return NextResponse.json({ message: 'Prospect restored.', position });
}
