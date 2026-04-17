import { Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext'; 
import MainLayout from './layouts/MainLayout';
import PrivateRoute from './components/PrivateRoute'; 
import Onboarding from './pages/auth/Onboarding';

import Home from './pages/Home';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import EngineerDashboard from './pages/engineer/EngineerDashboard';
import ClientDashboard from './pages/client/ClientDashboard';
import ReportIssuePage from './pages/client/ReportIssuePage';
import AMCBilling from './pages/client/AMCBilling';
import ServiceHistory from './pages/client/ServiceHistory';
import UserProfile from './pages/client/UserProfile';

import EngineerProfile from './pages/engineer/EngineerProfile';
import EngineerHistory from './pages/engineer/EngineerHistory';
import EngineerTicketDetail from './pages/engineer/EngineerTicketDetail';
import EngineerReports from './pages/engineer/EngineerReports';

import AdminPlantsMap from './pages/admin/AdminPlantsMap';
import AdminPlantDetail from './pages/admin/AdminPlantDetail';
import AdminTicketDetail from './pages/admin/AdminTicketDetail';
import AdminTicketsList from './pages/admin/AdminTicketsList';
import AdminUsersList from './pages/admin/AdminUsersList';
import AdminAddUser from './pages/admin/AdminAddUser';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminProfile from './pages/admin/AdminProfile';

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />

            {/* --- PROTECTED ROUTES --- */}

            {/* 1. Client Routes (Accessible to everyone logged in, or specific roles) */}
            <Route element={<PrivateRoute allowedRoles={['USER', 'PLANT_OWNER', 'ADMIN', 'ENGINEER']} />}>
            <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/dashboard" element={<ClientDashboard />} />
              <Route path="/report-issue" element={<ReportIssuePage />} />
              <Route path="/service-history" element={<ServiceHistory />} />
              <Route path="/billing" element={<AMCBilling />} />
              <Route path="/profile" element={<UserProfile />} />
            </Route>

            {/* 2. Admin Only Routes */}
            <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/plants" element={<AdminPlantsMap />} />
              <Route path="/admin/plants/:id" element={<AdminPlantDetail />} />
              <Route path="/admin/complaints/:id" element={<AdminTicketDetail />} />
              <Route path="/admin/complaints" element={<AdminTicketsList />} />
              <Route path="/admin/users" element={<AdminUsersList />} />
              <Route path="/admin/users/add" element={<AdminAddUser />} />
              <Route path="/admin/users/:id" element={<AdminUserDetail />} />
              <Route path="/admin/profile" element={<AdminProfile />} />

            </Route>

            {/* 3. Engineer Only Routes */}
            <Route element={<PrivateRoute allowedRoles={['ENGINEER', 'ADMIN']} />}>
              <Route path="/engineer/dashboard" element={<EngineerDashboard />} />
              <Route path="/engineer/profile" element={<EngineerProfile />} />
              <Route path="/engineer/history" element={<EngineerHistory />} />
              <Route path="/engineer/ticket/:id" element={<EngineerTicketDetail />} /> 
              <Route path="/engineer/reports" element={<EngineerReports />} />
            </Route>

          </Route>
        </Routes>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;