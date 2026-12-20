import { useTranslation } from "react-i18next";
import { propertiesApi } from "../api/endpoints";
import type { Property } from "../api/types";
import { useAdmin } from "../data/adminData";
import { EntityForm, type Field } from "./EntityForm";

interface PropertyFormProps {
  property?: Property;
  defaultClientId?: string | null;
  close?: () => void;
}

export function PropertyForm({ property, defaultClientId, close }: PropertyFormProps)
{
  const { t } = useTranslation();
  const { data, refresh } = useAdmin();

  const clientField: Field = {
    name: "clientId", label: t("fields.client"), type: "select", defaultValue: defaultClientId,
    options: data.clients.map((client) => ({ value: client.id, label: data.clientName(client.id) })),
  };

  return (
    <EntityForm
      fields={[
        ...(property ? [] : [clientField]),
        { name: "street", label: t("fields.street"), defaultValue: property?.street, maxLength: 100 },
        { name: "city", label: t("fields.city"), defaultValue: property?.city, maxLength: 50 },
        {
          name: "state", label: t("fields.state"), defaultValue: property?.state, maxLength: 2,
          pattern: "[A-Za-z]{2}", invalidMessage: t("errors.state"),
        },
        {
          name: "zipCode", label: t("fields.zipCode"), defaultValue: property?.zipCode, maxLength: 10,
          pattern: "[0-9]{5}(-[0-9]{4})?", invalidMessage: t("errors.zipCode"),
        },
        {
          name: "accessNotes", label: t("fields.accessNotes"), type: "textarea",
          defaultValue: property?.accessNotes, isOptional: true, maxLength: 1000,
        },
      ]}
      submitLabel={t("actions.save")}
      onCancel={close}
      onSubmit={async ({ clientId, street, city, state, zipCode, accessNotes }) =>
      {
        const input = { street, city, state: state.toUpperCase(), zipCode, accessNotes: accessNotes || null };
        await (property
          ? propertiesApi.update(property.id, input)
          : propertiesApi.create({ ...input, clientId: Number(clientId) }));
        close?.();
        await refresh(t("notice.saved"));
      }}
    />
  );
}
