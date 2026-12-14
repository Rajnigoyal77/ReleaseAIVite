import { ClipboardCheck, ClipboardX } from 'lucide-react';
import EvidenceRefs from './EvidenceRefs.jsx';

export default function QaPanel({ qa, aiGaps = [] }) {
  return (
    <section className="card">
      <div className="card-head"><h3>QA evidence check</h3><span className="muted">{qa.warnings.length} warning{qa.warnings.length === 1 ? '' : 's'}</span></div>
      <p className="muted">Each change is compared with the QA Summary. Matching is by wording, so confirm that a test really covers the change.</p>
      {qa.warnings.length === 0 && <p className="ok-line"><ClipboardCheck size={16} /> Every change has a matching entry in the QA Summary and no gaps were stated.</p>}
      <ul className="warn-list">
        {qa.warnings.map((w) => (
          <li key={w.id} className={`warn sev-${w.severity}`}>
            <ClipboardX size={16} />
            <div><p>{w.message}</p><EvidenceRefs evidence={w.evidence} /></div>
          </li>
        ))}
      </ul>
      {aiGaps.length > 0 && (
        <>
          <h4>AI-suggested questions (confirm before acting)</h4>
          <ul>{aiGaps.map((g, i) => <li key={i}>{g.question}<br /><span className="muted">From your package: “{g.quote}”</span></li>)}</ul>
        </>
      )}
      {qa.supported.length > 0 && (
        <details className="supported">
          <summary>{qa.supported.length} change{qa.supported.length === 1 ? '' : 's'} with related QA evidence</summary>
          <ul>{qa.supported.map((s, i) => <li key={i}><strong>{s.text}</strong><br /><span className="muted">QA Summary: {s.excerpt}</span></li>)}</ul>
        </details>
      )}
    </section>
  );
}
