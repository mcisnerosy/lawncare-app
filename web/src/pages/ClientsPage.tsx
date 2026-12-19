import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { clientsApi } from "../api/endpoints";
import type { Client } from "../api/types";
import { DataTable } from "../components/DataTable";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { RowAction } from "../components/RowAction";
import { useAdmin } from "../data/adminData";
import { ClientForm } from "../forms/ClientForm";
import { DeleteDialog } from "../forms/DeleteDialog";
import { formatNumber } from "../i18n/format";

export function ClientsPage()
{
  const { t } = useTranslation();
  const { data } = useAdmin();
  // "New" dialogs open from the URL so the top menu and other pages can link to them.
  const [params, setParams] = useSearchParams();
  const [deleting, setDeleting] = useState<Client>();

  const propertiesOf = (client: Client) => data.properties.filter((property) => property.clientId === client.id);

  function countDeletes(client: Client)
  {
    const propertyIds = propertiesOf(client).map((property) => property.id);
    const jobIds = data.jobs.filter((job) => propertyIds.includes(job.propertyId)).map((job) => job.id);
    const payments = data.payments.filter((payment) => jobIds.includes(payment.jobId));

    return [
      { label: t("nav.properties"), count: propertyIds.length },
      { label: t("nav.jobs"), count: jobIds.length },
      { label: t("nav.payments"), count: payments.length },
    ];
  }

  return (
    <>
      <PageHeader title={t("nav.clients")}>
        <button type="button" className="primary-button" onClick={() => setParams({ new: "1" })}>
          + {t("clients.new")}
        </button>
      </PageHeader>

      <DataTable
        caption={t("nav.clients")}
        emptyText={t("clients.empty")}
        rows={data.clients}
        rowKey={(client) => client.id}
        columns={[
          { header: t("fields.name"), cell: (client) => data.clientName(client.id) },
          { header: t("fields.phoneNumber"), cell: (client) => <a href={`tel:${client.phoneNumber}`}>{client.phoneNumber}</a> },
          { header: t("fields.email"), cell: (client) => client.email },
          { header: t("nav.properties"), cell: (client) => formatNumber(propertiesOf(client).length) },
          {
            header: t("fields.actions"),
            cell: (client) => (
              <div className="row-actions">
                <RowAction label={t("actions.view")} subject={data.clientName(client.id)} to={`/clients/${client.id}`} />
                <RowAction label={t("actions.delete")} subject={data.clientName(client.id)} onClick={() => setDeleting(client)} />
              </div>
            ),
          },
        ]}
      />

      {params.has("new") && (
        <Modal title={t("clients.new")} onClose={() => setParams({})}>
          {(close) => <ClientForm close={close} />}
        </Modal>
      )}

      {deleting && (
        <DeleteDialog
          title={t("clients.delete")}
          name={data.clientName(deleting.id)}
          alsoDeletes={countDeletes(deleting)}
          onDelete={() => clientsApi.remove(deleting.id)}
          onClose={() => setDeleting(undefined)}
        />
      )}
    </>
  );
}
