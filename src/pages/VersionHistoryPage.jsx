import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { api, getErrorMessage } from '../services/api.js';
import { useCurrentRelease } from '../context/ReleaseContext.jsx';
import ReleasePicker from '../components/ReleasePicker.jsx';
import VersionHistory from '../components/VersionHistory.jsx';
import VersionCompare from '../components/VersionCompare.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function VersionHistoryPage() {
  const { id } = useParams();
  const { setCurrentId } = useCurrentRelease();
  const [release, setRelease] = useState(null);
  const [selected, setSelected] = useState(null);
  const [pair, setPair] = useState({ from: null, to: null });
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true); setError(''); setSelected(null); setComparison(null);
    try { const r = await api.get(id); setRelease(r); setCurrentId(id); }
    catch (e) { setError(getErrorMessage(e)); setRelease(null); } finally { setLoading(false); }
  }, [id, setCurrentId]);
  useEffect(() => { load(); }, [load]);

  async function runCompare(from, to) {
    setPair({ from, to }); setSelected(from); setComparing(true); setError('');
    try { setComparison(await api.compare(id, from, to)); }
    catch (e) { setError(getErrorMessage(e)); setComparison(null); } finally { setComparing(false); }
  }
  const compare = (version) => runCompare(version, release.version);
  const allVersions = release ? Array.from({ length: release.version }, (_, i) => i + 1) : [];

  if (!id) return <ReleasePicker basePath="/history" title="Version History" />;
  if (loading) return <LoadingState label="Loading versions…" />;
  if (!release) return <ErrorMessage message={error || 'Release not found.'} onRetry={load} />;

  return (
    <>
      <div className="page-head"><div><h2>{release.name}</h2><p className="muted">Every saved change keeps the previous package as a snapshot.</p></div><Link className="btn btn-ghost" to={`/workspace/${id}`}>Back to workspace</Link></div>
      <ErrorMessage message={error} onDismiss={() => setError('')} />
      <div className="history-grid">
        <section className="card">
          <div className="card-head"><h3>Versions</h3></div>
          <VersionHistory release={release} selected={selected} onSelect={compare} />
          {release.versions.length === 0 && <p className="muted">Only version 1 exists. Edit and save the release package to create version 2.</p>}
        </section>
        <div className="stack">
          {release.version > 1 && (
            <section className="card compare-picker">
              <label>Compare version
                <select value={pair.from ?? ''} onChange={(e) => runCompare(Number(e.target.value), pair.to ?? release.version)}>
                  <option value="" disabled>Select…</option>
                  {allVersions.map((v) => <option key={v} value={v}>Version {v}{v === release.version ? ' (current)' : ''}</option>)}
                </select>
              </label>
              <label>with version
                <select value={pair.to ?? release.version} onChange={(e) => pair.from && runCompare(pair.from, Number(e.target.value))} disabled={!pair.from}>
                  {allVersions.map((v) => <option key={v} value={v}>Version {v}{v === release.version ? ' (current)' : ''}</option>)}
                </select>
              </label>
            </section>
          )}
          {comparing ? <LoadingState label="Comparing…" /> : comparison ? <VersionCompare comparison={comparison} /> : (
            <EmptyState icon={History} title="Pick a version to compare">Use the selectors above, or "Compare with current" on any version, to see which fields changed.</EmptyState>
          )}
        </div>
      </div>
    </>
  );
}
