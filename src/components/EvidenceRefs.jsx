import { Link2 } from 'lucide-react';

/** Lists the package sections a statement is based on. Excerpts appear on hover/focus via title. */
export default function EvidenceRefs({ evidence = [] }) {
  if (!evidence.length) return <p className="evidence missing">Evidence: none. This statement cannot be approved.</p>;
  const labels = [...new Map(evidence.map((e) => [e.section, e])).values()];
  return (
    <p className="evidence">
      <Link2 size={13} /> <span className="evidence-label">Evidence:</span>{' '}
      {labels.map((e, i) => (
        <span key={e.section} className="chip" title={e.excerpt}>{e.label}{i < labels.length - 1 ? '' : ''}</span>
      ))}
    </p>
  );
}
