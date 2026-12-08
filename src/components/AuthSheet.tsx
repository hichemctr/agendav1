import { useState, type FormEvent } from "react";
import { Eye, EyeOff, LogOut, Mail, Lock, Trash2, UserRound, CheckCircle2 } from "lucide-react";
import { Sheet, ConfirmDialog, FieldLabel, inputClass } from "./ui";
import { useApp } from "../store";
import { cn } from "../utils/cn";

export function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.94H1.28v3.09A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.29 14.3A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.3V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.09C6.23 6.86 8.88 4.75 12 4.75z" />
    </svg>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function AuthSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, signIn, signOut, resetAll, pushToast } = useApp();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [info, setInfo] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const reset = () => {
    setEmail("");
    setPassword("");
    setErrors({});
    setInfo("");
    setShowPwd(false);
  };

  const close = () => {
    onClose();
    reset();
    setMode("login");
  };

  const validate = (needPassword: boolean) => {
    const e: { email?: string; password?: string } = {};
    if (!email.trim()) e.email = "Saisissez votre adresse email.";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Le format de l'adresse email est invalide.";
    if (needPassword) {
      if (!password) e.password = "Saisissez un mot de passe.";
      else if (password.length < 6) e.password = "6 caractères minimum.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    setInfo("");
    if (!validate(true)) return;
    const mail = email.trim().toLowerCase();
    const name = mail.split("@")[0].replace(/[._-]+/g, " ");
    signIn({ provider: "email", email: mail, name: name.charAt(0).toUpperCase() + name.slice(1) });
    pushToast(mode === "login" ? "Connexion simulée réussie" : "Compte simulé créé");
    reset();
  };

  const forgot = () => {
    setInfo("");
    if (!validate(false)) return;
    setInfo(`Simulation : un lien de réinitialisation serait envoyé à ${email.trim()}.`);
  };

  const google = () => {
    signIn({ provider: "google", email: "utilisateur@gmail.com", name: "Utilisateur Google" });
    pushToast("Connexion Google simulée réussie");
    reset();
  };

  const toggleMode = (m: "login" | "signup") => {
    setMode(m);
    setErrors({});
    setInfo("");
  };

  return (
    <>
      <Sheet open={open} onClose={close} title={user.isLoggedIn ? "Mon compte" : mode === "login" ? "Connexion" : "Inscription"} full={!user.isLoggedIn}>
        {user.isLoggedIn ? (
          <div className="pt-2">
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-bg p-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent">
                {user.provider === "google" ? <GoogleLogo className="h-6 w-6" /> : <UserRound className="h-6 w-6" strokeWidth={1.7} />}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold">{user.name || "Utilisateur"}</p>
                <p className="truncate text-sm text-muted">{user.email}</p>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted">
              <CheckCircle2 className="mt-px h-4 w-4 shrink-0 text-accent" />
              Connexion simulée en local. Vos données restent sur cet appareil jusqu'au branchement du serveur cloud.
            </p>
            <button
              type="button"
              onClick={() => {
                signOut();
                pushToast("Vous êtes déconnecté");
                close();
              }}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-bg text-[15px] font-semibold hover:bg-surface2"
            >
              <LogOut className="h-[18px] w-[18px]" strokeWidth={1.9} />
              Se déconnecter
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-danger-solid text-[15px] font-semibold text-white hover:brightness-110"
            >
              <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.9} />
              Supprimer mon compte et mes données
            </button>
          </div>
        ) : (
          <div className="pt-2">
            <button
              type="button"
              onClick={google}
              className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-line bg-white text-[15px] font-semibold text-[#1f1f1f] hover:brightness-95"
            >
              <GoogleLogo className="h-5 w-5" />
              Continuer avec Google
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-muted">
              <div className="h-px flex-1 bg-line" />
              ou
              <div className="h-px flex-1 bg-line" />
            </div>

            <div className="mb-4 flex rounded-2xl bg-surface2 p-1" role="tablist">
              {(["login", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => toggleMode(m)}
                  className={cn(
                    "h-11 flex-1 rounded-xl text-sm font-medium transition-colors",
                    mode === m ? "bg-surface text-ink shadow-sm ring-1 ring-line" : "text-muted",
                  )}
                >
                  {m === "login" ? "Connexion" : "Inscription"}
                </button>
              ))}
            </div>

            <form onSubmit={submit} noValidate>
              <FieldLabel htmlFor="auth-email">Adresse email</FieldLabel>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" strokeWidth={1.7} />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  placeholder="vous@exemple.fr"
                  aria-invalid={!!errors.email}
                  className={cn(inputClass, "pl-11", errors.email && "border-danger")}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs font-medium text-danger">{errors.email}</p>}

              <div className="mt-3">
                <FieldLabel htmlFor="auth-password">Mot de passe</FieldLabel>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" strokeWidth={1.7} />
                  <input
                    id="auth-password"
                    type={showPwd ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    placeholder="6 caractères minimum"
                    aria-invalid={!!errors.password}
                    className={cn(inputClass, "pl-11 pr-12", errors.password && "border-danger")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    aria-label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
                  >
                    {showPwd ? <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.8} /> : <Eye className="h-[18px] w-[18px]" strokeWidth={1.8} />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs font-medium text-danger">{errors.password}</p>}
              </div>

              {mode === "login" && (
                <button type="button" onClick={forgot} className="mt-1 h-11 text-sm font-medium text-accent">
                  Mot de passe oublié ?
                </button>
              )}
              {info && <p className="anim-fade mb-2 rounded-xl bg-accent-soft px-3 py-2 text-[13px] leading-snug text-ink">{info}</p>}

              <button
                type="submit"
                className={cn("h-12 w-full rounded-2xl bg-accent text-[15px] font-semibold text-on-accent hover:brightness-105", mode === "signup" && "mt-4")}
              >
                {mode === "login" ? "Se connecter" : "Créer mon compte"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => {
                pushToast("Mode local conservé : vos données restent sur cet appareil");
                close();
              }}
              className="mt-2 h-12 w-full rounded-2xl text-[15px] font-semibold text-muted hover:bg-surface2 hover:text-ink"
            >
              Continuer sans compte (Mode local)
            </button>

            <p className="mt-4 text-center text-xs leading-relaxed text-muted">
              La connexion est actuellement simulée en local, avant le branchement du serveur cloud. Aucune donnée n'est envoyée.
            </p>
          </div>
        )}
      </Sheet>

      <ConfirmDialog
        open={confirmDelete}
        danger
        title="Supprimer votre compte ?"
        message="Votre session sera fermée et toutes vos données locales (tâches, boîte, routines, préférences) seront définitivement effacées. Cette action est irréversible."
        confirmLabel="Tout supprimer"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          close();
          resetAll();
          pushToast("Compte et données supprimés");
        }}
      />
    </>
  );
}
