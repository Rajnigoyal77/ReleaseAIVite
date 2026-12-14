export default function StatusBadge({ status }) {
  const map = { draft: 'Draft', review: 'In review', reviewed: 'Review complete', stale: 'Needs re-review', pending: 'Pending', approved: 'Approved', rejected: 'Rejected' };
  const key = typeof status === 'string' ? status : status?.key;
  const label = typeof status === 'string' ? map[status] : status?.label;
  return <span className={`badge status-${key}`}>{label || key}</span>;
}
