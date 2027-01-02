/**
 * A browser that forbids storage (old Safari private windows, some company
 * policies) throws on the first touch of localStorage. The generated Supabase
 * client reads it bare while its file loads, so on such a browser /world did
 * not open at all. This swaps in a memory copy that lasts for the visit.
 *
 * It must be the FIRST import of main.tsx: imports run in order, before any of
 * main.tsx's own code.
 */
export function memoryStorage(): Storage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    clear: () => m.clear(),
    getItem: (k) => m.get(String(k)) ?? null,
    key: (i) => [...m.keys()][i] ?? null,
    removeItem: (k) => void m.delete(String(k)),
    setItem: (k, v) => void m.set(String(k), String(v)),
  };
}

export function ensureStorage(name: "localStorage" | "sessionStorage", w: Window = window): boolean {
  try {
    w[name].getItem("klovers-probe");
    return true;
  } catch {
    try {
      Object.defineProperty(w, name, { value: memoryStorage(), configurable: true });
    } catch {
      /* cannot be replaced either: each caller's own guard is all there is */
    }
    return false;
  }
}

if (typeof window !== "undefined") {
  ensureStorage("localStorage");
  ensureStorage("sessionStorage");
}
