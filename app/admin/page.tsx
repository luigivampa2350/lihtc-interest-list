import { prisma } from '@/lib/prisma';
import { formatDistanceToNow } from 'date-fns';
import RestoreButton from './RestoreButton';

async function getStats() {
  const [active, pending, purged] = await Promise.all([
    prisma.prospect.count({ where: { status: 'ACTIVE' } }),
    prisma.prospect.count({ where: { status: 'PENDING_VERIFICATION' } }),
    prisma.prospect.count({ where: { status: 'PURGED' } }),
  ]);
  return { active, pending, purged };
}

async function getProspects() {
  return prisma.prospect.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      status: true,
      position: true,
      lastConfirmedAt: true,
      reconfirmSentAt: true,
      purgedAt: true,
      purgeReason: true,
      restoreReason: true,
      createdAt: true,
    },
  });
}

async function getRecentAuditLogs() {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { prospect: { select: { name: true, email: true } } },
  });
}

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'bg-[#34c759]/15 text-[#1a7f37]',
  PENDING_VERIFICATION: 'bg-[#ff9f0a]/15 text-[#b25000]',
  PURGED: 'bg-[#ff3b30]/10 text-[#cc0000]',
};

export default async function AdminDashboard() {
  const [stats, prospects, auditLogs] = await Promise.all([
    getStats(),
    getProspects(),
    getRecentAuditLogs(),
  ]);

  const activeProspects = prospects.filter(p => p.status === 'ACTIVE');
  const pendingProspects = prospects.filter(p => p.status === 'PENDING_VERIFICATION');
  const purgedProspects = prospects.filter(p => p.status === 'PURGED');

  return (
    <div className="min-h-screen bg-[#FBFBFD]">
      <header className="sticky top-0 z-50 bg-[#FBFBFD]/80 backdrop-blur-xl border-b border-[#D2D2D7]/50">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-[15px] font-semibold text-[#1d1d1f]">Interest List — Admin</span>
          <span className="text-[13px] text-[#6e6e73]">Manager Dashboard</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Active', value: stats.active, color: 'text-[#34c759]' },
            { label: 'Pending Verification', value: stats.pending, color: 'text-[#ff9f0a]' },
            { label: 'Purged', value: stats.purged, color: 'text-[#ff3b30]' },
          ].map(s => (
            <div key={s.label} className="glass rounded-2xl p-6">
              <p className="text-[13px] text-[#6e6e73] mb-1">{s.label}</p>
              <p className={`text-[40px] font-bold leading-none ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Active prospects */}
        <section>
          <h2 className="text-[19px] font-semibold text-[#1d1d1f] mb-4">Active Prospects</h2>
          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[#D2D2D7]/50 text-[#6e6e73]">
                  <th className="text-left px-4 py-3 font-medium">#</th>
                  <th className="text-left px-4 py-3 font-medium">Name</th>
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Last Confirmed</th>
                  <th className="text-left px-4 py-3 font-medium">Reconfirm Sent</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {activeProspects.map(p => (
                  <tr key={p.id} className="border-b border-[#D2D2D7]/30 hover:bg-black/[0.02]">
                    <td className="px-4 py-3 font-mono text-[#0071e3]">{p.position ?? '—'}</td>
                    <td className="px-4 py-3 font-medium text-[#1d1d1f]">{p.name}</td>
                    <td className="px-4 py-3 text-[#6e6e73]">{p.email}</td>
                    <td className="px-4 py-3 text-[#6e6e73]">
                      {p.lastConfirmedAt ? formatDistanceToNow(p.lastConfirmedAt, { addSuffix: true }) : '—'}
                    </td>
                    <td className="px-4 py-3 text-[#6e6e73]">
                      {p.reconfirmSentAt ? formatDistanceToNow(p.reconfirmSentAt, { addSuffix: true }) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_COLORS[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {activeProspects.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-6 text-center text-[#aeaeb2]">No active prospects yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pending verification */}
        <section>
          <h2 className="text-[19px] font-semibold text-[#1d1d1f] mb-4">Pending Verification</h2>
          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[#D2D2D7]/50 text-[#6e6e73]">
                  <th className="text-left px-4 py-3 font-medium">Name</th>
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Phone</th>
                  <th className="text-left px-4 py-3 font-medium">Registered</th>
                </tr>
              </thead>
              <tbody>
                {pendingProspects.map(p => (
                  <tr key={p.id} className="border-b border-[#D2D2D7]/30 hover:bg-black/[0.02]">
                    <td className="px-4 py-3 font-medium text-[#1d1d1f]">{p.name}</td>
                    <td className="px-4 py-3 text-[#6e6e73]">{p.email}</td>
                    <td className="px-4 py-3 text-[#6e6e73]">{p.phone}</td>
                    <td className="px-4 py-3 text-[#6e6e73]">
                      {formatDistanceToNow(p.createdAt, { addSuffix: true })}
                    </td>
                  </tr>
                ))}
                {pendingProspects.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-[#aeaeb2]">No pending verifications.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Purged */}
        <section>
          <h2 className="text-[19px] font-semibold text-[#1d1d1f] mb-4">Purged Prospects</h2>
          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[#D2D2D7]/50 text-[#6e6e73]">
                  <th className="text-left px-4 py-3 font-medium">Name</th>
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Purged</th>
                  <th className="text-left px-4 py-3 font-medium">Reason</th>
                  <th className="text-left px-4 py-3 font-medium">Restore</th>
                </tr>
              </thead>
              <tbody>
                {purgedProspects.map(p => (
                  <tr key={p.id} className="border-b border-[#D2D2D7]/30 hover:bg-black/[0.02]">
                    <td className="px-4 py-3 font-medium text-[#1d1d1f]">{p.name}</td>
                    <td className="px-4 py-3 text-[#6e6e73]">{p.email}</td>
                    <td className="px-4 py-3 text-[#6e6e73]">
                      {p.purgedAt ? formatDistanceToNow(p.purgedAt, { addSuffix: true }) : '—'}
                    </td>
                    <td className="px-4 py-3 text-[#6e6e73] max-w-[200px] truncate">{p.purgeReason ?? '—'}</td>
                    <td className="px-4 py-3">
                      <RestoreButton prospectId={p.id} name={p.name} />
                    </td>
                  </tr>
                ))}
                {purgedProspects.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-6 text-center text-[#aeaeb2]">No purged prospects.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Audit Log */}
        <section>
          <h2 className="text-[19px] font-semibold text-[#1d1d1f] mb-4">Audit Trail (last 50 events)</h2>
          <div className="glass rounded-2xl overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[#D2D2D7]/50 text-[#6e6e73]">
                  <th className="text-left px-4 py-3 font-medium">Timestamp</th>
                  <th className="text-left px-4 py-3 font-medium">Event</th>
                  <th className="text-left px-4 py-3 font-medium">Prospect</th>
                  <th className="text-left px-4 py-3 font-medium">Actor</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(log => (
                  <tr key={log.id} className="border-b border-[#D2D2D7]/30 hover:bg-black/[0.02]">
                    <td className="px-4 py-3 font-mono text-[11px] text-[#6e6e73] whitespace-nowrap">
                      {log.createdAt.toISOString().replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-[11px] bg-[#f5f5f7] px-2 py-0.5 rounded-md text-[#1d1d1f]">
                        {log.event}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#6e6e73]">
                      {log.prospect ? `${log.prospect.name} (${log.prospect.email})` : '—'}
                    </td>
                    <td className="px-4 py-3 text-[#6e6e73]">{log.actor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
