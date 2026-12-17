import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  GraduationCap,
  HeartPulse,
  LogIn,
  LogOut,
  ShieldCheck,
  Stethoscope,
  UserCog,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { HealthStatus } from '../types/hospital';
import { Badge } from './Badge';
import logoIcon from '../assets/logo.png';

const ROLE_NAV_ITEMS = [
  { to: '/dashboard/system-admin', label: 'System Admin', icon: ShieldCheck },
  { to: '/dashboard/medical-superintendent', label: 'Medical Superintendent', icon: UserCog },
  { to: '/dashboard/matron', label: 'Matron', icon: ClipboardList },
  { to: '/dashboard/doctor', label: 'Doctor', icon: Stethoscope },
  { to: '/dashboard/nurse', label: 'Nurse', icon: HeartPulse },
  { to: '/dashboard/student-nurse', label: 'Student Nurse', icon: GraduationCap },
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
    navigate('/');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={logoIcon} alt="OmniPulse Logo" style={{ width: 34, height: 34, borderRadius: 6, objectFit: 'contain' }} />
          <div>
            <h1>OmniPulse EHR</h1>
            <small>Local Hospital System</small>
          </div>
        </div>
        <nav className="nav-links">
          {ROLE_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
              <Link className="btn btn-primary btn-sm" to="/">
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
