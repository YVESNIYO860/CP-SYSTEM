import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';

import Login from './pages/Login';
import DashboardLayout from './components/layout/DashboardLayout';
import GlobalBackground from './components/ui/GlobalBackground';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageColleges from './pages/admin/ManageColleges';
import ManageDepartments from './pages/admin/ManageDepartments';
import ManageClasses from './pages/admin/ManageClasses';
import ManageCPs from './pages/admin/ManageCPs';
import ManageNotifications from './pages/admin/ManageNotifications';

// CP Pages
import CPDashboard from './pages/cp/Dashboard';
import AvailableClasses from './pages/cp/AvailableClasses';
import BookedClasses from './pages/cp/BookedClasses';
import Profile from './pages/cp/Profile';
import CPsOverview from './pages/cp/CPsOverview';

// Builder Pages
import SystemBuilderDashboard from './pages/builder/SystemBuilderDashboard';

export default function App() {
  return (
    <DataProvider>
      <AuthProvider>
        <GlobalBackground />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />

            {/* Admin Routes - Operations */}
            <Route path="/admin" element={<DashboardLayout requireRole={['ADMIN', 'SYSTEM_BUILDER']} />}>
              <Route index element={<AdminDashboard />} />
              <Route path="cps" element={<ManageCPs />} />
              <Route path="notifications" element={<ManageNotifications />} />
            </Route>

            {/* Infrastructure Routes - System Builder Only */}
            <Route path="/infra" element={<DashboardLayout requireRole="SYSTEM_BUILDER" />}>
              <Route path="colleges" element={<ManageColleges />} />
              <Route path="departments" element={<ManageDepartments />} />
            </Route>

            {/* CP Routes */}
            <Route path="/cp" element={<DashboardLayout requireRole="CP" />}>
              <Route index element={<CPDashboard />} />
              <Route path="available" element={<AvailableClasses />} />
              <Route path="booked" element={<BookedClasses />} />
              <Route path="profile" element={<Profile />} />
              <Route path="overview" element={<CPsOverview />} />
            </Route>

            {/* Builder Routes */}
            <Route path="/builder" element={<DashboardLayout requireRole="SYSTEM_BUILDER" />}>
              <Route index element={<SystemBuilderDashboard />} />
              <Route path="traffic" element={<SystemBuilderDashboard />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </DataProvider>
  );
}
