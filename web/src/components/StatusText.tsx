import { useTranslation } from "react-i18next";
import type { JobStatus } from "../api/types";

export function StatusText({ status }: { status: JobStatus })
{
  const { t } = useTranslation();
  return <span className={`status status-${status.toLowerCase()}`}>{t(`status.${status}`)}</span>;
}
