import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Landing from "./app/pages/Landing";

// User pages
import Login from "./app/pages/Login";
import Signup from "./app/pages/Signup";
import Onboarding from "./app/pages/Onboarding";
import Questionnaire from "./app/pages/Questionnaire";
import Profile from "./app/pages/Profile";
import PlanSetup from "./app/pages/PlanSetup";
import Cards from "./app/pages/Cards";
import Welcome from "./app/pages/Welcome";
import Dashboard from "./app/pages/Dashboard";
import Transactions from "./app/pages/Transactions";
import Budget from "./app/pages/Budget";
import Analytics from "./app/pages/Analytics";
import Notifications from "./app/pages/Notifications";
import ProfileView from "./app/pages/ProfileView";
import Plans from "./app/pages/Plans";

// Admin pages
import RequireAdmin from "./admin/components/RequireAdmin";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminTransactions from "./admin/pages/AdminTransactions";
import AdminCategories from "./admin/pages/AdminCategories";
import AdminReports from "./admin/pages/AdminReports";
import AdminSettings from "./admin/pages/AdminSettings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Landing />} />

        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/onboarding" element={<Onboarding />} />

        <Route path="/questionnaire" element={<Questionnaire />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/plan-setup" element={<PlanSetup />} />
        <Route path="/welcome" element={<Welcome />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/cards" element={<Cards />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile-view" element={<ProfileView />} />

        <Route path="/admin" element={<RequireAdmin />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="transactions" element={<AdminTransactions />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
