import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogIn, LogOut, PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react';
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
  end?: boolean;
}

interface SidebarContextValue {
  isOpen: boolean;
  toggle: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({
  isOpen: true,
  toggle: () => {},
});

export function EndpointSideBar({
  portalLabel,
  navItems,
}: {
  portalLabel: string;
  navItems: EndpointNavItem[];
}) {
  const { isOpen } = useContext(SidebarContext);

  return (
    <aside
      aria-hidden={!isOpen}
      className={`shrink-0 bg-slate-950 text-slate-200 flex flex-col transition-all duration-200 overflow-hidden ${
        isOpen ? 'w-64 px-3.5 py-5 border-r border-slate-800' : 'w-0 px-0 py-5 border-r-0'
      }`}
    >
      <div className="w-56 flex flex-col flex-1">
        <div className="flex flex-col items-start gap-2.5 px-2.5 pb-4 mb-4 border-b border-slate-800">
          <img
            src={logoIcon}
            alt="OmniPulse Logo"
            className="h-12 w-auto max-w-full object-contain block"
          />
          <div>
            <h1 className="text-base font-bold tracking-tight text-white">OmniPulse EHR</h1>
            <p className="text-xs text-slate-400">{portalLabel}</p>
          </div>
        </div>
        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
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
  const { isOpen, toggle } = useContext(SidebarContext);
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
    <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <button
          type="button"
          onClick={toggle}
          aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          title={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
        >
          {isOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
        </button>
        <div className="flex items-center gap-2.5">
          <strong className="font-semibold text-slate-900">
            {health?.hospital_name ?? 'OmniPulse General Hospital'}
          </strong>
          <span>· {portalTitle}</span>
          <Badge value={health ? 'OK' : 'OFFLINE'} />
        </div>
      </div>
      <div className="flex items-center gap-3 text-sm">
        {user ? (
          <>
            <span className="font-medium text-slate-700">{user.full_name}</span>
            <Badge value={user.role} />
            <button
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </>
        ) : (
          <Link
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 transition-colors"
            to={`/${roleSlug}`}
          >
            <LogIn size={14} /> Sign In
          </Link>
        )}
      </div>
    </header>
  );
}

export function EndpointFooter({ note }: { note: string }) {
  return (
    <footer className="bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-between text-xs text-slate-500">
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
  const [isOpen, setIsOpen] = useState(true);

  return (
    <SidebarContext.Provider value={{ isOpen, toggle: () => setIsOpen((v) => !v) }}>
      <div className="min-h-screen flex bg-slate-50">
        {sidebar}
        <div className="flex-1 flex flex-col min-w-0">
          {topbar}
          <main className="flex-1 p-6 max-w-7xl w-full">{children}</main>
          {footer}
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
