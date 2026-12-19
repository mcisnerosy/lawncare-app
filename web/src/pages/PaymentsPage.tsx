import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { PaymentTable } from "../components/PaymentTable";
import { useAdmin } from "../data/adminData";
import { PaymentForm } from "../forms/PaymentForm";

export function PaymentsPage()
{
  const { t } = useTranslation();
  const { data } = useAdmin();
  const [params, setParams] = useSearchParams();

  return (
    <>
      <PageHeader title={t("nav.payments")}>
        <button type="button" className="primary-button" onClick={() => setParams({ new: "1" })}>
          + {t("payments.new")}
        </button>
      </PageHeader>

      <PaymentTable payments={data.payments} unpaidJobs={data.unpaidJobs} />

      {params.has("new") && (
        <Modal title={t("payments.new")} onClose={() => setParams({})}>
          {(close) => <PaymentForm defaultJobId={params.get("job")} close={close} />}
        </Modal>
      )}
    </>
  );
}
