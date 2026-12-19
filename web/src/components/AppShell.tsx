import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./AppShell.css";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/" },
  { label: "Clients", to: "/clients" },
  { label: "Properties", to: "/properties" },
  { label: "Jobs", to: "/jobs" },
  { label: "Payments", to: "/payments" },
];

// "+ New" jumps to the relevant list page for now, since create forms don't
// exist yet. Swap these targets once each entity has a real create flow.
const NEW_ITEMS = [
  { label: "New client", to: "/clients" },
  { label: "New property", to: "/properties" },
  { label: "New job", to: "/jobs" },
  { label: "Register payment", to: "/payments" },
];

export function AppShell() {
  const [isNewMenuOpen, setIsNewMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-left">
          <span className="top-nav-wordmark">Cisneros Landscaping</span>
          <nav className="top-nav-links">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `top-nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="top-nav-new">
          <button className="btn-new" onClick={() => setIsNewMenuOpen((open) => !open)}>
            + New
          </button>
          {isNewMenuOpen && (
            <div className="new-menu">
              {NEW_ITEMS.map((item) => (
                <button
                  key={item.label}
                  className="new-menu-item"
                  onClick={() => {
                    setIsNewMenuOpen(false);
                    navigate(item.to);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
