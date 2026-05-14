import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import Shell from "./components/Shell";

// Pages
import Home from "./pages/Home";
import Apply from "./pages/Apply";
import Infrastructure from "./pages/Infrastructure";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import MyDomains from "./pages/MyDomains";
import MyServers from "./pages/MyServers";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminApplications from "./pages/admin/Applications";
import AdminUsers from "./pages/admin/Users";
import { AdminRoutes } from "./pages/admin/Routes";
import { AdminDns, AdminGameServers, AdminWebServers, AdminEmail } from "./pages/admin/ServicePages";
import AdminInfrastructureSettings from "./pages/admin/InfrastructureSettings";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Shell>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="/infrastructure" element={<Infrastructure />} />
        <Route path="/login" element={<Login />} />

        {/* Authenticated user */}
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/my-domains" element={<RequireAuth><MyDomains /></RequireAuth>} />
        <Route path="/my-servers" element={<RequireAuth><MyServers /></RequireAuth>} />

        {/* Admin */}
        <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
        <Route path="/admin/applications" element={<RequireAdmin><AdminApplications /></RequireAdmin>} />
        <Route path="/admin/users" element={<RequireAdmin><AdminUsers /></RequireAdmin>} />
        <Route path="/admin/routes" element={<RequireAdmin><AdminRoutes /></RequireAdmin>} />
        <Route path="/admin/dns" element={<RequireAdmin><AdminDns /></RequireAdmin>} />
        <Route path="/admin/game-servers" element={<RequireAdmin><AdminGameServers /></RequireAdmin>} />
        <Route path="/admin/web-servers" element={<RequireAdmin><AdminWebServers /></RequireAdmin>} />
        <Route path="/admin/email" element={<RequireAdmin><AdminEmail /></RequireAdmin>} />
        <Route path="/admin/infrastructure" element={<RequireAdmin><AdminInfrastructureSettings /></RequireAdmin>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>

  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
