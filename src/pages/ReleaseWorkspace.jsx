import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sparkles, FileText, Trash2, TriangleAlert, Wand2 } from 'lucide-react';
import { api, getErrorMessage } from '../services/api.js';
import { useCurrentRelease } from '../context/ReleaseContext.jsx';
import { emptyForm, formFromRelease, validateForm, SECTION_LABEL } from '../utils/format.js';
import ReleaseForm from '../components/ReleaseForm.jsx';
import ReadinessChecklist from '../components/ReadinessChecklist.jsx';
import ImpactPanel from '../components/ImpactPanel.jsx';
import QaPanel from '../components/QaPanel.jsx';
import RiskAlert from '../components/RiskAlert.jsx';
import SummaryCard from '../components/SummaryCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import LoadingState from '../components/LoadingState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';

const TABS = [['package', 'Package'], ['analysis', 'Analysis'], ['review', 'Review']];

export default function ReleaseWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setCurrentId } = useCurrentRelease();

  const [release, setRelease] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [tab, setTab] = useState('package');
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    if (!id) { setRelease(null); setForm(emptyForm()); setLoading(false); setTab('package'); return; }
    setLoading(true); setError('');
    try {
      const r = await api.get(id);
      setRelease(r); setForm(formFromRelease(r)); setCurrentId(id);
    } catch (e) { setError(getErrorMessage(e)); setRelease(null); } finally { setLoading(false); }
  }, [id, setCurrentId]);
  useEffect(() => { load(); }, [load]);

  const dirty = useMemo(() => {
    if (!release) return true;
    const base = formFromRelease(release);
    return Object.keys(base).some((k) => base[k].trim() !== form[k].trim());
  }, [release, form]);

  const analysis = release?.analysis;
  const staleCount = release ? release.statements.filter((s) => s.stale).length : 0;
  const outdated = analysis && analysis.version !== release.version;

  async function loadSample() {
    setLoadingSample(true); setError(''); setSuccess('');
    try { const s = await api.sample(); setForm((f) => ({ ...f, ...s })); setSuccess('Sample release loaded. Review it, then save.'); }
    catch (e) { setError(getErrorMessage(e)); } finally { setLoadingSample(false); }
  }

  async function save() {
    setSubmitted(true); setError(''); setSuccess('');
    const { valid } = validateForm(form);
    if (!valid) { setError('Fix the highlighted fields before saving.'); return; }
    setSaving(true);
    try {
      if (!release) {
        const created = await api.create(form);
        setCurrentId(created.id);
        setSuccess('Release saved as version 1. Next: Analyze Release.');
        navigate(`/workspace/${created.id}`, { replace: true });
      } else {
        const res = await api.update(release.id, form);
        setRelease(res.release); setForm(formFromRelease(res.release));
        setSuccess(res.versionBumped
          ? `Saved as version ${res.release.version}. Version ${res.release.version - 1} is preserved in Version History.${res.staleCount ? ` ${res.staleCount} statement${res.staleCount === 1 ? ' is' : 's are'} now stale.` : ''}`
          : 'Saved. Nothing in the package changed, so the version stays the same.');
      }
    } catch (e) { setError(getErrorMessage(e)); } finally { setSaving(false); }
  }

  async function analyze() {
    setAnalyzing(true); setError(''); setSuccess('');
    try {
      const r = await api.analyze(release.id);
      setRelease(r); setTab('analysis');
      setSuccess(`Analysis complete. ${r.statements.length} statements are waiting for your review.`);
    } catch (e) { setError(getErrorMessage(e)); } finally { setAnalyzing(false); }
  }

  async function updateStatement(statementId, patch) {
    try {
      const r = await api.patchStatement(release.id, statementId, patch);
      setRelease(r);
    } catch (e) { throw new Error(getErrorMessage(e)); }
  }

  async function remove() {
    if (!window.confirm(`Delete "${release.name}" and all of its versions? This cannot be undone.`)) return;
    try { await api.remove(release.id); setCurrentId(null); navigate('/'); } catch (e) { setError(getErrorMessage(e)); }
  }

  if (loading) return <LoadingState label="Loading release…" />;
  if (id && !release) return <ErrorMessage message={error || 'Release not found.'} onRetry={load} />;

  const isNew = !release;
  return (
    <>
      <div className="page-head">
        <div>
          <h2>{release ? release.name : 'New release'}</h2>
          {release && <p className="muted">Version {release.version} <StatusBadge status={release.status} /></p>}
        </div>
        {release && (
          <div className="head-actions">
            <button className="btn btn-primary" onClick={analyze} disabled={analyzing || dirty} title={dirty ? 'Save your changes first' : undefined}>
              <Sparkles size={16} /> {analyzing ? 'Analyzing…' : analysis ? 'Re-analyze Release' : 'Analyze Release'}
            </button>
            <Link className="btn btn-ghost" to={`/brief/${release.id}`}><FileText size={16} /> Generate Final Brief</Link>
            <button className="icon-btn danger" onClick={remove} aria-label="Delete release" title="Delete release"><Trash2 size={18} /></button>
          </div>
        )}
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />
      <ErrorMessage message={success} variant="success" onDismiss={() => setSuccess('')} />
      {release && dirty && <ErrorMessage variant="info" message="You have unsaved changes. Save them before analyzing." />}
      {staleCount > 0 && (
        <ErrorMessage variant="warning" title={`${staleCount} stale statement${staleCount === 1 ? '' : 's'}.`}
          message="A source section changed after these were generated. Click Re-analyze Release, or edit and re-review each one. Stale statements cannot reach the final brief." />
      )}
      {outdated && staleCount === 0 && <ErrorMessage variant="warning" message={`The analysis was run on version ${analysis.version}, but the package is now version ${release.version}. Re-analyze to refresh impact, QA and risk findings.`} />}
      {outdated && analysis.changedSince?.length > 0 && <p className="muted changed-since">Changed since analysis: {analysis.changedSince.map((f) => SECTION_LABEL[f]).join(', ')}.</p>}

      {!isNew && (
        <div className="tabs" role="tablist">
          {TABS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>
              {label}{k === 'review' && release.counts.total > 0 ? ` (${release.counts.approved}/${release.counts.total})` : ''}
            </button>
          ))}
        </div>
      )}

      {(isNew || tab === 'package') && (
        <ReleaseForm form={form} onChange={setForm} onSubmit={save} onLoadSample={loadSample} saving={saving} loadingSample={loadingSample} isNew={isNew} dirty={dirty} submitted={submitted} />
      )}

      {!isNew && tab === 'analysis' && (
        analysis ? (
          <div className="stack">
            <ErrorMessage variant="info" message={analysis.modeNote} title={analysis.mode === 'gemini' ? 'Gemini mode.' : 'Deterministic mode.'} />
            <ReadinessChecklist completeness={analysis.completeness} />
            <ImpactPanel impact={analysis.impact} />
            <QaPanel qa={analysis.qa} aiGaps={analysis.aiGaps} />
            <section className="card">
              <div className="card-head"><h3>Risks and open questions</h3><span className="muted">{analysis.risks.length} found</span></div>
              <div className="risk-list">{analysis.risks.map((r) => <RiskAlert key={r.id} risk={r} />)}</div>
              {analysis.confirmations.length > 0 && (
                <div className="recs">
                  <h4><TriangleAlert size={15} /> Needs confirmation before release</h4>
                  <ul>{analysis.confirmations.map((c, i) => <li key={i}>{c}</li>)}</ul>
                </div>
              )}
            </section>
          </div>
        ) : (
          <EmptyState icon={Wand2} title="No analysis yet" action={<button className="btn btn-primary" onClick={analyze} disabled={analyzing || dirty}><Sparkles size={16} /> {analyzing ? 'Analyzing…' : 'Analyze Release'}</button>}>
            Analysis checks completeness, impact, QA evidence and risks, then drafts statements for you to review.
          </EmptyState>
        )
      )}

      {!isNew && tab === 'review' && (
        analysis ? (
          <div className="stack">
            <ErrorMessage variant="info" message="Only statements you approve appear in the final brief. Pending, rejected and stale statements are left out." />
            <SummaryCard audience="internal" statements={release.statements} onUpdate={updateStatement} />
            <SummaryCard audience="stakeholder" statements={release.statements} onUpdate={updateStatement} />
          </div>
        ) : (
          <EmptyState icon={Wand2} title="Nothing to review yet">Run Analyze Release first. Statements will appear here for approval.</EmptyState>
        )
      )}
    </>
  );
}
