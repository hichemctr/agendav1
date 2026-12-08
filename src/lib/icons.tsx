import {
  Briefcase,
  Dumbbell,
  Utensils,
  ShoppingBasket,
  BookOpen,
  Mail,
  Phone,
  House,
  Moon,
  Wallet,
  GraduationCap,
  Coffee,
  HeartPulse,
  Car,
  Headphones,
  CalendarDays,
  Sparkles,
  Flag,
  Sunrise,
  Sun,
  type LucideIcon,
} from "lucide-react";
import type { Block } from "./types";
import { cn } from "../utils/cn";

export interface TaskIconDef {
  id: string;
  label: string;
  Icon: LucideIcon;
  color: string;
}

export const TASK_ICONS: TaskIconDef[] = [
  { id: "work", label: "Travail", Icon: Briefcase, color: "sky" },
  { id: "sport", label: "Sport", Icon: Dumbbell, color: "clay" },
  { id: "meal", label: "Repas", Icon: Utensils, color: "ochre" },
  { id: "shopping", label: "Courses", Icon: ShoppingBasket, color: "sage" },
  { id: "read", label: "Lecture", Icon: BookOpen, color: "plum" },
  { id: "mail", label: "Mails", Icon: Mail, color: "sky" },
  { id: "phone", label: "Appel", Icon: Phone, color: "teal" },
  { id: "home", label: "Maison", Icon: House, color: "sage" },
  { id: "sleep", label: "Sommeil", Icon: Moon, color: "slate" },
  { id: "finance", label: "Finances", Icon: Wallet, color: "teal" },
  { id: "study", label: "Études", Icon: GraduationCap, color: "plum" },
  { id: "pause", label: "Pause", Icon: Coffee, color: "ochre" },
  { id: "health", label: "Santé", Icon: HeartPulse, color: "rose" },
  { id: "transport", label: "Transport", Icon: Car, color: "slate" },
  { id: "music", label: "Musique", Icon: Headphones, color: "plum" },
  { id: "appointment", label: "Rendez-vous", Icon: CalendarDays, color: "sky" },
  { id: "cleaning", label: "Nettoyage", Icon: Sparkles, color: "teal" },
  { id: "goal", label: "Objectif", Icon: Flag, color: "clay" },
];

export const TASK_COLORS: { id: string; name: string; hex: string }[] = [
  { id: "sage", name: "Sauge", hex: "#6e9c86" },
  { id: "sky", name: "Ciel", hex: "#6c8ebf" },
  { id: "clay", name: "Argile", hex: "#cf7f63" },
  { id: "ochre", name: "Ocre", hex: "#c4923a" },
  { id: "plum", name: "Prune", hex: "#9b77b3" },
  { id: "rose", name: "Rose", hex: "#c97b8f" },
  { id: "slate", name: "Ardoise", hex: "#6f7f8f" },
  { id: "teal", name: "Lagon", hex: "#4f9aa0" },
];

export function getIconDef(id: string): TaskIconDef {
  return TASK_ICONS.find((i) => i.id === id) ?? TASK_ICONS[TASK_ICONS.length - 1];
}

export function colorHex(id: string): string {
  const found = TASK_COLORS.find((c) => c.id === id);
  if (found) return found.hex;
  if (/^#[0-9a-f]{3,8}$/i.test(id)) return id;
  return TASK_COLORS[0].hex;
}

export function defaultColorFor(iconId: string): string {
  return getIconDef(iconId).color;
}

export const BLOCKS: { id: Block; label: string; Icon: LucideIcon; hint: string }[] = [
  { id: "morning", label: "Matin", Icon: Sunrise, hint: "Avant midi" },
  { id: "afternoon", label: "Après-midi", Icon: Sun, hint: "De midi à 18 h" },
  { id: "evening", label: "Soir", Icon: Moon, hint: "Dès 18 h" },
];

export function blockLabel(b: Block): string {
  return BLOCKS.find((x) => x.id === b)?.label ?? "Matin";
}

export function TaskBadge({
  icon,
  color,
  size = 40,
  className,
}: {
  icon: string;
  color: string;
  size?: number;
  className?: string;
}) {
  const { Icon } = getIconDef(icon);
  return (
    <span
      className={cn("grid shrink-0 place-items-center text-white", className)}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.32),
        background: colorHex(color),
        boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.12)",
      }}
      aria-hidden="true"
    >
      <Icon style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={1.8} />
    </span>
  );
}
