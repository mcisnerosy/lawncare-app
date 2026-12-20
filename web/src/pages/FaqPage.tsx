import { useTranslation } from "react-i18next";
import { PageHeader } from "../components/PageHeader";

const questions = ["join", "hours", "time", "confirmed", "recurring", "cancel", "pay", "password"] as const;

export function FaqPage()
{
  const { t } = useTranslation();

  return (
    <div className="faq">
      <PageHeader title={t("nav.faq")} />
      {questions.map((question) => (
        <details key={question}>
          <summary>{t(`faq.${question}.question`)}</summary>
          <p>{t(`faq.${question}.answer`)}</p>
        </details>
      ))}
    </div>
  );
}
