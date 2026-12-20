import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { PageHeader } from "../components/PageHeader";
import { useAdmin } from "../data/adminData";
import { EntityForm } from "../forms/EntityForm";

export function PasswordPage()
{
  const { t } = useTranslation();
  const { changePassword } = useAuth();
  const { announce } = useAdmin();
  // Changing the key rebuilds the form, which empties the password fields.
  const [formKey, setFormKey] = useState(0);

  return (
    <>
      <PageHeader title={t("password.title")} />
      <EntityForm
        key={formKey}
        fields={[
          {
            name: "currentPassword", label: t("password.current"), type: "password",
            autoComplete: "current-password", invalidMessage: t("errors.currentPassword"),
          },
          {
            name: "newPassword", label: t("password.new"), type: "password", minLength: 12, maxLength: 128,
            autoComplete: "new-password", invalidMessage: t("errors.newPassword"),
          },
          {
            name: "confirmPassword", label: t("password.confirm"), type: "password",
            autoComplete: "new-password", invalidMessage: t("errors.confirmPassword"),
          },
        ]}
        submitLabel={t("actions.save")}
        describeError={(error) =>
          error instanceof ApiError && error.status === 429 ? t("errors.tooManyTries") : undefined}
        onSubmit={async ({ currentPassword, newPassword, confirmPassword }) =>
        {
          if (newPassword !== confirmPassword)
          {
            // Reported the same way as a field the API rejected.
            throw new ApiError(400, ["confirmPassword"]);
          }

          await changePassword(currentPassword, newPassword);
          setFormKey((key) => key + 1);
          announce(t("password.changed"));
        }}
      />
    </>
  );
}
