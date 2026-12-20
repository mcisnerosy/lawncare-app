import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Brand } from "./Brand";
import { ContactLinks } from "./ContactLinks";
import { LanguageToggle } from "./LanguageToggle";
import "./AppShell.css";
import "./PublicShell.css";

// The frame around the pages anyone can read without an account.
export function PublicShell()
{
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  // A new page starts at the top, for the eyes and for screen readers.
  useEffect(() =>
  {
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="public-site">
      <a className="skip-link" href="#main">{t("app.skipToContent")}</a>

      <header className="top-nav">
        <Brand />
        <nav aria-label={t("nav.main")} className="top-nav-links">
          <NavLink to="/" end>{t("nav.home")}</NavLink>
          <NavLink to="/about">{t("nav.about")}</NavLink>
          <NavLink to="/faq">{t("nav.faq")}</NavLink>
        </nav>
        <div className="top-nav-actions">
          <LanguageToggle />
          <Link className="primary-button" to="/portal">{t("nav.portal")}</Link>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="public-footer">
        <p>Cisneros Landscaping</p>
        <p>{t("home.hours.text")}</p>
        <ContactLinks />
      </footer>
    </div>
  );
}
