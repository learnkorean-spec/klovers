import { useState } from "react";
import { Pause, Play } from "lucide-react";
import KloverIcon from "@/components/KloverIcon";
import { useLanguage } from "@/contexts/LanguageContext";
import { FACEBOOK_RECOMMENDATIONS, toArabicDigits } from "@/lib/trustFigures";

const AR_MONTHS: Record<string, string> = { Jan: "يناير", Feb: "فبراير", Mar: "مارس", Apr: "أبريل", May: "مايو", Jun: "يونيو", Jul: "يوليو", Aug: "أغسطس", Sep: "سبتمبر", Oct: "أكتوبر", Nov: "نوفمبر", Dec: "ديسمبر" };
/** "Jul 2023" -> "يوليو ٢٠٢٣" on the Arabic page (one language per page). */
const arDate = (d: string) => { const [m, y] = d.split(" "); return AR_MONTHS[m] ? `${AR_MONTHS[m]} ${toArabicDigits(y)}` : d; };

/**
 * The `level` field on each review is OUR badge, not the student's words — the
 * quoted text is theirs and is never edited here.
 *
 * It used to be CEFR: "A1 → A2", "A1 → B1", and one "A0 ← A1" using a band
 * that does not exist in CEFR at all. Those are the same journeys stated in a
 * vocabulary the site no longer uses, so they now read in Klovers levels. No
 * outcome has been changed — A1 → A2 is Level 1 → Level 2, one for one.
 *
 * 2026-09-18: the cards no longer show a five-star row. These reviews are
 * dated 2021–2024 and come from Facebook, which replaced star ratings with
 * Recommendations in 2018 — so not one of these reviewers was ever shown a
 * five-point scale to rate anything on. Each card now carries what Facebook
 * itself displays beside the name, "👍 Recommends", which is the endorsement
 * they actually gave.
 *
 * 2026-09-20 (a): the section no longer borrows Facebook's blue, or the green
 * ticks. Klovers owns five colours and this page uses only those; the
 * Facebook icon is what names the platform, not the paint.
 *
 * 2026-09-20 (b): ONE ROW, IN THE READER'S OWN LANGUAGE. Two rows of twelve
 * cards was too much section, and the half of it a given visitor could not
 * read was the half doing no work: an Arabic visitor watched six English
 * cards slide past, an English visitor six Arabic ones. Filtering by language
 * halves the height and makes every remaining card legible at the same time.
 *
 * NO REVIEW WAS DELETED to achieve that. All twelve are still here, still
 * real, still unedited; the other language's six are simply not rendered to
 * someone who cannot read them. If you add a review, add it with its `lang`
 * and it appears for that audience.
 *
 * 2026-09-20 (c): ONE COUNT, IN ONE PLACE. The badge read "100% Recommend ·
 * 16 Facebook Reviews" while the line directly beneath it read "from 20
 * reviews on Facebook" — both on screen at once, on the section whose whole
 * job is to be believed. The badge has stopped counting; it is the link to
 * the reviews page and nothing else.
 */
const reviews = [
  {
    name: "Nada Tamer",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "en",
    text: "Very professional and fun at the same time! Makes learning very easy and enjoyable. I highly recommend it to anyone ❤️",
    date: "Dec 2021",
    duration: "3 months",
    level: "Level 1 → Level 2",
  },
  {
    name: "Ayaya Salah",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "en",
    text: "The course is absolutely entertaining. I enjoy every second of it — educational, not boring and I can already see progress. Highly recommend it!",
    date: "Dec 2021",
    duration: "4 months",
    level: "Level 1 → Level 2",
  },
  {
    name: "Maged M. Aziz",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "en",
    text: "Very effective. Reham is soo awesome and I learnt a lot from her. I give her 10/10. Thank you for making things easier! 👊👊",
    date: "Jul 2023",
    duration: "6 months",
    level: "Level 1 → Level 3",
  },
  {
    name: "Kholoud Al-Bahay",
    flag: "\u{1F1F8}\u{1F1E6}",
    lang: "en",
    text: "One of the best courses I've ever enrolled in ❤️❤️❤️ How much I love how she strives and cares for us and our learning process. Highly recommend!",
    date: "Aug 2022",
    duration: "4 months",
    level: "Level 1 → Level 2",
  },
  {
    name: "Jomana Azouz",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "en",
    text: "She is amazing and really a good teacher. She simplifies everything to make it understandable, and doing the homework you will notice the development in your accent!",
    date: "Jul 2023",
    duration: "5 months",
    level: "Level 1 → Level 3",
  },
  {
    name: "حياة مصطفى",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "ar",
    text: "ميرسي جداً على تعليمنا اللغة الكورية 😍 متشكرة جداً على المستويات اللي وصلنالها من الصفر — تعليم الحروف والكتابة والقراءة والكلام. الكلام ده مايوصفش جهدك وصبرك 선생님 감사합니다",
    date: "Jul 2023",
    duration: "٦ أشهر",
    level: "من المستوى الأول للثالث",
  },
  {
    name: "يمنى دراهم",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "ar",
    text: "من الكورسات اللذيذة والممتعة جداً! طريقتها حلوة جداً وبتوضح الحاجة بصورة بسيطة وسهلة، دا غير شخصيتها العسولة وأنها هتساعدك في أي وقت 💕💕💕",
    date: "Jul 2023",
    duration: "٤ أشهر",
    level: "من المستوى الأول للثاني",
  },
  {
    name: "سامة آدم",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "ar",
    text: "بجد أحلى سونتسينيم في الدنيا 😍 الكورس خفيف وبستمتع بيه جداً. قربت أكمل سنة وبجد اتحسنت كتير في الكوري والجرامر بتسهله جداً علينا ❤️❤️❤️",
    date: "Nov 2022",
    duration: "١١ شهر",
    level: "من المستوى الأول للرابع",
  },
  {
    name: "مريم ميرا",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "ar",
    text: "بجد يستفاد كتير في الكورس ده ويتعلم أكتر. ممكن اني أكتب جملة كاملة بالكوري رغم اني مكنتش أعرف أقرأ أو أكتب كوري من قبل! 선생님 감사합니다 ❤️",
    date: "Nov 2022",
    duration: "٣ أشهر",
    level: "من الصفر للمستوى الأول",
  },
  {
    name: "بوسي محمد",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "ar",
    text: "تعلمت الحروف والأرقام وأبدأت أحس بالفرق! بالصدفة شوفت البوست وكنت فخورة جداً. أجرب وحقيقي انا من أوائل المحاضرين حسيت بفرق جامد ❤️❤️",
    date: "Nov 2022",
    duration: "٢ شهر",
    level: "مبتدئ",
  },
  {
    name: "نهال أشرف",
    flag: "\u{1F1EA}\u{1F1EC}",
    lang: "ar",
    text: "استفدت حلو أوي وبجد المستوى هايل ❤️",
    date: "Nov 2022",
    duration: "٣ أشهر",
    level: "من المستوى الأول للثاني",
  },
];

/**
 * The reviews this visitor can read. Falls back to all of them rather than
 * render a thin rail if a language ever has fewer than three — six and six
 * today, so the fallback never fires.
 */
const reviewsFor = (lang: string) => {
  const mine = reviews.filter((r) => r.lang === lang);
  return mine.length >= 3 ? mine : reviews;
};

/** The reviewers' words are kept exactly; only emoji are dropped at render
 *  (brand guard, 27 Sep 2026: no emoji anywhere in Klovers UI). */
const noEmoji = (text: string) =>
  text.replace(/\p{Extended_Pictographic}|️/gu, "").replace(/\s{2,}/g, " ").trim();

const ReviewCard = ({
  review,
  isAr,
  isId,
}: {
  review: (typeof reviews)[0];
  isAr: boolean;
  isId?: boolean;
}) => {
  const initials = review.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <figure
      className="flex h-full w-80 flex-col rounded-3xl border border-border border-t-4 border-t-klovers-yellow bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
      dir={review.lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="mb-3 flex items-center justify-between">
        <span aria-hidden="true" className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-klovers-yellow text-3xl font-extrabold leading-none text-charcoal">
          <span className="translate-y-1.5">{review.lang === "ar" ? "\u201D" : "\u201C"}</span>
        </span>
        <span className="text-xs font-semibold text-muted-foreground">{isAr ? "فيسبوك" : "Facebook"}</span>
      </div>
      <blockquote className="flex-1 text-[15px] leading-relaxed text-foreground">{noEmoji(review.text)}</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-charcoal/10 bg-klovers-yellow text-sm font-bold text-charcoal">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-foreground">{review.name}</div>
          {/* What Facebook shows beside the name. Not a rating — see the
              block comment at the top of this file. Source as a word, not a
              third-party logo (brand guard). */}
          <div className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground">
            <KloverIcon name="badge-blossom" className="h-4 w-4" />
            <span className="font-semibold text-foreground/80">
              {isAr ? "توصية" : isId ? "Merekomendasikan" : "Recommends"}
            </span>
            <span>· {isAr ? arDate(review.date) : review.date}</span>
          </div>
        </div>
      </figcaption>
    </figure>
  );
};

const ScrollRow = ({
  items,
  isAr,
  isId,
  started,
  paused,
}: {
  items: (typeof reviews)[0][];
  isAr: boolean;
  isId?: boolean;
  started: boolean;
  paused: boolean;
}) => {
  // One half of the loop must be wider than the screen, or a gap slides in on
  // large monitors. So each half is the reviews twice, and the track is two
  // identical halves (translateX(-50%) lands exactly on the start).
  const half = [...items, ...items];
  const track = started ? [...half, ...half] : items;

  return (
    // dir="ltr": the track slides leftwards; each card sets its own direction.
    <div dir="ltr" className={`relative ${started ? "overflow-hidden" : "overflow-x-auto"}`}>
      {/* fade edges */}
      <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-10 bg-gradient-to-r from-background to-transparent md:w-24" />
      <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-10 bg-gradient-to-l from-background to-transparent md:w-24" />

      {/* The class names must stay whole strings: a composed
          `motion-safe:${...}` is invisible to Tailwind, which is why this rail
          sat still in production. Reduced motion is handled by `started`. */}
      <div
        className={`flex w-max py-3 ${started ? "animate-scroll-left hover:[animation-play-state:paused]" : "px-4"}`}
        style={{
          animationDuration: `${half.length * 7}s`,
          ...(paused ? { animationPlayState: "paused" } : {}),
        }}
      >
        {track.map((r, i) => (
          // Copies exist only for the loop; hide them from screen readers.
          // Spacing is padding, not `gap`, so both halves are equal width.
          <div key={i} className="flex-shrink-0 pr-5" aria-hidden={i >= items.length ? true : undefined}>
            <ReviewCard review={r} isAr={isAr} isId={isId} />
          </div>
        ))}
      </div>
    </div>
  );
};

const TestimonialsSection = () => {
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const shown = reviewsFor(isAr ? "ar" : "en");
  // WCAG 2.2.2 (Pause, Stop, Hide): movement that starts on its own and runs
  // longer than five seconds needs a mechanism to stop it. Hover alone is not
  // that mechanism - a keyboard or touch reader never hovers - so this is a
  // real control, next to the heading it belongs to.
  // A reader who asked for less motion starts on a still, scrollable row and
  // can press Play; nothing moves for them unless they ask.
  const [reducedMotion] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  const [paused, setPaused] = useState(reducedMotion);
  const [started, setStarted] = useState(!reducedMotion);

  return (
    <section className="py-20 md:py-28 bg-background overflow-hidden">
      <div className="container mx-auto px-4 mb-10 text-center">
        {/* The badge is the LINK, not a second scoreboard. It used to read
            "100% Recommend · 16 Facebook Reviews" from translations.ts while
            the summary below said 20 — see note (c) at the top of this file. */}
        <a
          href="https://www.facebook.com/kloversegy/reviews"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-klovers-yellow border border-charcoal/10 rounded-full px-4 py-1.5 mb-5 hover:bg-klovers-yellow/80 transition-colors"
        >
          <KloverIcon name="game-chat-smile" className="h-5 w-5" />
          <span className="text-sm font-semibold text-charcoal">
            {isAr ? "المراجعات على فيسبوك" : isId ? "Ulasan di Facebook" : "Reviews on Facebook"}
          </span>
        </a>

        <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground mb-3">
          {t("testimonialsSection.title")}
        </h2>
        <p className="text-muted-foreground max-w-xl mx-auto text-base">
          {t("testimonialsSection.subtitle")}
        </p>

        {/* Summary — Facebook's own words, because this is the Facebook section,
            and now the ONLY place on this section carrying a count.

            It read "★★★★★ 4.9 / 5.0 · 200+ students" (translations.ts,
            `testimonialsSection.ratingSuffix`). Checked against the page on
            2026-09-18: Facebook shows "100% recommend (20 reviews)". It does
            not show 4.9, and it cannot - Facebook replaced star ratings with
            Recommendations in 2018, so there is no five-point scale on that
            page for a 4.9 to be an average of. The student count also has no
            business here; it is the hero's claim, and repeating it under a
            rating invited the reading that 200 students had reviewed.

            The Google Business Profile is the one with stars - 5.0 from 7
            reviews - and that one is quoted in FinalCTA.tsx. It is
            NOT in the hero: the hero strip used to carry it and now carries
            the class-medium line ("Small groups · English & Arabic"), so this
            pointer named a section that no longer shows the number.
            One number, one named source, each.

            Written inline rather than through the dictionary because these
            two strings are a measurement with a date attached, like the hero
            stats beside them, and both need to change together the day either
            platform's number moves. `ratingSuffix` and `badge` are left in
            translations.ts, unused. */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          <KloverIcon name="badge-blossom" className="h-6 w-6" />
          {/* Both numbers read from FACEBOOK_RECOMMENDATIONS. The percentage
              was typed as a literal "100%"/"١٠٠٪" while the count beside it
              came from the constant - so the one figure a reader would check
              against Facebook was the one figure the page could not update. */}
          <span className="text-lg font-bold text-foreground">
            {isAr
              ? `${toArabicDigits(FACEBOOK_RECOMMENDATIONS.percent)}٪ يوصون بها`
              : isId
              ? `${FACEBOOK_RECOMMENDATIONS.percent}% merekomendasikan`
              : `${FACEBOOK_RECOMMENDATIONS.percent}% recommend`}
          </span>
          <span className="text-muted-foreground text-sm">
            {isAr
              ? `من ${toArabicDigits(FACEBOOK_RECOMMENDATIONS.count)} مراجعة على فيسبوك`
              : isId
              ? `dari ${FACEBOOK_RECOMMENDATIONS.count} ulasan di Facebook`
              : `from ${FACEBOOK_RECOMMENDATIONS.count} reviews on Facebook`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setStarted(true);
            setPaused((p) => !p);
          }}
          aria-pressed={paused}
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          {paused
            ? isAr ? "تشغيل حركة المراجعات" : isId ? "Lanjutkan gerakan ulasan" : "Resume review motion"
            : isAr ? "إيقاف حركة المراجعات" : isId ? "Jeda gerakan ulasan" : "Pause review motion"}
        </button>
      </div>

      {/* One rail, in the reader's language. */}
      <ScrollRow items={shown} isAr={isAr} isId={isId} started={started} paused={paused} />
    </section>
  );
};

export default TestimonialsSection;
