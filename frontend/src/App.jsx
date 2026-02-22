import { Routes, Route, Link } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Usage from "./pages/dashboard/Usage";
import Integrations from "./pages/dashboard/Integrations";
import Settings from "./pages/dashboard/Settings";
import Documentation from "./pages/dashboard/Documentation";
import Modules from "./pages/dashboard/Modules";
import ManageBilling from "./pages/ManageBilling";
import AuditLogs from "./pages/AuditLogs";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

import LogsPage from "./pages/security/LogsPage";
import SessionsPage from "./pages/security/SessionsPage";
import MFAPage from "./pages/security/MFAPage";
import PasswordPage from "./pages/security/PasswordPage";
import LockoutPage from "./pages/security/LockoutPage";
import UsersPage from "./pages/admin/UsersPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="usage" element={<Usage />} />
        <Route path="integrations" element={<Integrations />} />
        <Route path="settings" element={<Settings />} />
        <Route path="documentation" element={<Documentation />} />
        <Route path="modules" element={<Modules />} />
        <Route path="billing" element={<ManageBilling />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/security/logs" element={<ProtectedRoute><LogsPage /></ProtectedRoute>} />
      <Route path="/security/sessions" element={<ProtectedRoute><SessionsPage /></ProtectedRoute>} />
      <Route path="/security/mfa" element={<ProtectedRoute><MFAPage /></ProtectedRoute>} />
      <Route path="/security/password" element={<ProtectedRoute><PasswordPage /></ProtectedRoute>} />
      <Route path="/security/lockout" element={<ProtectedRoute><LockoutPage /></ProtectedRoute>} />

      <Route path="/admin/users" element={<AdminRoute><UsersPage /></AdminRoute>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
    </Routes>
  );
}