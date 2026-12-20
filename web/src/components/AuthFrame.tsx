import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "./LanguageToggle";
import "./AuthFrame.css";

// The card around every page that works without a login: signing in and invitations.
export function AuthFrame({ title, children }: { title: string; children: ReactNode })
{
  const { t } = useTranslation();

  useEffect(() =>
  {
    document.title = `${title} | Cisneros Landscaping`;
  }, [title]);

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-picture">
          <p className="auth-brand">
            <img src="/favicon.svg" alt="" />
            Cisneros Landscaping
          </p>
          <p className="auth-slogan">{t("login.slogan")}</p>
        </div>

        <div className="auth-content">
          <LanguageToggle />
          <svg className="auth-person" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10.5" />
            <circle cx="12" cy="9" r="3.5" />
            <path d="M5 19.5c1.5-3 4-4.5 7-4.5s5.5 1.5 7 4.5" />
          </svg>
          <h1>{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}
