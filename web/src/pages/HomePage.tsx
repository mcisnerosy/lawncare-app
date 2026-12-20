import { useTranslation } from "react-i18next";
import { ContactLinks } from "../components/ContactLinks";
import { MowingScene } from "../components/Drawings";
import { useTitle } from "../data/useTitle";

const facts = ["services", "area", "hours", "start"] as const;

export function HomePage()
{
  const { t } = useTranslation();
  useTitle(t("nav.home"));

  return (
    <>
      <h1>Cisneros Landscaping</h1>

      <div className="home-intro">
        <p>{t("home.intro")}</p>
        <ContactLinks />
      </div>
      <MowingScene />

      <dl className="public-rows">
        {facts.map((fact) => (
          <div key={fact}>
            <dt>{t(`home.${fact}.label`)}</dt>
            <dd>{t(`home.${fact}.text`)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
