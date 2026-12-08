import { useState } from "react";
import { CalendarDays, Inbox as InboxIcon, Settings as SettingsIcon, Sparkles, type LucideIcon } from "lucide-react";
import { AppProvider, useApp } from "./store";
import type { TabId } from "./lib/types";
import { OverlayRootContext, Toaster } from "./components/ui";
import { TaskSheet } from "./components/TaskSheet";
import { RoutinesScreen } from "./components/RoutinesScreen";
import Agenda from "./screens/Agenda";
import Inbox from "./screens/Inbox";
import Assistant from "./screens/Assistant";
import Settings from "./screens/Settings";
import Onboarding from "./screens/Onboarding";
import { cn } from "./utils/cn";

const TABS: { id: TabId; label: string; Icon: LucideIcon }[] = [
  { id: "inbox", label: "Boîte", Icon: InboxIcon },
  { id: "agenda", label: "Agenda", Icon: CalendarDays },
  { id: "ai", label: "IA", Icon: Sparkles },
  { id: "settings", label: "Paramètres", Icon: SettingsIcon },
];

function Shell() {
  const { tab, setTab, settings, inbox } = useApp();

  return (
    <>
      <main className="relative min-h-0 flex-1">
        <section className={cn("absolute inset-0", tab !== "inbox" && "hidden")} aria-hidden={tab !== "inbox"}>
          <Inbox />
        </section>
        <section className={cn("absolute inset-0", tab !== "agenda" && "hidden")} aria-hidden={tab !== "agenda"}>
          <Agenda />
        </section>
        <section className={cn("absolute inset-0", tab !== "ai" && "hidden")} aria-hidden={tab !== "ai"}>
          <Assistant />
        </section>
        <section className={cn("absolute inset-0", tab !== "settings" && "hidden")} aria-hidden={tab !== "settings"}>
          <Settings />
        </section>
      </main>

      <nav aria-label="Navigation principale" className="safe-bottom z-20 shrink-0 border-t border-line bg-surface">
        <ul className="grid grid-cols-4">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setTab(id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-[62px] w-full flex-col items-center justify-center gap-0.5 transition-colors",
                    active ? "text-accent" : "text-muted hover:text-ink",
                  )}
                >
                  <span
                    className={cn(
                      "relative grid h-7 w-14 place-items-center rounded-full transition-colors",
                      active && "bg-accent-soft",
                    )}
                  >
                    <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2 : 1.7} />
                    {id === "inbox" && inbox.length > 0 && (
                      <span className="absolute right-3 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-none text-on-accent">
                        {inbox.length > 99 ? "99+" : inbox.length}
                      </span>
                    )}
                  </span>
                  <span className={cn("text-[11px] leading-none", active ? "font-semibold" : "font-medium")}>{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <TaskSheet />
      <RoutinesScreen />
      {!settings.hasCompletedOnboarding && <Onboarding />}
      <Toaster />
    </>
  );
}

export default function App() {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  return (
    <AppProvider>
      <div className="flex h-dvh w-full items-center justify-center bg-outer sm:p-4">
        <div
          ref={setFrame}
          className="relative isolate flex h-full w-full flex-col overflow-hidden bg-bg text-ink sm:max-h-[900px] sm:max-w-[420px] sm:rounded-[40px] sm:border sm:border-line sm:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)] sm:ring-8 sm:ring-black/5"
        >
          <OverlayRootContext.Provider value={frame}>
            <Shell />
          </OverlayRootContext.Provider>
        </div>
      </div>
    </AppProvider>
  );
}
