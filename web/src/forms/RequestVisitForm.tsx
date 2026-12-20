import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiError } from "../api/client";
import { getOpenSlots, requestVisit } from "../api/endpoints";
import { bookingProblems, visitPeriods, type Portal, type Slot, type VisitPeriod } from "../api/types";
import { Calendar } from "../components/Calendar";
import { useShell } from "../data/shell";
import { formatDay } from "../i18n/format";
import { EntityForm } from "./EntityForm";

// Sent before a day and time were chosen.
class MissingChoiceError extends Error {}

export function RequestVisitForm({ close }: { close: () => void })
{
  const { t } = useTranslation();
  const { data, refresh } = useShell<Portal>();
  const [slots, setSlots] = useState<Slot[]>();
  const [date, setDate] = useState<string>();
  const [period, setPeriod] = useState<VisitPeriod>();
  const [hasLoadError, setHasLoadError] = useState(false);

  const loadSlots = useCallback(() =>
  {
    setHasLoadError(false);
    getOpenSlots().then(setSlots).catch(() => setHasLoadError(true));
  }, []);

  useEffect(loadSlots, [loadSlots]);

  function describeError(error: unknown): string | undefined
  {
    if (error instanceof MissingChoiceError)
    {
      return t("portal.chooseFirst");
    }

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

  const openDates = [...new Set(slots.map((slot) => slot.date))];
  // A time that was just taken disappears from the list, which also clears the choice.
  const chosen = slots.find((slot) => slot.date === date && slot.period === period);

  return (
    <>
      <Calendar label={t("portal.day")} openDates={openDates} value={date} onChange={setDate} />

      {date && openDates.includes(date) && (
        <fieldset className="choice">
          <legend>{t("portal.time", { day: formatDay(date) })}</legend>
          <div className="time-options">
            {visitPeriods.map((option) =>
            {
              const isOpen = slots.some((slot) => slot.date === date && slot.period === option);
              const label = t(`periodOption.${option}`);

              return (
                <label key={option}>
                  <input
                    type="radio"
                    name="period"
                    className="visually-hidden"
                    disabled={!isOpen}
                    checked={isOpen && option === period}
                    onChange={() => setPeriod(option)}
                  />
                  <span>{isOpen ? label : t("portal.unavailable", { time: label })}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <EntityForm
        fields={[
          {
            name: "propertyId", label: t("fields.property"), type: "select", defaultValue: data.properties[0].id,
            options: data.properties.map(({ id, street, city }) => ({ value: id, label: `${street}, ${city}` })),
          },
          { name: "notes", label: t("portal.message"), type: "textarea", isOptional: true, maxLength: 1000 },
        ]}
        submitLabel={t("portal.send")}
        onCancel={close}
        describeError={describeError}
        onSubmit={async ({ propertyId, notes }) =>
        {
          if (!chosen)
          {
            throw new MissingChoiceError();
          }

          try
          {
            await requestVisit({ ...chosen, propertyId: Number(propertyId), notes: notes || null });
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
    </>
  );
}
