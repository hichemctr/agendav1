import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X, type LucideIcon } from "lucide-react";
import { cn } from "../utils/cn";
import { useApp } from "../store";

/* Racine des superpositions : le cadre « téléphone » */
export const OverlayRootContext = createContext<HTMLElement | null>(null);

const sheetStack: string[] = [];

function useEscapeStack(open: boolean, onClose: () => void) {
  const id = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    sheetStack.push(id);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && sheetStack[sheetStack.length - 1] === id) {
        e.stopPropagation();
        closeRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const i = sheetStack.lastIndexOf(id);
      if (i >= 0) sheetStack.splice(i, 1);
    };
  }, [open, id]);
}

export function Sheet({
  open,
  onClose,
  title,
  children,
  full,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  full?: boolean;
}) {
  const root = useContext(OverlayRootContext);
  useEscapeStack(open, onClose);
  if (!open || !root) return null;
  return createPortal(
    <div className="absolute inset-0 z-40 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="anim-fade absolute inset-0 bg-black/45" onClick={onClose} />
      <div
        className={cn(
          "anim-sheet relative flex min-h-0 flex-col rounded-t-[28px] border-t border-line bg-surface shadow-2xl",
          full ? "h-[94%]" : "max-h-[92%]",
        )}
      >
        <div className="flex shrink-0 items-center justify-between pl-5 pr-2 pt-2">
          <div className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-line" />
          <h2 className="pt-3 text-[17px] font-semibold tracking-tight">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="mt-1 grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-surface2"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 no-scrollbar">{children}</div>
      </div>
    </div>,
    root,
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "Annuler",
  danger,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const root = useContext(OverlayRootContext);
  useEscapeStack(open, onCancel);
  if (!open || !root) return null;
  return createPortal(
    <div className="absolute inset-0 z-[60] flex items-center justify-center p-6" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="anim-fade absolute inset-0 bg-black/55" onClick={onCancel} />
      <div className="anim-pop relative w-full max-w-[340px] rounded-3xl border border-line bg-surface p-5 shadow-2xl">
        <h3 className="text-[17px] font-semibold tracking-tight">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-2xl bg-surface2 text-[15px] font-medium hover:brightness-95"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              "h-12 rounded-2xl text-[15px] font-semibold hover:brightness-110",
              danger ? "bg-danger-solid text-white" : "bg-accent text-on-accent",
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    root,
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
  compact,
  label,
}: {
  value: T;
  options: { value: T; label: string; icon?: LucideIcon }[];
  onChange: (v: T) => void;
  className?: string;
  compact?: boolean;
  label?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex rounded-2xl bg-surface2 p-1", className)}>
      {options.map((o) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-xl font-medium transition-colors",
              compact ? "h-9 px-3 text-[13px]" : "h-11 px-2 text-sm",
              active ? "bg-surface text-ink shadow-sm ring-1 ring-line" : "text-muted hover:text-ink",
            )}
          >
            {Icon && <Icon className={cn("h-4 w-4", active && "text-accent")} strokeWidth={1.9} />}
            <span className="truncate">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Toaster() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[90] flex justify-center px-4 pt-3">
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        className="anim-toast pointer-events-auto flex w-full items-center gap-2 rounded-2xl bg-ink py-1.5 pl-4 pr-1.5 text-bg shadow-xl"
      >
        <p className="min-w-0 flex-1 py-2 text-[13.5px] font-medium leading-snug">{toast.message}</p>
        {toast.action && (
          <button
            type="button"
            onClick={toast.action.run}
            className="h-10 shrink-0 rounded-xl bg-bg/15 px-3.5 text-[13.5px] font-semibold text-bg underline underline-offset-4 hover:bg-bg/25"
          >
            {toast.action.label}
          </button>
        )}
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Fermer la notification"
          className="grid h-11 w-9 shrink-0 place-items-center rounded-xl opacity-60 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="px-1 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{children}</h3>;
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-muted">
      {children}
    </label>
  );
}

export const inputClass =
  "h-12 w-full rounded-2xl border border-line bg-bg px-4 text-[15px] outline-none transition-colors focus:border-accent";
