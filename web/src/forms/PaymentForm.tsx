import { useTranslation } from "react-i18next";
import { paymentsApi } from "../api/endpoints";
import { paymentMethods, type Payment, type PaymentMethod } from "../api/types";
import { useAdmin } from "../data/adminData";
import { isoDateFromToday } from "../i18n/format";
import { EntityForm, type Field } from "./EntityForm";

interface PaymentFormProps {
  payment?: Payment;
  defaultJobId?: string | null;
  close: () => void;
}

export function PaymentForm({ payment, defaultJobId, close }: PaymentFormProps)
{
  const { t } = useTranslation();
  const { data, refresh } = useAdmin();

  // Unpaid jobs first, since those are almost always the ones being paid.
  // The rest stay available for payments made in advance or in parts.
  const otherJobs = data.jobs.filter((job) => job.status !== "Cancelled" && !data.unpaidJobs.includes(job));

  const jobField: Field = {
    name: "jobId", label: t("fields.job"), type: "select", defaultValue: defaultJobId,
    options: [...data.unpaidJobs, ...otherJobs].map((job) => ({ value: job.id, label: data.jobName(job.id) })),
  };

  return (
    <EntityForm
      fields={[
        ...(payment ? [] : [jobField]),
        {
          name: "amount", label: t("fields.amount"), type: "number", defaultValue: payment?.amount,
          min: 0.01, max: 100000, step: 0.01, invalidMessage: t("errors.amount"),
        },
        {
          name: "method", label: t("fields.method"), type: "select", defaultValue: payment?.method ?? "Cash",
          options: paymentMethods.map((method) => ({ value: method, label: t(`method.${method}`) })),
        },
        {
          name: "paidOn", label: t("fields.paidOn"), type: "date",
          defaultValue: payment?.paidOn ?? isoDateFromToday(),
        },
      ]}
      submitLabel={t("actions.save")}
      onCancel={close}
      onSubmit={async ({ jobId, amount, method, paidOn }) =>
      {
        const input = { amount: Number(amount), method: method as PaymentMethod, paidOn };
        await (payment
          ? paymentsApi.update(payment.id, input)
          : paymentsApi.create({ ...input, jobId: Number(jobId) }));
        close();
        await refresh(t("notice.saved"));
      }}
    />
  );
}
