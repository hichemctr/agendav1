import type { Block, TaskDraft } from "./types";
import { addDaysKey, cap, fromKey, pad } from "./dates";
import { defaultColorFor } from "./icons";

/* ------------------------------------------------------------------ */
/* Dictionnaire de mots-clés -> icône (ordre = priorité)               */
/* ------------------------------------------------------------------ */

const ICON_RULES: [string, RegExp][] = [
  ["pause", /pause|\bcafe\b|\bthe\b|\bbreak\b|temps libre|detente/],
  ["mail", /e-?mail|courriel|repondre|message|newsletter/],
  ["phone", /appel|telephon|rappeler|visio|\bphone\b/],
  ["shopping", /course|supermarche|magasin|epicerie|acheter|shopping|boulangerie|\bachat/],
  ["meal", /dejeuner|diner|manger|repas|petit[- ]?dej|cuisin|restaurant|souper|gouter|brunch/],
  ["sport", /sport|courir|\bcourse a pied|jogging|muscu|\bgym\b|fitness|yoga|natation|nager|\bvelo\b|footing|entrainement|\bmarche\b|randonn|balade|piscine|pilates|running/],
  ["read", /\blire\b|lecture|livre|roman|article|bouquin/],
  ["sleep", /dorm|sommeil|repos|coucher|sieste|reposer|relax|calme/],
  ["finance", /banque|budget|factur|impot|paiement|payer|argent|loyer|finance|depense/],
  ["study", /etud|\bcours\b|reviser|\bexam|devoir|apprendre|ecole|universite|formation|langue|diplome/],
  ["health", /medecin|docteur|dentiste|sante|pharmacie|kine|medicament|vaccin|analyse|infirm|ordonnance|hopital/],
  ["transport", /voiture|garage|\btrain\b|avion|\bbus\b|metro|trajet|conduire|essence|aeroport|taxi|covoit|transport/],
  ["music", /musique|casque|podcast|concert|piano|guitare|chant|ecouter|playlist/],
  ["cleaning", /menage|nettoy|ranger|lessive|vaisselle|aspirateur|repassage|laver|poubelle|rangement/],
  ["home", /maison|appartement|jardin|bricol|\breparer|demenag|plantes|domicile/],
  ["work", /travail|reunion|projet|bureau|boulot|presentation|rapport|client|dossier|deadline|\btaf\b/],
  ["appointment", /rendez-vous|\brdv\b|anniversaire|agenda|evenement|rencontre|sortie|cinema|spectacle|soiree/],
  ["goal", /objectif|priorit|bilan|semaine|habitude|planifier|organiser|preparer/],
];

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .toLowerCase();
}

export function guessIcon(title: string): string {
  const n = normalize(title);
  for (const [icon, re] of ICON_RULES) {
    if (re.test(n)) return icon;
  }
  return "goal";
}

/* ------------------------------------------------------------------ */
/* Découpage de phrase libre                                           */
/* ------------------------------------------------------------------ */

interface Work {
  orig: string;
  norm: string;
}

function extract(w: Work, re: RegExp): RegExpExecArray | null {
  const m = re.exec(w.norm);
  if (!m) return null;
  const s = m.index;
  const e = s + m[0].length;
  w.orig = w.orig.slice(0, s) + " " + w.orig.slice(e);
  w.norm = w.norm.slice(0, s) + " " + w.norm.slice(e);
  return m;
}

function makeWork(text: string): Work {
  const orig = text.normalize("NFC");
  return { orig, norm: normalize(orig) };
}

const WEEKDAYS: Record<string, number> = {
  dimanche: 0,
  lundi: 1,
  mardi: 2,
  mercredi: 3,
  jeudi: 4,
  vendredi: 5,
  samedi: 6,
};

export interface ParsedItem extends TaskDraft {
  key: string;
}

export interface ParsedPlan {
  date: string;
  items: ParsedItem[];
}

function detectDate(w: Work, todayKeyStr: string): string {
  if (extract(w, /apres[- ]demain/)) return addDaysKey(todayKeyStr, 2);
  if (extract(w, /(?:^|[^a-z])demain(?![a-z])/)) return addDaysKey(todayKeyStr, 1);
  if (extract(w, /aujourd'?\s?hui/)) return todayKeyStr;
  const m = extract(w, /(?:^|[^a-z])(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(\s+prochain)?(?![a-z])/);
  if (m) {
    const idx = WEEKDAYS[m[1]];
    const todayDow = fromKey(todayKeyStr).getDay();
    let diff = (idx - todayDow + 7) % 7;
    if (diff === 0 && m[2]) diff = 7;
    return addDaysKey(todayKeyStr, diff);
  }
  return todayKeyStr;
}

const LEAD_FILLER =
  /^(?:(?:et|puis|ensuite|donc|alors|aussi|enfin|d'abord|apres|je dois|je veux|je vais|je voudrais|je devrais|j'aimerais|il faut|il faudrait|n'oublie pas de|penser a|pense a|prevoir de|prevoir|a|au|aux|de|du|des|le|la|les|un|une|ce|cet|cette|vers|pour|en|sur|dans|mon|ma|mes)\s+|[ld]'|[\s:\-–—,.'"!?])+/i;
const TRAIL_FILLER =
  /(?:\s+(?:et|puis|ensuite|a|au|aux|de|du|des|le|la|les|l'|d'|un|une|ce|cet|cette|vers|pour|en|sur|dans|vers)|[\s:\-–—,.'"!?])+$/i;

function cleanTitle(w: Work): string {
  // on retire les mots de liaison sur la version normalisée pour trouver les bornes,
  // puis on applique les mêmes bornes à la version avec accents.
  let { orig, norm } = w;
  const lead = LEAD_FILLER.exec(norm);
  if (lead && lead[0].length > 0) {
    orig = orig.slice(lead[0].length);
    norm = norm.slice(lead[0].length);
  }
  const trail = TRAIL_FILLER.exec(norm);
  if (trail && trail[0].length > 0) {
    orig = orig.slice(0, orig.length - trail[0].length);
    norm = norm.slice(0, norm.length - trail[0].length);
  }
  const t = orig.replace(/\s+/g, " ").trim();
  return cap(t);
}

function parseTime(w: Work): { time: string; hadBlockHint: boolean } | null {
  // « à midi »
  if (extract(w, /(?:^|\s)(?:a|vers)\s+midi(?![a-z])/)) return { time: "12:00", hadBlockHint: false };
  const m = extract(w, /(?:(?:^|\s)(?:a|vers|des|pour)\s+|(?:^|\s))(\d{1,2})\s*(?:heures?|h|:)\s*(\d{2})?(?![a-z0-9])/);
  if (!m) return null;
  const h = parseInt(m[1], 10);
  const min = m[2] ? parseInt(m[2], 10) : 0;
  if (h > 23 || min > 59) return null;
  return { time: `${pad(h)}:${pad(min)}`, hadBlockHint: false };
}

function blockFromHour(h: number): Block {
  if (h < 12) return "morning";
  if (h < 18) return "afternoon";
  return "evening";
}

function detectExplicitBlock(w: Work): Block | null {
  let found: Block | null = null;
  // suppression des marqueurs stricts
  if (extract(w, /apres[- ]?midi|(?:^|[^a-z])aprem(?![a-z])/)) found = "afternoon";
  if (extract(w, /(?:^|[^a-z])midi(?![a-z])/)) found = found ?? "afternoon";
  if (extract(w, /(?:^|[^a-z])matin(?![a-z])/)) found = found ?? "morning";
  if (extract(w, /(?:^|[^a-z])soir(?![a-z])/)) found = found ?? "evening";
  if (!found) {
    // formes nominales (soirée, matinée) : détectées mais conservées dans le titre
    if (/(?:^|[^a-z])soiree(?![a-z])/.test(w.norm)) found = "evening";
    else if (/(?:^|[^a-z])matinee(?![a-z])/.test(w.norm)) found = "morning";
  }
  return found;
}

function keywordBlock(norm: string): Block | null {
  if (/petit[- ]?dej|\bcafe\b|reveil/.test(norm)) return "morning";
  if (/dejeuner|sieste|gouter/.test(norm)) return "afternoon";
  if (/diner|souper|coucher|dormir|sommeil|soiree/.test(norm)) return "evening";
  return null;
}

export function parsePlan(text: string, today: string, nowHour: number): ParsedPlan {
  const whole = makeWork(text.replace(/\u00a0/g, " "));
  const date = detectDate(whole, today);

  const segments = whole.orig
    .split(/[;\n]+|,|\.\s+|\.$|\s+(?:puis|ensuite|et|&)\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const defaultBlock: Block = date === today ? blockFromHour(nowHour) : "morning";
  let context: Block | null = null;
  const items: ParsedItem[] = [];

  segments.forEach((seg, i) => {
    const w = makeWork(seg);
    const time = parseTime(w);
    const explicit = detectExplicitBlock(w);
    const title = cleanTitle(w);

    let finalTime = time?.time ?? null;
    if (finalTime && explicit && explicit !== "morning") {
      const [hh, mm] = finalTime.split(":").map(Number);
      if (hh >= 1 && hh < 12) finalTime = `${pad(hh + 12)}:${pad(mm)}`;
    }

    let block: Block;
    if (explicit) block = explicit;
    else if (finalTime) block = blockFromHour(parseInt(finalTime.slice(0, 2), 10));
    else if (context) block = context;
    else block = keywordBlock(normalize(title)) ?? defaultBlock;

    context = block;

    if (title.length < 2) return;

    const icon = guessIcon(title);
    items.push({
      key: `${i}-${title}`,
      title,
      block,
      time: finalTime,
      note: "",
      icon,
      color: defaultColorFor(icon),
    });
  });

  return { date, items };
}

