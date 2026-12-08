import { useEffect, useMemo, useState } from "react";
import { CalendarClock, ChevronDown, ChevronLeft, ChevronRight, Clock, ListTodo, Plus, Repeat2, Rows3 } from "lucide-react";
import { useApp, sortTasks } from "../store";
import {
  WEEK_LETTERS,
  addDaysKey,
  dayNumber,
  formatLong,
  formatMonthYear,
  relativeLabel,
  timeToMinutes,
  pad,
} from "../lib/dates";
import { BLOCKS } from "../lib/icons";
import type { Block, Task, ViewMode } from "../lib/types";
import { weekKeys } from "../lib/dates";
import { Segmented } from "../components/ui";
import { TaskCard } from "../components/TaskCard";
import { RoutineSheet } from "../components/RoutineSheet";
import { EmptyDayIllustration } from "../components/Illustrations";
import { cn } from "../utils/cn";

export default function Agenda() {
  const {
    tasks,
    today,
    nowMinutes,
    selectedDate,
    setSelectedDate,
    settings,
    openTaskSheet,
    toggleTask,
    postponeDay,
  } = useApp();

  const [view, setView] = useState<ViewMode>(settings.defaultView);
  const [routinesOpen, setRoutinesOpen] = useState(false);
  const [untimedOpen, setUntimedOpen] = useState(true);

  useEffect(() => {
    setView(settings.defaultView);
  }, [settings.defaultView]);

  const dayTasks = useMemo(() => tasks.filter((t) => t.date === selectedDate).sort(sortTasks), [tasks, selectedDate]);
  const datesWithTasks = useMemo(() => new Set(tasks.map((t) => t.date)), [tasks]);
  const week = useMemo(() => weekKeys(selectedDate), [selectedDate]);

  const total = dayTasks.length;
  const done = dayTasks.filter((t) => t.completed).length;
  const pending = total - done;
  const isToday = selectedDate === today;
  const canPostpone = selectedDate <= today && pending > 0;
  const rel = relativeLabel(selectedDate, today);

  const openNew = (block?: Block) =>
    openTaskSheet({ mode: "new", date: selectedDate, defaults: block ? { block } : undefined });
  const openEdit = (t: Task, focusTime = false) => openTaskSheet({ mode: "edit", taskId: t.id, focusTime });

  return (
    <div className="relative flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-36 no-scrollbar">
        {/* En-tête de navigation temporelle */}
        <header className="pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="flex items-center gap-1">
            <div className="min-w-0 flex-1">
              <div className="flex h-7 items-center gap-2">
                <span className="text-xs font-medium text-muted">{formatMonthYear(selectedDate)}</span>
                {!isToday && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(today)}
                    className="inline-flex h-7 items-center gap-1 rounded-full bg-accent-soft px-3 text-xs font-semibold text-accent hover:brightness-95"
                  >
                    <CalendarClock className="h-3.5 w-3.5" strokeWidth={2} />
                    Aujourd'hui
                  </button>
                )}
              </div>
              <h1 className="truncate text-[26px] font-bold leading-tight tracking-tight">{formatLong(selectedDate)}</h1>
              {rel && <p className="text-[13px] text-muted">{rel}</p>}
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate(addDaysKey(selectedDate, -1))}
              aria-label="Jour précédent"
              className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface hover:bg-surface2"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(addDaysKey(selectedDate, 1))}
              aria-label="Jour suivant"
              className="grid h-11 w-11 place-items-center rounded-full border border-line bg-surface hover:bg-surface2"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.9} />
            </button>
          </div>

          {/* Bandeau de la semaine */}
          <div className="mt-4 grid grid-cols-7 gap-1" role="group" aria-label="Jours de la semaine">
            {week.map((k, i) => {
              const sel = k === selectedDate;
              const isTd = k === today;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedDate(k)}
                  aria-label={formatLong(k)}
                  aria-pressed={sel}
                  className={cn(
                    "flex h-[68px] flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors",
                    sel ? "bg-accent text-on-accent" : "hover:bg-surface2",
                  )}
                >
                  <span className={cn("text-[11px] font-semibold", sel ? "opacity-80" : "text-muted")}>{WEEK_LETTERS[i]}</span>
                  <span className={cn("text-[16px] font-semibold tabular-nums", !sel && isTd && "text-accent")}>{dayNumber(k)}</span>
                  <span
                    className={cn(
                      "h-1 w-1 rounded-full",
                      datesWithTasks.has(k) ? (sel ? "bg-on-accent" : "bg-accent") : "bg-transparent",
                    )}
                  />
                </button>
              );
            })}
          </div>
        </header>

        {/* Progression */}
        {total > 0 && (
          <div className="mt-4">
            <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
              <span className="font-medium">
                {done} sur {total} terminée{done > 1 ? "s" : ""}
              </span>
              <span className="tabular-nums text-muted">{Math.round((done / total) * 100)} %</span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-surface2"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={done}
            >
              <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(done / total) * 100}%` }} />
            </div>
          </div>
        )}

        {/* Sélecteur de vue */}
        <Segmented<ViewMode>
          className="mt-4"
          label="Mode d'affichage"
          value={view}
          onChange={setView}
          options={[
            { value: "blocks", label: "Blocs", icon: Rows3 },
            { value: "timeline", label: "Horaires", icon: Clock },
          ]}
        />

        {/* Contenu */}
        <div className="mt-5">
          {total === 0 ? (
            <div className="anim-rise flex flex-col items-center px-4 pb-4 pt-6 text-center">
              <EmptyDayIllustration />
              <p className="mt-3 text-[17px] font-semibold tracking-tight">Rien de prévu pour cette journée</p>
              <p className="mt-1 max-w-[260px] text-sm leading-relaxed text-muted">
                Ajoutez une tâche ou partez d'une routine pour lancer la journée.
              </p>
              <div className="mt-5 flex w-full max-w-[280px] flex-col gap-2">
                <button
                  type="button"
                  onClick={() => openNew()}
                  className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-accent text-[15px] font-semibold text-on-accent hover:brightness-105"
                >
                  <Plus className="h-[18px] w-[18px]" strokeWidth={2.2} />
                  Créer une tâche
                </button>
                <button
                  type="button"
                  onClick={() => setRoutinesOpen(true)}
                  className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-line bg-surface text-[15px] font-semibold hover:bg-surface2"
                >
                  <Repeat2 className="h-[18px] w-[18px]" strokeWidth={1.9} />
                  Appliquer une routine
                </button>
              </div>
            </div>
          ) : view === "blocks" ? (
            <BlocksView tasks={dayTasks} onToggle={toggleTask} onOpen={openEdit} onAdd={openNew} />
          ) : (
            <TimelineView
              tasks={dayTasks}
              isToday={isToday}
              nowMinutes={nowMinutes}
              untimedOpen={untimedOpen}
              setUntimedOpen={setUntimedOpen}
              onToggle={toggleTask}
              onOpen={openEdit}
            />
          )}
        </div>
      </div>

      {/* Barre d'actions rapides */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/90 to-transparent px-4 pb-3 pt-8">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRoutinesOpen(true)}
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[13px] font-semibold shadow-sm hover:bg-surface2"
          >
            <Repeat2 className="h-4 w-4 text-accent" strokeWidth={2} />
            Routines
          </button>
          {canPostpone && (
            <button
              type="button"
              onClick={() => postponeDay(selectedDate)}
              className="flex h-11 min-w-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[13px] font-semibold shadow-sm hover:bg-surface2"
            >
              <ListTodo className="h-4 w-4 shrink-0 text-accent" strokeWidth={2} />
              <span className="truncate">{isToday ? "Reporter à demain" : "Reporter à aujourd'hui"}</span>
            </button>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => openNew()}
            aria-label="Nouvelle tâche"
            className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent text-on-accent shadow-lg shadow-black/20 transition-transform hover:brightness-105 active:scale-95"
          >
            <Plus className="h-6 w-6" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <RoutineSheet open={routinesOpen} onClose={() => setRoutinesOpen(false)} date={selectedDate} />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function BlocksView({
  tasks,
  onToggle,
  onOpen,
  onAdd,
}: {
  tasks: Task[];
  onToggle: (id: string) => void;
  onOpen: (t: Task) => void;
  onAdd: (b: Block) => void;
}) {
  return (
    <div className="space-y-6">
      {BLOCKS.map(({ id, label, Icon }) => {
        const list = tasks.filter((t) => t.block === id);
        const done = list.filter((t) => t.completed).length;
        return (
          <section key={id} aria-label={label}>
            <div className="mb-2 flex items-center gap-2 pl-1">
              <Icon className="h-[18px] w-[18px] text-accent" strokeWidth={1.8} />
              <h2 className="text-[15px] font-semibold tracking-tight">{label}</h2>
              <span className="text-xs tabular-nums text-muted">
                {list.length > 0 ? `${done}/${list.length}` : "0"}
              </span>
              <div className="flex-1" />
              <button
                type="button"
                onClick={() => onAdd(id)}
                aria-label={`Ajouter une tâche ce ${label.toLowerCase()}`}
                className="-mr-1 grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-surface2 hover:text-ink"
              >
                <Plus className="h-5 w-5" strokeWidth={1.9} />
              </button>
            </div>
            {list.length === 0 ? (
              <button
                type="button"
                onClick={() => onAdd(id)}
                className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line text-[13px] text-muted hover:border-muted/50 hover:text-ink"
              >
                <Plus className="h-4 w-4" />
                Ajouter une tâche
              </button>
            ) : (
              <div className="space-y-2">
                {list.map((t) => (
                  <TaskCard key={t.id} task={t} onToggle={() => onToggle(t.id)} onOpen={() => onOpen(t)} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */

type Row = { type: "task"; task: Task } | { type: "now" };

function TimelineView({
  tasks,
  isToday,
  nowMinutes,
  untimedOpen,
  setUntimedOpen,
  onToggle,
  onOpen,
}: {
  tasks: Task[];
  isToday: boolean;
  nowMinutes: number;
  untimedOpen: boolean;
  setUntimedOpen: (v: boolean) => void;
  onToggle: (id: string) => void;
  onOpen: (t: Task, focusTime?: boolean) => void;
}) {
  const untimed = tasks.filter((t) => !t.time);
  const timed = tasks.filter((t) => t.time).sort((a, b) => timeToMinutes(a.time!) - timeToMinutes(b.time!) || a.createdAt - b.createdAt);

  const rows: Row[] = [];
  let nowInserted = !isToday;
  for (const t of timed) {
    if (!nowInserted && timeToMinutes(t.time!) > nowMinutes) {
      rows.push({ type: "now" });
      nowInserted = true;
    }
    rows.push({ type: "task", task: t });
  }
  if (!nowInserted) rows.push({ type: "now" });
  const nowLabel = `${pad(Math.floor(nowMinutes / 60))}:${pad(nowMinutes % 60)}`;

  return (
    <div className="space-y-6">
      {untimed.length > 0 && (
        <section aria-label="Sans horaire précis">
          <button
            type="button"
            onClick={() => setUntimedOpen(!untimedOpen)}
            aria-expanded={untimedOpen}
            className="mb-2 flex h-11 w-full items-center gap-2 rounded-xl pl-1 text-left"
          >
            <h2 className="text-[15px] font-semibold tracking-tight">Sans horaire précis</h2>
            <span className="rounded-full bg-surface2 px-2 py-0.5 text-xs font-medium tabular-nums text-muted">{untimed.length}</span>
            <div className="flex-1" />
            <ChevronDown className={cn("mr-2 h-5 w-5 text-muted transition-transform", !untimedOpen && "-rotate-90")} />
          </button>
          {untimedOpen && (
            <div className="space-y-2">
              {untimed.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  showBlock
                  hint="Ajouter une heure"
                  onToggle={() => onToggle(t.id)}
                  onOpen={() => onOpen(t, true)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section aria-label="Frise chronologique">
        <h2 className="mb-2 pl-1 text-[15px] font-semibold tracking-tight">Frise du jour</h2>
        {timed.length === 0 && (
          <p className="mb-3 rounded-2xl border border-dashed border-line px-4 py-3 text-[13px] leading-relaxed text-muted">
            Aucune tâche horodatée. Touchez une tâche sans horaire pour lui donner une heure.
          </p>
        )}
        <div>
          {rows.map((row, idx) => {
            const first = idx === 0;
            const last = idx === rows.length - 1;
            if (row.type === "now") {
              return (
                <div key="now" className="flex items-center" aria-label={`Il est ${nowLabel}`}>
                  <div className="w-[46px] shrink-0 pr-2 text-right text-[11px] font-semibold tabular-nums text-accent">{nowLabel}</div>
                  <div className="relative flex h-8 w-5 shrink-0 items-center justify-center">
                    <div className={cn("absolute left-1/2 w-px -translate-x-1/2 bg-line", first ? "top-1/2" : "top-0", last ? "bottom-1/2" : "bottom-0")} />
                    <span className="relative h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-accent-soft" />
                  </div>
                  <div className="ml-2 flex flex-1 items-center gap-2">
                    <div className="h-px flex-1 bg-accent/50" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">Maintenant</span>
                  </div>
                </div>
              );
            }
            const t = row.task;
            return (
              <div key={t.id} className="flex items-stretch">
                <div className="w-[46px] shrink-0 pr-2 pt-[26px] text-right text-[13px] font-semibold tabular-nums leading-none text-muted">
                  {t.time}
                </div>
                <div className="relative w-5 shrink-0">
                  <div className={cn("absolute left-1/2 w-px -translate-x-1/2 bg-line", first ? "top-[32px]" : "top-0", last ? "h-[32px]" : "bottom-0")} />
                  <span
                    className={cn(
                      "absolute left-1/2 top-[28px] h-[7px] w-[7px] -translate-x-1/2 rounded-full border-2 border-bg",
                      t.completed ? "bg-accent" : "bg-muted",
                    )}
                  />
                </div>
                <div className="ml-2 min-w-0 flex-1 pb-2">
                  <TaskCard task={t} showTime={false} showBlock={false} onToggle={() => onToggle(t.id)} onOpen={() => onOpen(t)} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
