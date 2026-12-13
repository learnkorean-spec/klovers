import { useEffect } from "react";
import { logEngagementEvent } from "@/lib/leadTracking";

export type SisterSite = "voca" | "buda" | "maktub";

/** True for a link that jumps to a sister site's trial booking section. */
export const isTrialLink = (href: string | null | undefined): boolean => /#trial(-booking)?$/.test(href ?? "");

/**
 * Page views and "Book a trial" clicks for the Voca, Buda and maktub pages.
 * Engagement events only: no Meta Pixel / GA4 lead. One delegated listener
 * covers every trial button on the page (header, hero, pricing, footer).
 */
export function useSisterSiteFunnel(site: SisterSite, page: "landing" | "articles_index" | "article") {
  useEffect(() => {
    void logEngagementEvent({ source_type: "sister_site", cta_label: "page_view", metadata: { site, page } });
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      if (!isTrialLink(link?.getAttribute("href"))) return;
      void logEngagementEvent({ source_type: "sister_site", cta_label: "trial_click", metadata: { site, page } });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [site, page]);
}
