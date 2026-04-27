'use client';

import { useState } from 'react';
import Link from 'next/link';

type Step = 'form' | 'verify' | 'success';

export default function RegisterPage() {
  const [step, setStep] = useState<Step>('form');
  const [prospectId, setProspectId] = useState('');
  const [position, setPosition] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // OTP state
  const [emailCode, setEmailCode] = useState('');
  const [smsCode, setSmsCode] = useState('');

  function formatPhone(raw: string) {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('1') && digits.length === 11) return `+${digits}`;
    if (digits.length === 10) return `+1${digits}`;
    return raw;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone: formatPhone(phone) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setProspectId(data.prospectId);
      setStep('verify');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prospectId, emailCode, smsCode }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setPosition(data.position);
      setStep('success');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FBFBFD] flex flex-col">
      <header className="px-6 py-4">
        <Link href="/" className="text-[13px] text-[#6e6e73] hover:text-[#1d1d1f] transition-colors">
          ← Back
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {step === 'form' && (
            <>
              <div className="mb-8">
                <h1 className="text-[32px] font-bold tracking-tight text-[#1d1d1f] mb-2">
                  Join the Interest List
                </h1>
                <p className="text-[15px] text-[#6e6e73]">
                  We'll verify your email and mobile number with a one-time code.
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="label">Full name</label>
                  <input
                    className="input-field"
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Jane Doe"
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="label">Email address</label>
                  <input
                    className="input-field"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="jane@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="label">Mobile phone</label>
                  <input
                    className="input-field"
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="(213) 555-0100"
                    required
                  />
                  <p className="text-[12px] text-[#aeaeb2] mt-1.5">US numbers only. Standard message rates apply.</p>
                </div>

                {error && <p className="error-text">{error}</p>}

                <button type="submit" className="btn-primary mt-2" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending codes…' : 'Send Verification Codes'}
                </button>
              </form>
            </>
          )}

          {step === 'verify' && (
            <>
              <div className="mb-8">
                <h1 className="text-[32px] font-bold tracking-tight text-[#1d1d1f] mb-2">
                  Verify your identity
                </h1>
                <p className="text-[15px] text-[#6e6e73]">
                  Enter the 6-digit codes sent to <strong>{email}</strong> and your mobile phone.
                </p>
              </div>

              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <label className="label">Email verification code</label>
                  <input
                    className="input-field text-center text-[24px] font-mono tracking-[0.25em]"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={emailCode}
                    onChange={e => setEmailCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="_ _ _ _ _ _"
                    autoFocus
                    required
                  />
                </div>
                <div>
                  <label className="label">SMS verification code</label>
                  <input
                    className="input-field text-center text-[24px] font-mono tracking-[0.25em]"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={smsCode}
                    onChange={e => setSmsCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="_ _ _ _ _ _"
                    required
                  />
                </div>

                {error && <p className="error-text">{error}</p>}

                <button
                  type="submit"
                  className="btn-primary mt-2"
                  disabled={isSubmitting || emailCode.length < 6 || smsCode.length < 6}
                >
                  {isSubmitting ? 'Verifying…' : 'Confirm & Join List'}
                </button>
              </form>

              <button
                onClick={() => { setStep('form'); setError(''); }}
                className="btn-ghost w-full mt-3 text-center"
              >
                ← Change my info
              </button>
            </>
          )}

          {step === 'success' && (
            <div className="text-center">
              <div className="w-16 h-16 bg-[#34c759]/15 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-[#34c759]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-[32px] font-bold tracking-tight text-[#1d1d1f] mb-3">
                You're on the list.
              </h1>
              <p className="text-[17px] text-[#6e6e73] mb-2">
                Your verified position is{' '}
                <span className="text-[#0071e3] font-bold text-[24px]">#{position}</span>.
              </p>
              <p className="text-[14px] text-[#aeaeb2] mb-8">
                A confirmation has been sent to your email. Every 60 days you'll receive a quick re-confirmation
                request to keep your spot.
              </p>
              <Link href="/" className="btn-ghost inline-block">
                Return home
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
