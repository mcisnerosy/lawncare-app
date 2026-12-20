import { useTranslation } from "react-i18next";
import { getPortal } from "../api/endpoints";
import { AppShell } from "./AppShell";

export function PortalShell()
{
  const { t } = useTranslation();
  return <AppShell load={getPortal} navItems={[{ to: "/portal", label: t("portal.visits") }]} />;
}
