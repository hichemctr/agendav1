import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Block, InboxItem, Routine, Settings, TabId, Task, TaskDraft, User } from "./lib/types";
import { DEFAULT_SETTINGS, DEFAULT_USER, defaultRoutines } from "./lib/defaults";
import {
  KEYS,
  clearAll,
  loadInbox,
  loadRoutines,
  loadSettings,
  loadTasks,
  loadUser,
  uid,
  write,
} from "./lib/storage";
import { addDaysKey, toKey, timeToMinutes } from "./lib/dates";
import { blockLabel, defaultColorFor } from "./lib/icons";
import { getAccent } from "./lib/accents";
import { guessIcon } from "./lib/parser";

export interface ToastItem {
  id: string;
  message: string;
  action?: { label: string; run: () => void };
}

export interface TaskSheetState {
  mode: "new" | "edit";
  taskId?: string;
  date?: string;
  defaults?: Partial<TaskDraft>;
  focusTime?: boolean;
}

interface AppState {
  tasks: Task[];
  inbox: InboxItem[];
  routines: Routine[];
  settings: Settings;
  user: User;
  today: string;
  nowMinutes: number;

  tab: TabId;
  setTab: (t: TabId) => void;
  selectedDate: string;
  setSelectedDate: (d: string) => void;
  taskSheet: TaskSheetState | null;
  openTaskSheet: (s: TaskSheetState) => void;
  closeTaskSheet: () => void;
  routinesOpen: boolean;
  setRoutinesOpen: (v: boolean) => void;

  toast: ToastItem | null;
  pushToast: (message: string, action?: { label: string; run: () => void }) => void;
  dismissToast: () => void;

  addTask: (draft: TaskDraft, date: string) => Task;
  addTasks: (drafts: TaskDraft[], date: string) => Task[];
  removeTasks: (ids: string[]) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  postponeDay: (date: string) => number;
  applyRoutine: (routineId: string, date: string) => { added: number; skipped: number };

  addInbox: (title: string) => void;
  updateInbox: (id: string, title: string) => void;
  removeInbox: (id: string) => void;
  sendInbox: (id: string, block: Block, dayOffset: 0 | 1) => void;

  saveRoutine: (r: Routine) => void;
  deleteRoutine: (id: string) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  signIn: (u: Omit<User, "isLoggedIn">) => void;
  signOut: () => void;
  exportData: () => void;
  resetAll: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp doit être utilisé dans AppProvider");
  return v;
}

function dupKey(t: { title: string; block: Block; time: string | null }): string {
  return `${t.title.trim().toLowerCase()}|${t.block}|${t.time ?? ""}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [inbox, setInbox] = useState<InboxItem[]>(() => loadInbox());
  const [routines, setRoutines] = useState<Routine[]>(() => loadRoutines());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [user, setUser] = useState<User>(() => loadUser());
  const [now, setNow] = useState<Date>(() => new Date());

  const [tab, setTab] = useState<TabId>("agenda");
  const [selectedDate, setSelectedDate] = useState<string>(() => toKey(new Date()));
  const [taskSheet, setTaskSheet] = useState<TaskSheetState | null>(null);
  const [routinesOpen, setRoutinesOpen] = useState(false);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimer = useRef<number | null>(null);

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const inboxRef = useRef(inbox);
  inboxRef.current = inbox;

  const today = toKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  /* Horloge : met à jour « maintenant » et le changement de jour */
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20000);
    const onVis = () => setNow(new Date());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  /* Persistance automatique */
  useEffect(() => write(KEYS.tasks, tasks), [tasks]);
  useEffect(() => write(KEYS.inbox, inbox), [inbox]);
  useEffect(() => write(KEYS.routines, routines), [routines]);
  useEffect(() => write(KEYS.settings, settings), [settings]);
  useEffect(() => write(KEYS.user, user), [user]);

  /* Thème & accent */
  useEffect(() => {
    const root = document.documentElement;
    const dark = settings.theme === "dark";
    root.classList.toggle("dark", dark);
    const acc = getAccent(settings.accent);
    root.style.setProperty("--accent", dark ? acc.dark : acc.light);
    root.style.setProperty("--on-accent", dark ? "#0f1412" : "#ffffff");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#111413" : "#f5f3ee");
  }, [settings.theme, settings.accent]);

  /* Toasts */
  const dismissToast = useCallback(() => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = null;
    setToast(null);
  }, []);

  const pushToast = useCallback((message: string, action?: { label: string; run: () => void }) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    const item: ToastItem = {
      id: uid(),
      message,
      action: action
        ? {
            label: action.label,
            run: () => {
              action.run();
            },
          }
        : undefined,
    };
    setToast(item);
    toastTimer.current = window.setTimeout(() => setToast(null), action ? 6500 : 3200);
  }, []);

  /* Tâches */
  const addTasks = useCallback((drafts: TaskDraft[], date: string): Task[] => {
    const base = Date.now();
    const created: Task[] = drafts.map((d, i) => ({
      id: uid(),
      title: d.title.trim(),
      date,
      block: d.block,
      time: d.time || null,
      note: d.note.trim(),
      icon: d.icon,
      color: d.color,
      completed: false,
      createdAt: base + i,
    }));
    setTasks((prev) => [...prev, ...created]);
    return created;
  }, []);

  const addTask = useCallback((draft: TaskDraft, date: string): Task => addTasks([draft], date)[0], [addTasks]);

  const removeTasks = useCallback((ids: string[]) => {
    setTasks((prev) => prev.filter((t) => !ids.includes(t.id)));
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch, id: t.id } : t)));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      const task = tasksRef.current.find((t) => t.id === id);
      if (!task) return;
      setTasks((prev) => prev.filter((t) => t.id !== id));
      pushToast(`« ${task.title} » supprimée`, {
        label: "Annuler",
        run: () => {
          setTasks((prev) => (prev.some((t) => t.id === task.id) ? prev : [...prev, task]));
          dismissToast();
        },
      });
    },
    [pushToast, dismissToast],
  );

  const postponeDay = useCallback(
    (date: string): number => {
      const todayStr = toKey(new Date());
      const target = date >= todayStr ? addDaysKey(date, 1) : todayStr;
      const moving = tasksRef.current.filter((t) => t.date === date && !t.completed);
      if (moving.length === 0) return 0;
      const ids = new Set(moving.map((t) => t.id));
      setTasks((prev) => prev.map((t) => (ids.has(t.id) ? { ...t, date: target } : t)));
      const where = target === addDaysKey(todayStr, 1) ? "demain" : target === todayStr ? "aujourd'hui" : "au lendemain";
      pushToast(`${moving.length} tâche${moving.length > 1 ? "s" : ""} reportée${moving.length > 1 ? "s" : ""} à ${where}`.replace("à au", "au"), {
        label: "Annuler",
        run: () => {
          setTasks((prev) => prev.map((t) => (ids.has(t.id) ? { ...t, date } : t)));
          dismissToast();
        },
      });
      return moving.length;
    },
    [pushToast, dismissToast],
  );

  const applyRoutine = useCallback(
    (routineId: string, date: string) => {
      const routine = routines.find((r) => r.id === routineId);
      if (!routine) return { added: 0, skipped: 0 };
      const existing = new Set(tasksRef.current.filter((t) => t.date === date).map((t) => dupKey(t)));
      const toAdd: TaskDraft[] = [];
      let skipped = 0;
      for (const rt of routine.tasks) {
        const k = dupKey(rt);
        if (existing.has(k)) {
          skipped++;
        } else {
          existing.add(k);
          toAdd.push({ title: rt.title, block: rt.block, time: rt.time, note: rt.note, icon: rt.icon, color: rt.color });
        }
      }
      if (toAdd.length === 0) {
        pushToast(`« ${routine.name} » est déjà appliquée à cette journée`);
        return { added: 0, skipped };
      }
      const created = addTasks(toAdd, date);
      const ids = created.map((c) => c.id);
      const msg =
        `${created.length} tâche${created.length > 1 ? "s" : ""} ajoutée${created.length > 1 ? "s" : ""}` +
        (skipped > 0 ? ` · ${skipped} déjà présente${skipped > 1 ? "s" : ""}` : "");
      pushToast(msg, {
        label: "Annuler",
        run: () => {
          removeTasks(ids);
          dismissToast();
        },
      });
      return { added: created.length, skipped };
    },
    [routines, addTasks, removeTasks, pushToast, dismissToast],
  );

  /* Boîte */
  const addInbox = useCallback((title: string) => {
    const t = title.trim();
    if (!t) return;
    setInbox((prev) => [{ id: uid(), title: t, createdAt: Date.now() }, ...prev]);
  }, []);

  const updateInbox = useCallback((id: string, title: string) => {
    const t = title.trim();
    if (!t) return;
    setInbox((prev) => prev.map((i) => (i.id === id ? { ...i, title: t } : i)));
  }, []);

  const removeInbox = useCallback(
    (id: string) => {
      const list = inboxRef.current;
      const index = list.findIndex((i) => i.id === id);
      if (index < 0) return;
      const item = list[index];
      setInbox((prev) => prev.filter((i) => i.id !== id));
      pushToast("Élément supprimé de la boîte", {
        label: "Annuler",
        run: () => {
          setInbox((prev) => {
            if (prev.some((i) => i.id === item.id)) return prev;
            const copy = [...prev];
            copy.splice(Math.min(index, copy.length), 0, item);
            return copy;
          });
          dismissToast();
        },
      });
    },
    [pushToast, dismissToast],
  );

  const sendInbox = useCallback(
    (id: string, block: Block, dayOffset: 0 | 1) => {
      const list = inboxRef.current;
      const index = list.findIndex((i) => i.id === id);
      if (index < 0) return;
      const item = list[index];
      const date = addDaysKey(toKey(new Date()), dayOffset);
      const icon = guessIcon(item.title);
      const created = addTask(
        { title: item.title, block, time: null, note: "", icon, color: defaultColorFor(icon) },
        date,
      );
      setInbox((prev) => prev.filter((i) => i.id !== id));
      pushToast(`Ajouté à ${dayOffset === 0 ? "aujourd'hui" : "demain"} · ${blockLabel(block)}`, {
        label: "Annuler",
        run: () => {
          removeTasks([created.id]);
          setInbox((prev) => {
            if (prev.some((i) => i.id === item.id)) return prev;
            const copy = [...prev];
            copy.splice(Math.min(index, copy.length), 0, item);
            return copy;
          });
          dismissToast();
        },
      });
    },
    [addTask, removeTasks, pushToast, dismissToast],
  );

  /* Routines */
  const saveRoutine = useCallback((r: Routine) => {
    setRoutines((prev) => (prev.some((x) => x.id === r.id) ? prev.map((x) => (x.id === r.id ? r : x)) : [...prev, r]));
  }, []);

  const deleteRoutine = useCallback((id: string) => {
    setRoutines((prev) => prev.filter((r) => r.id !== id));
  }, []);

  /* Paramètres, compte, données */
  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const signIn = useCallback((u: Omit<User, "isLoggedIn">) => setUser({ ...u, isLoggedIn: true }), []);
  const signOut = useCallback(() => setUser({ ...DEFAULT_USER }), []);

  const exportData = useCallback(() => {
    const payload = {
      app: "Cadence",
      version: "1.0.0",
      exportedAt: new Date().toISOString(),
      tasks: tasksRef.current,
      inbox: inboxRef.current,
      routines,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cadence-sauvegarde-${toKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushToast("Sauvegarde exportée au format JSON");
  }, [routines, settings, pushToast]);

  const resetAll = useCallback(() => {
    clearAll();
    setTasks([]);
    setInbox([]);
    setRoutines(defaultRoutines());
    setSettings({ ...DEFAULT_SETTINGS });
    setUser({ ...DEFAULT_USER });
    setTaskSheet(null);
    setRoutinesOpen(false);
    setTab("agenda");
    setSelectedDate(toKey(new Date()));
    dismissToast();
  }, [dismissToast]);

  const openTaskSheet = useCallback((s: TaskSheetState) => setTaskSheet(s), []);
  const closeTaskSheet = useCallback(() => setTaskSheet(null), []);

  const value = useMemo<AppState>(
    () => ({
      tasks,
      inbox,
      routines,
      settings,
      user,
      today,
      nowMinutes,
      tab,
      setTab,
      selectedDate,
      setSelectedDate,
      taskSheet,
      openTaskSheet,
      closeTaskSheet,
      routinesOpen,
      setRoutinesOpen,
      toast,
      pushToast,
      dismissToast,
      addTask,
      addTasks,
      removeTasks,
      updateTask,
      deleteTask,
      toggleTask,
      postponeDay,
      applyRoutine,
      addInbox,
      updateInbox,
      removeInbox,
      sendInbox,
      saveRoutine,
      deleteRoutine,
      updateSettings,
      signIn,
      signOut,
      exportData,
      resetAll,
    }),
    [
      tasks, inbox, routines, settings, user, today, nowMinutes, tab, selectedDate, taskSheet, routinesOpen, toast,
      openTaskSheet, closeTaskSheet, pushToast, dismissToast, addTask, addTasks, removeTasks, updateTask, deleteTask,
      toggleTask, postponeDay, applyRoutine, addInbox, updateInbox, removeInbox, sendInbox, saveRoutine, deleteRoutine,
      updateSettings, signIn, signOut, exportData, resetAll,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Tri des tâches : heure croissante puis ordre de création */
export function sortTasks(a: Task, b: Task): number {
  if (a.time && b.time) return timeToMinutes(a.time) - timeToMinutes(b.time) || a.createdAt - b.createdAt;
  if (a.time) return -1;
  if (b.time) return 1;
  return a.createdAt - b.createdAt;
}
