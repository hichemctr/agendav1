import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Briefcase, CalendarDays, Check, Info, MoonStar, RotateCcw, Sparkles, Sunrise, X, type LucideIcon } from "lucide-react";
import { useApp } from "../store";
import { parsePlan, type ParsedItem } from "../lib/parser";
import { formatLong, relativeLabel } from "../lib/dates";
import { TaskBadge, blockLabel } from "../lib/icons";
import { AssistantIllustration } from "../components/Illustrations";
import { uid } from "../lib/storage";
import { cn } from "../utils/cn";

interface Proposal {
  date: string;
  items: ParsedItem[];
  status: "pending" | "added";
}

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  proposal?: Proposal;
}

const SUGGESTIONS: { title: string; subtitle: string; Icon: LucideIcon; prompt: string }[] = [
  {
    title: "Organiser une journée de travail équilibrée",
    subtitle: "Concentration, pauses et sport",
    Icon: Briefcase,
    prompt:
      "Ce matin café à 8h30, session de travail à 9h, pause déjeuner à 12h30, répondre aux mails à 14h, sport à 18h30, lecture le soir",
  },
  {
    title: "Préparer une soirée calme",
    subtitle: "Dîner, lecture et coucher tôt",
    Icon: MoonStar,
    prompt: "Ce soir préparer le dîner à 19h, dîner à 20h, lecture à 21h, dormir à 22h30",
  },
  {
    title: "Planifier mon dimanche",
    subtitle: "Un rythme doux, sans pression",
    Icon: Sunrise,
    prompt:
      "Dimanche matin petit-déjeuner tranquille, courses à 11h, après-midi balade à 15h, temps libre, soir préparer la semaine",
  },
];

export default function Assistant() {
  const { today, setTab, setSelectedDate, addTasks, pushToast, removeTasks } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const send = (raw: string) => {
    const value = raw.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    const plan = parsePlan(value, today, new Date().getHours());
    const rel = relativeLabel(plan.date, today);
    const dateText = rel ? `${rel.toLowerCase()} (${formatLong(plan.date).toLowerCase()})` : formatLong(plan.date).toLowerCase();
    const reply: Message =
      plan.items.length === 0
        ? {
            id: uid(),
            role: "assistant",
            text: "Je n'ai pas repéré de tâche précise. Essayez une phrase comme : « Demain matin sport à 8h, après-midi courses à 15h30, soir lecture ».",
          }
        : {
            id: uid(),
            role: "assistant",
            text: `J'ai repéré ${plan.items.length} tâche${plan.items.length > 1 ? "s" : ""} pour ${dateText}. Vérifiez la proposition, retirez ce que vous ne souhaitez pas, puis validez.`,
            proposal: { date: plan.date, items: plan.items, status: "pending" },
          };
    setMessages((m) => [...m, { id: uid(), role: "user", text: value }, reply]);
    setText("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  const removeItem = (msgId: string, key: string) => {
    setMessages((ms) =>
      ms.map((m) =>
        m.id === msgId && m.proposal
          ? { ...m, proposal: { ...m.proposal, items: m.proposal.items.filter((i) => i.key !== key) } }
          : m,
      ),
    );
  };

  const confirm = (msg: Message) => {
    const p = msg.proposal;
    if (!p || p.items.length === 0) return;
    const created = addTasks(
      p.items.map((i) => ({ title: i.title, block: i.block, time: i.time, note: i.note, icon: i.icon, color: i.color })),
      p.date,
    );
    const ids = created.map((c) => c.id);
    setMessages((ms) => ms.map((m) => (m.id === msg.id && m.proposal ? { ...m, proposal: { ...m.proposal, status: "added" } } : m)));
    setSelectedDate(p.date);
    setTab("agenda");
    pushToast(`${created.length} tâche${created.length > 1 ? "s ajoutées" : " ajoutée"} à votre agenda`, {
      label: "Annuler",
      run: () => {
        removeTasks(ids);
        setMessages((ms) => ms.map((m) => (m.id === msg.id && m.proposal ? { ...m, proposal: { ...m.proposal, status: "pending" } } : m)));
      },
    });
  };

  const empty = messages.length === 0;

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 no-scrollbar">
        <header className="flex items-start justify-between pt-[max(1rem,env(safe-area-inset-top))]">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight">Salut !</h1>
            <p className="mt-0.5 text-[17px] text-muted">Qu'as-tu prévu pour la journée ?</p>
          </div>
          {!empty && (
            <button
              type="button"
              onClick={() => setMessages([])}
              aria-label="Nouvelle conversation"
              title="Nouvelle conversation"
              className="mt-1 grid h-11 w-11 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink"
            >
              <RotateCcw className="h-[18px] w-[18px]" strokeWidth={1.8} />
            </button>
          )}
        </header>

        <div className="mt-4 flex gap-3 rounded-2xl border border-line bg-surface p-3.5">
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <Info className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </span>
          <p className="text-[13px] leading-relaxed text-muted">
            <span className="font-semibold text-ink">Assistant cloud en V1.1.</span> L'analyse intelligente locale est déjà
            fonctionnelle : elle comprend les horaires, les moments de la journée et « demain », sans quitter votre appareil.
          </p>
        </div>

        {empty && (
          <div className="anim-rise">
            <div className="flex justify-center pt-4">
              <AssistantIllustration />
            </div>
            <p className="mb-2 mt-1 px-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Suggestions</p>
            <div className="space-y-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => send(s.prompt)}
                  className="flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left transition-colors hover:border-accent"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
                    <s.Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold leading-snug">{s.title}</span>
                    <span className="mt-0.5 block text-xs text-muted">{s.subtitle}</span>
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-4 px-1 text-xs leading-relaxed text-muted">
              Exemple : « Demain matin sport à 8h et répondre aux mails, après-midi faire les courses à 15h30, soir lecture et préparer le dîner ».
            </p>
          </div>
        )}

        {!empty && (
          <div className="mt-5 space-y-4">
            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="anim-rise flex justify-end">
                  <p className="max-w-[86%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[14.5px] leading-snug text-on-accent">
                    {m.text}
                  </p>
                </div>
              ) : (
                <div key={m.id} className="anim-rise flex items-start gap-2.5">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Sparkles className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] leading-relaxed">{m.text}</p>
                    {m.proposal && (
                      <ProposalCard
                        proposal={m.proposal}
                        today={today}
                        onRemove={(key) => removeItem(m.id, key)}
                        onConfirm={() => confirm(m)}
                        onView={() => {
                          setSelectedDate(m.proposal!.date);
                          setTab("agenda");
                        }}
                      />
                    )}
                  </div>
                </div>
              ),
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="shrink-0 border-t border-line bg-bg px-4 py-3">
        <div className="flex items-end gap-2 rounded-3xl border border-line bg-surface py-1.5 pl-4 pr-1.5 focus-within:border-accent">
          <label htmlFor="ai-input" className="sr-only">
            Raconte-moi tes projets
          </label>
          <textarea
            id="ai-input"
            ref={inputRef}
            value={text}
            rows={1}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(text);
              }
            }}
            placeholder="Raconte-moi tes projets…"
            maxLength={600}
            className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[15px] leading-snug outline-none"
          />
          <button
            type="submit"
            aria-label="Envoyer"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent text-on-accent hover:brightness-105 active:brightness-95"
          >
            <ArrowUp className="h-5 w-5" strokeWidth={2.3} />
          </button>
        </div>
      </form>
    </div>
  );
}

function ProposalCard({
  proposal,
  today,
  onRemove,
  onConfirm,
  onView,
}: {
  proposal: Proposal;
  today: string;
  onRemove: (key: string) => void;
  onConfirm: () => void;
  onView: () => void;
}) {
  const rel = relativeLabel(proposal.date, today);
  const added = proposal.status === "added";
  const n = proposal.items.length;
  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5">
        <CalendarDays className="h-4 w-4 text-accent" strokeWidth={1.9} />
        <p className="min-w-0 flex-1 truncate text-[13px] font-semibold">
          {rel ? `${rel} · ` : ""}
          <span className={cn(rel && "font-medium text-muted")}>{formatLong(proposal.date)}</span>
        </p>
      </div>
      {n === 0 ? (
        <p className="px-4 py-5 text-center text-sm text-muted">Toutes les tâches ont été retirées.</p>
      ) : (
        <ul className="divide-y divide-line">
          {proposal.items.map((it) => (
            <li key={it.key} className="flex items-center gap-3 py-2 pl-3.5 pr-1">
              <TaskBadge icon={it.icon} color={it.color} size={36} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{it.title}</p>
                <p className="text-xs text-muted">
                  {blockLabel(it.block)}
                  {it.time ? ` · ${it.time}` : ""}
                </p>
              </div>
              {!added && (
                <button
                  type="button"
                  onClick={() => onRemove(it.key)}
                  aria-label={`Retirer ${it.title}`}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted hover:bg-surface2 hover:text-ink"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-line p-2.5">
        {added ? (
          <div className="flex items-center justify-between pl-1.5">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">
              <Check className="h-4 w-4" strokeWidth={2.6} />
              Ajoutées à votre agenda
            </span>
            <button type="button" onClick={onView} className="h-10 rounded-xl px-3 text-[13px] font-semibold text-accent hover:bg-accent-soft">
              Voir l'agenda
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConfirm}
            disabled={n === 0}
            className="h-12 w-full rounded-xl bg-accent text-[14.5px] font-semibold text-on-accent hover:brightness-105 disabled:bg-surface2 disabled:text-muted"
          >
            {n === 0 ? "Aucune tâche à ajouter" : `Ajouter ${n} tâche${n > 1 ? "s" : ""} à mon agenda`}
          </button>
        )}
      </div>
    </div>
  );
}
