import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-5">
          <img
            src={logoMain}
            alt="OmniPulse"
            className="w-28 h-28 object-contain mx-auto drop-shadow-sm"
          />
        </div>

        <form
          className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm"
          onSubmit={handleSubmit}
        >
          <h2 className="text-xl font-bold text-slate-900">{meta.label} Sign In</h2>
          <p className="mt-1 text-xs text-slate-500 mb-5">{meta.description}</p>

          {error && (
            <div className="mb-4 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Username
            </label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={meta.demoUsername}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <button
            className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : `Sign In as ${meta.label}`}
          </button>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              <ArrowLeft size={13} /> Switch Role
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
