import { useTranslation } from "react-i18next";
import { PageHeader } from "../components/PageHeader";

export function AboutPage()
{
  const { t } = useTranslation();

  return (
    <div className="hero">
      <div className="public-text">
        <PageHeader title={t("nav.about")} />
        <p>{t("about.who")}</p>
        <p>{t("about.personal")}</p>
        <p>{t("about.portal")}</p>
      </div>
      <div className="hero-picture" />
    </div>
  );
}
