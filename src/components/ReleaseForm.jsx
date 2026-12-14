import { useMemo } from 'react';
import { AlertTriangle, FlaskConical, Save } from 'lucide-react';
import { SECTIONS, MAX_FIELD, validateForm } from '../utils/format.js';

export default function ReleaseForm({ form, onChange, onSubmit, onLoadSample, saving, loadingSample, isNew, dirty, submitted }) {
  const { errors, missing } = useMemo(() => validateForm(form), [form]);
  const set = (key) => (e) => onChange({ ...form, [key]: e.target.value });

  return (
    <form className="card form" onSubmit={(e) => { e.preventDefault(); onSubmit(); }} noValidate>
      <div className="card-head">
        <h3>{isNew ? 'New release package' : 'Release package'}</h3>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onLoadSample} disabled={loadingSample || saving}>
          <FlaskConical size={15} /> {loadingSample ? 'Loading…' : 'Load Sample Release'}
        </button>
      </div>

      <label className="field">
        <span className="field-label">Release name <em>required</em></span>
        <input value={form.name} onChange={set('name')} maxLength={120} placeholder="December Analytics Update" aria-invalid={Boolean(errors.name && submitted)} />
        {submitted && errors.name && <span className="field-error">{errors.name}</span>}
      </label>

      {missing.length > 0 && (
        <div className="notice notice-warning" role="status">
          <AlertTriangle size={18} />
          <div className="notice-body"><strong>Missing sections:</strong> {missing.join(', ')}. You can save a draft, but the analysis will flag these.</div>
        </div>
      )}

      {SECTIONS.map((s) => {
        const isMissing = form[s.key].trim().length < 3;
        return (
          <label className="field" key={s.key}>
            <span className="field-label">
              {s.label} {s.required && <em>{isMissing ? 'missing' : 'required'}</em>}
              <small>{form[s.key].length}/{MAX_FIELD}</small>
            </span>
            <textarea rows={3} value={form[s.key]} onChange={set(s.key)} placeholder={s.placeholder} maxLength={MAX_FIELD + 200} aria-invalid={Boolean(errors[s.key])} />
            {errors[s.key] && <span className="field-error">{errors[s.key]}</span>}
          </label>
        );
      })}

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving || (!isNew && !dirty)}>
          <Save size={16} /> {saving ? 'Saving…' : isNew ? 'Save release' : 'Save changes'}
        </button>
        {!isNew && !dirty && <span className="muted">No unsaved changes.</span>}
      </div>
    </form>
  );
}
