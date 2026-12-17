import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardList,
  GraduationCap,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  UserCog,
} from 'lucide-react';
import { HOSPITAL_ROLES, type RoleSlug } from '../api/auth';
import logoMain from '../assets/logo-main.png';

const ROLE_ICONS: Record<RoleSlug, typeof ShieldCheck> = {
  'system-admin': ShieldCheck,
  'medical-superintendent': UserCog,
  matron: ClipboardList,
  doctor: Stethoscope,
  nurse: HeartPulse,
  'student-nurse': GraduationCap,
};

export function LandinPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <img
            src={logoMain}
            alt="OmniPulse Hospital System"
            className="w-36 h-36 object-contain mx-auto mb-4 drop-shadow-sm"
          />
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            OmniPulse Hospital Staff Portals
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select your hospital role to sign in to your dedicated workspace
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {HOSPITAL_ROLES.map((role) => {
            const Icon = ROLE_ICONS[role.slug];
            return (
              <div
                key={role.slug}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs hover:shadow-md hover:border-teal-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <Icon size={20} />
                    </div>
                    <h2 className="text-base font-semibold text-slate-900">{role.label}</h2>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed min-h-[40px]">
                    {role.description}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 mt-5 pt-4 border-t border-slate-100">
                  <Link
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
                    to={`/${role.slug}`}
                  >
                    Sign In <ArrowRight size={14} />
                  </Link>
                  <Link
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    to={`/dashboard/${role.slug}`}
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default LandinPage;
