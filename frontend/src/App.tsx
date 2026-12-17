import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { PatientsPage } from './pages/patients/PatientsPage';
import { DepartmentsPage } from './pages/departments/DepartmentsPage';
import { PractitionersPage } from './pages/practitioners/PractitionersPage';
import { EncountersPage } from './pages/encounters/EncountersPage';
import { PharmaciesPage } from './pages/pharmacies/PharmaciesPage';
import { MortalityPage } from './pages/mortality/MortalityPage';
import { AccessControlPage } from './pages/access_control/AccessControlPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/patients" replace />} />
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
  );
}

export default App;

