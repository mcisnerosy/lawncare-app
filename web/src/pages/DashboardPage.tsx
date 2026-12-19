import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { StatusText } from "../components/StatusText";
import { useAdmin } from "../data/adminData";
import { formatDate, formatNumber, isoDateFromToday } from "../i18n/format";

export function DashboardPage()
{
  const { t } = useTranslation();
  const { data } = useAdmin();

  const today = isoDateFromToday();
  const weekFromNow = isoDateFromToday(7);

  const jobsThisWeek = data.jobs.filter((job) =>
    job.status !== "Cancelled" && job.scheduledDate >= today && job.scheduledDate <= weekFromNow);

  const counters = [
    { label: t("nav.clients"), value: data.clients.length },
    { label: t("nav.properties"), value: data.properties.length },
    { label: t("dashboard.activeJobs"), value: data.jobs.filter((job) => job.status === "Scheduled").length },
    { label: t("dashboard.overdue"), value: data.unpaidJobs.length },
  ];

  return (
    <>
      <PageHeader title={t("nav.dashboard")} />

      <dl className="counters">
        {counters.map((counter) => (
          <div key={counter.label}>
            <dt>{counter.label}</dt>
            <dd>{formatNumber(counter.value)}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2>{t("dashboard.overdue")}</h2>
        {data.unpaidJobs.length === 0 && <p className="empty-state">{t("dashboard.nothingOverdue")}</p>}
        <ul className="row-list">
          {data.unpaidJobs.map((job) => (
            <li key={job.id}>
              <span>{data.jobName(job.id)}</span>
              <Link
                className="text-button"
                to={`/payments?new=1&job=${job.id}`}
                aria-label={`${t("actions.registerPayment")}: ${data.jobName(job.id)}`}
              >
                {t("actions.registerPayment")}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{t("dashboard.thisWeek")}</h2>
        {jobsThisWeek.length === 0 && <p className="empty-state">{t("dashboard.nothingThisWeek")}</p>}
        <ul className="row-list">
          {jobsThisWeek.map((job) => (
            <li key={job.id}>
              <span>{formatDate(job.scheduledDate)}, {data.propertyName(job.propertyId)}</span>
              <StatusText status={job.status} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
