import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * In-app links keep the old scroll position, and "/learn-english#trial" never
 * reached its section because the page loads after the click (24 Dec 2026).
 * A followed link now opens at its #section, or at the top. Back and forward
 * keep the browser's own position.
 */
/**
 * The trial section is "trial" on the Hungarian and English pages and
 * "trial-booking" on the Arabic one. Letters already sent use either.
 */
const TWIN_ID: Record<string, string> = { trial: "trial-booking", "trial-booking": "trial" };

const RouteScroll = () => {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    if (!hash) {
      if (type === "PUSH") window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const started = Date.now();
    let last = -1;
    let steady = 0;
    // Wait for the section, then follow it until the content above it settles.
    const timer = window.setInterval(() => {
      const el = document.getElementById(id) ?? document.getElementById(TWIN_ID[id] ?? "");
      if (el) {
        const top = Math.round(el.getBoundingClientRect().top + window.scrollY);
        steady = top === last ? steady + 1 : 0;
        if (top !== last) el.scrollIntoView({ behavior: "instant" as ScrollBehavior });
        last = top;
      }
      if (steady >= 10 || Date.now() - started > 6000) stop();
    }, 100);
    const stop = () => window.clearInterval(timer);
    // The visitor always wins over the automatic scroll.
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    return () => {
      stop();
      events.forEach((e) => window.removeEventListener(e, stop));
    };
    // Only a new page: in-page #links are already handled by the browser.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
};

export default RouteScroll;
