import { Link } from 'react-router-dom';
import { HOSPITAL_ROLES } from '../api/auth';
import logoMain from '../assets/logo-main.png';

export function LandinPage() {
  return (
    <div style={{ maxWidth: 980, margin: '40px auto', padding: '0 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <img
          src={logoMain}
          alt="OmniPulse Hospital System"
          style={{ maxHeight: 84, width: 'auto', marginBottom: 12 }}
        />
        <h2 style={{ margin: '0 0 6px' }}>OmniPulse Hospital Staff Portals</h2>
        <p className="page-subtitle">
          Select which endpoint you want to sign in to
        </p>
      </div>

      <div className="grid-3">
        {HOSPITAL_ROLES.map((role) => (
          <div key={role.slug} className="card">
            <h3 style={{ marginTop: 0 }}>{role.label}</h3>
            <p className="page-subtitle" style={{ minHeight: 42 }}>{role.description}</p>
            <p style={{ fontSize: 12, color: 'var(--muted)' }}>
              Auth endpoint: <code>/api/auth/{role.slug}/login/</code>
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <Link className="btn btn-primary btn-sm" to={`/${role.slug}`}>
                Sign In
              </Link>
              <Link className="btn btn-sm" to={`/dashboard/${role.slug}`}>
                Dashboard
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LandinPage;

