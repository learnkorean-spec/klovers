/**
 * blog-author.mjs: who a Klovers blog post is signed by.
 *
 * 25 Dec 2026, Reham's decision: every blog post carries her name. It is done here, not in the
 * `author` column, because writing 487 rows would move their updated_at and tell Google that every
 * article was edited that day. To go back to the Klovers byline, return `author` unchanged for
 * HOUSE_BYLINES. A post signed by anybody else keeps its own name.
 */
export const REHAM = "Reham Elshrkawy";
const HOUSE_BYLINES = new Set(["", "Klovers", "Klovers Team", "كلوفرز", "فريق كلوفرز", REHAM]);

const isReham = (author) => HOUSE_BYLINES.has(String(author ?? "").trim());

/** The name a reader sees. */
export const blogByline = (author, lang) => (isReham(author) ? (lang === "ar" ? "ريهام الشرقاوي" : REHAM) : author);

/** The same person as JSON-LD (one entity, one spelling, in every language). */
export const blogAuthorLd = (author) =>
  isReham(author)
    ? {
        "@type": "Person",
        name: REHAM,
        alternateName: "ريهام الشرقاوي",
        url: "https://kloversegy.com/about",
        jobTitle: "Korean language teacher, founder of Klovers",
        alumniOf: { "@type": "CollegeOrUniversity", name: "Faculty of Al-Alsun, Ain Shams University" },
      }
    : { "@type": "Person", name: author };
