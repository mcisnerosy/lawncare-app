import { useTranslation } from "react-i18next";
import { Sprayer } from "../components/Drawings";
import { useTitle } from "../data/useTitle";

const questions = ["join", "time", "confirmed", "cancel", "pay"] as const;

export function FaqPage()
{
  const { t } = useTranslation();
  useTitle(t("nav.faq"));

  return (
    <>
      <div className="faq-title">
        <h1>{t("nav.faq")}</h1>
        <Sprayer />
      </div>

      <dl className="public-rows">
        {questions.map((question) => (
          <div key={question}>
            <dt>{t(`faq.${question}.question`)}</dt>
            <dd>{t(`faq.${question}.answer`)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
