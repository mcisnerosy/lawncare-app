import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { visitPeriods, type VisitPeriod } from "../api/types";
import { dayStatus } from "../data/dayStatus";
import { formatDay, formatList, formatMonth, weekdayNames } from "../i18n/format";
import "./Calendar.css";

interface CalendarProps {
  label: string;
  // Days that can be chosen, as "yyyy-mm-dd" in order. Every other day is only shown.
  openDates: string[];
  value?: string;
  onChange: (date: string) => void;
  // For the admin: colors each day by how much of it is closed to clients.
  closedPeriodsOf?: (date: string) => VisitPeriod[];
}

// One bar each for morning, afternoon and evening. Filled means open, so the
// calendar can be read without telling the colors apart.
export function PeriodBars({ closed }: { closed: VisitPeriod[] })
{
  return (
    <i className="period-bars" aria-hidden="true">
      {visitPeriods.map((period) => <i key={period} className={closed.includes(period) ? "" : "bar-open"} />)}
    </i>
  );
}

// Each open day is a radio button, so the browser provides the keyboard support:
// Tab enters the calendar and the arrow keys move between open days.
export function Calendar({ label, openDates, value, onChange, closedPeriodsOf }: CalendarProps)
{
  const { t } = useTranslation();
  const name = useId();

  const months = [...new Set(openDates.map((date) => date.slice(0, 7)))];
  const [monthIndex, setMonthIndex] = useState(0);
  // Fewer months can be left after the open days are reloaded.
  const shownIndex = Math.min(monthIndex, months.length - 1);
  const month = months[shownIndex];

  const [year, monthNumber] = month.split("-").map(Number);
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay();
  // Day 0 of the next month is the last day of this one.
  const dayCount = new Date(year, monthNumber, 0).getDate();
  const days = Array.from({ length: dayCount }, (_, index) => index + 1);

  function renderDay(day: number)
  {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    const style = day === 1 ? { gridColumnStart: firstWeekday + 1 } : undefined;

    if (!openDates.includes(date))
    {
      return <span key={date} style={style} className="calendar-closed" aria-hidden="true">{day}</span>;
    }

    const closed = closedPeriodsOf?.(date);
    const closedText = closed?.length
      ? `, ${t("availability.closedFor", { periods: formatList(closed.map((period) => t(`period.${period}`))) })}`
      : "";

    return (
      <label key={date} style={style} className={`calendar-day ${closed ? dayStatus(closed) : ""}`}>
        <input
          type="radio"
          name={name}
          className="visually-hidden"
          aria-label={formatDay(date) + closedText}
          checked={date === value}
          onChange={() => onChange(date)}
        />
        <span>{day}{closed && <PeriodBars closed={closed} />}</span>
      </label>
    );
  }

  function renderMonthButton(step: 1 | -1, text: string, arrow: string)
  {
    const isAvailable = months[shownIndex + step] !== undefined;

    return (
      <button
        type="button"
        className="calendar-arrow"
        aria-label={text}
        // Stays focusable, so reaching the last month doesn't lose the keyboard's place.
        aria-disabled={!isAvailable}
        onClick={() => isAvailable && setMonthIndex(shownIndex + step)}
      >
        {arrow}
      </button>
    );
  }

  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="calendar-header">
        {renderMonthButton(-1, t("calendar.previous"), "←")}
        <strong aria-live="polite">{formatMonth(month)}</strong>
        {renderMonthButton(1, t("calendar.next"), "→")}
      </div>
      <div className="calendar-grid">
        {weekdayNames().map((weekday) => (
          <span key={weekday} className="calendar-weekday" aria-hidden="true">{weekday}</span>
        ))}
        {days.map(renderDay)}
      </div>
    </fieldset>
  );
}
