import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { api, getErrorMessage } from '../services/api.js';
import { useCurrentRelease } from '../context/ReleaseContext.jsx';
import ReleasePicker from '../components/ReleasePicker.jsx';
import FinalBrief from '../components/FinalBrief.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function FinalBriefPage() {
  const { id } = useParams();
  const { setCurrentId } = useCurrentRelease();
  const [brief, setBrief] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState({ message: '', status: 0 });

  const generate = useCallback(async () => {
    if (!id) return;
    setLoading(true); setError({ message: '', status: 0 });
    try { setBrief(await api.finalBrief(id)); setCurrentId(id); }
    catch (e) { setBrief(null); setError({ message: getErrorMessage(e), status: e?.response?.status || 0 }); }
    finally { setLoading(false); }
  }, [id, setCurrentId]);
  useEffect(() => { generate(); }, [generate]);

  if (!id) return <ReleasePicker basePath="/brief" title="Final Release Brief" />;
  if (loading) return <LoadingState label="Generating final brief…" />;
  if (error.status === 409) {
    return <EmptyState icon={FileText} title="Analyze the release first" action={<Link className="btn btn-primary" to={`/workspace/${id}`}>Open workspace</Link>}>{error.message}</EmptyState>;
  }
  if (error.message) return <ErrorMessage message={error.message} onRetry={generate} />;
  return (
    <>
      <div className="no-print page-head"><div><h2>Final release brief</h2><p className="muted">Approved statements only.</p></div>
        <div className="head-actions"><button className="btn btn-ghost" onClick={generate}>Regenerate brief</button><Link className="btn btn-ghost" to={`/workspace/${id}`}>Back to workspace</Link></div></div>
      {brief && <FinalBrief brief={brief} />}
    </>
  );
}
