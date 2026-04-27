'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RestoreButton({ prospectId, name }: { prospectId: string; name: string }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleRestore() {
    if (reason.trim().length < 10) { setError('Please enter a more detailed reason (at least 10 characters).'); return; }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prospectId, reason }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setShowModal(false);
      router.refresh();
    } catch {
      setError('Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="px-3 py-1.5 text-[12px] font-medium text-[#0071e3] border border-[#0071e3]/30 rounded-full hover:bg-[#0071e3]/10 transition-colors"
      >
        Restore
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-[17px] font-semibold text-[#1d1d1f] mb-1">Restore Prospect</h3>
            <p className="text-[13px] text-[#6e6e73] mb-4">
              Restoring <strong>{name}</strong> to the active list. You must provide a reason for this override.
            </p>
            <label className="label">Reason for override *</label>
            <textarea
              className="input-field resize-none h-24 text-[14px]"
              value={reason}
              onChange={e => { setReason(e.target.value); setError(''); }}
              placeholder="e.g. Prospect contacted office, confirmed ongoing interest..."
            />
            {error && <p className="error-text">{error}</p>}
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 text-[14px] font-medium text-[#6e6e73] border border-[#D2D2D7] rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRestore}
                disabled={isSubmitting}
                className="flex-1 py-2.5 text-[14px] font-semibold bg-[#0071e3] text-white rounded-xl hover:bg-[#0077ed] disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? 'Restoring…' : 'Confirm Restore'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
