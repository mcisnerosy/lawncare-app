import { Link } from "react-router-dom";

interface RowActionProps {
  label: string;
  // Names the row, so screen reader users hear "Delete: Ana Ruiz" and not just "Delete".
  subject: string;
  to?: string;
  onClick?: () => void;
  isBusy?: boolean;
}

export function RowAction({ label, subject, to, onClick, isBusy = false }: RowActionProps)
{
  const name = `${label}: ${subject}`;

  return to
    ? <Link className="text-button" to={to} aria-label={name}>{label}</Link>
    : (
      <button type="button" className="text-button" aria-label={name} aria-disabled={isBusy} onClick={onClick}>
        {label}
      </button>
    );
}
