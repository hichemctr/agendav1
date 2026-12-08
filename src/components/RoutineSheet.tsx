import { useState } from "react";
import { ArrowLeft, CheckCircle2, ChevronRight, Clock, Settings2 } from "lucide-react";
import { useApp } from "../store";
import { Sheet } from "./ui";
import { TaskBadge, blockLabel } from "../lib/icons";
import { formatLong } from "../lib/dates";

export function RoutineSheet({ open, onClose, date }: { open: boolean; onClose: () => void; date: string }) {
  const { routines, tasks, applyRoutine, setRoutinesOpen } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const close = () => {
    setSelectedId(null);
    onClose();
  };

  const selected = routines.find((r) => r.id === selectedId) ?? null;
  const dayKeys = new Set(
    tasks.filter((t) => t.date === date).map((t) => `${t.title.trim().toLowerCase()}|${t.block}|${t.time ?? ""}`),
  );
  const presentCount = (r: (typeof routines)[number]) =>
    r.tasks.filter((t) => dayKeys.has(`${t.title.trim().toLowerCase()}|${t.block}|${t.time ?? ""}`)).length;

  return (
    <Sheet open={open} onClose={close} title={selected ? selected.name : "Routines"}>
      {!selected && (
        <div className="pt-1">
          <p className="mb-3 text-sm text-muted">Appliquez un ensemble de tâches à « {formatLong(date)} » en un seul geste.</p>
          {routines.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line p-6 text-center">
              <p className="text-sm text-muted">Vous n'avez encore aucune routine.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {routines.map((r) => {
                const present = presentCount(r);
                const all = r.tasks.length > 0 && present === r.tasks.length;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(r.id)}
                      className="flex min-h-[72px] w-full items-center gap-3 rounded-2xl border border-line bg-bg p-3 text-left hover:border-muted/40"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-semibold">{r.name}</p>
                        <p className="mt-0.5 text-xs text-muted">
                          {r.tasks.length} tâche{r.tasks.length > 1 ? "s" : ""}
                          {all ? " · déjà appliquée" : present > 0 ? ` · ${present} déjà présente${present > 1 ? "s" : ""}` : ""}
                        </p>
                        <div className="mt-2 flex -space-x-1.5">
                          {r.tasks.slice(0, 6).map((t) => (
                            <TaskBadge key={t.id} icon={t.icon} color={t.color} size={24} className="ring-2 ring-bg" />
                          ))}
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <button
            type="button"
            onClick={() => {
              close();
              setRoutinesOpen(true);
            }}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-accent hover:bg-accent-soft"
          >
            <Settings2 className="h-[18px] w-[18px]" strokeWidth={1.9} />
            Gérer mes routines
          </button>
        </div>
      )}

      {selected && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="-ml-2 mb-2 flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Toutes les routines
          </button>
          {selected.description && <p className="mb-3 text-sm leading-relaxed text-muted">{selected.description}</p>}
          <p className="mb-2 text-xs font-semibold text-muted">
            {selected.tasks.length} tâche{selected.tasks.length > 1 ? "s" : ""} dans cette routine
          </p>
          <ul className="space-y-2">
            {selected.tasks.map((t) => {
              const exists = dayKeys.has(`${t.title.trim().toLowerCase()}|${t.block}|${t.time ?? ""}`);
              return (
                <li key={t.id} className="flex items-center gap-3 rounded-2xl border border-line bg-bg p-2.5">
                  <TaskBadge icon={t.icon} color={t.color} size={36} />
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
                  {exists && (
                    <span className="inline-flex items-center gap-1 pr-1 text-xs font-medium text-accent">
                      <CheckCircle2 className="h-4 w-4" />
                      Présente
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {selected.tasks.length === 0 ? (
            <p className="mt-4 text-center text-sm text-muted">Cette routine est vide. Ajoutez-y des tâches depuis les paramètres.</p>
          ) : (
            <button
              type="button"
              onClick={() => {
                applyRoutine(selected.id, date);
                close();
              }}
              className="mt-5 h-12 w-full rounded-2xl bg-accent text-[15px] font-semibold text-on-accent hover:brightness-105"
            >
              Appliquer à cette journée
            </button>
          )}
        </div>
      )}
    </Sheet>
  );
}
