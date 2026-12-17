import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  FileHeart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Pill,
  ShieldAlert,
  Stethoscope,
  Users,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { HealthStatus } from '../types/hospital';
import { Badge } from './Badge';

const NAV_ITEMS = [
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/departments', label: 'Departments & Beds', icon: Building2 },
  { to: '/practitioners', label: 'Practitioners', icon: Stethoscope },
  { to: '/encounters', label: 'Encounters & Triage', icon: Activity },
  { to: '/pharmacies', label: 'Pharmacy', icon: Pill },
  { to: '/mortality', label: 'Mortality', icon: FileHeart },
  { to: '/access-control', label: 'Access & Audit', icon: ShieldAlert },
];

export function Layout() {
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
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <h1>OmniPulse EHR</h1>
          <small>Local Hospital System</small>
        </div>
        <nav className="nav-links">
          {user && (
            <NavLink
              to={user.dashboard_path}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <LayoutDashboard size={17} />
              <span>My Dashboard</span>
            </NavLink>
          )}
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
      <div className="main-area">
        <header className="topbar">
          <div className="hospital-pill">
            <strong>{health?.hospital_name ?? 'OmniPulse General Hospital'}</strong>
            <span>({health?.hospital_code ?? 'OPGH-001'})</span>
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
              <Link className="btn btn-primary btn-sm" to="/login">
                <LogIn size={14} /> Staff Sign In
              </Link>
            )}
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
