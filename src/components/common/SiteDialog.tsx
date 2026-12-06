import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function SiteDialog({ title, children, onClose }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const { t } = useTranslation('common-ui');
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault();
        dialog.current?.close();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
          dialog.current?.close();
          onClose();
        }
      }}
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-slate-600 bg-slate-900 p-5 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 sm:p-7"
    >
      <div className="mb-4 flex items-start gap-3">
        <h2 id={heading} className="min-w-0 flex-1 pt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h2>
        <button
          type="button"
          aria-label={t('buttons.close')}
          onClick={() => {
            dialog.current?.close();
            onClose();
          }}
          className="grid size-11 shrink-0 place-items-center rounded-xl border border-slate-600 text-slate-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-sky-300"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
