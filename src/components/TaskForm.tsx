import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Trash2, X } from "lucide-react";
import type { TaskDraft } from "../lib/types";
import { BLOCKS, TASK_COLORS, TASK_ICONS, TaskBadge, defaultColorFor } from "../lib/icons";
import { FieldLabel, Segmented, inputClass } from "./ui";
import { cn } from "../utils/cn";

export function TaskForm({
  initial,
  submitLabel,
  onSubmit,
  onDelete,
  autoFocus = true,
  focusTime = false,
  colorTouched = false,
}: {
  initial: TaskDraft;
  submitLabel: string;
  onSubmit: (d: TaskDraft) => void;
  onDelete?: () => void;
  autoFocus?: boolean;
  focusTime?: boolean;
  colorTouched?: boolean;
}) {
  const [draft, setDraft] = useState<TaskDraft>(initial);
  const [touched, setTouched] = useState(colorTouched);
  const [error, setError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const titleRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (focusTime) timeRef.current?.focus({ preventScroll: true });
      else if (autoFocus) titleRef.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [autoFocus, focusTime]);

  const set = <K extends keyof TaskDraft>(k: K, v: TaskDraft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const title = draft.title.trim();
    if (!title) {
      setError(true);
      setShakeKey((k) => k + 1);
      titleRef.current?.focus();
      return;
    }
    onSubmit({ ...draft, title });
  };

  return (
    <form onSubmit={submit} noValidate className="pt-2">
      {/* Titre */}
      <div className="flex items-center gap-3">
        <TaskBadge icon={draft.icon} color={draft.color} size={48} />
        <div key={shakeKey} className={cn("min-w-0 flex-1", shakeKey > 0 && "anim-shake")}>
          <label htmlFor="task-title" className="sr-only">
            Titre de la tâche
          </label>
          <input
            id="task-title"
            ref={titleRef}
            value={draft.title}
            onChange={(e) => {
              set("title", e.target.value);
              if (error) setError(false);
            }}
            maxLength={120}
            placeholder="Titre de la tâche"
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={error}
            className={cn(inputClass, "text-[17px] font-medium", error && "border-danger")}
          />
        </div>
      </div>
      {error && <p className="mt-1.5 pl-[60px] text-xs font-medium text-danger">Donnez un titre à votre tâche.</p>}

      {/* Bloc */}
      <div className="mt-5">
        <FieldLabel>Moment de la journée</FieldLabel>
        <Segmented
          label="Moment de la journée"
          value={draft.block}
          onChange={(v) => set("block", v)}
          options={BLOCKS.map((b) => ({ value: b.id, label: b.label, icon: b.Icon }))}
        />
      </div>

      {/* Heure + note */}
      <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-2">
        <div className="min-w-0">
          <FieldLabel htmlFor="task-time">Heure (facultatif)</FieldLabel>
          <input
            id="task-time"
            ref={timeRef}
            type="time"
            value={draft.time ?? ""}
            onChange={(e) => set("time", e.target.value || null)}
            className={cn(inputClass, "tabular-nums")}
          />
        </div>
        <button
          type="button"
          onClick={() => set("time", null)}
          disabled={!draft.time}
          className="flex h-12 items-center gap-1.5 rounded-2xl px-4 text-sm font-medium text-muted hover:bg-surface2 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <X className="h-4 w-4" />
          Effacer
        </button>
      </div>

      <div className="mt-4">
        <FieldLabel htmlFor="task-note">Note (facultatif)</FieldLabel>
        <input
          id="task-note"
          value={draft.note}
          onChange={(e) => set("note", e.target.value)}
          maxLength={200}
          placeholder="Un détail, une adresse…"
          autoComplete="off"
          className={inputClass}
        />
      </div>

      {/* Icônes */}
      <div className="mt-5">
        <FieldLabel>Icône</FieldLabel>
        <div className="grid grid-cols-6 gap-1.5" role="radiogroup" aria-label="Icône">
          {TASK_ICONS.map(({ id, label, Icon }) => {
            const active = draft.icon === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={label}
                title={label}
                onClick={() => {
                  setDraft((d) => ({ ...d, icon: id, color: touched ? d.color : defaultColorFor(id) }));
                }}
                className={cn(
                  "grid h-12 place-items-center rounded-2xl border transition-colors",
                  active ? "border-accent bg-accent-soft text-accent" : "border-transparent bg-surface2 text-muted hover:text-ink",
                )}
              >
                <Icon className="h-[22px] w-[22px]" strokeWidth={1.7} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Couleurs */}
      <div className="mt-5">
        <FieldLabel>Couleur du badge</FieldLabel>
        <div className="flex flex-wrap gap-0.5" role="radiogroup" aria-label="Couleur du badge">
          {TASK_COLORS.map((c) => {
            const active = draft.color === c.id;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={c.name}
                title={c.name}
                onClick={() => {
                  setTouched(true);
                  set("color", c.id);
                }}
                className="grid h-11 w-11 place-items-center rounded-full"
              >
                <span
                  className={cn(
                    "grid h-8 w-8 place-items-center rounded-full text-white ring-offset-2 ring-offset-surface transition-shadow",
                    active && "ring-2 ring-ink",
                  )}
                  style={{ background: c.hex }}
                >
                  {active && <Check className="h-4 w-4" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="sticky bottom-0 -mx-5 mt-6 border-t border-line bg-surface px-5 pb-1 pt-3">
        <div className="flex gap-2">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="flex h-12 items-center gap-2 rounded-2xl bg-danger/10 px-4 text-[15px] font-semibold text-danger hover:bg-danger/15"
            >
              <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.9} />
              Supprimer
            </button>
          )}
          <button
            type="submit"
            className="h-12 flex-1 rounded-2xl bg-accent text-[15px] font-semibold text-on-accent hover:brightness-105 active:brightness-95"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
