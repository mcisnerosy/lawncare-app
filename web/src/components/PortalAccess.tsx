import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { createInvitation } from "../api/endpoints";
import type { Client } from "../api/types";
import { useAdmin } from "../data/adminData";
import { errorText } from "../data/errorText";
import { useSingleAction } from "../data/useSingleAction";

// Creates the one-time link a client uses to choose, or reset, their own password.
export function PortalAccess({ client }: { client: Client })
{
  const { t } = useTranslation();
  const { announce, announceError } = useAdmin();
  const [link, setLink] = useState("");
  const runOnce = useSingleAction();
  const linkId = useId();

  async function create()
  {
    try
    {
      const { token } = await createInvitation(client.id);
      // Browsers never send the part after # to a server, so the secret stays out of logs.
      setLink(`${window.location.origin}/invitation#${token}`);
      announce(t("invite.created"));
    }
    catch (error)
    {
      announceError(errorText(error));
    }
  }

  async function copy()
  {
    try
    {
      await navigator.clipboard.writeText(link);
      announce(t("invite.copied"));
    }
    catch
    {
      announceError(t("invite.copyFailed"));
    }
  }

  return (
    <div className="entity-form">
      <p>{t(client.hasLogin ? "invite.hasLogin" : "invite.noLogin")}</p>
      <button type="button" className="primary-button" onClick={() => runOnce(create)}>
        {t(client.hasLogin ? "invite.reset" : "invite.create")}
      </button>

      {link && (
        <div className="field invite-link">
          <label htmlFor={linkId}>{t("invite.link")}</label>
          <input id={linkId} readOnly value={link} onFocus={(event) => event.target.select()} />
          <p className="cell-note">{t("invite.help")}</p>
          <button type="button" className="text-button" onClick={copy}>{t("invite.copy")}</button>
        </div>
      )}
    </div>
  );
}
