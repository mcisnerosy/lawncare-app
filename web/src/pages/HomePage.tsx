import { useTranslation } from "react-i18next";
import mower from "../assets/mower.svg";
import { ContactLinks } from "../components/ContactLinks";
import { useTitle } from "../data/useTitle";

const facts = ["services", "area", "hours", "visits", "start"] as const;

export function HomePage()
{
  const { t } = useTranslation();
  useTitle(t("nav.home"));

  return (
    <>
      <h1 className="company-name">Cisneros Landscaping</h1>

      <div className="home-intro">
        <div>
          <p>{t("home.intro")}</p>
          <ContactLinks />
        </div>
        <img src={mower} alt="" />
      </div>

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
