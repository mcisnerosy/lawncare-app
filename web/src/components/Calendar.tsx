import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { formatDay, formatMonth, weekdayNames } from "../i18n/format";
import "./Calendar.css";

interface CalendarProps {
  label: string;
  // Days that can be chosen, as "yyyy-mm-dd" in order. Every other day is only shown.
  openDates: string[];
  value?: string;
  onChange: (date: string) => void;
  // Extra information about a day: a small symbol, and the words screen readers hear.
  markOf?: (date: string) => { symbol: string; text: string } | undefined;
}

// Each open day is a radio button, so the browser provides the keyboard support:
// Tab enters the calendar and the arrow keys move between open days.
export function Calendar({ label, openDates, value, onChange, markOf }: CalendarProps)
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

    const mark = markOf?.(date);

    return (
      <label key={date} style={style} className="calendar-day">
        <input
          type="radio"
          name={name}
          className="visually-hidden"
          aria-label={mark ? `${formatDay(date)}, ${mark.text}` : formatDay(date)}
          checked={date === value}
          onChange={() => onChange(date)}
        />
        <span>{day}{mark && <small>{mark.symbol}</small>}</span>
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
