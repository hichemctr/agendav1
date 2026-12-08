import { Check, Clock, StickyNote } from "lucide-react";
import type { Task } from "../lib/types";
import { TaskBadge, blockLabel } from "../lib/icons";
import { cn } from "../utils/cn";

export function TaskCard({
  task,
  onToggle,
  onOpen,
  showTime = true,
  showBlock = false,
  hint,
}: {
  task: Task;
  onToggle: () => void;
  onOpen: () => void;
  showTime?: boolean;
  showBlock?: boolean;
  hint?: string;
}) {
  const done = task.completed;
  const hasMeta = (showTime && task.time) || task.note || showBlock || hint;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      aria-label={`Modifier la tâche ${task.title}`}
      className={cn(
        "flex min-h-[64px] items-center gap-3 rounded-2xl border border-line bg-surface pl-3 pr-1 text-left transition-colors hover:border-muted/40 active:bg-surface2",
        done && "bg-transparent",
      )}
    >
      <TaskBadge icon={task.icon} color={task.color} size={40} className={cn("transition-opacity", done && "opacity-50")} />
      <div className="min-w-0 flex-1 py-3">
        <p
          className={cn(
            "truncate text-[15px] font-medium leading-snug transition-colors",
            done ? "text-muted line-through decoration-muted/70" : "text-ink",
          )}
        >
          {task.title}
        </p>
        {hasMeta && (
          <div className="mt-0.5 flex items-center gap-2.5 text-xs text-muted">
            {showBlock && <span>{blockLabel(task.block)}</span>}
            {showTime && task.time && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3 w-3" strokeWidth={2} />
                {task.time}
              </span>
            )}
            {task.note && (
              <span className="inline-flex min-w-0 items-center gap-1" title={task.note}>
                <StickyNote className="h-3 w-3 shrink-0" strokeWidth={2} />
                <span className="sr-only">Note : {task.note}</span>
              </span>
            )}
            {hint && <span className="truncate text-accent">{hint}</span>}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={done ? "Marquer comme non terminée" : "Marquer comme terminée"}
        aria-pressed={done}
        className="grid h-12 w-12 shrink-0 place-items-center rounded-full"
      >
        <span
          className={cn(
            "grid h-[26px] w-[26px] place-items-center rounded-full border-2 transition-all duration-200",
            done ? "scale-100 border-accent bg-accent text-on-accent" : "border-muted/50 bg-transparent",
          )}
        >
          {done && <Check key="c" className="anim-pop h-3.5 w-3.5" strokeWidth={3.2} />}
        </span>
      </button>
    </div>
  );
}
