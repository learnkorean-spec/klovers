// Tiny open/close bus for the site-wide message box.
//
// Any button anywhere calls openMessageBox("footer") and the single dialog
// mounted in App.tsx (MessageBoxHost) opens. One form, one place that talks to
// the submit-message edge function, and no second floating bubble: the bottom
// layer allows two floating elements at most (see bottomLayer.ts).

export const OPEN_MESSAGE_BOX_EVENT = "klovers:open-message-box";

export interface OpenMessageBoxDetail {
  /** Which button opened it. Stored with the message so the dashboard shows where it came from. */
  cta: string;
  /** Optional text already in the box, e.g. a question from the page. */
  prefill?: string;
}

export function openMessageBox(cta: string, prefill?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<OpenMessageBoxDetail>(OPEN_MESSAGE_BOX_EVENT, { detail: { cta, prefill } }),
  );
}
