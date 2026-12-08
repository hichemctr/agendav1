import { cn } from "../utils/cn";

/** Marque de l'application : trois blocs, comme les trois temps de la journée */
export function BrandMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="1" y="1" width="46" height="46" rx="14" className="fill-accent" />
      <rect x="11" y="12" width="26" height="5.5" rx="2.75" className="fill-on-accent" opacity="0.95" />
      <rect x="11" y="21.25" width="18" height="5.5" rx="2.75" className="fill-on-accent" opacity="0.7" />
      <rect x="11" y="30.5" width="22" height="5.5" rx="2.75" className="fill-on-accent" opacity="0.45" />
    </svg>
  );
}

/** Journée vide : horizon, soleil discret et page vierge */
export function EmptyDayIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" fill="none" className={cn("h-36 w-48", className)} aria-hidden="true">
      <circle cx="100" cy="76" r="62" className="fill-accent-soft" />
      <circle cx="138" cy="40" r="11" className="fill-accent" opacity="0.85" />
      <rect x="52" y="48" width="96" height="78" rx="14" className="fill-surface stroke-line" strokeWidth="2" />
      <path d="M52 70h96" className="stroke-line" strokeWidth="2" />
      <rect x="72" y="38" width="5" height="18" rx="2.5" className="fill-muted" opacity="0.6" />
      <rect x="123" y="38" width="5" height="18" rx="2.5" className="fill-muted" opacity="0.6" />
      <rect x="68" y="84" width="46" height="6" rx="3" className="fill-line" />
      <rect x="68" y="98" width="64" height="6" rx="3" className="fill-line" opacity="0.7" />
      <rect x="68" y="112" width="30" height="6" rx="3" className="fill-line" opacity="0.45" />
      <path d="M20 132h160" className="stroke-line" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Boîte vide : plateau ouvert et petites idées en suspens */
export function EmptyInboxIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 150" fill="none" className={cn("h-36 w-48", className)} aria-hidden="true">
      <circle cx="100" cy="80" r="60" className="fill-accent-soft" />
      <path
        d="M44 88l14-30a8 8 0 0 1 7-4h70a8 8 0 0 1 7 4l14 30"
        className="fill-surface stroke-line"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M44 88h35a6 6 0 0 1 6 6 15 15 0 0 0 30 0 6 6 0 0 1 6-6h35v26a10 10 0 0 1-10 10H54a10 10 0 0 1-10-10V88z"
        className="fill-surface stroke-line"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="78" cy="38" r="4" className="fill-accent" opacity="0.8" />
      <circle cx="104" cy="28" r="3" className="fill-muted" opacity="0.5" />
      <circle cx="128" cy="40" r="5" className="fill-accent" opacity="0.5" />
      <path d="M92 76h16" className="stroke-line" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Assistant : bulles de conversation et étincelle */
export function AssistantIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 120" fill="none" className={cn("h-28 w-44", className)} aria-hidden="true">
      <rect x="22" y="22" width="104" height="44" rx="16" className="fill-surface stroke-line" strokeWidth="2" />
      <rect x="38" y="36" width="52" height="6" rx="3" className="fill-line" />
      <rect x="38" y="48" width="34" height="6" rx="3" className="fill-line" opacity="0.6" />
      <rect x="84" y="62" width="94" height="40" rx="16" className="fill-accent" />
      <rect x="100" y="76" width="46" height="6" rx="3" className="fill-on-accent" opacity="0.9" />
      <rect x="100" y="87" width="28" height="5" rx="2.5" className="fill-on-accent" opacity="0.6" />
      <path d="M154 18l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" className="fill-accent" opacity="0.85" />
    </svg>
  );
}
