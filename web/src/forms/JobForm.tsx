import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { jobsApi } from "../api/endpoints";
import { jobStatuses, recurrencePatterns, visitPeriods, type Job, type JobInput } from "../api/types";
import { useAdmin } from "../data/adminData";
import { isoDateFromToday } from "../i18n/format";
import { EntityForm, type Field } from "./EntityForm";

interface JobFormProps {
  job?: Job;
  defaultPropertyId?: string | null;
  close: () => void;
}

export function JobForm({ job, defaultPropertyId, close }: JobFormProps)
{
  const { t } = useTranslation();
  const { data, refresh } = useAdmin();

  const propertyField: Field = {
    name: "propertyId", label: t("fields.property"), type: "select", defaultValue: defaultPropertyId,
    options: data.properties.map((property) => ({ value: property.id, label: data.propertyName(property.id) })),
  };

  // New jobs always start as Scheduled, so the status choice only appears when editing.
  const statusField: Field = {
    name: "status", label: t("fields.status"), type: "select", defaultValue: job?.status,
    // Requested and Declined belong to client requests, so only those jobs offer them.
    options: jobStatuses
      .filter((status) => status === job?.status || !["Requested", "Declined"].includes(status))
      .map((status) => ({ value: status, label: t(`status.${status}`) })),
  };

  return (
    <EntityForm
      fields={[
        ...(job ? [] : [propertyField]),
        {
          name: "scheduledDate", label: t("fields.date"), type: "date",
          defaultValue: job?.scheduledDate ?? isoDateFromToday(),
        },
        {
          name: "period", label: t("fields.period"), type: "select", defaultValue: job?.period ?? "Morning",
          options: visitPeriods.map((period) => ({ value: period, label: t(`periodOption.${period}`) })),
        },
        ...(job ? [statusField] : []),
        {
          name: "recurrence", label: t("fields.recurrence"), type: "select", defaultValue: job?.recurrence ?? "None",
          options: recurrencePatterns.map((pattern) => ({ value: pattern, label: t(`recurrence.${pattern}`) })),
        },
        { name: "notes", label: t("fields.notes"), type: "textarea", defaultValue: job?.notes, isOptional: true, maxLength: 1000 },
      ]}
      submitLabel={t("actions.save")}
      onCancel={close}
      onSubmit={async ({ propertyId, scheduledDate, period, status, recurrence, notes }) =>
      {
        const input = { scheduledDate, period, status: status ?? "Scheduled", recurrence, notes: notes || null } as JobInput;

        try
        {
          await (job
            ? jobsApi.update(job.id, { ...input, previousStatus: job.status })
            : jobsApi.create({ ...input, propertyId: Number(propertyId) }));
        }
        catch (error)
        {
          if (error instanceof ApiError && error.status === 409)
          {
            close();
            await refresh(t("notice.jobChanged"));
            return;
          }

          throw error;
        }

        close();
        await refresh(t("notice.saved"));
      }}
    />
  );
}
