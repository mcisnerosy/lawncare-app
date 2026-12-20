import { useState } from "react";
import { useTranslation } from "react-i18next";
import { cancelVisit } from "../api/endpoints";
import type { Portal, PortalVisit } from "../api/types";
import { DataTable } from "../components/DataTable";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { RowAction } from "../components/RowAction";
import { StatusText } from "../components/StatusText";
import { useShell } from "../data/shell";
import { useSingleAction } from "../data/useSingleAction";
import { RequestVisitForm } from "../forms/RequestVisitForm";
import { formatDate, formatDay, formatMoney, isoDateFromToday } from "../i18n/format";

// Everything a client can see and do, on one page.
export function PortalPage()
{
  const { t } = useTranslation();
  const { data, refresh } = useShell<Portal>();
  const [isRequesting, setIsRequesting] = useState(false);

  const runOnce = useSingleAction();

  // Declined and cancelled visits stay here until their day passes, so the client notices them.
  const isUpcoming = (visit: PortalVisit) => visit.status !== "Completed" && visit.date >= isoDateFromToday();

  const upcoming = data.visits.filter(isUpcoming);
  const past = data.visits.filter((visit) => !isUpcoming(visit)).reverse();

  const streetOf = (visit: PortalVisit) => data.properties.find(({ id }) => id === visit.propertyId)?.street;
  const describe = (visit: PortalVisit) => `${isUpcoming(visit) ? formatDay(visit.date) : formatDate(visit.date)}, ${t(`period.${visit.period}`)}, ${streetOf(visit)}`;

  function dateOfVisit(visitId: number): string
  {
    const visit = data.visits.find(({ id }) => id === visitId);
    return visit ? formatDate(visit.date) : "";
  }

  async function cancel(visit: PortalVisit)
  {
    // A failure usually means it was just answered, so the page reloads either way.
    const message = await cancelVisit(visit.id).then(() => t("portal.cancelled"), () => t("portal.cancelFailed"));
    await refresh(message);
  }

  function renderVisits(visits: PortalVisit[], emptyText: string)
  {
    if (visits.length === 0)
    {
      return <p className="empty-state">{emptyText}</p>;
    }

    return (
      <ul className="row-list">
        {visits.map((visit) => (
          <li key={visit.id}>
            <span>{describe(visit)}</span>
            <span className="row-actions">
              <StatusText status={visit.status} wording="visitStatus" />
              {isUpcoming(visit) && visit.status === "Requested" && (
                <RowAction label={t("portal.cancel")} subject={describe(visit)} onClick={() => runOnce(() => cancel(visit))} />
              )}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <PageHeader title={t("portal.title", { name: data.firstName })}>
        {data.properties.length > 0 && (
          <button type="button" className="primary-button" onClick={() => setIsRequesting(true)}>
            {t("portal.request")}
          </button>
        )}
      </PageHeader>

      {data.properties.length === 0 && <p>{t("portal.noProperties")}</p>}

      <section>
        <h2>{t("portal.upcoming")}</h2>
        {renderVisits(upcoming, t("portal.nothingUpcoming"))}
      </section>

      <section>
        <h2>{t("portal.past")}</h2>
        {renderVisits(past, t("portal.nothingPast"))}
      </section>

      <section>
        <h2>{t("nav.payments")}</h2>
        <DataTable
          caption={t("nav.payments")}
          emptyText={t("payments.empty")}
          rows={data.payments}
          rowKey={(payment) => payment.id}
          columns={[
            { header: t("fields.paidOn"), cell: (payment) => formatDate(payment.paidOn) },
            { header: t("portal.visitDate"), cell: (payment) => dateOfVisit(payment.visitId) },
            { header: t("fields.amount"), cell: (payment) => formatMoney(payment.amount) },
            { header: t("fields.method"), cell: (payment) => t(`method.${payment.method}`) },
          ]}
        />
      </section>

      {isRequesting && (
        <Modal title={t("portal.request")} onClose={() => setIsRequesting(false)}>
          {(close) => (
            <>
              <p>{t("portal.requestHelp")}</p>
              <RequestVisitForm close={close} />
            </>
          )}
        </Modal>
      )}
    </>
  );
}
