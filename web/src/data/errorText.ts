import { ApiError } from "../api/client";
import i18n from "../i18n";

// The message for a failure nobody planned for. When the server failed, it ends with a short
// code that a client can read out and that finds the error in the logs.
export function errorText(error: unknown): string
{
  const message = i18n.t("errors.generic");

  if (!(error instanceof ApiError) || error.status < 500 || !error.traceId)
  {
    return message;
  }

  // A trace id looks like 00-<32 characters>-<16 characters>-00.
  return `${message} ${i18n.t("errors.code", { code: error.traceId.split("-")[1]?.slice(0, 8) })}`;
}
