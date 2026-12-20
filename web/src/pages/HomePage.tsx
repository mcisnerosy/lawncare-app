import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ContactLinks } from "../components/ContactLinks";
import { useTitle } from "../data/useTitle";

const steps = ["contact", "invitation", "visit"] as const;

export function HomePage()
{
  const { t } = useTranslation();
  useTitle(t("nav.home"));

  return (
    <>
      <div className="hero">
        <div>
          <h1>{t("home.title")}</h1>
          <p className="hero-intro">{t("home.intro")}</p>
          <div className="hero-actions">
            <Link className="primary-button" to="/portal">{t("nav.portal")}</Link>
            <Link to="/faq">{t("nav.faq")}</Link>
          </div>
        </div>
        <div className="hero-picture" />
      </div>

      <section>
        <h2>{t("home.stepsTitle")}</h2>
        <ol className="steps">
          {steps.map((step) => (
            <li key={step}>
              <h3>{t(`home.steps.${step}.title`)}</h3>
              <p>{t(`home.steps.${step}.text`)}</p>
            </li>
          ))}
        </ol>
        <ContactLinks />
      </section>
    </>
  );
}
