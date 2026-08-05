import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Patients } from './pages/Patients';
import { Doctors } from './pages/Doctors';
import { Appointments } from './pages/Appointments';
import { Pharmacy } from './pages/Pharmacy';
import { Billing } from './pages/Billing';
import { MedicalReports } from './pages/MedicalReports';
import { Profile } from './pages/Profile';
import { NotFound } from './pages/NotFound';
import { LoadingSpinner } from './components/common/LoadingSpinner';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

const PublicOnlyRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><LoadingSpinner size="lg" /></div>;
  if (isAuthenticated) {
    const role = user?.role?.toLowerCase() || 'patient';
    const targetPath = role === 'patient' ? '/appointments' : '/dashboard';
    return <Navigate to={targetPath} replace />;
  }
  return children;
};

const RoleRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || 'patient';

  if (role === 'admin' || allowedRoles.includes(role)) {
    return children;
  }

  // Redirect to first allowed page if unauthorized
  const defaultPath = role === 'patient' ? '/appointments' : '/dashboard';
  return <Navigate to={defaultPath} replace />;
};

const RootRedirect = () => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || 'patient';
  return <Navigate to={role === 'patient' ? '/appointments' : '/dashboard'} replace />;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Auth Routes */}
            <Route element={
              <PublicOnlyRoute>
                <AuthLayout />
              </PublicOnlyRoute>
            }>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>

            {/* Authenticated Application Routes */}
            <Route element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/dashboard" element={
                <RoleRoute allowedRoles={['admin', 'doctor', 'pharmacist']}>
                  <Dashboard />
                </RoleRoute>
              } />
              <Route path="/patients" element={
                <RoleRoute allowedRoles={['admin', 'doctor']}>
                  <Patients />
                </RoleRoute>
              } />
              <Route path="/doctors" element={
                <RoleRoute allowedRoles={['admin']}>
                  <Doctors />
                </RoleRoute>
              } />
              <Route path="/appointments" element={
                <RoleRoute allowedRoles={['admin', 'doctor', 'patient']}>
                  <Appointments />
                </RoleRoute>
              } />
              <Route path="/pharmacy" element={
                <RoleRoute allowedRoles={['admin', 'doctor', 'pharmacist']}>
                  <Pharmacy />
                </RoleRoute>
              } />
              <Route path="/billing" element={
                <RoleRoute allowedRoles={['admin', 'pharmacist']}>
                  <Billing />
                </RoleRoute>
              } />
              <Route path="/reports" element={
                <RoleRoute allowedRoles={['admin', 'doctor', 'patient']}>
                  <MedicalReports />
                </RoleRoute>
              } />
              <Route path="/profile" element={
                <RoleRoute allowedRoles={['admin', 'doctor', 'patient', 'pharmacist']}>
                  <Profile />
                </RoleRoute>
              } />
            </Route>

            {/* 404 Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
