export interface AccentDef {
  id: string;
  name: string;
  light: string;
  dark: string;
}

export const ACCENTS: AccentDef[] = [
  { id: "sage", name: "Sauge", light: "#3f7a64", dark: "#7bc4a6" },
  { id: "indigo", name: "Indigo", light: "#4a62a8", dark: "#92a7ea" },
  { id: "clay", name: "Argile", light: "#b65d40", dark: "#e79c7f" },
  { id: "ochre", name: "Ocre", light: "#98691a", dark: "#e0b25e" },
  { id: "plum", name: "Prune", light: "#8250a0", dark: "#c79fdf" },
  { id: "ocean", name: "Océan", light: "#2f76a6", dark: "#80b9e2" },
];

export function getAccent(id: string): AccentDef {
  return ACCENTS.find((a) => a.id === id) ?? ACCENTS[0];
}
