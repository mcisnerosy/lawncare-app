import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { checkInvitation } from "../api/endpoints";
import type { Invitation } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { AuthFrame } from "../components/AuthFrame";
import { EntityForm } from "../forms/EntityForm";

// Where a one-time link leads: a client picks a username and password, or only
// a new password when they already have a login.
export function InvitationPage()
{
  const { t } = useTranslation();
  const { acceptInvitation } = useAuth();
  const navigate = useNavigate();
  const { hash, state } = useLocation();
  const token: string = hash.slice(1) || (state?.token ?? "");
  const [invitation, setInvitation] = useState<Invitation>();
  const [problem, setProblem] = useState<"invalid" | "failed">();

  // Takes the token out of the address, so the browser history doesn't keep a working link.
  // The page still remembers it, so refreshing works.
  useEffect(() =>
  {
    if (hash)
    {
      navigate("/invitation", { replace: true, state: { token } });
    }
  }, [hash, token, navigate]);

  const check = useCallback(() =>
  {
    setProblem(undefined);
    setInvitation(undefined);
    checkInvitation(token).then(setInvitation).catch((error) =>
    {
      const isRefused = error instanceof ApiError && (error.status === 404 || error.status === 400);
      setProblem(isRefused ? "invalid" : "failed");
    });
  }, [token]);

  useEffect(check, [check]);

  function renderContent()
  {
    if (problem)
    {
      return (
        <div role="alert">
          <p>{t(problem === "invalid" ? "invitation.invalid" : "errors.load")}</p>
          {problem === "invalid"
            ? <Link to="/login">{t("login.title")}</Link>
            : <button type="button" className="primary-button" onClick={check}>{t("actions.retry")}</button>}
        </div>
      );
    }

    if (!invitation)
    {
      return <p role="status">{t("app.loading")}</p>;
    }

    return (
      <>
        <p>
          {invitation.username
            ? t("invitation.resetHelp", { username: invitation.username })
            : t("invitation.newHelp", { name: invitation.firstName })}
        </p>
        <EntityForm
          fields={[
            ...(invitation.username ? [] : [{
              name: "username", label: t("invitation.username"), autoComplete: "username", maxLength: 256,
              pattern: "[A-Za-z0-9._@+\\-]+", invalidMessage: t("errors.username"),
            }]),
            {
              name: "password", label: t("password.new"), type: "password", minLength: 12, maxLength: 128,
              autoComplete: "new-password", invalidMessage: t("errors.newPassword"),
            },
            {
              name: "confirmPassword", label: t("password.confirm"), type: "password",
              autoComplete: "new-password", invalidMessage: t("errors.confirmPassword"),
            },
          ]}
          submitLabel={t("actions.save")}
          describeError={(error) =>
          {
            const status = error instanceof ApiError ? error.status : undefined;
            return { 404: t("invitation.invalid"), 429: t("errors.tooManyTries") }[status ?? 0];
          }}
          onSubmit={async ({ username, password, confirmPassword }) =>
          {
            if (password !== confirmPassword)
            {
              throw new ApiError(400, ["confirmPassword"]);
            }

            await acceptInvitation(token, password, username ?? null);
            navigate("/portal", { replace: true });
          }}
        />
      </>
    );
  }

  return (
    <AuthFrame title={t(invitation?.username ? "password.title" : "invitation.title")}>
      {renderContent()}
    </AuthFrame>
  );
}
