import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileEdit, History, FileText, Rocket, X } from 'lucide-react';
import { useCurrentRelease } from '../context/ReleaseContext.jsx';

export default function Sidebar({ open, onClose }) {
  const { currentId } = useCurrentRelease();
  const { pathname } = useLocation();
  const suffix = currentId ? `/${currentId}` : '';
  const items = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: `/workspace${suffix}`, match: '/workspace', label: 'Release Workspace', icon: FileEdit },
    { to: `/history${suffix}`, match: '/history', label: 'Version History', icon: History },
    { to: `/brief${suffix}`, match: '/brief', label: 'Final Release Brief', icon: FileText },
  ];
  return (
    <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Primary">
      <div className="brand">
        <span className="brand-mark"><Rocket size={18} /></span>
        <div>
          <strong>ReleasePilot AI</strong>
          <small>Release readiness briefs</small>
        </div>
        <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
      </div>
      <nav className="nav">
        {items.map(({ to, label, icon: Icon, end, match }) => {
          const active = end ? pathname === '/' : pathname.startsWith(match);
          return (
            <Link key={label} to={to} className={`nav-link ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined}>
              <Icon size={18} /> {label}
            </Link>
          );
        })}
      </nav>
      <p className="sidebar-note">AI drafts statements. People approve them. Nothing here deploys or approves a release.</p>
    </aside>
  );
}
