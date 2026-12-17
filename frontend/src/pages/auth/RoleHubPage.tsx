import { Link } from 'react-router-dom';
import { HOSPITAL_ROLES } from '../../api/auth';

export function RoleHubPage() {
  return (
    <div style={{ maxWidth: 960, margin: '40px auto', padding: '0 20px' }}>
      <div className="page-header">
        <div>
          <h2>OmniPulse Hospital Staff Portals</h2>
          <p className="page-subtitle">Select your hospital role to sign in to your dedicated auth and dashboard</p>
        </div>
        <Link className="btn" to="/patients">Clinical Workspace</Link>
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
              <Link className="btn btn-primary btn-sm" to={`/login/${role.slug}`}>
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

