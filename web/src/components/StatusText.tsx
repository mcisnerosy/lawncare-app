import { useTranslation } from "react-i18next";
import type { JobStatus } from "../api/types";

interface StatusTextProps {
  status: JobStatus;
  // Spanish needs different endings: a "trabajo" is programado, a "visita" is programada.
  wording?: "status" | "visitStatus";
}

export function StatusText({ status, wording = "status" }: StatusTextProps)
{
  const { t } = useTranslation();
  return <span className={`status status-${status.toLowerCase()}`}>{t(`${wording}.${status}`)}</span>;
}
