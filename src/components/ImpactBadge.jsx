const LABEL = { high: 'High impact', medium: 'Medium impact', low: 'Low impact', unknown: 'Impact unknown' };
export default function ImpactBadge({ level }) {
  return <span className={`badge impact-${level}`}>{LABEL[level] || LABEL.unknown}</span>;
}
