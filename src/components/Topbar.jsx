import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

const TITLES = { workspace: 'Release Workspace', history: 'Version History', brief: 'Final Release Brief' };

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const title = TITLES[pathname.split('/')[1]] || 'Overview';
  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <h1 className="topbar-title">{title}</h1>
      <Link to="/workspace" className="btn btn-primary" aria-label="Create Release" onClick={() => { try { localStorage.removeItem('releasepilot.currentRelease'); } catch { /* ignore */ } }}>
        <Plus size={16} /> <span className="create-label">Create Release</span>
      </Link>
    </header>
  );
}
