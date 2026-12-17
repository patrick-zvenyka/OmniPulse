import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, type LucideIcon } from 'lucide-react';
import { apiRequest } from '../api/client';
import type { RoleSlug } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import type { HealthStatus } from '../types/hospital';
import { Badge } from './Badge';
import logoIcon from '../assets/logo.png';

export interface EndpointNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export function EndpointSideBar({
  portalLabel,
  navItems,
}: {
  portalLabel: string;
  navItems: EndpointNavItem[];
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <img src={logoIcon} alt="OmniPulse Logo" className="brand-logo" />
        <div>
          <h1>OmniPulse EHR</h1>
          <small>{portalLabel}</small>
        </div>
      </div>
      <nav className="nav-links">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export function EndpointTopbar({
  portalTitle,
  roleSlug,
}: {
  portalTitle: string;
  roleSlug: RoleSlug;
}) {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest<HealthStatus>('/health/')
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate(`/${roleSlug}`);
  };

  return (
    <header className="topbar">
      <div className="hospital-pill">
        <strong>{health?.hospital_name ?? 'OmniPulse General Hospital'}</strong>
        <span>· {portalTitle}</span>
        <Badge value={health ? 'OK' : 'OFFLINE'} />
      </div>
      <div className="hospital-pill">
        {user ? (
          <>
            <span>{user.full_name}</span>
            <Badge value={user.role} />
            <button className="btn btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Sign Out
            </button>
          </>
        ) : (
          <Link className="btn btn-primary btn-sm" to={`/${roleSlug}`}>
            <LogIn size={14} /> Sign In
          </Link>
        )}
      </div>
    </header>
  );
}

export function EndpointFooter({ note }: { note: string }) {
  return (
    <footer className="footer">
      <span>{note}</span>
      <span>OmniPulse Local Hospital EHR</span>
    </footer>
  );
}

export function EndpointLayoutFrame({
  sidebar,
  topbar,
  footer,
  children,
}: {
  sidebar: ReactNode;
  topbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="app-shell">
      {sidebar}
      <div className="main-area">
        {topbar}
        <main className="content">{children}</main>
        {footer}
      </div>
    </div>
  );
}

