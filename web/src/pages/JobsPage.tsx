import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { jobStatuses } from "../api/types";
import { JobTable } from "../components/JobTable";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { useAdmin } from "../data/adminData";
import { JobForm } from "../forms/JobForm";

export function JobsPage()
{
  const { t } = useTranslation();
  const { data } = useAdmin();
  const [params, setParams] = useSearchParams();
  // Starts on the work still to do, oldest first, so missed visits are at the top.
  const [status, setStatus] = useState("Scheduled");

  const jobs = data.jobs.filter((job) => status === "All" || job.status === status);

  return (
    <>
      <PageHeader title={t("nav.jobs")}>
        <button type="button" className="primary-button" onClick={() => setParams({ new: "1" })}>
          + {t("jobs.new")}
        </button>
      </PageHeader>

      <div className="field filter">
        <label htmlFor="status-filter">{t("jobs.show")}</label>
        <select id="status-filter" value={status} onChange={(event) => setStatus(event.target.value)}>
          {jobStatuses.map((option) => <option key={option} value={option}>{t(`status.${option}`)}</option>)}
          <option value="All">{t("jobs.all")}</option>
        </select>
      </div>

      <JobTable jobs={jobs} />

      {params.has("new") && (
        <Modal title={t("jobs.new")} onClose={() => setParams({})}>
          {(close) => <JobForm defaultPropertyId={params.get("property")} close={close} />}
        </Modal>
      )}
    </>
  );
}
