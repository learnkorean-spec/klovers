import { useSyncExternalStore } from "react";
import { capture } from "@/lib/analytics";

/**
 * Install state for the PWA, shared by the banner and the footer button.
 * The browser fires `beforeinstallprompt` once per page load, often before a
 * lazy page has mounted, so it is caught here at module level and kept.
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const isIos = (ua = navigator.userAgent, touchPoints = navigator.maxTouchPoints) =>
  /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && touchPoints > 1);

/** Browsers inside Facebook, Instagram, TikTok etc. cannot install anything. */
export const isInAppBrowser = (ua = navigator.userAgent) =>
  /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat/i.test(ua);

const standalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches === true ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

let deferred: BeforeInstallPromptEvent | null = null;
let installedNow = false;
const listeners = new Set<() => void>();
const read = () => ({ installed: installedNow || standalone(), canPrompt: deferred !== null, ios: isIos() });
let state: ReturnType<typeof read> | null = null;
const emit = () => {
  state = read();
  listeners.forEach((l) => l());
};

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    installedNow = true;
    capture({ event: "pwa_installed" });
    emit();
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const useInstallState = () => useSyncExternalStore(subscribe, () => (state ??= read()));

/** Opens the browser's own install dialog. Each event can be used once. */
export const promptInstall = async () => {
  const event = deferred;
  if (!event) return;
  await event.prompt();
  await event.userChoice;
  deferred = null;
  emit();
};
