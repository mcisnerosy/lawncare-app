import { Link } from "react-router-dom";

interface RowActionProps {
  label: string;
  // Names the row, so screen reader users hear "Delete: Ana Ruiz" and not just "Delete".
  subject: string;
  to?: string;
  onClick?: () => void;
}

export function RowAction({ label, subject, to, onClick }: RowActionProps)
{
  const name = `${label}: ${subject}`;

  return to
    ? <Link className="text-button" to={to} aria-label={name}>{label}</Link>
    : <button type="button" className="text-button" aria-label={name} onClick={onClick}>{label}</button>;
}
