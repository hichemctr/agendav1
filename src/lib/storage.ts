import type { Block, InboxItem, Routine, RoutineTask, Settings, Task, User, ViewMode } from "./types";
import { DEFAULT_SETTINGS, DEFAULT_USER, defaultRoutines } from "./defaults";

export const KEYS = {
  tasks: "cadence.v1.tasks",
  inbox: "cadence.v1.inbox",
  routines: "cadence.v1.routines",
  settings: "cadence.v1.settings",
  user: "cadence.v1.user",
} as const;

function read(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function write(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* stockage plein ou indisponible : on ignore sans planter */
  }
}

export function clearAll(): void {
  try {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* ignoré */
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const str = (v: unknown, fb = ""): string => (typeof v === "string" ? v : fb);
const blockOf = (v: unknown): Block => (v === "afternoon" || v === "evening" ? v : "morning");
const timeOf = (v: unknown): string | null => (typeof v === "string" && /^\d{2}:\d{2}$/.test(v) ? v : null);

function cleanTaskFields(o: Record<string, unknown>) {
  return {
    title: str(o.title).trim(),
    block: blockOf(o.block),
    time: timeOf(o.time),
    note: str(o.note),
    icon: str(o.icon, "goal"),
    color: str(o.color, "sage"),
  };
}

export function loadTasks(): Task[] {
  const raw = read(KEYS.tasks);
  if (!Array.isArray(raw)) return [];
  const out: Task[] = [];
  for (const o of raw) {
    if (!isObj(o) || typeof o.id !== "string" || typeof o.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(o.date)) continue;
    const f = cleanTaskFields(o);
    if (!f.title) continue;
    out.push({
      id: o.id,
      date: o.date,
      ...f,
      completed: o.completed === true,
      createdAt: typeof o.createdAt === "number" ? o.createdAt : Date.now(),
    });
  }
  return out;
}

export function loadInbox(): InboxItem[] {
  const raw = read(KEYS.inbox);
  if (!Array.isArray(raw)) return [];
  const out: InboxItem[] = [];
  for (const o of raw) {
    if (!isObj(o) || typeof o.id !== "string" || !str(o.title).trim()) continue;
    out.push({ id: o.id, title: str(o.title), createdAt: typeof o.createdAt === "number" ? o.createdAt : Date.now() });
  }
  return out;
}

export function loadRoutines(): Routine[] {
  const raw = read(KEYS.routines);
  if (!Array.isArray(raw)) return defaultRoutines();
  const out: Routine[] = [];
  for (const o of raw) {
    if (!isObj(o) || typeof o.id !== "string" || !str(o.name).trim()) continue;
    const tasks: RoutineTask[] = [];
    if (Array.isArray(o.tasks)) {
      for (const t of o.tasks) {
        if (!isObj(t) || typeof t.id !== "string") continue;
        const f = cleanTaskFields(t);
        if (!f.title) continue;
        tasks.push({ id: t.id, ...f });
      }
    }
    out.push({ id: o.id, name: str(o.name), description: str(o.description), tasks });
  }
  return out;
}

export function loadSettings(): Settings {
  const raw = read(KEYS.settings);
  if (!isObj(raw)) {
    let prefersDark = false;
    try {
      prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      prefersDark = false;
    }
    return { ...DEFAULT_SETTINGS, theme: prefersDark ? "dark" : "light" };
  }
  return {
    theme: raw.theme === "dark" ? "dark" : "light",
    defaultView: (raw.defaultView === "timeline" ? "timeline" : "blocks") as ViewMode,
    accent: str(raw.accent, DEFAULT_SETTINGS.accent),
    hasCompletedOnboarding: raw.hasCompletedOnboarding === true,
  };
}

export function loadUser(): User {
  const raw = read(KEYS.user);
  if (!isObj(raw) || raw.isLoggedIn !== true) return { ...DEFAULT_USER };
  return {
    isLoggedIn: true,
    provider: raw.provider === "google" ? "google" : "email",
    email: str(raw.email),
    name: str(raw.name),
  };
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}
