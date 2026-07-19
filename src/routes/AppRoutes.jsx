import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import DashboardLayout from '../components/layout/DashboardLayout';

// Pages Modules
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import DashboardPage from '../pages/DashboardPage';
import ScanPage from '../pages/ScanPage';
import ExplorerPage from '../pages/ExplorerPage';
import DuplicatesPage from '../pages/DuplicatesPage';
import CleanupPage from '../pages/CleanupPage';
import SettingsPage from '../pages/SettingsPage';

// Private Route Guard Component
function PrivateRoute({ children }) {
  const { user, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-bg transition-colors duration-200">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

// Public Route Guard (prevents logged-in users from visiting Login page)
function PublicRoute({ children }) {
  const { user, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-bg transition-colors duration-200">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return !user ? children : <Navigate to="/dashboard" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Authentication Pathways */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        } 
      />
      <Route 
        path="/register" 
        element={
          <PublicRoute>
            <RegisterPage />
          </PublicRoute>
        } 
      />
      <Route 
        path="/forgot-password" 
        element={
          <PublicRoute>
            <ForgotPasswordPage />
          </PublicRoute>
        } 
      />

      {/* Secure Dashboard Workspace Pathways */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <DashboardPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/scan"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ScanPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/explorer"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ExplorerPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/duplicates"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <DuplicatesPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/cleanup"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <CleanupPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/settings"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <SettingsPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />

      {/* Default Catch-all redirect to Dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
