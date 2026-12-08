import { useApp } from "../store";
import { Sheet } from "./ui";
import { TaskForm } from "./TaskForm";
import type { TaskDraft } from "../lib/types";
import { defaultColorFor } from "../lib/icons";

/** Tiroir global de création / modification d'une tâche de l'agenda */
export function TaskSheet() {
  const { taskSheet, closeTaskSheet, tasks, addTask, updateTask, deleteTask, selectedDate } = useApp();
  if (!taskSheet) return null;

  const editing = taskSheet.mode === "edit" ? tasks.find((t) => t.id === taskSheet.taskId) : undefined;
  if (taskSheet.mode === "edit" && !editing) return null;

  const initial: TaskDraft = editing
    ? {
        title: editing.title,
        block: editing.block,
        time: editing.time,
        note: editing.note,
        icon: editing.icon,
        color: editing.color,
      }
    : {
        title: taskSheet.defaults?.title ?? "",
        block: taskSheet.defaults?.block ?? "morning",
        time: taskSheet.defaults?.time ?? null,
        note: taskSheet.defaults?.note ?? "",
        icon: taskSheet.defaults?.icon ?? "goal",
        color: taskSheet.defaults?.color ?? defaultColorFor(taskSheet.defaults?.icon ?? "goal"),
      };

  return (
    <Sheet open onClose={closeTaskSheet} title={editing ? "Modifier la tâche" : "Nouvelle tâche"}>
      <TaskForm
        key={editing ? editing.id : "new"}
        initial={initial}
        colorTouched={!!editing}
        focusTime={!!taskSheet.focusTime}
        submitLabel={editing ? "Enregistrer" : "Ajouter"}
        onSubmit={(d) => {
          if (editing) updateTask(editing.id, d);
          else addTask(d, taskSheet.date ?? selectedDate);
          closeTaskSheet();
        }}
        onDelete={
          editing
            ? () => {
                deleteTask(editing.id);
                closeTaskSheet();
              }
            : undefined
        }
      />
    </Sheet>
  );
}
