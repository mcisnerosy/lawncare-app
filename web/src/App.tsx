import { Routes, Route } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppShell } from "./components/AppShell";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/clients" element={<ComingSoonPage title="Clients" />} />
        <Route path="/properties" element={<ComingSoonPage title="Properties" />} />
        <Route path="/jobs" element={<ComingSoonPage title="Jobs" />} />
        <Route path="/payments" element={<ComingSoonPage title="Payments" />} />
      </Route>
    </Routes>
  );
}

export default App;
