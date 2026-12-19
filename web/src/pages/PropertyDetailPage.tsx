import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { JobTable } from "../components/JobTable";
import { PageHeader } from "../components/PageHeader";
import { useAdmin } from "../data/adminData";
import { PropertyForm } from "../forms/PropertyForm";

export function PropertyDetailPage()
{
  const { t } = useTranslation();
  const { data } = useAdmin();
  const propertyId = Number(useParams().id);

  const property = data.properties.find((candidate) => candidate.id === propertyId);
  const backLink = <Link to="/properties">← {t("properties.back")}</Link>;

  if (!property)
  {
    return <>{backLink}<PageHeader title={t("errors.notFound")} /></>;
  }

  return (
    <>
      {backLink}
      <PageHeader title={property.street} />
      <p>{t("fields.client")}: <Link to={`/clients/${property.clientId}`}>{data.clientName(property.clientId)}</Link></p>
      <PropertyForm property={property} />

      <section>
        <h2>{t("properties.jobs")}</h2>
        <JobTable jobs={data.jobs.filter((job) => job.propertyId === propertyId)} />
        <Link className="primary-button" to={`/jobs?new=1&property=${propertyId}`}>+ {t("jobs.new")}</Link>
      </section>
    </>
  );
}
