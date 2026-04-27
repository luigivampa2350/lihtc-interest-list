import Link from 'next/link';

export default function PortalPage() {
  return (
    <div className="min-h-screen bg-[#FBFBFD] flex flex-col">
      <header className="px-6 py-4">
        <Link href="/" className="text-[13px] text-[#6e6e73] hover:text-[#1d1d1f] transition-colors">
          ← Back
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="text-[32px] font-bold text-[#1d1d1f] mb-3">Applicant Portal</h1>
          <p className="text-[15px] text-[#6e6e73] mb-8">
            The applicant portal will be available once applications open. If you are on the interest list,
            you will receive an email with your application link.
          </p>
          <Link href="/register" className="btn-primary inline-block px-8 py-3.5 text-[15px]">
            Join the Interest List
          </Link>
        </div>
      </main>
    </div>
  );
}
