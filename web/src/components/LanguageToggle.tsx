import { useTranslation } from "react-i18next";

// Written in the language it switches to, so someone who can't read
// the current one can still find it.
export function LanguageToggle()
{
  const { i18n } = useTranslation();
  const other = i18n.language === "es" ? { code: "en", name: "English" } : { code: "es", name: "Español" };

  return (
    <button type="button" className="text-button" lang={other.code} onClick={() => i18n.changeLanguage(other.code)}>
      {other.name}
    </button>
  );
}
