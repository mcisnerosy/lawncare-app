import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getAvailability, setClosedPeriods } from "../api/endpoints";
import { visitPeriods, type DayAvailability, type VisitPeriod } from "../api/types";
import { Calendar, PeriodBars } from "../components/Calendar";
import { JobTable } from "../components/JobTable";
import { PageHeader } from "../components/PageHeader";
import { RowAction } from "../components/RowAction";
import { useAdmin } from "../data/adminData";
import { dayStatus } from "../data/dayStatus";
import { errorText } from "../data/errorText";
import { useSingleAction } from "../data/useSingleAction";
import { formatDay } from "../i18n/format";

// Where the admin takes days or parts of days off, so clients can't request them.
export function AvailabilityPage()
{
  const { t } = useTranslation();
  const { data, announce, announceError } = useAdmin();
  const runOnce = useSingleAction();
  const [days, setDays] = useState<DayAvailability[]>();
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [date, setDate] = useState<string>();

  const load = useCallback(() =>
  {
    setHasLoadError(false);
    getAvailability().then(setDays).catch(() => setHasLoadError(true));
  }, []);

  useEffect(load, [load]);

  // The retry button disappears when pressed, so focus moves to the page first.
  function retry()
  {
    document.getElementById("main")?.focus();
    load();
  }

  if (hasLoadError)
  {
    return (
      <div role="alert">
        <p>{t("errors.load")}</p>
        <button type="button" className="primary-button" onClick={retry}>{t("actions.retry")}</button>
      </div>
    );
  }

  if (!days)
  {
    return <p role="status">{t("app.loading")}</p>;
  }

  const closedByDate = new Map(days.map((day) => [day.date, day.closedPeriods]));
  const openJobs = data.jobs.filter((job) => job.status === "Scheduled" || job.status === "Requested");
  const jobsOnClosedTimes = openJobs.filter((job) => closedByDate.get(job.scheduledDate)?.includes(job.period));

  const legend: { closed: VisitPeriod[]; text: string }[] = [
    { closed: [], text: t("availability.allOpen") },
    { closed: ["Morning"], text: t("availability.partlyClosed") },
    { closed: [...visitPeriods], text: t("availability.closed") },
  ];

  async function save(day: string, closedPeriods: VisitPeriod[])
  {
    setIsSaving(true);

    try
    {
      await setClosedPeriods(day, closedPeriods);
    }
    catch (error)
    {
      announceError(errorText(error));
      return;
    }
    finally
    {
      setIsSaving(false);
    }

    setDays((current) => current?.map((item) => item.date === day ? { ...item, closedPeriods } : item));
    announce(t("notice.saved"));
  }

  function renderDay(day: string, closed: VisitPeriod[])
  {
    const isAllClosed = closed.length === visitPeriods.length;

    return (
      <section>
        <h2>{formatDay(day)}</h2>
        <ul className="row-list">
          {visitPeriods.map((period) =>
          {
            const isClosed = closed.includes(period);
            const jobCount = openJobs.filter((job) => job.scheduledDate === day && job.period === period).length;
            const label = t(`periodOption.${period}`);

            return (
              <li key={period}>
                <span>
                  {label}: <strong>{t(isClosed ? "availability.closed" : "availability.open")}</strong>
                  {jobCount > 0 && `, ${t("availability.jobs", { count: jobCount })}`}
                </span>
                <RowAction
                  label={t(isClosed ? "availability.openIt" : "availability.closeIt")}
                  subject={label}
                  isBusy={isSaving}
                  onClick={() => runOnce(() => save(day, isClosed
                    ? closed.filter((other) => other !== period)
                    : [...closed, period]))}
                />
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className="primary-button"
          aria-disabled={isSaving}
          onClick={() => runOnce(() => save(day, isAllClosed ? [] : [...visitPeriods]))}
        >
          {t(isAllClosed ? "availability.openDay" : "availability.closeDay")}
        </button>
      </section>
    );
  }

  return (
    <>
      <PageHeader title={t("nav.availability")} />
      <p>{t("availability.help")}</p>

      <div className="availability">
        <div>
          <ul className="calendar-legend">
            {legend.map(({ closed, text }) => (
              <li key={text} className={dayStatus(closed)}><span><PeriodBars closed={closed} /></span>{text}</li>
            ))}
          </ul>
          <p className="cell-note">{t("availability.bars")}</p>
          <Calendar
            label={t("portal.day")}
            openDates={days.map((day) => day.date)}
            value={date}
            onChange={setDate}
            closedPeriodsOf={(day) => closedByDate.get(day) ?? []}
          />
        </div>
        {date && renderDay(date, closedByDate.get(date) ?? [])}
      </div>

      {jobsOnClosedTimes.length > 0 && (
        <section>
          <h2>{t("availability.conflicts")}</h2>
          <p>{t("availability.conflictsHelp")}</p>
          <JobTable jobs={jobsOnClosedTimes} caption={t("availability.conflicts")} />
        </section>
      )}
    </>
  );
}
