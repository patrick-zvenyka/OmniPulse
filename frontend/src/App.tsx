import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { HOSPITAL_ROLES } from './api/auth';
import { Layout } from './components/Layout';
import { RoleHubPage } from './pages/auth/RoleHubPage';
import { RoleLoginPage } from './pages/auth/RoleLoginPage';
import { RoleDashboardPage } from './pages/dashboards/RoleDashboardPage';
import { PatientsPage } from './pages/patients/PatientsPage';
import { DepartmentsPage } from './pages/departments/DepartmentsPage';
import { PractitionersPage } from './pages/practitioners/PractitionersPage';
import { EncountersPage } from './pages/encounters/EncountersPage';
import { PharmaciesPage } from './pages/pharmacies/PharmaciesPage';
import { MortalityPage } from './pages/mortality/MortalityPage';
import { AccessControlPage } from './pages/access_control/AccessControlPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<RoleHubPage />} />
          {HOSPITAL_ROLES.map((r) => (
            <Route
              key={`login-${r.slug}`}
              path={`/login/${r.slug}`}
              element={<RoleLoginPage roleSlug={r.slug} />}
            />
          ))}

          <Route element={<Layout />}>
            <Route index element={<Navigate to="/login" replace />} />
            {HOSPITAL_ROLES.map((r) => (
              <Route
                key={`dash-${r.slug}`}
                path={`/dashboard/${r.slug}`}
                element={<RoleDashboardPage roleSlug={r.slug} />}
              />
            ))}
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/practitioners" element={<PractitionersPage />} />
            <Route path="/encounters" element={<EncountersPage />} />
            <Route path="/pharmacies" element={<PharmaciesPage />} />
            <Route path="/mortality" element={<MortalityPage />} />
            <Route path="/access-control" element={<AccessControlPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
