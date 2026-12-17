import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HOSPITAL_ROLES, type RoleSlug } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import logoMain from '../assets/logo-main.png';

export function RoleLoginPage({ roleSlug }: { roleSlug: RoleSlug }) {
  const meta = HOSPITAL_ROLES.find((r) => r.slug === roleSlug) ?? HOSPITAL_ROLES[0];
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await login(roleSlug, username, password);
      navigate(user.dashboard_path);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 440, margin: '48px auto', padding: '0 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: 18 }}>
        <img src={logoMain} alt="OmniPulse" style={{ maxHeight: 64, width: 'auto' }} />
      </div>
      <form className="card" onSubmit={handleSubmit}>
        <h2 style={{ marginTop: 0 }}>{meta.label} Sign In</h2>
        <p className="page-subtitle" style={{ marginBottom: 16 }}>{meta.description}</p>

        {error && <div className="error-banner">{error}</div>}

        <div className="field" style={{ marginBottom: 12 }}>
          <label>Username</label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={meta.demoUsername}
          />
        </div>
        <div className="field" style={{ marginBottom: 16 }}>
          <label>Password</label>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%', justifyContent: 'center' }}>
          {submitting ? 'Signing in...' : `Sign In as ${meta.label}`}
        </button>

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <Link to="/">Switch Role</Link>
          <span>Endpoint: <code>/api/auth/{roleSlug}/login/</code></span>
        </div>
      </form>
    </div>
  );
}

