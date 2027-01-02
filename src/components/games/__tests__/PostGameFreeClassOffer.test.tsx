import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const logGameEvent = vi.fn();
vi.mock("@/lib/leadTracking", () => ({ logGameEvent: (...a: unknown[]) => logGameEvent(...a) }));

let nextClass: string | null = null;
vi.mock("@/components/NextFreeClassTime", () => ({
  useNextFreeClass: () => nextClass,
  freeClassHref: (n: string | null) => (n ? "/trial-booking" : "/free-trial"),
}));

import { PostGameFreeClassOffer, NudgeFreeClassLink } from "@/components/games/PostGameFreeClassOffer";

let ioCallback: ((entries: { isIntersecting: boolean }[]) => void) | null = null;
class FakeIO {
  constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
    ioCallback = cb;
  }
  observe() {}
  disconnect() {}
}

const scrollIntoView = vi.fn();

beforeEach(() => {
  logGameEvent.mockReset();
  nextClass = null;
  scrollIntoView.mockReset();
  ioCallback = null;
  vi.stubGlobal("IntersectionObserver", FakeIO);
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(() => vi.unstubAllGlobals());

const banner = (props: Partial<Parameters<typeof PostGameFreeClassOffer>[0]> = {}) =>
  render(
    <MemoryRouter>
      <PostGameFreeClassOffer gameId="hangul" isAr={false} isId={false} canScroll onDismiss={() => {}} {...props} />
    </MemoryRouter>,
  );

describe("PostGameFreeClassOffer", () => {
  it("says what the button books, in Arabic and English, and links to /free-trial", () => {
    banner({ isAr: true });
    const ar = screen.getByRole("link", { name: "احجز حصتك المجانية" });
    expect(ar.getAttribute("href")).toBe("/free-trial");
    expect(screen.queryByText("حجز مجانًا")).toBeNull();
  });

  it("names the next class and opens the times when one is open", () => {
    nextClass = "Next class: Friday, January 8, 11:00 AM, your time";
    banner();
    expect(screen.getByText(nextClass)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Book my free class" }).getAttribute("href")).toBe("/trial-booking");
  });

  it("still tracks the click as post_game_cta_clicked, with the game and placement", () => {
    banner();
    fireEvent.click(screen.getByRole("link", { name: "Book my free class" }));
    expect(logGameEvent).toHaveBeenCalledWith({
      source_type: "post_game_cta_clicked",
      cta_label: "hangul",
      metadata: { placement: "banner" },
    });
  });

  it("logs one view only when the banner is actually on screen", () => {
    banner();
    expect(logGameEvent).not.toHaveBeenCalled();
    ioCallback!([{ isIntersecting: false }]);
    expect(logGameEvent).not.toHaveBeenCalled();
    ioCallback!([{ isIntersecting: true }]);
    ioCallback!([{ isIntersecting: true }]);
    expect(logGameEvent).toHaveBeenCalledTimes(1);
    expect(logGameEvent).toHaveBeenCalledWith(
      expect.objectContaining({ source_type: "post_game_cta_viewed", cta_label: "hangul" }),
    );
  });

  it("waits for the signup modal to close before scrolling to the offer", () => {
    const { rerender } = banner({ canScroll: false });
    expect(scrollIntoView).not.toHaveBeenCalled();
    rerender(
      <MemoryRouter>
        <PostGameFreeClassOffer gameId="hangul" isAr={false} isId={false} canScroll onDismiss={() => {}} />
      </MemoryRouter>,
    );
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});

describe("NudgeFreeClassLink", () => {
  it("gives the signup modal a free-class way out, tracked as signup_nudge", () => {
    render(
      <MemoryRouter>
        <NudgeFreeClassLink gameId="match" isAr isId={false} />
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "أو احجز حصة مجانية مع معلمة حقيقية" });
    expect(link.getAttribute("href")).toBe("/free-trial");
    fireEvent.click(link);
    expect(logGameEvent).toHaveBeenCalledWith({
      source_type: "post_game_cta_clicked",
      cta_label: "match",
      metadata: { placement: "signup_nudge" },
    });
  });
});
