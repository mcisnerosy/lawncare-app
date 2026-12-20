import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PaymentTable } from "../components/PaymentTable";
import { PortalAccess } from "../components/PortalAccess";
import { Tabs } from "../components/Tabs";
import { useAdmin } from "../data/adminData";
import { ClientForm } from "../forms/ClientForm";
import { formatNumber } from "../i18n/format";

export function ClientDetailPage()
{
  const { t } = useTranslation();
  const { data } = useAdmin();
  const clientId = Number(useParams().id);

  const client = data.clients.find((candidate) => candidate.id === clientId);
  const properties = data.properties.filter((property) => property.clientId === clientId);
  const propertyIds = properties.map((property) => property.id);
  const jobIds = data.jobs.filter((job) => propertyIds.includes(job.propertyId)).map((job) => job.id);
  const payments = data.payments.filter((payment) => jobIds.includes(payment.jobId));

  const backLink = <Link to="/clients">← {t("clients.back")}</Link>;

  if (!client)
  {
    return <>{backLink}<PageHeader title={t("errors.notFound")} /></>;
  }

  return (
    <>
      {backLink}
      <PageHeader title={data.clientName(client.id)} />
      <Tabs
        label={t("clients.sections")}
        tabs={[
          { title: t("clients.edit"), content: <ClientForm client={client} /> },
          {
            title: `${t("nav.properties")} (${formatNumber(properties.length)})`,
            content: (
              <>
                {properties.length === 0 && <p className="empty-state">{t("properties.empty")}</p>}
                <ul className="row-list">
                  {properties.map((property) => (
                    <li key={property.id}><Link to={`/properties/${property.id}`}>{property.street}, {property.city}</Link></li>
                  ))}
                </ul>
                <Link className="primary-button" to={`/properties?new=1&client=${client.id}`}>+ {t("properties.new")}</Link>
              </>
            ),
          },
          {
            title: `${t("nav.payments")} (${formatNumber(payments.length)})`,
            content: <PaymentTable payments={payments} />,
          },
          { title: t("invite.title"), content: <PortalAccess client={client} /> },
        ]}
      />
    </>
  );
}
