import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useTitle } from "../data/useTitle";
import { Brand } from "./Brand";
import { LanguageToggle } from "./LanguageToggle";
import "./AuthFrame.css";

// The full-screen layout of every page that works without a login: signing in and invitations.
export function AuthFrame({ title, children }: { title: string; children: ReactNode })
{
  const { t } = useTranslation();
  const mainRef = useRef<HTMLElement>(null);

  useTitle(title);

  // Keyboards and screen readers start from the new page, not from the button that led here.
  useEffect(() => mainRef.current?.focus({ preventScroll: true }), []);

  return (
    <main className="auth-page" ref={mainRef} tabIndex={-1}>
      <div className="auth-picture">
        <Brand />
        <p className="auth-slogan">{t("login.slogan")}</p>
      </div>

      <div className="auth-content">
        <LanguageToggle />
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
