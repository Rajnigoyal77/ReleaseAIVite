import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderOpen } from 'lucide-react';
import { api, getErrorMessage } from '../services/api.js';
import LoadingState from './LoadingState.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import EmptyState from './EmptyState.jsx';
import StatusBadge from './StatusBadge.jsx';

/** Lets the user choose a release when a page is opened without an id. */
export default function ReleasePicker({ basePath, title }) {
  const [state, setState] = useState({ loading: true, error: '', releases: [] });
  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try { const { releases } = await api.list(); setState({ loading: false, error: '', releases }); }
    catch (e) { setState({ loading: false, error: getErrorMessage(e), releases: [] }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (state.loading) return <LoadingState label="Loading releases…" />;
  if (state.error) return <ErrorMessage message={state.error} onRetry={load} />;
  if (!state.releases.length) {
    return <EmptyState icon={FolderOpen} title="No releases yet" action={<Link className="btn btn-primary" to="/workspace">Create your first release</Link>}>Create a release package first, then come back to {title.toLowerCase()}.</EmptyState>;
  }
  return (
    <section className="card">
      <div className="card-head"><h3>{title}: choose a release</h3></div>
      <ul className="release-list">
        {state.releases.map((r) => (
          <li key={r.id}><Link to={`${basePath}/${r.id}`} className="release-row"><div><strong>{r.name}</strong><span className="muted"> Version {r.version}</span></div><StatusBadge status={r.status} /></Link></li>
        ))}
      </ul>
    </section>
  );
}
