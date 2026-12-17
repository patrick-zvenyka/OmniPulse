import { Component, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import LandinPage from './pages/LandinPage';
import { SystemAdminLoginPage } from './pages/system-admin/SystemAdminLoginPage';
import { SystemAdminDashboardPage } from './pages/system-admin/SystemAdminDashboardPage';
import { MedicalSuperintendentLoginPage } from './pages/medical-superintendent/MedicalSuperintendentLoginPage';
import { MedicalSuperintendentDashboardPage } from './pages/medical-superintendent/MedicalSuperintendentDashboardPage';
import { MatronLoginPage } from './pages/matron/MatronLoginPage';
import { MatronDashboardPage } from './pages/matron/MatronDashboardPage';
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
        <div style={{ maxWidth: 640, margin: '40px auto', padding: 20 }}>
          <div className="error-banner">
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

            <Route element={<Layout />}>
              <Route path="/dashboard/system-admin" element={<SystemAdminDashboardPage />} />
              <Route path="/dashboard/medical-superintendent" element={<MedicalSuperintendentDashboardPage />} />
              <Route path="/dashboard/matron" element={<MatronDashboardPage />} />
              <Route path="/dashboard/doctor" element={<DoctorDashboardPage />} />
              <Route path="/dashboard/nurse" element={<NurseDashboardPage />} />
              <Route path="/dashboard/student-nurse" element={<StudentNurseDashboardPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
