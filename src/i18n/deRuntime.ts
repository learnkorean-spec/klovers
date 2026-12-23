// German ("de") is a display language only, like Bahasa (23 Dec 2026).
// One flat table, English text -> German text (de.json), loaded only when a
// visitor picks German. Anything not in the table stays in English.

let dict: Record<string, string> = {};
let active = false;

export const setGermanActive = (on: boolean) => {
  active = on;
};

export const loadGerman = async () => {
  dict = (await import("./de.json")).default as Record<string, string>;
};

/** German for an English UI string; returns the value unchanged otherwise. */
export function de<T>(value: T): T {
  if (!active || typeof value !== "string") return value;
  return (dict[value] ?? value) as T;
}

/** Template version: the table key is the English text with {0}, {1}, ... */
export function deT(parts: TemplateStringsArray, ...vals: unknown[]): string {
  const key = parts.reduce((s, p, i) => s + (i ? `{${i - 1}}` : "") + p, "");
  return de(key).replace(/\{(\d+)\}/g, (_, i) => String(vals[Number(i)]));
}

/** Walk a translations.ts value (string, list or object) into German. */
export function deDeep(value: any): any {
  if (!active) return value;
  if (typeof value === "string") return de(value);
  if (Array.isArray(value)) return value.map(deDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deDeep(v)]));
  }
  return value;
}
