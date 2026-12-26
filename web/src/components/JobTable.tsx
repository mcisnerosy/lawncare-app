import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { answerRequest, generateOccurrences, jobsApi } from "../api/endpoints";
import type { Job } from "../api/types";
import { useAdmin } from "../data/adminData";
import { errorText } from "../data/errorText";
import { useSingleAction } from "../data/useSingleAction";
import { DeleteDialog } from "../forms/DeleteDialog";
import { EntityForm } from "../forms/EntityForm";
import { JobForm } from "../forms/JobForm";
import { formatDate } from "../i18n/format";
import { DataTable } from "./DataTable";
import { Modal } from "./Modal";
import { RowAction } from "./RowAction";
import { StatusText } from "./StatusText";

// Jobs with every action available on them, shared by the jobs list and the property page.
export function JobTable({ jobs, caption }: { jobs: Job[]; caption?: string })
{
  const { t } = useTranslation();
  const { data, refresh, announceError } = useAdmin();
  const [dialog, setDialog] = useState<{ kind: "edit" | "generate" | "delete"; job: Job }>();

  const runOnce = useSingleAction();
  const closeDialog = () => setDialog(undefined);

  async function complete(job: Job)
  {
    try
    {
      await jobsApi.update(job.id, { ...job, previousStatus: job.status, status: "Completed" });
    }
    catch (error)
    {
      if (error instanceof ApiError && error.status === 409)
      {
        await refresh(t("notice.jobChanged"));
        return;
      }

      announceError(errorText(error));
      return;
    }

    await refresh(t("notice.completed"));
  }

  async function answer(job: Job, choice: "approve" | "decline")
  {
    try
    {
      await answerRequest(job.id, choice);
    }
    catch
    {
      // The client may have just cancelled, so the list is reloaded too.
      await refresh(t("notice.answerFailed"));
      return;
    }

    await refresh(t(choice === "approve" ? "notice.approved" : "notice.declined"));
  }

  function renderActions(job: Job)
  {
    const subject = data.jobName(job.id);
    const isUnpaid = data.unpaidJobs.includes(job);

    return (
      <div className="row-actions">
        {job.status === "Requested" && (
          <>
            <RowAction label={t("actions.approve")} subject={subject} onClick={() => runOnce(() => answer(job, "approve"))} />
            <RowAction label={t("actions.decline")} subject={subject} onClick={() => runOnce(() => answer(job, "decline"))} />
          </>
        )}
        {job.status === "Scheduled" && (
          <RowAction label={t("actions.complete")} subject={subject} onClick={() => runOnce(() => complete(job))} />
        )}
        {isUnpaid && (
          <RowAction label={t("actions.registerPayment")} subject={subject} to={`/payments?new=1&job=${job.id}`} />
        )}
        {job.recurrence !== "None" && (
          <RowAction label={t("actions.generate")} subject={subject} onClick={() => setDialog({ kind: "generate", job })} />
        )}
        <RowAction label={t("actions.edit")} subject={subject} onClick={() => setDialog({ kind: "edit", job })} />
        <RowAction label={t("actions.delete")} subject={subject} onClick={() => setDialog({ kind: "delete", job })} />
      </div>
    );
  }

  return (
    <>
      <DataTable
        caption={caption ?? t("nav.jobs")}
        emptyText={t("jobs.empty")}
        rows={jobs}
        rowKey={(job) => job.id}
        columns={[
          { header: t("fields.date"), cell: (job) => `${formatDate(job.scheduledDate)}, ${t(`period.${job.period}`)}` },
          {
            header: t("fields.property"),
            cell: (job) => <>{data.propertyName(job.propertyId)}{job.notes && <span className="cell-note">{job.notes}</span>}</>,
          },
          { header: t("fields.status"), cell: (job) => <StatusText status={job.status} /> },
          { header: t("fields.recurrence"), cell: (job) => t(`recurrence.${job.recurrence}`) },
          { header: t("fields.actions"), cell: renderActions },
        ]}
      />

      {dialog?.kind === "edit" && (
        <Modal title={t("jobs.edit")} onClose={closeDialog}>
          {(close) => (
            <>
              <p>{data.propertyName(dialog.job.propertyId)}</p>
              <JobForm job={dialog.job} close={close} />
            </>
          )}
        </Modal>
      )}

      {dialog?.kind === "generate" && (
        <Modal title={t("jobs.generateTitle")} onClose={closeDialog}>
          {(close) => (
            <>
              <p>{data.propertyName(dialog.job.propertyId)}, {t(`recurrence.${dialog.job.recurrence}`)}</p>
              <p>{t("jobs.generateHelp")}</p>
              <EntityForm
                fields={[{
                  name: "count", label: t("jobs.count"), type: "number", defaultValue: 4,
                  min: 1, max: 52, step: 1, invalidMessage: t("errors.count"),
                }]}
                submitLabel={t("actions.generate")}
                onCancel={close}
                onSubmit={async ({ count }) =>
                {
                  const created = await generateOccurrences(dialog.job.id, Number(count));
                  close();
                  await refresh(t("notice.generated", { count: created.length }));
                }}
              />
            </>
          )}
        </Modal>
      )}

      {dialog?.kind === "delete" && (
        <DeleteDialog
          title={t("jobs.delete")}
          name={data.jobName(dialog.job.id)}
          alsoDeletes={[{
            label: t("nav.payments"),
            count: data.payments.filter((payment) => payment.jobId === dialog.job.id).length,
          }]}
          onDelete={() => jobsApi.remove(dialog.job.id)}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
