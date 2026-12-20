import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { AdminShell } from "./components/AdminShell";
import { PortalShell } from "./components/PortalShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PublicShell } from "./components/PublicShell";
import { AboutPage } from "./pages/AboutPage";
import { AvailabilityPage } from "./pages/AvailabilityPage";
import { ClientDetailPage } from "./pages/ClientDetailPage";
import { ClientsPage } from "./pages/ClientsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { FaqPage } from "./pages/FaqPage";
import { HomePage } from "./pages/HomePage";
import { InvitationPage } from "./pages/InvitationPage";
import { JobsPage } from "./pages/JobsPage";
import { LoginPage } from "./pages/LoginPage";
import { PasswordPage } from "./pages/PasswordPage";
import { PaymentsPage } from "./pages/PaymentsPage";
import { PortalPage } from "./pages/PortalPage";
import { PropertiesPage } from "./pages/PropertiesPage";
import { PropertyDetailPage } from "./pages/PropertyDetailPage";

export default function App()
{
  const isClient = useAuth().role === "Client";

  return (
    <Routes>
      <Route element={<PublicShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/faq" element={<FaqPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/invitation" element={<InvitationPage />} />
      <Route element={<ProtectedRoute>{isClient ? <PortalShell /> : <AdminShell />}</ProtectedRoute>}>
        {isClient ? <Route path="/portal" element={<PortalPage />} /> : (
          <>
            <Route path="/portal" element={<DashboardPage />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/clients/:id" element={<ClientDetailPage />} />
            <Route path="/properties" element={<PropertiesPage />} />
            <Route path="/properties/:id" element={<PropertyDetailPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/availability" element={<AvailabilityPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
          </>
        )}
        <Route path="/password" element={<PasswordPage />} />
        <Route path="*" element={<Navigate to="/portal" replace />} />
      </Route>
    </Routes>
  );
}
