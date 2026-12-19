import { useState } from 'react';
import { REPORT_MAX_LENGTH, REPORT_MIN_LENGTH } from '~/stars/rules';
import { sendReport } from './api';
import { REPORT_PLACEHOLDER } from './content';
import { useProof } from './useProof';

export function ReportForm({ starId, onReported }: { starId: number; onReported: () => void }) {
  const proof = useProof();
  const [reason, setReason] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (reason.trim().length < REPORT_MIN_LENGTH) {
      setError('Tell the inspectors a little more.');
      return;
    }
    setSending(true);
    setError(null);
    const solved = await proof.take();
    const result = solved ? await sendReport(starId, reason, solved) : { ok: false as const, error: 'Your report got lost on the way. Try again.' };
    setSending(false);
    if (result.ok) onReported();
    else setError(result.error);
  };

  return (
    <form
      className="flex w-full max-w-md animate-rise flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <label htmlFor="report-reason" className="sr-only">
        What is wrong with this star
      </label>
      <textarea
        id="report-reason"
        value={reason}
        maxLength={REPORT_MAX_LENGTH}
        rows={3}
        autoFocus
        placeholder={REPORT_PLACEHOLDER}
        onChange={(e) => {
          setReason(e.target.value);
        }}
        className="w-full rounded-bubble border border-ink bg-void p-2 text-sm text-mist placeholder:text-dust focus:border-star-red focus:outline-none"
      />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={sending} className="rounded-card bg-snow px-4 py-1 font-techna text-sm text-void hover:bg-star-red disabled:opacity-60">
          {sending ? 'Sending...' : 'Send report'}
        </button>
        {error && (
          <p role="alert" className="font-techna text-sm text-star-gold">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
