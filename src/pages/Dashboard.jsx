import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleHelp, FileStack, Plus, ShieldCheck, Inbox } from 'lucide-react';
import { api, getErrorMessage } from '../services/api.js';
import { useCurrentRelease } from '../context/ReleaseContext.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { formatDate } from '../utils/format.js';

export default function Dashboard() {
  const { setCurrentId } = useCurrentRelease();
  const [state, setState] = useState({ loading: true, error: '', releases: [], stats: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try { const d = await api.list(); setState({ loading: false, error: '', ...d }); }
    catch (e) { setState({ loading: false, error: getErrorMessage(e), releases: [], stats: null }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const { stats, releases } = state;
  return (
    <>
      <section className="hero">
        <div>
          <h2>Ship the release, then say exactly what shipped.</h2>
          <p>Paste your release package. ReleasePilot drafts internal and client summaries, ties every sentence to its source, and keeps anything unapproved out of the final brief.</p>
        </div>
        <Link to="/workspace" className="btn btn-primary btn-lg" onClick={() => setCurrentId(null)}><Plus size={18} /> Create Release</Link>
      </section>

      <ErrorMessage message={state.error} onRetry={load} title="Could not load releases." />

      <div className="stats">
        <StatCard icon={FileStack} label="Total releases" value={stats ? stats.totalReleases : '–'} tone="blue" />
        <StatCard icon={ShieldCheck} label="Approved statements" value={stats ? stats.approvedStatements : '–'} hint="Approved by a person" tone="green" />
        <StatCard icon={CircleHelp} label="Missing information" value={stats ? stats.missingInformation : '–'} hint="Empty sections across releases" tone="amber" />
      </div>

      <section className="card">
        <div className="card-head"><h3>Recent release packages</h3></div>
        {state.loading ? <LoadingState label="Loading releases…" /> : releases.length === 0 && !state.error ? (
          <EmptyState icon={Inbox} title="No release packages yet" action={<Link to="/workspace" className="btn btn-primary">Create Release</Link>}>
            Start with the sample release to see the whole workflow in a minute.
          </EmptyState>
        ) : (
          <ul className="release-list">
            {releases.slice(0, 8).map((r) => (
              <li key={r.id}>
                <Link to={`/workspace/${r.id}`} className="release-row" onClick={() => setCurrentId(r.id)}>
                  <div>
                    <strong>{r.name}</strong>
                    <span className="muted"> Version {r.version} · updated {formatDate(r.updatedAt)}</span>
                    <div className="row-meta">
                      <span>{r.counts.approved} approved</span><span>{r.counts.pending} pending</span><span>{r.counts.rejected} rejected</span>
                      {r.counts.stale > 0 && <span className="text-warn">{r.counts.stale} stale</span>}
                      {r.missingCount > 0 && <span className="text-warn">{r.missingCount} section{r.missingCount === 1 ? '' : 's'} missing</span>}
                    </div>
                  </div>
                  <div className="row-end"><StatusBadge status={r.status} /><ArrowRight size={16} /></div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
