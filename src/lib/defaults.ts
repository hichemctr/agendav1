import type { Routine, Settings, User } from "./types";

export const DEFAULT_SETTINGS: Settings = {
  theme: "light",
  defaultView: "blocks",
  accent: "sage",
  hasCompletedOnboarding: false,
};

export const DEFAULT_USER: User = {
  isLoggedIn: false,
  provider: null,
  email: "",
  name: "",
};

export function defaultRoutines(): Routine[] {
  return [
    {
      id: "routine-work",
      name: "Journée Travail",
      description: "Une journée de bureau équilibrée, de la concentration à la détente.",
      tasks: [
        { id: "rw-1", title: "Café et priorités", block: "morning", time: null, note: "Trois choses à finir aujourd'hui", icon: "pause", color: "ochre", },
        { id: "rw-2", title: "Session de travail", block: "morning", time: "09:00", note: "", icon: "work", color: "sky" },
        { id: "rw-3", title: "Pause déjeuner", block: "afternoon", time: "12:30", note: "", icon: "meal", color: "ochre" },
        { id: "rw-4", title: "Emails", block: "afternoon", time: null, note: "Répondre et classer", icon: "mail", color: "teal" },
        { id: "rw-5", title: "Sport", block: "evening", time: null, note: "", icon: "sport", color: "clay" },
        { id: "rw-6", title: "Lecture", block: "evening", time: null, note: "", icon: "read", color: "plum" },
      ],
    },
    {
      id: "routine-weekend",
      name: "Week-end Détente",
      description: "Un rythme doux pour souffler et préparer la semaine.",
      tasks: [
        { id: "rt-1", title: "Petit-déjeuner tranquille", block: "morning", time: null, note: "", icon: "meal", color: "ochre" },
        { id: "rt-2", title: "Courses", block: "morning", time: "10:30", note: "", icon: "shopping", color: "sage" },
        { id: "rt-3", title: "Temps libre", block: "afternoon", time: null, note: "", icon: "pause", color: "rose" },
        { id: "rt-4", title: "Préparation de la semaine", block: "evening", time: null, note: "Agenda, repas, affaires", icon: "goal", color: "clay" },
      ],
    },
  ];
}
