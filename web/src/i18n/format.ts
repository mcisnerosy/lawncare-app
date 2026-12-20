import i18n from "./index";

// US conventions in both languages: dollars, and a period for decimals.
const locale = () => `${i18n.language}-US`;

// Built from parts because new Date("2026-12-19") means midnight UTC,
// which is still the 18th in US time zones.
function parseDate(isoDate: string): Date
{
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(isoDate: string): string
{
  return parseDate(isoDate).toLocaleDateString(locale(), { dateStyle: "medium" });
}

// With the weekday, for choosing or remembering an upcoming day.
export function formatDay(isoDate: string): string
{
  return parseDate(isoDate).toLocaleDateString(locale(), { weekday: "long", month: "long", day: "numeric" });
}

export function formatMonth(isoMonth: string): string
{
  return parseDate(`${isoMonth}-01`).toLocaleDateString(locale(), { month: "long", year: "numeric" });
}

// "a, b and c" in the current language.
export function formatList(items: string[]): string
{
  return new Intl.ListFormat(locale()).format(items);
}

// Short names from Sunday to Saturday.
export function weekdayNames(): string[]
{
  // January 1, 2023 was a Sunday.
  return Array.from({ length: 7 }, (_, day) =>
    new Date(2023, 0, day + 1).toLocaleDateString(locale(), { weekday: "short" }));
}

export function formatMoney(amount: number): string
{
  return amount.toLocaleString(locale(), { style: "currency", currency: "USD" });
}

export function formatNumber(value: number): string
{
  return value.toLocaleString(locale());
}

// Local calendar date as "yyyy-mm-dd", which also sorts and compares correctly as text.
export function isoDateFromToday(daysAhead = 0): string
{
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
