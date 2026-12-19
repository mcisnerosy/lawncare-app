import { useState } from "react";
import { useTranslation } from "react-i18next";
import { paymentsApi } from "../api/endpoints";
import type { Job, Payment } from "../api/types";
import { useAdmin } from "../data/adminData";
import { DeleteDialog } from "../forms/DeleteDialog";
import { PaymentForm } from "../forms/PaymentForm";
import { formatDate, formatMoney } from "../i18n/format";
import { DataTable } from "./DataTable";
import { Modal } from "./Modal";
import { RowAction } from "./RowAction";

interface PaymentTableProps {
  payments: Payment[];
  // Completed jobs still waiting for a payment, listed first as reminders.
  unpaidJobs?: Job[];
}

interface Row {
  jobId: number;
  payment?: Payment;
}

export function PaymentTable({ payments, unpaidJobs = [] }: PaymentTableProps)
{
  const { t } = useTranslation();
  const { data } = useAdmin();
  const [dialog, setDialog] = useState<{ kind: "edit" | "delete"; payment: Payment }>();

  const closeDialog = () => setDialog(undefined);
  const describe = (payment: Payment) => `${formatMoney(payment.amount)}, ${data.jobName(payment.jobId)}`;

  const rows: Row[] = [
    ...unpaidJobs.map((job) => ({ jobId: job.id })),
    ...payments.map((payment) => ({ jobId: payment.jobId, payment })),
  ];

  function renderActions({ jobId, payment }: Row)
  {
    if (!payment)
    {
      return (
        <RowAction label={t("actions.registerPayment")} subject={data.jobName(jobId)} to={`/payments?new=1&job=${jobId}`} />
      );
    }

    return (
      <div className="row-actions">
        <RowAction label={t("actions.edit")} subject={describe(payment)} onClick={() => setDialog({ kind: "edit", payment })} />
        <RowAction label={t("actions.delete")} subject={describe(payment)} onClick={() => setDialog({ kind: "delete", payment })} />
      </div>
    );
  }

  return (
    <>
      <DataTable
        caption={t("nav.payments")}
        emptyText={t("payments.empty")}
        rows={rows}
        rowKey={({ jobId, payment }) => payment ? `payment-${payment.id}` : `job-${jobId}`}
        isHighlighted={({ payment }) => !payment}
        columns={[
          { header: t("fields.paidOn"), cell: ({ payment }) => payment ? formatDate(payment.paidOn) : t("payments.unpaid") },
          { header: t("fields.job"), cell: ({ jobId }) => data.jobName(jobId) },
          { header: t("fields.amount"), cell: ({ payment }) => payment && formatMoney(payment.amount) },
          { header: t("fields.method"), cell: ({ payment }) => payment && t(`method.${payment.method}`) },
          { header: t("fields.actions"), cell: renderActions },
        ]}
      />

      {dialog?.kind === "edit" && (
        <Modal title={t("payments.edit")} onClose={closeDialog}>
          {(close) => (
            <>
              <p>{data.jobName(dialog.payment.jobId)}</p>
              <PaymentForm payment={dialog.payment} close={close} />
            </>
          )}
        </Modal>
      )}

      {dialog?.kind === "delete" && (
        <DeleteDialog
          title={t("payments.delete")}
          name={describe(dialog.payment)}
          onDelete={() => paymentsApi.remove(dialog.payment.id)}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
