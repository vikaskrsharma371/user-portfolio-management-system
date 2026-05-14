import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuth';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoginPage }           from '@/pages/LoginPage';
import { RegisterPage }        from '@/pages/RegisterPage';
import { DashboardPage }       from '@/pages/DashboardPage';
import { PortfoliosPage }      from '@/pages/PortfoliosPage';
import { PortfolioFormPage }   from '@/pages/PortfolioFormPage';
import { PortfolioDetailPage } from '@/pages/PortfolioDetailPage';
import { ProfilePage }         from '@/pages/ProfilePage';

const App: React.FC = () => (
  <AuthProvider>
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard"                element={<DashboardPage />} />
        <Route path="/portfolios"               element={<PortfoliosPage />} />
        <Route path="/portfolios/new"           element={<PortfolioFormPage />} />
        <Route path="/portfolios/:id"           element={<PortfolioDetailPage />} />
        <Route path="/portfolios/:id/edit"      element={<PortfolioFormPage />} />
        <Route path="/profile"                  element={<ProfilePage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </AuthProvider>
);

export default App;
