import ImpactBadge from './ImpactBadge.jsx';

export default function ImpactPanel({ impact }) {
  return (
    <section className="card">
      <div className="card-head"><h3>Change impact</h3><ImpactBadge level={impact.level} /></div>
      <p>{impact.summary}</p>
      {impact.items.length > 0 && (
        <ul className="impact-list">
          {impact.items.map((it, i) => (
            <li key={i}>
              <div className="impact-row"><ImpactBadge level={it.level} /><span className="chip">{it.sectionLabel}</span></div>
              <p className="impact-text">{it.text}</p>
              <ul className="reasons">{it.reasons.map((r, j) => <li key={j}>{r}</li>)}</ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
