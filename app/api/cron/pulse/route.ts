/**
 * GET /api/cron/pulse
 *
 * Runs daily via Vercel Cron (vercel.json: schedule "0 9 * * *").
 * Two passes per run:
 *   1. PURGE — Active prospects whose reconfirmSentAt is >7 days ago with no reconfirm.
 *   2. NOTIFY — Active prospects whose lastConfirmedAt is >60 days ago and not yet notified.
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendReconfirmEmail } from '@/lib/email';
import { sendReconfirmSms } from '@/lib/sms';
import { log } from '@/lib/audit';

const RECONFIRM_INTERVAL_DAYS = 60;
const GRACE_PERIOD_DAYS = 7;

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  // Guard against unauthorized calls in production
  const authHeader = req.headers.get('authorization');
  if (
    process.env.NODE_ENV === 'production' &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const reconfirmCutoff = new Date(now.getTime() - RECONFIRM_INTERVAL_DAYS * 86_400_000);
  const purgeCutoff = new Date(now.getTime() - GRACE_PERIOD_DAYS * 86_400_000);

  let purged = 0;
  let notified = 0;

  // ── Pass 1: Purge overdue prospects ──────────────────────────────────────
  const toPurge = await prisma.prospect.findMany({
    where: {
      status: 'ACTIVE',
      reconfirmSentAt: { not: null, lt: purgeCutoff },
    },
    select: { id: true, name: true, email: true, position: true, reconfirmSentAt: true },
  });

  for (const prospect of toPurge) {
    await prisma.prospect.update({
      where: { id: prospect.id },
      data: {
        status: 'PURGED',
        purgedAt: now,
        purgeReason: `No re-confirmation within ${GRACE_PERIOD_DAYS} days of notification sent ${prospect.reconfirmSentAt?.toISOString()}`,
      },
    });
    await log('PROSPECT_PURGED', prospect.id, {
      reason: 'reconfirm_window_expired',
      notifiedAt: prospect.reconfirmSentAt,
    });
    purged++;
  }

  // ── Pass 2: Notify prospects approaching the 60-day cutoff ───────────────
  const toNotify = await prisma.prospect.findMany({
    where: {
      status: 'ACTIVE',
      reconfirmSentAt: null,
      lastConfirmedAt: { lt: reconfirmCutoff },
    },
    select: { id: true, name: true, email: true, phone: true, position: true },
  });

  for (const prospect of toNotify) {
    const tokenExpiresAt = new Date(now.getTime() + GRACE_PERIOD_DAYS * 86_400_000);

    // Invalidate old unused tokens for this prospect
    await prisma.confirmToken.updateMany({
      where: { prospectId: prospect.id, type: 'RECONFIRM', usedAt: null },
      data: { usedAt: now },
    });

    const tokenRecord = await prisma.confirmToken.create({
      data: {
        prospectId: prospect.id,
        type: 'RECONFIRM',
        expiresAt: tokenExpiresAt,
      },
    });

    await prisma.prospect.update({
      where: { id: prospect.id },
      data: { reconfirmSentAt: now },
    });

    // Send both channels concurrently, log failures but don't abort the run
    const [emailResult, smsResult] = await Promise.allSettled([
      sendReconfirmEmail(prospect.email, prospect.name, tokenRecord.token, prospect.position ?? 0),
      sendReconfirmSms(prospect.phone, prospect.name, tokenRecord.token),
    ]);

    await log('RECONFIRM_SENT', prospect.id, {
      emailSent: emailResult.status === 'fulfilled',
      smsSent: smsResult.status === 'fulfilled',
      tokenExpiresAt: tokenExpiresAt.toISOString(),
    });

    notified++;
  }

  await log('CRON_PULSE_COMPLETE', undefined, { purged, notified, ranAt: now.toISOString() });

  return NextResponse.json({
    ok: true,
    ranAt: now.toISOString(),
    purged,
    notified,
  });
}
