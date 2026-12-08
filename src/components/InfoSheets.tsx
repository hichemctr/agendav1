import { useState, type FormEvent } from "react";
import { CheckCircle2, ChevronDown, Send } from "lucide-react";
import { Sheet, FieldLabel, inputClass } from "./ui";
import { useApp } from "../store";
import { cn } from "../utils/cn";

const FAQ: { q: string; a: string }[] = [
  {
    q: "Quelle différence entre les vues Blocs et Horaires ?",
    a: "La vue Blocs range votre journée en trois temps souples : Matin, Après-midi et Soir, sans pression horaire. La vue Horaires affiche une frise chronologique pour les journées chargées. Vous pouvez basculer à tout moment : ce sont les mêmes tâches, rien n'est perdu.",
  },
  {
    q: "Comment fonctionnent les routines ?",
    a: "Une routine est un ensemble de tâches prêtes à l'emploi. Depuis l'Agenda, touchez « Routines », choisissez-en une puis appliquez-la à la journée affichée. Les tâches déjà présentes ne sont pas dupliquées. Vous pouvez créer et modifier vos routines dans Paramètres > Mes routines.",
  },
  {
    q: "À quoi sert « Reporter à demain » ?",
    a: "Ce bouton apparaît lorsqu'il reste des tâches non terminées sur la journée en cours. Un seul geste les déplace au lendemain en conservant leur moment, leur heure, leur icône et leur couleur. Une notification vous permet d'annuler.",
  },
  {
    q: "Comment fonctionne la Boîte ?",
    a: "La Boîte sert à noter vite ce qui vous passe par la tête, sans choisir de date. Plus tard, envoyez chaque élément vers le matin, l'après-midi ou le soir d'aujourd'hui, ou vers demain.",
  },
  {
    q: "Où sont stockées mes données ?",
    a: "Uniquement sur votre appareil, dans le stockage local. Vous pouvez les exporter en JSON à tout moment depuis les paramètres.",
  },
];

export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pushToast } = useApp();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const close = () => {
    onClose();
    setTimeout(() => {
      setSent(false);
      setError("");
    }, 250);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) {
      setError("Écrivez au moins quelques mots avant d'envoyer.");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Cette adresse email ne semble pas valide.");
      return;
    }
    setError("");
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setSent(true);
      setMessage("");
      setEmail("");
      pushToast("Merci, votre commentaire a bien été envoyé");
    }, 700);
  };

  return (
    <Sheet open={open} onClose={close} title="Aide & commentaires" full>
      <div className="pt-2">
        <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Questions fréquentes</h3>
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-bg">
          {FAQ.map((f, i) => {
            const isOpen = openIdx === i;
            return (
              <li key={f.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex min-h-[52px] w-full items-center gap-3 px-4 py-2 text-left"
                >
                  <span className="flex-1 text-[14.5px] font-semibold leading-snug">{f.q}</span>
                  <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && <p className="anim-fade px-4 pb-4 text-sm leading-relaxed text-muted">{f.a}</p>}
              </li>
            );
          })}
        </ul>

        <h3 className="mb-2 mt-6 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Envoyer un commentaire</h3>
        {sent ? (
          <div className="anim-fade flex flex-col items-center rounded-2xl border border-line bg-bg px-5 py-7 text-center">
            <CheckCircle2 className="h-9 w-9 text-accent" strokeWidth={1.6} />
            <p className="mt-2 text-[15px] font-semibold">Commentaire envoyé</p>
            <p className="mt-1 text-sm text-muted">Merci, chaque retour nous aide à améliorer l'application.</p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-4 h-11 rounded-xl px-4 text-sm font-semibold text-accent hover:bg-accent-soft"
            >
              Écrire un autre message
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <FieldLabel htmlFor="fb-message">Votre message</FieldLabel>
            <textarea
              id="fb-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Une idée, un problème, une suggestion…"
              className="w-full resize-none rounded-2xl border border-line bg-bg px-4 py-3 text-[15px] leading-snug outline-none focus:border-accent"
            />
            <div className="mt-3">
              <FieldLabel htmlFor="fb-email">Email pour vous répondre (facultatif)</FieldLabel>
              <input
                id="fb-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.fr"
                autoComplete="email"
                className={inputClass}
              />
            </div>
            {error && <p className="mt-2 text-xs font-medium text-danger">{error}</p>}
            <button
              type="submit"
              disabled={sending}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-accent text-[15px] font-semibold text-on-accent hover:brightness-105 disabled:opacity-70"
            >
              <Send className="h-[17px] w-[17px]" strokeWidth={2} />
              {sending ? "Envoi…" : "Envoyer"}
            </button>
          </form>
        )}
      </div>
    </Sheet>
  );
}

const POLICY: { title: string; body: string[] }[] = [
  {
    title: "1. Qui sommes-nous",
    body: [
      "Cadence est une application d'organisation quotidienne. Cette politique explique quelles informations l'application manipule, où elles sont conservées et quels sont vos droits.",
    ],
  },
  {
    title: "2. Données stockées sur votre appareil",
    body: [
      "Vos tâches, notes, routines, éléments de la Boîte et préférences (thème, vue par défaut, couleur d'accentuation) sont enregistrés exclusivement dans le stockage local de votre appareil.",
      "Dans la version 1.0, aucune de ces données n'est envoyée vers un serveur. Sans connexion Internet, l'application fonctionne de la même manière.",
    ],
  },
  {
    title: "3. Aucune revente de données",
    body: [
      "Nous ne vendons, ne louons et ne partageons vos données personnelles avec aucun tiers à des fins publicitaires ou commerciales. L'application ne contient ni publicité, ni outil de profilage.",
    ],
  },
  {
    title: "4. Assistant de planification",
    body: [
      "L'analyse de vos phrases par l'assistant est réalisée localement sur votre appareil. Le texte que vous saisissez n'est transmis à aucun service externe dans cette version.",
    ],
  },
  {
    title: "5. Compte et synchronisation (à venir)",
    body: [
      "La connexion proposée dans l'application est actuellement une simulation locale. Lorsque la synchronisation cloud sera disponible, vous serez informé avant toute transmission de données, et votre consentement sera demandé.",
      "Vous pourrez alors utiliser une adresse email ou un compte Google. Seules les informations nécessaires au fonctionnement du compte (identifiant, adresse email) et à la synchronisation de vos données seront traitées.",
    ],
  },
  {
    title: "6. Vos droits et le contrôle de vos données",
    body: [
      "Vous pouvez à tout moment exporter vos données au format JSON, les réinitialiser ou supprimer votre compte et vos données depuis les paramètres. La suppression est définitive et immédiate sur l'appareil.",
    ],
  },
  {
    title: "7. Sécurité",
    body: [
      "Les données restent dans l'espace de stockage protégé de l'application sur votre appareil. Nous vous conseillons de verrouiller votre appareil et d'exporter régulièrement une sauvegarde.",
    ],
  },
  {
    title: "8. Modifications de cette politique",
    body: [
      "Cette politique peut évoluer, notamment avec l'arrivée de la synchronisation cloud. La date de dernière mise à jour est indiquée ci-dessous et vous serez informé de tout changement important.",
      "Dernière mise à jour : version 1.0.0.",
    ],
  },
];

export function PrivacySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Politique de confidentialité" full>
      <div className="space-y-5 pb-4 pt-2">
        {POLICY.map((s) => (
          <section key={s.title}>
            <h3 className="text-[15px] font-semibold tracking-tight">{s.title}</h3>
            {s.body.map((p) => (
              <p key={p} className="mt-1.5 text-sm leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </Sheet>
  );
}
