import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FBFBFD]">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-[#FBFBFD]/80 backdrop-blur-xl border-b border-[#D2D2D7]/50">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-[15px] font-semibold text-[#1d1d1f] tracking-tight">
            LA Affordable Homes
          </span>
          <nav className="flex items-center gap-1">
            <Link
              href="/register"
              className="px-4 py-2 text-[13px] font-medium text-[#0071e3] hover:bg-[#0071e3]/8 rounded-full transition-colors"
            >
              Interest List
            </Link>
            <Link
              href="/portal"
              className="px-4 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-black/5 rounded-full transition-colors"
            >
              Applicant Portal
            </Link>
            <Link
              href="/admin"
              className="px-4 py-2 text-[13px] font-medium text-[#1d1d1f] hover:bg-black/5 rounded-full transition-colors"
            >
              Manager Login
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="max-w-3xl mx-auto px-6 pt-24 pb-20 text-center">
          <div className="inline-flex items-center gap-2 bg-[#0071e3]/10 text-[#0071e3] text-[13px] font-medium px-4 py-1.5 rounded-full mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0071e3] animate-pulse" />
            Now accepting interest — Los Angeles, CA
          </div>

          <h1 className="text-[56px] leading-[1.07] font-bold tracking-tight text-[#1d1d1f] mb-6">
            Affordable homes.<br />
            <span className="text-[#0071e3]">Verified interest.</span>
          </h1>

          <p className="text-[19px] text-[#6e6e73] leading-relaxed max-w-xl mx-auto mb-12">
            Join the verified waitlist for a LIHTC community in Los Angeles. Every registered household is
            identity-confirmed — so when applications open, it matters.
          </p>

          {/* Three primary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-4 bg-[#0071e3] hover:bg-[#0077ed] text-white text-[17px] font-semibold rounded-[980px] transition-all duration-150 shadow-lg shadow-[#0071e3]/25"
            >
              Join the Interest List →
            </Link>
            <Link
              href="/portal"
              className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-50 text-[#1d1d1f] text-[17px] font-semibold rounded-[980px] border border-[#D2D2D7] transition-all duration-150"
            >
              Applicant Portal
            </Link>
            <Link
              href="/admin"
              className="w-full sm:w-auto px-8 py-4 text-[#6e6e73] hover:text-[#1d1d1f] text-[17px] font-medium rounded-[980px] border border-[#D2D2D7] hover:border-[#86868b] transition-all duration-150"
            >
              Manager Login
            </Link>
          </div>
        </section>

        {/* Feature cards */}
        <section className="max-w-5xl mx-auto px-6 pb-24 grid sm:grid-cols-3 gap-4">
          {[
            {
              icon: '✓',
              title: 'Dual Verification',
              body: 'Every registrant confirms both their email address and mobile phone number with a 6-digit code before joining the list.',
            },
            {
              icon: '↻',
              title: '60-Day Active Pulse',
              body: 'Every 60 days, we send an automated re-confirmation. Inactive registrants are automatically removed to keep the list high-intent.',
            },
            {
              icon: '⌗',
              title: 'Timestamped Position',
              body: 'Your list position is assigned the moment you verify, and every action is timestamped in a tamper-evident audit trail.',
            },
          ].map((f) => (
            <div key={f.title} className="glass rounded-2xl p-6">
              <div className="w-10 h-10 bg-[#0071e3]/10 rounded-xl flex items-center justify-center text-[#0071e3] text-lg font-bold mb-4">
                {f.icon}
              </div>
              <h3 className="text-[17px] font-semibold text-[#1d1d1f] mb-2">{f.title}</h3>
              <p className="text-[14px] text-[#6e6e73] leading-relaxed">{f.body}</p>
            </div>
          ))}
        </section>

        {/* Eligibility note */}
        <section className="max-w-3xl mx-auto px-6 pb-24 text-center">
          <p className="text-[13px] text-[#aeaeb2]">
            This interest list is for an income-restricted LIHTC property. Qualification is subject to
            income limits set by HUD and TCAC. Placement on the interest list does not guarantee housing.
          </p>
        </section>
      </main>
    </div>
  );
}
