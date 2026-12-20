import { useTranslation } from "react-i18next";
import { GrassClipping } from "../components/Drawings";
import { useTitle } from "../data/useTitle";

export function AboutPage()
{
  const { t } = useTranslation();
  useTitle(t("nav.about"));

  return (
    <div className="about">
      <div>
        <h1>{t("nav.about")}</h1>
        <p>{t("about.start")}</p>
        <p>{t("about.community")}</p>
        <p>{t("about.today")}</p>
      </div>
      <GrassClipping />
    </div>
  );
}
