import { Printer, ShieldCheck, TriangleAlert } from 'lucide-react';
import EvidenceRefs from './EvidenceRefs.jsx';
import { formatDate } from '../utils/format.js';

function Summary({ title, groups }) {
  return (
    <section className="doc-section">
      <h2>{title}</h2>
      {groups.length === 0 && <p className="muted">No approved statements for this audience.</p>}
      {groups.map((g) => (
        <div key={g.label} className="doc-group">
          <h3>{g.label}</h3>
          <ul>
            {g.statements.map((s) => <li key={s.id}><p>{s.text}</p><EvidenceRefs evidence={s.evidence} /></li>)}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function FinalBrief({ brief }) {
  const { reviewStatus: rs, excluded } = brief;
  return (
    <div className="brief-wrap">
      <div className="brief-toolbar no-print">
        <p className="muted">Generated {formatDate(brief.generatedAt)}</p>
        <button className="btn btn-primary" onClick={() => window.print()}><Printer size={16} /> Print / Save as PDF</button>
      </div>
      <article className="document">
        <header className="doc-head">
          <h1>{brief.releaseName}</h1>
          <dl className="doc-meta">
            <div><dt>Release version</dt><dd>{brief.version}</dd></div>
            <div><dt>Review status</dt><dd>{rs.label}</dd></div>
            <div><dt>Statements</dt><dd>{rs.approved} approved, {rs.pending} pending, {rs.rejected} rejected</dd></div>
          </dl>
        </header>

        {brief.analysisOutdated && (
          <p className="doc-warning"><TriangleAlert size={16} /> The release package changed after the last analysis (analysis was run on version {brief.analyzedVersion}). Re-run the analysis and review again before relying on this brief.</p>
        )}
        {(excluded.pending > 0 || excluded.rejected > 0) && (
          <p className="doc-warning"><TriangleAlert size={16} /> Left out of this brief: {excluded.pending} pending (including {excluded.stale} stale) and {excluded.rejected} rejected statement{excluded.pending + excluded.rejected === 1 ? '' : 's'}.</p>
        )}

        {excluded.risks > 0 && (
          <p className="doc-warning"><TriangleAlert size={16} /> Known risks or limitations are missing: {excluded.risks} risk statement(s) are not approved. Review them before sharing this brief.</p>
        )}

        {rs.approved === 0 ? (
          <p className="doc-empty">No statements have been approved yet. Approve statements in the Release Workspace and they will appear here.</p>
        ) : (
          <>
            <Summary title="Internal technical summary" groups={brief.internalSummary} />
            <Summary title="Stakeholder summary" groups={brief.stakeholderSummary} />
            <section className="doc-section">
              <h2>Known risks and limitations</h2>
              {brief.risksAndLimitations.length === 0 ? <p className="muted">No approved statement communicates a risk or limitation.</p> : (
                <ul>{brief.risksAndLimitations.map((s) => <li key={s.id}><p>{s.text}</p><EvidenceRefs evidence={s.evidence} /></li>)}</ul>
              )}
            </section>
            <section className="doc-section">
              <h2>All approved statements</h2>
              <table className="doc-table">
                <thead><tr><th>Audience</th><th>Statement</th><th>Evidence</th></tr></thead>
                <tbody>
                  {brief.approvedStatements.map((s) => (
                    <tr key={s.id}><td>{s.audience === 'internal' ? 'Internal' : 'Stakeholder'}</td><td>{s.text}</td><td>{[...new Set(s.evidence.map((e) => e.label))].join(', ')}</td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
        <footer className="doc-foot"><ShieldCheck size={16} /> {brief.approvalNotice}</footer>
      </article>
    </div>
  );
}
