import { useTranslation } from "react-i18next";
import { clientsApi } from "../api/endpoints";
import type { Client } from "../api/types";
import { useAdmin } from "../data/adminData";
import { EntityForm } from "./EntityForm";

// Each form creates when it gets no record, and edits when it gets one.
export function ClientForm({ client, close }: { client?: Client; close?: () => void })
{
  const { t } = useTranslation();
  const { refresh } = useAdmin();

  return (
    <EntityForm
      fields={[
        { name: "firstName", label: t("fields.firstName"), defaultValue: client?.firstName, maxLength: 50 },
        { name: "lastName", label: t("fields.lastName"), defaultValue: client?.lastName, maxLength: 50 },
        {
          name: "phoneNumber", label: t("fields.phoneNumber"), type: "tel", defaultValue: client?.phoneNumber,
          pattern: "[0-9 .+\\(\\)\\-]{7,20}", invalidMessage: t("errors.phone"),
        },
        {
          name: "email", label: t("fields.email"), type: "email", defaultValue: client?.email,
          isOptional: true, maxLength: 254, invalidMessage: t("errors.email"),
        },
      ]}
      submitLabel={t("actions.save")}
      onCancel={close}
      onSubmit={async ({ firstName, lastName, phoneNumber, email }) =>
      {
        const input = { firstName, lastName, phoneNumber, email: email || null };
        await (client ? clientsApi.update(client.id, input) : clientsApi.create(input));
        close?.();
        await refresh(t("notice.saved"));
      }}
    />
  );
}
