import { useEffect, useId, useRef, type ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  // Receives close() so content closes through the dialog itself, which is
  // what returns keyboard focus to the button that opened it.
  children: (close: () => void) => ReactNode;
}

// The native dialog element provides the focus trap, Escape key, and backdrop.
export function Modal({ title, onClose, children }: ModalProps)
{
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Starts at the first field. Confirmations have none and start at the title
  // instead, so pressing Enter twice can't delete something by accident.
  useEffect(() =>
  {
    const dialog = dialogRef.current!;
    dialog.showModal();
    const firstField = dialog.querySelector<HTMLElement>("input, select, textarea");
    (firstField ?? dialog.querySelector("h2"))?.focus();
  }, []);

  return (
    <dialog ref={dialogRef} className="modal" aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId} tabIndex={-1}>{title}</h2>
      {children(() => dialogRef.current?.close())}
    </dialog>
  );
}
