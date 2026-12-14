import { useEffect, useState } from 'react';
import { Check, X, Save, TriangleAlert, Pencil, RotateCcw } from 'lucide-react';
import EvidenceRefs from './EvidenceRefs.jsx';
import StatusBadge from './StatusBadge.jsx';

/** One generated statement with the full human review controls. */
export default function StatementReviewCard({ statement, onUpdate }) {
  const [draft, setDraft] = useState(statement.text);
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { setDraft(statement.text); }, [statement.text]);
  useEffect(() => { if (!statement.stale) setAck(false); }, [statement.stale]);

  const dirty = draft.trim() !== statement.text;
  const errorFlags = (statement.flags || []).filter((f) => f.severity === 'error');
  const warnFlags = (statement.flags || []).filter((f) => f.severity === 'warning');

  async function act(kind, patch) {
    setBusy(kind); setError('');
    try { await onUpdate(statement.id, patch); } catch (e) { setError(e.message); } finally { setBusy(''); }
  }

  return (
    <article className={`stmt status-${statement.status} ${statement.stale ? 'is-stale' : ''}`}>
      <div className="stmt-head">
        <StatusBadge status={statement.status} />
        {statement.stale && <span className="badge stale">STALE</span>}
        {statement.edited && <span className="badge edited"><Pencil size={11} /> Edited</span>}
        {statement.source === 'ai' && <span className="badge ai">Gemini wording</span>}
      </div>

      {statement.stale && (
        <p className="stale-note"><TriangleAlert size={15} /> {statement.staleReason} Regenerate the analysis, or edit the text and confirm you re-reviewed it.</p>
      )}

      <label className="sr-only" htmlFor={`st-${statement.id}`}>Statement text</label>
      <textarea id={`st-${statement.id}`} className="stmt-text" rows={2} value={draft} maxLength={1500} onChange={(e) => setDraft(e.target.value)} />

      <EvidenceRefs evidence={statement.evidence} />

      {errorFlags.map((f, i) => <p key={i} className="flag flag-error"><TriangleAlert size={14} /> {f.message}</p>)}
      {warnFlags.map((f, i) => <p key={i} className="flag flag-warn"><TriangleAlert size={14} /> {f.message}</p>)}

      {statement.stale && (
        <label className="ack">
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
          I re-reviewed this statement against the updated release package.
        </label>
      )}
      {error && <p className="flag flag-error" role="alert">{error}</p>}

      <div className="stmt-actions">
        <button className="btn btn-approve btn-sm" disabled={Boolean(busy) || dirty || statement.status === 'approved' || (statement.stale && !ack)}
          title={dirty ? 'Save your edit first' : undefined}
          onClick={() => act('approve', { status: 'approved', ...(statement.stale ? { acknowledgeStale: true } : {}) })}>
          <Check size={14} /> {busy === 'approve' ? 'Approving…' : 'Approve'}
        </button>
        <button className="btn btn-reject btn-sm" disabled={Boolean(busy) || statement.status === 'rejected'} onClick={() => act('reject', { status: 'rejected' })}>
          <X size={14} /> {busy === 'reject' ? 'Rejecting…' : 'Reject'}
        </button>
        <button className="btn btn-ghost btn-sm" disabled={Boolean(busy) || !dirty || !draft.trim()} onClick={() => act('save', { text: draft.trim() })}>
          <Save size={14} /> {busy === 'save' ? 'Saving…' : 'Save Edit'}
        </button>
        {statement.status !== 'pending' && (
          <button className="btn btn-ghost btn-sm" disabled={Boolean(busy)} onClick={() => act('reset', { status: 'pending' })}><RotateCcw size={14} /> Reset</button>
        )}
      </div>
    </article>
  );
}
