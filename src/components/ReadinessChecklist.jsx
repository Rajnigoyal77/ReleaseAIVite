import { CheckCircle2, CircleAlert } from 'lucide-react';

export default function ReadinessChecklist({ completeness }) {
  const { completed, missing, recommendations, percent } = completeness;
  return (
    <section className="card">
      <div className="card-head">
        <h3>Completeness check</h3>
        <span className={`badge ${missing.length ? 'sev-medium' : 'status-approved'}`}>{completed.length} of {completed.length + missing.length} sections</span>
      </div>
      <div className="meter" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Sections completed">
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="two-col">
        <div>
          <h4>Completed</h4>
          {completed.length ? (
            <ul className="check-list">{completed.map((c) => <li key={c.key} className="ok"><CheckCircle2 size={16} /> {c.label}</li>)}</ul>
          ) : <p className="muted">No sections completed yet.</p>}
        </div>
        <div>
          <h4>Missing</h4>
          {missing.length ? (
            <ul className="check-list">{missing.map((c) => <li key={c.key} className="bad"><CircleAlert size={16} /> {c.label}</li>)}</ul>
          ) : <p className="muted">Nothing is missing.</p>}
        </div>
      </div>
      {recommendations.length > 0 && (
        <div className="recs">
          <h4>What to do next</h4>
          <ul>{recommendations.map((r) => <li key={r.key}><strong>{r.label}:</strong> {r.message}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
