import { useState, type ReactNode } from "react";
import {
  ChevronRight,
  Cloud,
  Download,
  FileText,
  LayoutList,
  LifeBuoy,
  Moon,
  Palette,
  Repeat2,
  RotateCcw,
  Sun,
  SunMoon,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "../store";
import { ACCENTS } from "../lib/accents";
import { ConfirmDialog, SectionTitle, Segmented } from "../components/ui";
import { AuthSheet } from "../components/AuthSheet";
import { HelpSheet, PrivacySheet } from "../components/InfoSheets";
import { BrandMark } from "../components/Illustrations";
import { cn } from "../utils/cn";
import { Check } from "lucide-react";
import type { Theme, ViewMode } from "../lib/types";

function IconBadge({ Icon, tone }: { Icon: LucideIcon; tone: string }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] text-white" style={{ background: tone, boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.12)" }}>
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
    </span>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">{children}</div>;
}

function Row({
  Icon,
  tone,
  label,
  value,
  onClick,
  children,
  stacked,
}: {
  Icon: LucideIcon;
  tone: string;
  label: string;
  value?: string;
  onClick?: () => void;
  children?: ReactNode;
  stacked?: boolean;
}) {
  const inner = (
    <>
      <IconBadge Icon={Icon} tone={tone} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{label}</p>
        {value && <p className="mt-px truncate text-[13px] text-muted">{value}</p>}
      </div>
      {!stacked && children}
      {onClick && <ChevronRight className="h-5 w-5 shrink-0 text-muted" strokeWidth={1.8} />}
    </>
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="flex min-h-[56px] w-full items-center gap-3 px-3.5 py-2 text-left hover:bg-surface2/60 active:bg-surface2">
        {inner}
      </button>
    );
  }
  return <div className="flex min-h-[56px] w-full items-center gap-3 px-3.5 py-2">{inner}</div>;
}

export default function Settings() {
  const { settings, updateSettings, user, routines, exportData, resetAll, setRoutinesOpen, pushToast } = useApp();
  const [authOpen, setAuthOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="h-full overflow-y-auto overscroll-contain px-4 pb-8 no-scrollbar">
      <header className="pt-[max(1rem,env(safe-area-inset-top))]">
        <h1 className="text-[26px] font-bold tracking-tight">Paramètres</h1>
      </header>

      <div className="mt-5 space-y-6">
        <section>
          <SectionTitle>Compte</SectionTitle>
          <Card>
            <Row
              Icon={user.isLoggedIn ? UserRound : Cloud}
              tone="#6c8ebf"
              label="Compte & synchronisation"
              value={user.isLoggedIn ? `${user.name || "Connecté"} · ${user.email}` : "Mode local (non connecté)"}
              onClick={() => setAuthOpen(true)}
            />
          </Card>
        </section>

        <section>
          <SectionTitle>Personnalisation</SectionTitle>
          <Card>
            <Row Icon={SunMoon} tone="#6f7f8f" label="Thème">
              <Segmented<Theme>
                compact
                label="Thème"
                className="w-[150px] shrink-0"
                value={settings.theme}
                onChange={(v) => updateSettings({ theme: v })}
                options={[
                  { value: "light", label: "Clair", icon: Sun },
                  { value: "dark", label: "Sombre", icon: Moon },
                ]}
              />
            </Row>
            <Row Icon={LayoutList} tone="#c4923a" label="Vue par défaut">
              <Segmented<ViewMode>
                compact
                label="Vue par défaut"
                className="w-[170px] shrink-0"
                value={settings.defaultView}
                onChange={(v) => updateSettings({ defaultView: v })}
                options={[
                  { value: "blocks", label: "Blocs" },
                  { value: "timeline", label: "Horaires" },
                ]}
              />
            </Row>
            <div className="flex items-center gap-3 px-3.5 py-2">
              <IconBadge Icon={Palette} tone="#9b77b3" />
              <p className="flex-1 text-[15px] font-medium">Couleur d'accentuation</p>
            </div>
            <div className="flex flex-wrap items-center justify-between px-2 pb-2 pt-0" role="radiogroup" aria-label="Couleur d'accentuation">
              {ACCENTS.map((a) => {
                const active = settings.accent === a.id;
                const color = settings.theme === "dark" ? a.dark : a.light;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={a.name}
                    title={a.name}
                    onClick={() => updateSettings({ accent: a.id })}
                    className="grid h-12 w-12 place-items-center rounded-full"
                  >
                    <span
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-full ring-offset-2 ring-offset-surface transition-shadow",
                        active && "ring-2 ring-ink",
                      )}
                      style={{ background: color, color: settings.theme === "dark" ? "#0f1412" : "#fff" }}
                    >
                      {active && <Check className="h-[18px] w-[18px]" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
            <Row
              Icon={Repeat2}
              tone="#6e9c86"
              label="Mes routines"
              value={`${routines.length} routine${routines.length > 1 ? "s" : ""}`}
              onClick={() => setRoutinesOpen(true)}
            />
          </Card>
        </section>

        <section>
          <SectionTitle>Données & soutien</SectionTitle>
          <Card>
            <Row Icon={LifeBuoy} tone="#4f9aa0" label="Aide & commentaires" onClick={() => setHelpOpen(true)} />
            <Row Icon={Download} tone="#6c8ebf" label="Exporter mes données (JSON)" onClick={exportData} />
            <Row Icon={RotateCcw} tone="#c97b8f" label="Réinitialiser l'application" onClick={() => setConfirmReset(true)} />
          </Card>
        </section>

        <section>
          <SectionTitle>À propos</SectionTitle>
          <Card>
            <Row Icon={FileText} tone="#6f7f8f" label="Politique de confidentialité" onClick={() => setPrivacyOpen(true)} />
          </Card>
        </section>

        <footer className="flex flex-col items-center gap-2 pb-2 pt-4 text-center">
          <BrandMark size={34} />
          <p className="text-sm font-semibold tracking-tight">Cadence</p>
          <p className="-mt-1.5 text-xs text-muted">Version 1.0.0</p>
        </footer>
      </div>

      <AuthSheet open={authOpen} onClose={() => setAuthOpen(false)} />
      <HelpSheet open={helpOpen} onClose={() => setHelpOpen(false)} />
      <PrivacySheet open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      <ConfirmDialog
        open={confirmReset}
        danger
        title="Réinitialiser l'application ?"
        message="Toutes vos tâches, éléments de la boîte, routines personnalisées et préférences seront effacés. Les deux routines d'origine seront restaurées. Cette action est irréversible."
        confirmLabel="Réinitialiser"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          resetAll();
          pushToast("Application réinitialisée");
        }}
      />
    </div>
  );
}
