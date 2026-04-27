import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { log } from '@/lib/audit';
import Link from 'next/link';

interface Props {
  params: { token: string };
  searchParams: { success?: string };
}

export default async function ConfirmPage({ params, searchParams }: Props) {
  // Already redirected back here with ?success=1 after the API handled it
  if (searchParams.success === '1') {
    return (
      <div className="min-h-screen bg-[#FBFBFD] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-[#34c759]/15 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-[#34c759]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-[28px] font-bold text-[#1d1d1f] mb-3">Interest confirmed!</h1>
          <p className="text-[15px] text-[#6e6e73] mb-8">
            Your spot is secure for another 60 days. We'll reach out when it's your turn.
          </p>
          <Link href="/" className="btn-ghost inline-block">Return home</Link>
        </div>
      </div>
    );
  }

  // Server-side confirm on first load (handles GET /confirm/[token] without ?success)
  const record = await prisma.confirmToken.findUnique({
    where: { token: params.token },
    include: { prospect: true },
  });

  if (!record || record.expiresAt < new Date()) {
    return (
      <div className="min-h-screen bg-[#FBFBFD] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-[#ff3b30]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-[#ff3b30]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-[28px] font-bold text-[#1d1d1f] mb-3">Link expired</h1>
          <p className="text-[15px] text-[#6e6e73] mb-8">
            This confirmation link is invalid or has expired. Contact your property manager if you believe this is an error.
          </p>
          <Link href="/" className="btn-ghost inline-block">Return home</Link>
        </div>
      </div>
    );
  }

  if (record.usedAt) {
    return (
      <div className="min-h-screen bg-[#FBFBFD] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="text-[28px] font-bold text-[#1d1d1f] mb-3">Already confirmed</h1>
          <p className="text-[15px] text-[#6e6e73] mb-8">
            This link was already used. Your spot is confirmed.
          </p>
          <Link href="/" className="btn-ghost inline-block">Return home</Link>
        </div>
      </div>
    );
  }

  // Perform confirmation in the server component
  const now = new Date();
  await prisma.$transaction([
    prisma.confirmToken.update({ where: { id: record.id }, data: { usedAt: now } }),
    prisma.prospect.update({
      where: { id: record.prospectId },
      data: { status: 'ACTIVE', lastConfirmedAt: now, reconfirmSentAt: null },
    }),
  ]);
  await log('PROSPECT_RECONFIRMED', record.prospectId, { token: params.token });

  redirect(`/confirm/${params.token}?success=1`);
}
