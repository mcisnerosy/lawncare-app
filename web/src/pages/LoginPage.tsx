import { useTranslation } from "react-i18next";
import { Navigate, useLocation } from "react-router-dom";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { LanguageToggle } from "../components/LanguageToggle";
import { PageHeader } from "../components/PageHeader";
import { EntityForm } from "../forms/EntityForm";

export function LoginPage()
{
  const { t } = useTranslation();
  const { session, login } = useAuth();
  const location = useLocation();

  if (session === "checking")
  {
    return null;
  }

  if (session === "signedIn")
  {
    return <Navigate to={location.state?.from ?? "/"} replace />;
  }

  return (
    <main className="login">
      <p className="login-wordmark">Cisneros Landscaping</p>
      <p className="login-eyebrow">{t("app.adminPanel")}</p>
      <PageHeader title={t("login.title")} />
      {session === "expired" && <p role="status">{t("login.expired")}</p>}

      <EntityForm
        fields={[
          { name: "username", label: t("login.username"), autoComplete: "username" },
          { name: "password", label: t("login.password"), type: "password", autoComplete: "current-password" },
        ]}
        submitLabel={t("login.submit")}
        onSubmit={({ username, password }) => login(username, password)}
        describeError={(error) =>
        {
          const status = error instanceof ApiError ? error.status : undefined;
          return { 401: t("errors.credentials"), 429: t("errors.tooManyTries") }[status ?? 0];
        }}
      />

      <LanguageToggle />
    </main>
  );
}
