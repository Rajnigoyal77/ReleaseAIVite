import { ShieldAlert, TriangleAlert, Info } from 'lucide-react';
import EvidenceRefs from './EvidenceRefs.jsx';

const ICON = { high: ShieldAlert, medium: TriangleAlert, low: Info };
const WORD = { high: 'High risk', medium: 'Medium risk', low: 'For information' };

export default function RiskAlert({ risk }) {
  const Icon = ICON[risk.severity];
  return (
    <article className={`risk risk-${risk.severity}`}>
      <Icon size={20} className="risk-icon" />
      <div>
        <div className="risk-head">
          <strong>{risk.title}</strong>
          <span className={`badge sev-${risk.severity}`}>{WORD[risk.severity]}</span>
          {risk.needsConfirmation && <span className="badge confirm">Needs confirmation</span>}
        </div>
        <p>{risk.detail}</p>
        <EvidenceRefs evidence={risk.evidence} />
      </div>
    </article>
  );
}
