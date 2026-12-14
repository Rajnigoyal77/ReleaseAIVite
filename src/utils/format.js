export const SECTIONS = [
  { key: 'completedFeatures', label: 'Completed Features', placeholder: 'What shipped? One feature per line.\nExample: Introduced a redesigned analytics dashboard with CSV export.', required: true },
  { key: 'bugFixes', label: 'Bug Fixes', placeholder: 'Which bugs were fixed?\nExample: Fixed login timeout.', required: true },
  { key: 'changedBehaviour', label: 'Changed Behaviour', placeholder: 'What works differently now?\nExample: Workspace administrators can export filtered analytics as CSV.', required: true },
  { key: 'qaSummary', label: 'QA Summary', placeholder: 'What was tested, where, and what happened? Also say what was not tested.\nExample: Smoke tests completed on staging for login. Large exports were not tested.', required: true },
  { key: 'knownLimitations', label: 'Known Limitations', placeholder: 'Known limits or gaps.\nExample: CSV export is limited to 10,000 rows.', required: true },
  { key: 'migrationNotes', label: 'Migration or Configuration Notes', placeholder: 'Is any migration or configuration change needed?\nExample: No database migration is required.', required: true },
  { key: 'affectedUsers', label: 'Affected User Groups', placeholder: 'Who is affected, and who sees no change?\nExample: Workspace administrators. Read-only members see no change.', required: true },
];
export const SECTION_LABEL = Object.fromEntries(SECTIONS.map((s) => [s.key, s.label]));
export const MAX_FIELD = 5000;

export const emptyForm = () => ({ name: '', ...Object.fromEntries(SECTIONS.map((s) => [s.key, ''])) });

export const formFromRelease = (r) => ({ name: r.name, ...Object.fromEntries(SECTIONS.map((s) => [s.key, r.package?.[s.key] || ''])) });

export function validateForm(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Give the release a name.';
  if (form.name.length > 120) errors.name = 'Keep the name under 120 characters.';
  for (const s of SECTIONS) if (form[s.key].length > MAX_FIELD) errors[s.key] = `Keep this section under ${MAX_FIELD} characters.`;
  const missing = SECTIONS.filter((s) => form[s.key].trim().length < 3).map((s) => s.label);
  return { errors, missing, valid: Object.keys(errors).length === 0 };
}

export const formatDate = (d) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
