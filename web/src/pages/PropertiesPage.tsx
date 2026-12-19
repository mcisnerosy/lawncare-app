import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";
import { propertiesApi } from "../api/endpoints";
import type { Property } from "../api/types";
import { DataTable } from "../components/DataTable";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { RowAction } from "../components/RowAction";
import { useAdmin } from "../data/adminData";
import { DeleteDialog } from "../forms/DeleteDialog";
import { PropertyForm } from "../forms/PropertyForm";
import { formatNumber } from "../i18n/format";

export function PropertiesPage()
{
  const { t } = useTranslation();
  const { data } = useAdmin();
  const [params, setParams] = useSearchParams();
  const [deleting, setDeleting] = useState<Property>();

  const jobsAt = (property: Property) => data.jobs.filter((job) => job.propertyId === property.id);

  function countDeletes(property: Property)
  {
    const jobIds = jobsAt(property).map((job) => job.id);

    return [
      { label: t("nav.jobs"), count: jobIds.length },
      { label: t("nav.payments"), count: data.payments.filter((payment) => jobIds.includes(payment.jobId)).length },
    ];
  }

  return (
    <>
      <PageHeader title={t("nav.properties")}>
        <button type="button" className="primary-button" onClick={() => setParams({ new: "1" })}>
          + {t("properties.new")}
        </button>
      </PageHeader>

      <DataTable
        caption={t("nav.properties")}
        emptyText={t("properties.empty")}
        rows={data.properties}
        rowKey={(property) => property.id}
        columns={[
          { header: t("fields.address"), cell: (property) => `${property.street}, ${property.city}` },
          {
            header: t("fields.client"),
            cell: (property) => <Link to={`/clients/${property.clientId}`}>{data.clientName(property.clientId)}</Link>,
          },
          { header: t("nav.jobs"), cell: (property) => formatNumber(jobsAt(property).length) },
          {
            header: t("fields.actions"),
            cell: (property) => (
              <div className="row-actions">
                <RowAction label={t("actions.view")} subject={property.street} to={`/properties/${property.id}`} />
                <RowAction label={t("actions.delete")} subject={property.street} onClick={() => setDeleting(property)} />
              </div>
            ),
          },
        ]}
      />

      {params.has("new") && (
        <Modal title={t("properties.new")} onClose={() => setParams({})}>
          {(close) => <PropertyForm defaultClientId={params.get("client")} close={close} />}
        </Modal>
      )}

      {deleting && (
        <DeleteDialog
          title={t("properties.delete")}
          name={data.propertyName(deleting.id)}
          alsoDeletes={countDeletes(deleting)}
          onDelete={() => propertiesApi.remove(deleting.id)}
          onClose={() => setDeleting(undefined)}
        />
      )}
    </>
  );
}
