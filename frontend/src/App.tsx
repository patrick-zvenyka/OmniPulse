import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LandinPage from './pages/LandinPage';
import { Layout as SystemAdminLayout } from './common/system-admin/Layout';
import { Layout as MedicalSuperintendentLayout } from './common/medical-superintendent/Layout';
import { Layout as MatronLayout } from './common/matron/Layout';
import { Layout as DoctorLayout } from './common/doctor/Layout';
import { Layout as NurseLayout } from './common/nurse/Layout';
import { Layout as StudentNurseLayout } from './common/student-nurse/Layout';
import { SystemAdminLoginPage } from './pages/system-admin/SystemAdminLoginPage';
import { SystemAdminDashboardPage } from './pages/system-admin/SystemAdminDashboardPage';
import { SystemAdminRbacRolesPage } from './pages/system-admin/SystemAdminRbacRolesPage';
import { SystemAdminStaffAccountsPage } from './pages/system-admin/SystemAdminStaffAccountsPage';
import { SystemAdminBreakGlassPage } from './pages/system-admin/SystemAdminBreakGlassPage';
import { SystemAdminAuditLogsPage } from './pages/system-admin/SystemAdminAuditLogsPage';
import { MedicalSuperintendentLoginPage } from './pages/medical-superintendent/MedicalSuperintendentLoginPage';
import { MedicalSuperintendentDashboardPage } from './pages/medical-superintendent/MedicalSuperintendentDashboardPage';
import { HospitalCapacityPage } from './pages/medical-superintendent/HospitalCapacityPage';
import { ReferralsPage } from './pages/medical-superintendent/ReferralsPage';
import { MortalityOversightPage } from './pages/medical-superintendent/MortalityOversightPage';
import { MatronLoginPage } from './pages/matron/MatronLoginPage';
import { MatronDashboardPage } from './pages/matron/MatronDashboardPage';
import { MatronWardBedBoardPage } from './pages/matron/MatronWardBedBoardPage';
import { MatronNursingStaffPage } from './pages/matron/MatronNursingStaffPage';
import { MatronAdmissionsPage } from './pages/matron/MatronAdmissionsPage';
import { DoctorLoginPage } from './pages/doctor/DoctorLoginPage';
import { DoctorDashboardPage } from './pages/doctor/DoctorDashboardPage';
import { NurseLoginPage } from './pages/nurse/NurseLoginPage';
import { NurseDashboardPage } from './pages/nurse/NurseDashboardPage';
import { StudentNurseLoginPage } from './pages/student-nurse/StudentNurseLoginPage';
import { StudentNurseDashboardPage } from './pages/student-nurse/StudentNurseDashboardPage';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('OmniPulse UI error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="max-w-xl mx-auto my-10 px-5">
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
            <strong>Application Error:</strong> {this.state.error.message}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandinPage />} />
            <Route path="/system-admin" element={<SystemAdminLoginPage />} />
            <Route path="/medical-superintendent" element={<MedicalSuperintendentLoginPage />} />
            <Route path="/matron" element={<MatronLoginPage />} />
            <Route path="/doctor" element={<DoctorLoginPage />} />
            <Route path="/nurse" element={<NurseLoginPage />} />
            <Route path="/student-nurse" element={<StudentNurseLoginPage />} />

            <Route element={<SystemAdminLayout />}>
              <Route path="/dashboard/system-admin" element={<SystemAdminDashboardPage />} />
              <Route path="/dashboard/system-admin/roles" element={<SystemAdminRbacRolesPage />} />
              <Route path="/dashboard/system-admin/staff" element={<SystemAdminStaffAccountsPage />} />
              <Route path="/dashboard/system-admin/break-glass" element={<SystemAdminBreakGlassPage />} />
              <Route path="/dashboard/system-admin/audit-logs" element={<SystemAdminAuditLogsPage />} />
            </Route>
            <Route element={<MedicalSuperintendentLayout />}>
              <Route path="/dashboard/medical-superintendent" element={<MedicalSuperintendentDashboardPage />} />
              <Route path="/dashboard/medical-superintendent/capacity" element={<HospitalCapacityPage />} />
              <Route path="/dashboard/medical-superintendent/referrals" element={<ReferralsPage />} />
              <Route path="/dashboard/medical-superintendent/mortality" element={<MortalityOversightPage />} />
            </Route>
            <Route element={<MatronLayout />}>
              <Route path="/dashboard/matron" element={<MatronDashboardPage />} />
              <Route path="/dashboard/matron/ward-beds" element={<MatronWardBedBoardPage />} />
              <Route path="/dashboard/matron/nursing-staff" element={<MatronNursingStaffPage />} />
              <Route path="/dashboard/matron/admissions" element={<MatronAdmissionsPage />} />
            </Route>
            <Route element={<DoctorLayout />}>
              <Route path="/dashboard/doctor" element={<DoctorDashboardPage />} />
            </Route>
            <Route element={<NurseLayout />}>
              <Route path="/dashboard/nurse" element={<NurseDashboardPage />} />
            </Route>
            <Route element={<StudentNurseLayout />}>
              <Route path="/dashboard/student-nurse" element={<StudentNurseDashboardPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
