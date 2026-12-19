import { useTranslation } from "react-i18next";
import { Modal } from "../components/Modal";
import { useAdmin } from "../data/adminData";
import { formatNumber } from "../i18n/format";
import { EntityForm } from "./EntityForm";

interface DeleteDialogProps {
  title: string;
  name: string;
  // The database deletes child records too, so the dialog says how many.
  alsoDeletes?: { label: string; count: number }[];
  onDelete: () => Promise<void>;
  onClose: () => void;
}

export function DeleteDialog({ title, name, alsoDeletes = [], onDelete, onClose }: DeleteDialogProps)
{
  const { t } = useTranslation();
  const { refresh } = useAdmin();

  const items = alsoDeletes
    .filter(({ count }) => count > 0)
    .map(({ label, count }) => `${label} (${formatNumber(count)})`)
    .join(", ");

  return (
    <Modal title={title} onClose={onClose}>
      {(close) => (
        <>
          <p>{t("confirm.question", { name })}</p>
          {items && <p><strong>{t("confirm.alsoDeletes", { items })}</strong></p>}
          <EntityForm
            fields={[]}
            submitLabel={t("actions.delete")}
            onCancel={close}
            onSubmit={async () =>
            {
              await onDelete();
              close();
              await refresh(t("notice.deleted"));
            }}
          />
        </>
      )}
    </Modal>
  );
}
