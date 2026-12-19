import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { loadAdminData, type AdminContext, type AdminData } from "../data/adminData";
import { LanguageToggle } from "./LanguageToggle";
import { Skeleton } from "./Skeleton";
import "./AppShell.css";

interface Notice {
  text: string;
  isError?: boolean;
}

export function AppShell()
{
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [data, setData] = useState<AdminData>();
  const [hasLoadError, setHasLoadError] = useState(false);
  const [notice, setNotice] = useState<Notice>();

  // Never throws. A failed reload after a successful save must not look like
  // a failed save, or the user would submit the same record twice.
  const reload = useCallback(async () =>
  {
    try
    {
      setData(await loadAdminData());
      setHasLoadError(false);
    }
    catch
    {
      setHasLoadError(true);
    }
  }, []);

  useEffect(() =>
  {
    reload();
  }, [reload]);

  // Moving to a new page starts keyboard and screen reader users at its content.
  useEffect(() =>
  {
    setNotice(undefined);
    mainRef.current?.focus();
  }, [pathname]);

  // New data can remove the button that was just used, for example after deleting
  // its row. Focus would then be lost, so it goes back to the content.
  useEffect(() =>
  {
    if (document.activeElement === document.body)
    {
      mainRef.current?.focus();
    }
  }, [data]);

  useEffect(() =>
  {
    const timer = setTimeout(() => setNotice(undefined), 8000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function handleLogout()
  {
    try
    {
      await logout();
    }
    catch
    {
      setNotice({ text: t("errors.generic"), isError: true });
    }
  }

  async function refresh(message: string)
  {
    await reload();
    setNotice({ text: message });
  }

  const navItems = [
    { to: "/", label: t("nav.dashboard") },
    { to: "/clients", label: t("nav.clients") },
    { to: "/properties", label: t("nav.properties") },
    { to: "/jobs", label: t("nav.jobs") },
    { to: "/payments", label: t("nav.payments") },
  ];

  const newItems = [
    { to: "/clients?new=1", label: t("clients.new") },
    { to: "/properties?new=1", label: t("properties.new") },
    { to: "/jobs?new=1", label: t("jobs.new") },
    { to: "/payments?new=1", label: t("payments.new") },
  ];

  function renderContent()
  {
    if (hasLoadError)
    {
      return (
        <div role="alert">
          <p>{t("errors.load")}</p>
          <button type="button" className="primary-button" onClick={reload}>{t("actions.retry")}</button>
        </div>
      );
    }

    if (!data)
    {
      return (
        <div role="status" className="loading">
          <span className="visually-hidden">{t("app.loading")}</span>
          <Skeleton height="28px" width="200px" />
          <Skeleton height="20px" />
          <Skeleton height="20px" />
        </div>
      );
    }

    const context: AdminContext = {
      data,
      refresh,
      announce: (text) => setNotice({ text }),
      announceError: (text) => setNotice({ text, isError: true }),
    };

    return <Outlet context={context} />;
  }

  return (
    <>
      <a className="skip-link" href="#main">{t("app.skipToContent")}</a>

      <header className="top-nav">
        <span className="top-nav-wordmark">Cisneros Landscaping</span>

        <nav aria-label={t("nav.main")} className="top-nav-links">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"}>{item.label}</NavLink>
          ))}
        </nav>

        <div className="top-nav-actions">
          <LanguageToggle />
          <Link className="text-button" to="/password">{t("nav.password")}</Link>
          <button type="button" className="text-button" onClick={handleLogout}>{t("nav.logout")}</button>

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
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1}>
        <div role="status" className={`notice${notice?.isError ? " error-text" : ""}`}>{notice?.text}</div>
        {renderContent()}
      </main>
    </>
  );
}
