import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import CardClosedNotice from "@/components/CardClosedNotice";
import { isCardClosed } from "@/lib/cardClosed";

let language = "en";
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language }) }));

describe("card payments paused", () => {
  afterEach(cleanup);
  it.each([["en", /Nothing was charged/], ["ar", /لم يُخصم أي مبلغ/], ["id", /Tidak ada biaya/]])("tells a %s reader what to do", (lang, text) => {
    language = lang as string;
    render(<CardClosedNotice />);
    expect(screen.getByRole("alert").textContent).toMatch(text as RegExp);
    expect(screen.getByRole("link").getAttribute("href")).toContain("https://wa.me/");
  });
  it("recognises the reply of the edge function, and nothing else", async () => {
    const reply = (error: string) => ({ context: new Response(JSON.stringify({ error }), { status: 503 }) });
    expect(await isCardClosed(null, reply("card_closed"))).toBe(true);
    expect(await isCardClosed(null, reply("unavailable"))).toBe(false);
    expect(await isCardClosed(null, new Error("network"))).toBe(false);
    expect(await isCardClosed({ url: "https://x" }, null)).toBe(false);
  });
});
