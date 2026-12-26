import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { errorText } from "../data/errorText";
import type { ShellContext } from "../data/shell";
import { Brand } from "./Brand";
import { LanguageToggle } from "./LanguageToggle";
import { Skeleton } from "./Skeleton";
import "./AppShell.css";

interface Notice {
  // A new id makes screen readers announce the same text again.
  id: number;
  text: string;
  isError?: boolean;
}

interface AppShellProps<Data> {
  // Must not be created during rendering, because a new function loads the data again.
  load: () => Promise<Data>;
  navItems: { to: string; label: string }[];
  // Extra header buttons.
  children?: ReactNode;
}

// The frame around every signed-in page. Admins and clients get different data and links.
export function AppShell<Data>({ load, navItems, children }: AppShellProps<Data>)
{
  const { t } = useTranslation();
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [data, setData] = useState<Data>();
  const [hasLoadError, setHasLoadError] = useState(false);
  const [notice, setNotice] = useState<Notice>();

  // Never throws. A failed reload after a successful save must not look like
  // a failed save, or the user would submit the same record twice.
  const reload = useCallback(async () =>
  {
    try
    {
      setData(await load());
      setHasLoadError(false);
    }
    catch
    {
      setHasLoadError(true);
    }
  }, [load]);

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
    catch (error)
    {
      setNotice({ id: Date.now(), text: errorText(error), isError: true });
    }
  }

  async function refresh(message: string)
  {
    await reload();
    setNotice({ id: Date.now(), text: message });
  }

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

    const context: ShellContext<Data> = {
      data,
      refresh,
      announce: (text) => setNotice({ id: Date.now(), text }),
      announceError: (text) => setNotice({ id: Date.now(), text, isError: true }),
    };

    return <Outlet context={context} />;
  }

  return (
    <>
      <a className="skip-link" href="#main">{t("app.skipToContent")}</a>

      <header className="top-nav">
        <Brand />

        <nav aria-label={t("nav.main")} className="top-nav-links">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to}>{item.label}</NavLink>
          ))}
        </nav>

        <div className="top-nav-actions">
          <LanguageToggle />
          <Link className="text-button" to="/password">{t("nav.password")}</Link>
          <button type="button" className="text-button" onClick={handleLogout}>{t("nav.logout")}</button>

          {children}
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1}>
        <div role="status" className={`notice${notice?.isError ? " error-text" : ""}`}>{notice && <span key={notice.id}>{notice.text}</span>}</div>
        {renderContent()}
      </main>
    </>
  );
}
