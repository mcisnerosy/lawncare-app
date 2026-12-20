import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { loadAdminData } from "../data/adminData";
import { AppShell } from "./AppShell";

export function AdminShell()
{
  const { t } = useTranslation();

  const newItems = [
    { to: "/clients?new=1", label: t("clients.new") },
    { to: "/properties?new=1", label: t("properties.new") },
    { to: "/jobs?new=1", label: t("jobs.new") },
    { to: "/payments?new=1", label: t("payments.new") },
  ];

  return (
    <AppShell
      load={loadAdminData}
      navItems={[
        { to: "/portal", label: t("nav.dashboard") },
        { to: "/clients", label: t("nav.clients") },
        { to: "/properties", label: t("nav.properties") },
        { to: "/jobs", label: t("nav.jobs") },
        { to: "/payments", label: t("nav.payments") },
        { to: "/availability", label: t("nav.availability") },
      ]}
    >
      {/* The native popover handles Escape, outside clicks, and focus return. */}
      <button type="button" className="primary-button" popoverTarget="new-menu">+ {t("nav.new")}</button>
      <ul id="new-menu" popover="auto" className="new-menu">
        {newItems.map((item) => (
          <li key={item.to}>
            <Link to={item.to} onClick={() => document.getElementById("new-menu")?.hidePopover()}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
