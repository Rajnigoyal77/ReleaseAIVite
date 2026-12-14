import { Wrench, Users } from 'lucide-react';
import StatementReviewCard from './StatementReviewCard.jsx';

const GROUPS = {
  internal: [
    ['Technical changes', ['feature']], ['Bug fixes', ['fix']], ['Behaviour changes', ['behaviour']], ['QA evidence', ['qa', 'gap']],
    ['Known risks and limitations', ['risk', 'limitation']], ['Migration and configuration', ['migration']], ['Affected user groups', ['affected']],
  ],
  stakeholder: [
    ['What changed', ['feature', 'behaviour']], ['User benefits', ['fix']], ['Who is affected', ['affected']],
    ['Important limitations', ['limitation', 'gap', 'risk']], ['Required user actions', ['action']],
  ],
};
const META = {
  internal: { title: 'Internal Technical Release Summary', icon: Wrench, blurb: 'For engineering, QA and release managers.' },
  stakeholder: { title: 'Stakeholder / Client Release Summary', icon: Users, blurb: 'Plain language for clients and non-technical readers.' },
};

export default function SummaryCard({ audience, statements, onUpdate }) {
  const { title, icon: Icon, blurb } = META[audience];
  const mine = statements.filter((s) => s.audience === audience);
  const approved = mine.filter((s) => s.status === 'approved' && !s.stale).length;
  return (
    <section className="card summary">
      <div className="card-head">
        <div className="title-row"><span className="stat-icon small"><Icon size={16} /></span><div><h3>{title}</h3><p className="muted">{blurb}</p></div></div>
        <span className="badge">{approved}/{mine.length} approved</span>
      </div>
      {GROUPS[audience].map(([label, cats]) => {
        const list = mine.filter((s) => cats.includes(s.category));
        if (!list.length) return null;
        return (
          <div className="group" key={label}>
            <h4>{label}</h4>
            {list.map((s) => <StatementReviewCard key={s.id} statement={s} onUpdate={onUpdate} />)}
          </div>
        );
      })}
    </section>
  );
}
