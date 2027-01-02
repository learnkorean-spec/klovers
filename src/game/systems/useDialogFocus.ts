import { useEffect, useRef } from "react";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Put the returned ref on a world dialog's own box (with tabIndex={-1}).
 *
 * The dialogs are plain divs, so the Tab key walked straight out of an open
 * card into the buttons behind it ("Back to Klovers" among them), and three of
 * them never took the focus at all, so a screen reader did not say they had
 * opened. This keeps Tab and Shift+Tab inside, and takes the focus on opening
 * unless the card has already given it to a button of its own.
 *
 * Found on 26 and 28 Dec 2026 in work that never reached GitHub; written again
 * on 2 Jan 2027. Not for DialogueBubble: that one does not stop the world.
 */
export function useDialogFocus<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const box = ref.current;
    if (box) {
      box.style.outline = "none"; // the box itself is not a control
      if (!box.contains(document.activeElement)) box.focus({ preventScroll: true });
    }
    const onKey = (e: KeyboardEvent) => {
      const root = ref.current;
      if (e.key !== "Tab" || !root) return;
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      const outside = !root.contains(at) || at === root;
      if (e.shiftKey ? outside || at === first : outside || at === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  return ref;
}
