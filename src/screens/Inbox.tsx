import { useRef, useState, type FormEvent } from "react";
import { CalendarArrowDown, Plus, Trash2 } from "lucide-react";
import { useApp } from "../store";
import { BLOCKS } from "../lib/icons";
import { EmptyInboxIllustration } from "../components/Illustrations";
import { Sheet } from "../components/ui";
import type { InboxItem } from "../lib/types";
import { cn } from "../utils/cn";

export default function Inbox() {
  const { inbox, addInbox, updateInbox, removeInbox, sendInbox } = useApp();
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [tomorrowFor, setTomorrowFor] = useState<InboxItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      inputRef.current?.focus();
      return;
    }
    addInbox(text);
    setText("");
    inputRef.current?.focus();
  };

  const startEdit = (item: InboxItem) => {
    setEditingId(item.id);
    setEditText(item.title);
  };

  const commitEdit = () => {
    if (editingId) {
      if (editText.trim()) updateInbox(editingId, editText);
      setEditingId(null);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <header className="shrink-0 px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[26px] font-bold tracking-tight">Boîte</h1>
          <span className="text-[13px] font-medium tabular-nums text-muted">
            {inbox.length === 0 ? "Aucun élément" : `${inbox.length} élément${inbox.length > 1 ? "s" : ""} en attente`}
          </span>
        </div>
        <form onSubmit={submit} className="mt-3 flex items-center gap-2">
          <label htmlFor="inbox-input" className="sr-only">
            Noter une tâche ou une idée
          </label>
          <input
            id="inbox-input"
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Noter une tâche ou une idée…"
            autoComplete="off"
            enterKeyHint="done"
            maxLength={160}
            className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 text-[15px] outline-none transition-colors focus:border-accent"
          />
          <button
            type="submit"
            aria-label="Ajouter à la boîte"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-on-accent hover:brightness-105 active:brightness-95"
          >
            <Plus className="h-5 w-5" strokeWidth={2.2} />
          </button>
        </form>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 no-scrollbar">
        {inbox.length === 0 ? (
          <div className="anim-rise flex flex-col items-center px-6 pt-10 text-center">
            <EmptyInboxIllustration />
            <p className="mt-3 text-[17px] font-semibold tracking-tight">Votre boîte est vide.</p>
            <p className="mt-1 max-w-[270px] text-sm leading-relaxed text-muted">
              Notez ici tout ce que vous ne voulez pas oublier.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {inbox.map((item) => {
              const editing = editingId === item.id;
              return (
                <li key={item.id} className="anim-rise rounded-2xl border border-line bg-surface p-3">
                  {editing ? (
                    <input
                      autoFocus
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onBlur={commitEdit}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitEdit();
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      maxLength={160}
                      aria-label="Modifier le texte"
                      className="h-11 w-full rounded-xl border border-accent bg-bg px-3 text-[15px] outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      aria-label={`Modifier : ${item.title}`}
                      className="block min-h-[44px] w-full rounded-xl px-1 text-left text-[15px] font-medium leading-snug hover:bg-surface2/60"
                    >
                      <span className="line-clamp-3 break-words">{item.title}</span>
                    </button>
                  )}

                  <div className="mt-2 flex items-center gap-1.5">
                    {BLOCKS.map(({ id, label, Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => sendInbox(item.id, id, 0)}
                        aria-label={`Envoyer à aujourd'hui, ${label.toLowerCase()}`}
                        className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-xl bg-accent-soft px-1 text-[12px] font-semibold text-accent hover:brightness-95 active:brightness-90"
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
                        <span className="truncate">{label}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setTomorrowFor(item)}
                      aria-label="Planifier pour demain"
                      title="Planifier pour demain"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface2 hover:text-ink"
                    >
                      <CalendarArrowDown className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeInbox(item.id)}
                      aria-label="Supprimer"
                      title="Supprimer"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {inbox.length > 0 && (
          <p className="mt-4 px-2 text-center text-xs leading-relaxed text-muted">
            Touchez un moment pour envoyer l'élément à aujourd'hui, ou utilisez l'icône calendrier pour demain.
          </p>
        )}
      </div>

      <Sheet open={!!tomorrowFor} onClose={() => setTomorrowFor(null)} title="Planifier pour demain">
        {tomorrowFor && (
          <div className="pt-1">
            <p className="mb-4 line-clamp-2 text-sm text-muted">« {tomorrowFor.title} »</p>
            <div className="space-y-2">
              {BLOCKS.map(({ id, label, hint, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    sendInbox(tomorrowFor.id, id, 1);
                    setTomorrowFor(null);
                  }}
                  className={cn(
                    "flex min-h-[60px] w-full items-center gap-3 rounded-2xl border border-line bg-bg px-4 text-left hover:border-accent",
                  )}
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold">Demain · {label}</span>
                    <span className="block text-xs text-muted">{hint}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
