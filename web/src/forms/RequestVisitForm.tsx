import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { getOpenSlots, requestVisit } from "../api/endpoints";
import { bookingProblems, type Portal, type Slot, type VisitPeriod } from "../api/types";
import { useShell } from "../data/shell";
import { formatDay } from "../i18n/format";
import { EntityForm } from "./EntityForm";

export function RequestVisitForm({ close }: { close: () => void })
{
  const { t } = useTranslation();
  const { data, refresh } = useShell<Portal>();
  const [slots, setSlots] = useState<Slot[]>();
  const [hasLoadError, setHasLoadError] = useState(false);

  const loadSlots = useCallback(() =>
  {
    setHasLoadError(false);
    getOpenSlots().then(setSlots).catch(() => setHasLoadError(true));
  }, []);

  useEffect(loadSlots, [loadSlots]);

  function describeError(error: unknown): string | undefined
  {
    const problem = bookingProblems.find((code) => error instanceof ApiError && error.code === code);
    return problem && t(`booking.${problem}`);
  }

  // Once the form is open it stays open, so a failed reload can't erase the message.
  if (!slots?.length)
  {
    return (
      <>
        {hasLoadError && <p role="alert">{t("errors.load")}</p>}
        {!hasLoadError && <p role="status">{t(slots ? "portal.noSlots" : "app.loading")}</p>}
        <div className="form-buttons">
          {hasLoadError && (
            <button type="button" className="primary-button" onClick={loadSlots}>{t("actions.retry")}</button>
          )}
          <button type="button" className="text-button" onClick={close}>{t("actions.cancel")}</button>
        </div>
      </>
    );
  }

  return (
    <EntityForm
      fields={[
        {
          name: "propertyId", label: t("fields.property"), type: "select", defaultValue: data.properties[0].id,
          options: data.properties.map(({ id, street, city }) => ({ value: id, label: `${street}, ${city}` })),
        },
        {
          name: "slot", label: t("portal.when"), type: "select",
          options: slots.map(({ date, period }) => ({
            value: `${date} ${period}`, label: `${formatDay(date, "short")}, ${t(`period.${period}`)}`,
          })),
        },
        { name: "notes", label: t("portal.message"), type: "textarea", isOptional: true, maxLength: 1000 },
      ]}
      submitLabel={t("portal.send")}
      onCancel={close}
      describeError={describeError}
      onSubmit={async ({ propertyId, slot, notes }) =>
      {
        const [date, period] = slot.split(" ");

        try
        {
          await requestVisit({ propertyId: Number(propertyId), date, period: period as VisitPeriod, notes: notes || null });
        }
        catch (error)
        {
          // Someone may have just taken it, so the list shows what is still open.
          loadSlots();
          throw error;
        }

        close();
        await refresh(t("portal.sent"));
      }}
    />
  );
}
