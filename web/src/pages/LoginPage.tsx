import { useTranslation } from "react-i18next";
import { Navigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { AuthFrame } from "../components/AuthFrame";
import { EntityForm } from "../forms/EntityForm";

export function LoginPage()
{
  const { t } = useTranslation();
  const { session, login } = useAuth();

  if (session === "checking")
  {
    return null;
  }

  if (session === "signedIn")
  {
    return <Navigate to="/portal" replace />;
  }

  return (
    <AuthFrame title={t("login.title")}>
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
      >
        <details className="auth-forgot">
          <summary>{t("login.forgot")}</summary>
          <p>{t("login.forgotHelp")}</p>
        </details>
      </EntityForm>

      <p className="auth-help">{t("login.noAccount")}</p>
    </AuthFrame>
  );
}
