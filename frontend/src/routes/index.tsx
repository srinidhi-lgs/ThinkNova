import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AdminRoute } from '../components/admin/AdminRoute';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import NotFoundPage from '../pages/NotFoundPage';
import DashboardPage from '../pages/DashboardPage';
import MyIdeasPage from '../pages/MyIdeasPage';
import CreateIdeaPage from '../pages/CreateIdeaPage';
import EditIdeaPage from '../pages/EditIdeaPage';
import IdeaDetailsPage from '../pages/IdeaDetailsPage';
import MentorDashboardPage from '../pages/MentorDashboardPage';
import SessionMeetingPage from '../pages/SessionMeetingPage';
import AlumniProfilePage from '../pages/AlumniProfilePage';

// Admin Module Pages
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminVerificationsPage from '../pages/admin/AdminVerificationsPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminMonitoringPage from '../pages/admin/AdminMonitoringPage';

/**
 * Main Application Router configuration.
 * Declares public, protected, and role-based routes.
 */
export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* College Admin Protected Routes */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/verifications" element={<AdminVerificationsPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/monitoring" element={<AdminMonitoringPage />} />
      </Route>

      {/* Platform Protected routes */}
      <Route element={<ProtectedRoute />}>
        {/* Core dashboard is protected */}
        <Route path="/" element={<DashboardPage />} />
        <Route path="/ideas" element={<MyIdeasPage />} />
        <Route path="/ideas/create" element={<CreateIdeaPage />} />
        <Route path="/ideas/:id/edit" element={<EditIdeaPage />} />
        <Route path="/ideas/:id" element={<IdeaDetailsPage />} />
        <Route path="/mentor/dashboard" element={<MentorDashboardPage />} />
        <Route path="/alumni/profile" element={<AlumniProfilePage />} />
        <Route path="/profile" element={<AlumniProfilePage />} />
        <Route path="/sessions/:sessionId" element={<SessionMeetingPage />} />
      </Route>

      {/* Fallback redirect to 404 Page */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
export default AppRoutes;
