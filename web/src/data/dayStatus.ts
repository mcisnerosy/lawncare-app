import { visitPeriods, type VisitPeriod } from "../api/types";

// The CSS class that colors a day by how much of it is closed.
export function dayStatus(closed: VisitPeriod[]): string
{
  if (closed.length === 0)
  {
    return "day-open";
  }

  return closed.length === visitPeriods.length ? "day-closed" : "day-partial";
}
