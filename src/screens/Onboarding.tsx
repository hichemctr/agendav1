import { useState } from "react";
import { ArrowLeft, Check, Clock, Moon, Rows3, Sun, Sunrise } from "lucide-react";
import { useApp } from "../store";
import { BrandMark } from "../components/Illustrations";
import type { Theme, ViewMode } from "../lib/types";
import { cn } from "../utils/cn";

function BlocksPreview() {
  const rows = [
    { Icon: Sunrise, w: "w-14" },
    { Icon: Sun, w: "w-20" },
    { Icon: Moon, w: "w-12" },
  ];
  return (
    <div className="space-y-1.5" aria-hidden="true">
      {rows.map(({ Icon, w }, i) => (
        <div key={i} className="flex items-center gap-2 rounded-xl bg-bg px-2.5 py-2">
          <Icon className="h-3.5 w-3.5 text-accent" strokeWidth={2} />
          <div className={cn("h-1.5 rounded-full bg-line", w)} />
          <div className="ml-auto h-3.5 w-3.5 rounded-full border-2 border-muted/40" />
        </div>
      ))}
    </div>
  );
}

function TimelinePreview() {
  const times = ["07:30", "09:00", "14:30"];
  return (
    <div className="space-y-1.5" aria-hidden="true">
      {times.map((t, i) => (
        <div key={t} className="flex items-center gap-2">
          <span className="w-9 text-[10px] font-semibold tabular-nums text-muted">{t}</span>
          <div className="relative h-full w-2 self-stretch">
            <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-line" />
            <div className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
          </div>
          <div className="flex-1 rounded-lg bg-bg px-2 py-2">
            <div className={cn("h-1.5 rounded-full bg-line", i === 1 ? "w-16" : i === 0 ? "w-12" : "w-20")} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ThemeMock({ theme }: { theme: Theme }) {
  const dark = theme === "dark";
  const c = dark
    ? { bg: "#111413", card: "#1a1d1b", line: "#2b302d", text: "#eceee9", muted: "#4a504c" }
    : { bg: "#f5f3ee", card: "#ffffff", line: "#e3dfd5", text: "#1e2321", muted: "#c9c5ba" };
  return (
    <div className="rounded-xl p-2.5" style={{ background: c.bg, border: `1px solid ${c.line}` }} aria-hidden="true">
      <div className="mb-2 h-2 w-14 rounded-full" style={{ background: c.text, opacity: 0.85 }} />
      <div className="mb-2 flex gap-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 flex-1 rounded-md" style={{ background: i === 2 ? "var(--accent)" : c.card, border: `1px solid ${c.line}` }} />
        ))}
      </div>
      {[0, 1].map((i) => (
        <div key={i} className="mb-1.5 flex items-center gap-2 rounded-lg px-2 py-2" style={{ background: c.card, border: `1px solid ${c.line}` }}>
          <div className="h-4 w-4 rounded-[5px]" style={{ background: i ? "#6c8ebf" : "#cf7f63" }} />
          <div className="h-1.5 flex-1 rounded-full" style={{ background: c.muted }} />
          <div className="h-3 w-3 rounded-full" style={{ border: `2px solid ${c.muted}` }} />
        </div>
      ))}
    </div>
  );
}

export default function Onboarding() {
  const { settings, updateSettings, setTab } = useApp();
  const [step, setStep] = useState(0);
  const [view, setView] = useState<ViewMode>(settings.defaultView);

  const finish = (skip = false) => {
    updateSettings({ defaultView: skip ? settings.defaultView : view, hasCompletedOnboarding: true });
    setTab("agenda");
  };

  const chooseView = (v: ViewMode) => {
    setView(v);
    updateSettings({ defaultView: v });
  };

  return (
    <div className="absolute inset-0 z-[80] flex flex-col bg-bg">
      <div className="flex shrink-0 items-center justify-between px-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        {step === 1 ? (
          <button type="button" onClick={() => setStep(0)} className="flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={() => finish(true)} className="h-11 rounded-xl px-4 text-sm font-medium text-muted hover:text-ink">
          Passer
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 no-scrollbar">
        <div className="flex items-center gap-2 pt-2" aria-label={`Étape ${step + 1} sur 2`}>
          {[0, 1].map((i) => (
            <span key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === step ? "w-8 bg-accent" : "w-3 bg-line")} />
          ))}
          <span className="ml-1 text-xs font-medium text-muted">Étape {step + 1} sur 2</span>
        </div>

        {step === 0 ? (
          <div key="s0" className="anim-rise">
            <BrandMark size={44} className="mt-6" />
            <h1 className="mt-5 text-[28px] font-bold leading-tight tracking-tight">Votre journée, à votre rythme</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Choisissez comment vous préférez organiser vos journées. Vous pourrez passer de l'un à l'autre à tout moment.
            </p>

            <div className="mt-6 space-y-3" role="radiogroup" aria-label="Mode d'organisation par défaut">
              {(
                [
                  {
                    v: "blocks" as const,
                    title: "Mode Blocs",
                    sub: "Matin, Après-midi, Soir",
                    desc: "Une organisation souple en trois temps, sans pression horaire.",
                    Icon: Rows3,
                    preview: <BlocksPreview />,
                  },
                  {
                    v: "timeline" as const,
                    title: "Mode Horaires",
                    sub: "Frise chronologique",
                    desc: "Une vue précise pour les journées chargées avec des rendez-vous fixes.",
                    Icon: Clock,
                    preview: <TimelinePreview />,
                  },
                ]
              ).map((o) => {
                const active = view === o.v;
                return (
                  <button
                    key={o.v}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => chooseView(o.v)}
                    className={cn(
                      "w-full rounded-3xl border-2 bg-surface p-4 text-left transition-colors",
                      active ? "border-accent" : "border-line hover:border-muted/50",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                        <o.Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-semibold tracking-tight">{o.title}</p>
                        <p className="text-[13px] font-medium text-accent">{o.sub}</p>
                      </div>
                      <span
                        className={cn(
                          "grid h-6 w-6 place-items-center rounded-full border-2",
                          active ? "border-accent bg-accent text-on-accent" : "border-line",
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5" strokeWidth={3.2} />}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-muted">{o.desc}</p>
                    <div className="mt-3 rounded-2xl bg-surface2 p-2.5">{o.preview}</div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div key="s1" className="anim-rise">
            <h1 className="mt-6 text-[28px] font-bold leading-tight tracking-tight">Choisissez votre apparence</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Le changement est immédiat. Vous pourrez le modifier dans les paramètres.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Apparence">
              {(
                [
                  { t: "light" as const, label: "Clair", Icon: Sun },
                  { t: "dark" as const, label: "Sombre", Icon: Moon },
                ]
              ).map((o) => {
                const active = settings.theme === o.t;
                return (
                  <button
                    key={o.t}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateSettings({ theme: o.t })}
                    className={cn(
                      "rounded-3xl border-2 bg-surface p-3 text-left transition-colors",
                      active ? "border-accent" : "border-line hover:border-muted/50",
                    )}
                  >
                    <ThemeMock theme={o.t} />
                    <div className="mt-3 flex items-center gap-2 px-1 pb-0.5">
                      <o.Icon className="h-4 w-4 text-accent" strokeWidth={1.9} />
                      <span className="flex-1 text-[15px] font-semibold">{o.label}</span>
                      <span
                        className={cn(
                          "grid h-5 w-5 place-items-center rounded-full border-2",
                          active ? "border-accent bg-accent text-on-accent" : "border-line",
                        )}
                      >
                        {active && <Check className="h-3 w-3" strokeWidth={3.4} />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-5 text-[13px] leading-relaxed text-muted">
              Vous avez choisi le {view === "blocks" ? "mode Blocs" : "mode Horaires"} pour démarrer. Tout est enregistré sur votre appareil.
            </p>
          </div>
        )}
      </div>

      <div className="shrink-0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
        <button
          type="button"
          onClick={() => (step === 0 ? setStep(1) : finish())}
          className="h-14 w-full rounded-2xl bg-accent text-[16px] font-semibold text-on-accent hover:brightness-105 active:brightness-95"
        >
          {step === 0 ? "Continuer" : "Commencer"}
        </button>
      </div>
    </div>
  );
}
