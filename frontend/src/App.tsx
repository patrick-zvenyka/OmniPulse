import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { RoleHubPage } from './components/RoleHubView';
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

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<RoleHubPage />} />
          <Route path="/login/system-admin" element={<SystemAdminLoginPage />} />
          <Route path="/login/medical-superintendent" element={<MedicalSuperintendentLoginPage />} />
          <Route path="/login/matron" element={<MatronLoginPage />} />
          <Route path="/login/doctor" element={<DoctorLoginPage />} />
          <Route path="/login/nurse" element={<NurseLoginPage />} />
          <Route path="/login/student-nurse" element={<StudentNurseLoginPage />} />

          <Route element={<Layout />}>
            <Route index element={<Navigate to="/login" replace />} />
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
  );
}

export default App;
