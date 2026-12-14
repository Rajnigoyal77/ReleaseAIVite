import { GitCommitHorizontal } from 'lucide-react';
import { SECTION_LABEL, formatDate } from '../utils/format.js';

export default function VersionHistory({ release, selected, onSelect }) {
  const rows = [
    { version: release.version, createdAt: release.updatedAt, current: true, changedFields: [] },
    ...[...release.versions].reverse().map((v) => ({ ...v, current: false })),
  ];
  return (
    <ol className="timeline">
      {rows.map((v) => (
        <li key={v.version} className={`${v.current ? 'current' : ''} ${selected === v.version ? 'selected' : ''}`}>
          <GitCommitHorizontal size={18} className="tl-icon" />
          <div className="tl-body">
            <div className="tl-head">
              <strong>Version {v.version}</strong>
              {v.current && <span className="badge status-approved">Current</span>}
              <span className="muted">{v.current ? `Updated ${formatDate(v.createdAt)}` : `Saved ${formatDate(v.createdAt)}`}</span>
            </div>
            {!v.current && v.changedFields.length > 0 && (
              <p className="muted">Replaced by version {v.version + 1}. Changed: {v.changedFields.map((f) => SECTION_LABEL[f]).join(', ')}.</p>
            )}
            {!v.current && <button className="btn btn-ghost btn-sm" onClick={() => onSelect(v.version)} aria-pressed={selected === v.version}>Compare with current</button>}
          </div>
        </li>
      ))}
    </ol>
  );
}
