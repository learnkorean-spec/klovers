import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installChunkReload, refetchFailedScripts } from "../chunk-reload";

const entry = (path: string, responseStatus: number) => ({ name: `${location.origin}${path}`, responseStatus });

describe("chunk reload", () => {
  const fetchMock = vi.fn(() => Promise.resolve(new Response("")));
  beforeEach(() => {
    sessionStorage.clear();
    fetchMock.mockClear();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([
      entry("/assets/sun-DKnXUPrG.js", 404), entry("/assets/card-DDQIBIXE.js", 200), entry("/api/x.js", 404),
      { name: "https://other.example/assets/a.js", responseStatus: 404 },
    ] as unknown as PerformanceEntryList);
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it("asks again, past the browser cache, only for our own failed scripts", async () => {
    await refetchFailedScripts();
    expect(fetchMock.mock.calls).toEqual([[`${location.origin}/assets/sun-DKnXUPrG.js`, { cache: "reload" }]]);
  });

  it("handles the first failure and lets the second through instead of looping", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const off = installChunkReload();
    const fire = () => { const e = new Event("vite:preloadError", { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
    expect(fire()).toBe(true);
    expect(fire()).toBe(false);
    off();
  });
});
