import { useContext, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronRight, Clock, Pencil, Plus, Trash2, X } from "lucide-react";
import { useApp } from "../store";
import { ConfirmDialog, FieldLabel, OverlayRootContext, Sheet, inputClass } from "./ui";
import { TaskForm } from "./TaskForm";
import { TaskBadge, blockLabel } from "../lib/icons";
import { uid } from "../lib/storage";
import type { Routine, RoutineTask, TaskDraft } from "../lib/types";
import { cn } from "../utils/cn";

const emptyDraft: TaskDraft = { title: "", block: "morning", time: null, note: "", icon: "goal", color: "clay" };

export function RoutinesScreen() {
  const root = useContext(OverlayRootContext);
  const { routinesOpen, setRoutinesOpen, routines, saveRoutine, deleteRoutine, pushToast } = useApp();
  const [editing, setEditing] = useState<Routine | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [original, setOriginal] = useState<string>("");
  const [nameError, setNameError] = useState(false);
  const [taskEditor, setTaskEditor] = useState<{ task: RoutineTask | null } | null>(null);
  const [toDelete, setToDelete] = useState<Routine | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  if (!routinesOpen || !root) return null;

  const startEdit = (r: Routine | null) => {
    const base: Routine = r ? { ...r, tasks: r.tasks.map((t) => ({ ...t })) } : { id: uid(), name: "", description: "", tasks: [] };
    setEditing(base);
    setOriginal(JSON.stringify(base));
    setIsNew(!r);
    setNameError(false);
  };

  const dirty = editing ? JSON.stringify(editing) !== original : false;

  const leaveEditor = () => {
    setEditing(null);
    setTaskEditor(null);
    setConfirmDiscard(false);
  };

  const back = () => {
    if (editing) {
      if (dirty) setConfirmDiscard(true);
      else leaveEditor();
    } else {
      setRoutinesOpen(false);
    }
  };

  const save = () => {
    if (!editing) return;
    if (!editing.name.trim()) {
      setNameError(true);
      return;
    }
    saveRoutine({ ...editing, name: editing.name.trim(), description: editing.description.trim() });
    pushToast(isNew ? "Routine créée" : "Routine enregistrée");
    leaveEditor();
  };

  return createPortal(
    <div className="anim-fade absolute inset-0 z-30 flex flex-col bg-bg">
      <header className="flex shrink-0 items-center gap-1 px-2 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <button type="button" onClick={back} aria-label="Retour" className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface2">
          <ArrowLeft className="h-5 w-5" strokeWidth={1.9} />
        </button>
        <h1 className="flex-1 truncate text-[19px] font-bold tracking-tight">
          {editing ? (isNew ? "Nouvelle routine" : "Modifier la routine") : "Mes routines"}
        </h1>
        {editing && (
          <button type="button" onClick={save} className="h-11 rounded-xl px-4 text-[15px] font-semibold text-accent hover:bg-accent-soft">
            Enregistrer
          </button>
        )}
      </header>

      {!editing ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 no-scrollbar">
          <p className="mb-4 px-1 text-sm leading-relaxed text-muted">
            Une routine regroupe des tâches que vous appliquez en un geste à n'importe quelle journée.
          </p>
          {routines.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-8 text-center text-sm text-muted">Aucune routine pour le moment.</div>
          ) : (
            <ul className="space-y-2.5">
              {routines.map((r) => (
                <li key={r.id} className="flex items-stretch rounded-2xl border border-line bg-surface">
                  <button type="button" onClick={() => startEdit(r)} className="flex min-w-0 flex-1 items-center gap-3 p-3.5 text-left">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-semibold">{r.name}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {r.tasks.length} tâche{r.tasks.length > 1 ? "s" : ""}
                        {r.tasks.length > 0 && ` · ${r.tasks.slice(0, 3).map((t) => t.title).join(", ")}${r.tasks.length > 3 ? "…" : ""}`}
                      </p>
                      <div className="mt-2 flex -space-x-1.5">
                        {r.tasks.slice(0, 6).map((t) => (
                          <TaskBadge key={t.id} icon={t.icon} color={t.color} size={24} className="ring-2 ring-surface" />
                        ))}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(r)}
                    aria-label={`Supprimer la routine ${r.name}`}
                    className="grid w-12 shrink-0 place-items-center rounded-r-2xl border-l border-line text-muted hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => startEdit(null)}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-[15px] font-semibold text-on-accent hover:brightness-105"
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={2.2} />
            Créer une routine
          </button>
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 no-scrollbar">
          <FieldLabel htmlFor="routine-name">Nom</FieldLabel>
          <input
            id="routine-name"
            value={editing.name}
            onChange={(e) => {
              setEditing({ ...editing, name: e.target.value });
              setNameError(false);
            }}
            placeholder="Ex. Matinée sereine"
            maxLength={60}
            autoComplete="off"
            aria-invalid={nameError}
            className={cn(inputClass, nameError && "border-danger")}
          />
          {nameError && <p className="mt-1.5 text-xs font-medium text-danger">Donnez un nom à votre routine.</p>}

          <div className="mt-4">
            <FieldLabel htmlFor="routine-desc">Description (facultatif)</FieldLabel>
            <input
              id="routine-desc"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              placeholder="À quoi sert cette routine ?"
              maxLength={120}
              autoComplete="off"
              className={inputClass}
            />
          </div>

          <div className="mb-2 mt-6 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
              Tâches · {editing.tasks.length}
            </h2>
          </div>
          {editing.tasks.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
              Aucune tâche. Ajoutez la première ci-dessous.
            </p>
          ) : (
            <ul className="space-y-2">
              {editing.tasks.map((t) => (
                <li key={t.id} className="flex items-center rounded-2xl border border-line bg-surface">
                  <button
                    type="button"
                    onClick={() => setTaskEditor({ task: t })}
                    aria-label={`Modifier ${t.title}`}
                    className="flex min-h-[60px] min-w-0 flex-1 items-center gap-3 py-2 pl-3 text-left"
                  >
                    <TaskBadge icon={t.icon} color={t.color} size={38} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{t.title}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
                        <span>{blockLabel(t.block)}</span>
                        {t.time && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3 w-3" />
                            {t.time}
                          </span>
                        )}
                      </p>
                    </div>
                    <Pencil className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, tasks: editing.tasks.filter((x) => x.id !== t.id) })}
                    aria-label={`Retirer ${t.title}`}
                    className="grid h-12 w-12 shrink-0 place-items-center text-muted hover:text-danger"
                  >
                    <X className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => setTaskEditor({ task: null })}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line text-[15px] font-semibold text-accent hover:bg-accent-soft"
          >
            <Plus className="h-[18px] w-[18px]" strokeWidth={2.2} />
            Ajouter une tâche
          </button>

          {!isNew && (
            <button
              type="button"
              onClick={() => setToDelete(editing)}
              className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-danger/10 text-[15px] font-semibold text-danger hover:bg-danger/15"
            >
              <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.9} />
              Supprimer la routine
            </button>
          )}
        </div>
      )}

      <Sheet open={!!taskEditor} onClose={() => setTaskEditor(null)} title={taskEditor?.task ? "Modifier la tâche" : "Tâche de la routine"}>
        {taskEditor && editing && (
          <TaskForm
            key={taskEditor.task?.id ?? "new"}
            initial={taskEditor.task ? { ...taskEditor.task } : emptyDraft}
            colorTouched={!!taskEditor.task}
            submitLabel={taskEditor.task ? "Enregistrer" : "Ajouter"}
            onSubmit={(d) => {
              const existing = taskEditor.task;
              if (existing) {
                setEditing({ ...editing, tasks: editing.tasks.map((x) => (x.id === existing.id ? { ...d, id: existing.id } : x)) });
              } else {
                setEditing({ ...editing, tasks: [...editing.tasks, { ...d, id: uid() }] });
              }
              setTaskEditor(null);
            }}
            onDelete={
              taskEditor.task
                ? () => {
                    const id = taskEditor.task!.id;
                    setEditing({ ...editing, tasks: editing.tasks.filter((x) => x.id !== id) });
                    setTaskEditor(null);
                  }
                : undefined
            }
          />
        )}
      </Sheet>

      <ConfirmDialog
        open={!!toDelete}
        danger
        title="Supprimer cette routine ?"
        message={toDelete ? `« ${toDelete.name} » et ses ${toDelete.tasks.length} tâche${toDelete.tasks.length > 1 ? "s" : ""} seront supprimées. Les tâches déjà ajoutées à votre agenda ne sont pas modifiées.` : ""}
        confirmLabel="Supprimer"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) {
            deleteRoutine(toDelete.id);
            pushToast("Routine supprimée");
            if (editing && editing.id === toDelete.id) leaveEditor();
          }
          setToDelete(null);
        }}
      />

      <ConfirmDialog
        open={confirmDiscard}
        title="Abandonner les modifications ?"
        message="Les changements de cette routine n'ont pas été enregistrés."
        confirmLabel="Abandonner"
        cancelLabel="Continuer"
        danger
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={leaveEditor}
      />
    </div>,
    root,
  );
}
