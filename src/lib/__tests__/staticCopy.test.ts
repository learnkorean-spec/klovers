import { beforeEach, describe, expect, it, vi } from "vitest";

const page = (text: string) => { document.body.innerHTML = `<div id="root"><div id="article-prerendered" lang="ar" dir="rtl"><h1>T</h1><p>${text}</p></div></div>`; };

describe("the article text that came in the HTML", () => {
  beforeEach(() => { vi.resetModules(); window.history.pushState({}, "", "/blog/a/"); });
  it("is kept for the landing address only", async () => {
    page("x".repeat(700));
    const m = await import("../staticCopy");
    m.keepStaticCopy();
    expect(m.staticCopyFor("/blog/a")).toMatchObject({ lang: "ar", dir: "rtl" });
    expect(m.staticCopyFor("/blog/b")).toBeNull();
  });
  it("ignores a stub", async () => {
    page("short");
    const m = await import("../staticCopy");
    m.keepStaticCopy();
    expect(m.staticCopyFor("/blog/a")).toBeNull();
  });
});
