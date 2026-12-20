import { useTranslation } from "react-i18next";
import { ContactLinks } from "../components/ContactLinks";
import { CalendarScene, GrassSwirl, MowingScene, SunScene, TruckScene, WeedScene } from "../components/Drawings";
import { HomeSection } from "../components/HomeSection";
import { useTitle } from "../data/useTitle";

export function HomePage()
{
  const { t } = useTranslation();
  useTitle(t("nav.home"));

  return (
    <>
      <HomeSection drawing={<MowingScene />}>
        <GrassSwirl>
          <h1>Cisneros Landscaping</h1>
        </GrassSwirl>
        <p>{t("home.intro")}</p>
        <ContactLinks />
      </HomeSection>

      <HomeSection drawing={<WeedScene />} isSplit>
        <h2>{t("home.services.label")}</h2>
        <p>{t("home.services.text")}</p>
      </HomeSection>

      <HomeSection drawing={<TruckScene />}>
        <h2>{t("home.area.label")}</h2>
        <p>{t("home.area.text")}</p>
      </HomeSection>

      <HomeSection drawing={<SunScene />} isSplit>
        <h2>{t("home.hours.label")}</h2>
        <p>{t("home.hours.text")}</p>
      </HomeSection>

      <HomeSection drawing={<CalendarScene />} isSplit>
        <h2>{t("home.start.label")}</h2>
        <p>{t("home.start.text")}</p>
        <ContactLinks />
      </HomeSection>
    </>
  );
}
