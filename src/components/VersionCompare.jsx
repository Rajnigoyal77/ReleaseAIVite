import { formatDate } from '../utils/format.js';

export default function VersionCompare({ comparison }) {
  const { from, to, changes, changedCount } = comparison;
  return (
    <section className="card">
      <div className="card-head">
        <h3>Version {from.version} compared with version {to.version}{to.current ? ' (current)' : ''}</h3>
        <span className={`badge ${changedCount ? 'sev-medium' : 'status-approved'}`}>{changedCount} field{changedCount === 1 ? '' : 's'} changed</span>
      </div>
      <p className="muted">Version {from.version} saved {formatDate(from.createdAt)}.</p>
      {changedCount === 0 && <p>No fields differ between these versions.</p>}
      <div className="diff">
        {changes.map((c) => (
          <div key={c.field} className={`diff-row ${c.changed ? 'changed' : 'same'}`}>
            <h4>{c.label} {c.changed ? <span className="badge sev-medium">Changed</span> : <span className="muted">Unchanged</span>}</h4>
            {c.changed ? (
              <div className="diff-cols">
                <div className="before"><span className="diff-tag">Version {from.version}</span><pre>{c.before || '(empty)'}</pre></div>
                <div className="after"><span className="diff-tag">Version {to.version}</span><pre>{c.after || '(empty)'}</pre></div>
              </div>
            ) : <pre className="muted-pre">{c.after || '(empty)'}</pre>}
          </div>
        ))}
      </div>
    </section>
  );
}
