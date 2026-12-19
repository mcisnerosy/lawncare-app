import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "./en";
import { es, type Translations } from "./es";

// Makes t() reject keys that don't exist.
declare module "i18next" {
  interface CustomTypeOptions {
    resources: { translation: Translations };
  }
}

const storageKey = "language";

// Keeps the page's lang attribute right so screen readers use the correct voice.
i18n.on("languageChanged", (language) =>
{
  document.documentElement.lang = language;
  localStorage.setItem(storageKey, language);
});

i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, en: { translation: en } },
  lng: localStorage.getItem(storageKey) ?? "es",
  fallbackLng: "es",
  // React already escapes text when rendering.
  interpolation: { escapeValue: false },
});

export default i18n;
