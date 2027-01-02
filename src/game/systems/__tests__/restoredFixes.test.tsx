import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ensureStorage, memoryStorage } from "@/lib/safeStorage";
import { useDialogFocus } from "../useDialogFocus";
import { playClip, playClips, SOUND_KEY } from "../voice";

describe("sound button", () => {
  const play = vi.fn(() => Promise.resolve());
  beforeEach(() => {
    play.mockClear();
    vi.stubGlobal("Audio", class { play = play; pause() {} addEventListener() {} });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.removeItem(SOUND_KEY);
  });
  it("speaks when on, and says nothing at all when off", () => {
    const fallback = vi.fn();
    playClip("a.mp3", fallback);
    expect(play).toHaveBeenCalledTimes(1);
    localStorage.setItem(SOUND_KEY, "off");
    playClip("a.mp3", fallback);
    playClips(["a.mp3", "b.mp3"], fallback);
    expect(play).toHaveBeenCalledTimes(1);
    expect(fallback).not.toHaveBeenCalled();
  });
});

const Box = () => {
  const ref = useDialogFocus<HTMLDivElement>();
  return (
    <>
      <button>behind</button>
      <div ref={ref} tabIndex={-1} role="dialog">
        <button>one</button>
        <button>two</button>
      </div>
    </>
  );
};

describe("useDialogFocus", () => {
  it("takes the focus on opening and keeps Tab inside, both ways", () => {
    render(<Box />);
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByText("one"));
    fireEvent.keyDown(document.activeElement!, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(screen.getByText("two"));
    fireEvent.keyDown(document.activeElement!, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByText("one"));
  });
});

describe("safeStorage", () => {
  it("swaps in a working copy when storage throws, and leaves a good one alone", () => {
    const w = {} as Window;
    Object.defineProperty(w, "localStorage", { configurable: true, get: () => { throw new Error("The operation is insecure."); } });
    expect(ensureStorage("localStorage", w)).toBe(false);
    w.localStorage.setItem("a", "1");
    expect(w.localStorage.getItem("a")).toBe("1");
    expect(w.localStorage.getItem("b")).toBeNull();
    const good = memoryStorage();
    expect(ensureStorage("localStorage", { localStorage: good } as unknown as Window)).toBe(true);
  });
});
