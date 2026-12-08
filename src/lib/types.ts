export type Block = "morning" | "afternoon" | "evening";
export type ViewMode = "blocks" | "timeline";
export type Theme = "dark" | "light";
export type TabId = "inbox" | "agenda" | "ai" | "settings";

export interface Task {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD (date locale)
  block: Block;
  time: string | null; // HH:MM
  note: string;
  icon: string;
  color: string;
  completed: boolean;
  createdAt: number;
}

export interface TaskDraft {
  title: string;
  block: Block;
  time: string | null;
  note: string;
  icon: string;
  color: string;
}

export interface RoutineTask extends TaskDraft {
  id: string;
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  tasks: RoutineTask[];
}

export interface InboxItem {
  id: string;
  title: string;
  createdAt: number;
}

export interface Settings {
  theme: Theme;
  defaultView: ViewMode;
  accent: string;
  hasCompletedOnboarding: boolean;
}

export interface User {
  isLoggedIn: boolean;
  provider: "google" | "email" | null;
  email: string;
  name: string;
}
