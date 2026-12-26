import { de } from "@/i18n/deRuntime";
import { useRef, useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import KloverIcon, { type KloverIconName } from "@/components/KloverIcon";
import { TapCluby } from "@/components/TapCluby";
/*
 * 27 Sep 2026: the photo is now the Klovers world - the two learners and
 * Cluby studying on a hanok porch, Namsan Tower in the sky on the RIGHT.
 * The characters sit left of centre, so from lg up the headline block is
 * pushed to the right-hand sky (physical margin, same in AR and EN), and on
 * phones the crop moves right (object-[97%_center]) so the text lands on sky
 * and roofs instead of faces.
 *
 * 18 Nov 2026 (Re, incubation review): replaced with hero-learner-v2.jpg, a
 * photoreal learner in a live ONLINE class at home with Cluby on the desk
 * (made in /admin/ai-room-lab, clubyOnly mode). The old porch scene read as
 * illustrated and did not show the product. Learner sits left, so the same
 * crops still work. Phones crop at 5% (hero-learner-v2 is already cut on the
 * left) so the laptop with the
 * live class AND Cluby stay in frame; at 97% only Cluby and a bare table showed.
 */
const heroPoster = "/hero-learner-v2.jpg";
/*
 * 6 Oct 2026 (mobile LCP): the same photo through Vercel Image Optimization
 * ("images" in vercel.json) - AVIF/WebP, 21 KB at 828w and 59 KB at full
 * size instead of the 196 KB JPG. index.html preloads EXACTLY this srcset and
 * sizes, and its static hero shell uses them too, so the browser downloads
 * one file. Keep the three in step. Phones crop height-first (object-cover on
 * an 86svh box), so the phone slot is 155vh wide. /_vercel/image only exists
 * on Vercel, so the dev server keeps the plain JPG.
 */
const HERO_SRCSET = import.meta.env.PROD
  ? [828, 1200, 1920].map((w) => `/_vercel/image?url=%2Fhero-learner-v2.jpg&w=${w}&q=70 ${w}w`).join(", ")
  : undefined;
const HERO_SIZES = "(max-width: 767px) 155vh, 100vw";
const heroVideo = "/videos/hero-korea-video-new.mp4";
import { useLanguage } from "@/contexts/LanguageContext";
import { logLeadEvent, trackAndOpenWhatsApp } from "@/lib/leadTracking";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { useUpcomingTrialSlots, viewerTimezone } from "@/hooks/useUpcomingTrialSlots";

/**
 * The first screen.
 *
 * 23 Sep 2026, CRO pass: FIVE THINGS, NO MORE - headline, one paragraph, one
 * primary action (Book a Free Class), one proof line, and at most ONE
 * next-class line from real trial_slots data in the visitor's own time zone.
 * The teacher is its own section; the full schedule lives on /free-trial; the
 * Hangul sheet is linked from MoreThanAClass. WhatsApp is the secondary button
 * in Arabic only.
 *
 * HEADLINE SIZE, measured at 375px: at 32px the English headline wrapped to
 * four lines. Phones use clamp(1.625rem, 7vw, 2.25rem), which sets each half
 * on one line; from md up it is clamp(2.25rem, 5vw, 3.75rem) as before. The
 * headline column (5xl) is wider than the paragraph's (2xl) so the halves
 * stay on one line at desktop width too.
 *
 * NUMERALS: the Arabic hero uses Arabic-Indic numerals throughout, because the
 * next-class date line (ar-EG locale) does; it used to mix "8" with "٢٥".
 *
 * ARABIC (25 Sep 2026, brand guard): neutral Modern Standard Arabic. Buttons
 * and card lines use verbal nouns; no verb addresses the reader as male or
 * female, and no Egyptian dialect.
 *
 * 6 Oct 2026 (brand-guard sweep): the WhatsApp button uses the Klovers chat
 * icon, not lucide MessageCircle, and the placement link is a verbal noun
 * (اختبار المستوى الآن) instead of the masculine imperative اختبر مستواك.
 *
 * The section is dark in BOTH themes (photo under a charcoal scrim), which is
 * why it uses live-bright and ivory/charcoal literals.
 *
 * 24 Sep 2026: the 3D plush Cluby is the only mascot. He waves from the top
 * edge of the end-side promise card (the last card on desktop, the end card of
 * the top row on phones, where standing on the last card would cover the card
 * above it). The first card's flat Klobi became books-stack.
 *
 * 24 Sep 2026 (b): CLUBY'S CLOSET. The same spot now carries a seasonal badge
 * instead of the plain standing cutout - starting with Chuseok (24-26 Sep).
 * Swap CLUBY_BADGE below for the next occasion, or back to cluby-wave.webp
 * for a plain week. See claude/CLUBY_CLOSET_AND_CHUSEOK_2026-09-24.md.
 *
 * 24 Sep 2026 (c): the badge actually jumps - Re wanted Cluby "moving, not
 * just a picture", then "a jumping figure" when a small idle bob wasn't
 * enough. Reuses animate-bar-jump/animate-bar-shadow from src/index.css (the
 * cast animation already written for StickyEnrollBar but unused until now):
 * squash, launch, a turn in the air, land, rest, repeat. No video/animation
 * generation tool is available in this workspace, so this is CSS motion on
 * the existing badge image, not a generated video/GIF.
 *
 * 24 Sep 2026 (d): the round Chuseok crop became a full standing figure -
 * "i want it like this but in hanbok", pointing at cluby-wave.webp's
 * full-body cutout style. cluby-hanbok.webp started as a hand-traced
 * transparent cutout (automated background removal kept grabbing the
 * glowing moon behind Cluby in the source art, since their colors overlap
 * too closely), then Re sent a cleaner version of the same cutout
 * ("better quality") which replaced it - same file name, no jagged edges.
 * The jump-wrapper box below is portrait (~0.77 aspect, matching the
 * current asset's 980x1274) instead of the old square badge box.
 */

/** This week's Cluby image on the hero card. Swap this one line per occasion. */
const CLUBY_BADGE = {
  // 19 Nov 2026: plain week, the everyday wave (Chuseok's hanbok is over).
  src: "/assets/cluby/cluby-wave.webp",
  // Halved from 980x1274 on 2026-10-03. The badge's box is 65x84 CSS px, or
  // 92x120 from the md breakpoint up — so the largest it is ever drawn is
  // 276x360 device pixels on a 3x screen. The file was 333 KB of pixels for a
  // box that small; it is 48 KB now, and these are the dimensions the file
  // actually has, so the reserved box stays exact. Ratio is unchanged.
  width: 314,
  height: 440,
};

const HeroSection = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const { slots } = useUpcomingTrialSlots();

  /**
   * ONE next class. Prefer a slot taught in the visitor's language; fall back
   * to the soonest slot of any language. Null while loading or when nothing
   * is scheduled - the honest rendering of both is to say nothing.
   */
  const nextClass = useMemo(() => {
    // Bahasa visitors see English-taught classes, same as any other
    // non-Arabic visitor (see translations.ts's "id" block comment).
    const want = isAr ? "ar" : "en";
    const mine = slots.find((s) => (s.language ?? "").toLowerCase().startsWith(want));
    const next = mine ?? slots[0];
    if (!next) return null;
    const tz = viewerTimezone();
    const locale = isAr ? "ar-EG" : isId ? "id-ID" : language === "de" ? de("de-DE") : language === "zh" ? de("zh-CN") : "en-US";
    const day = next.startsAt.toLocaleDateString(locale, { weekday: "long", month: "short", day: "numeric", timeZone: tz });
    const time = next.startsAt.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", hour12: language !== "de" && language !== "zh", timeZone: tz });
    let zoneName = "";
    try {
      zoneName = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" })
        .formatToParts(next.startsAt)
        .find((p) => p.type === "timeZoneName")?.value ?? "";
    } catch { /* leave it off */ }
    return { day, time, zoneName };
  }, [slots, isAr, isId]);

  // The static hero shell in index.html painted the photo before this
  // component existed. Now the real hero is on screen, so the shell goes.
  useEffect(() => {
    document.getElementById("kl-hero-shell")?.remove();
  }, []);

  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);

  /*
   * THE HERO VIDEO IS 32.5 MB AND NOW LOADS ONLY ON A CLICK.
   *
   * It used to start itself two seconds after load, behind three gates
   * (reduced-motion, saveData, and a "not slow" connection test). The gates
   * were right and the default was still wrong: on wifi, without data-saver,
   * every visitor paid 32.5 MB - roughly 160x the weight of every other asset
   * on the page combined - for a loop that plays behind a headline they are
   * trying to read. A gate that most visitors pass is not a gate.
   *
   * So the default is now "not fetched". The poster below carries the same
   * image, so the section is complete without it; the <video> renders with no
   * `src` at all (which is what guarantees no request) and gets one only when
   * someone presses Play. That is also the honest reading of WCAG 2.2.2: the
   * motion is user-initiated, so it needs no pause control.
   *
   * `saveData` hides the button rather than honouring it on click. A visitor
   * who turned data-saver on told the browser, in the only place the browser
   * lets them, not to spend bytes on decoration - and a Play button is an
   * invitation to spend 32.5 of them.
   *
   * Known limit: this cannot make the file smaller. There is no ffmpeg in this
   * workspace, so re-encoding the MP4 to a few MB has to happen off-machine.
   * Until then this is the lever: the video still exists for anyone who wants
   * it, and nobody downloads it by accident.
   */
  const [offerVideo] = useState(() => {
    try {
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      return !conn?.saveData;
    } catch {
      return true;
    }
  });

  const playVideo = () => {
    const video = videoRef.current;
    // `video.src` is "" until the first press, so this is idempotent.
    if (!video || video.src) return;
    video.src = heroVideo;
    video.load();
    video.play().catch(() => {});
  };

  /** The board's four promise cards, under the photo. */
  const cards = [
    {
      icon: "books-stack" as KloverIconName,
      tone: "bg-klovers-yellow",
      title: isAr ? "دروس مرتّبة" : isId ? "Pelajaran terstruktur" : de("Structured lessons"),
      body: isAr ? "من الهانغول إلى المحادثة" : isId ? "Dari Hangul hingga percakapan nyata" : de("From Hangul to real conversations"),
    },
    {
      icon: "chat-annyeong" as KloverIconName,
      tone: "bg-ivory",
      title: isAr ? "تدريب جماعي" : isId ? "Latihan bersama" : de("Practice together"),
      body: isAr ? "مجموعات صغيرة مباشرة" : isId ? "Kelompok kecil, kelas langsung" : de("Small live groups"),
    },
    {
      icon: "globe-plane" as KloverIconName,
      tone: "bg-klovers-yellow",
      title: isAr ? "كورية حقيقية" : isId ? "Korea yang nyata" : de("Real-life Korean"),
      body: isAr ? "لغة يومية وعملية وثقافية" : isId ? "Berguna, praktis, dan membahas budaya" : de("Useful, practical, cultural"),
    },
    {
      icon: "namsan-tower" as KloverIconName,
      tone: "bg-ivory",
      title: isAr ? "خطوة واضحة" : isId ? "Langkah yang jelas" : de("A clear next step"),
      body: isAr ? "بعد كل حصة تتضح الخطوة التالية" : isId ? "Setelah tiap kelas, kamu tahu langkah berikutnya" : de("After every class, you know what comes next"),
    },
  ];

  // lg: 4.2vw capped at 3.5rem so each headline line fits the 48rem column that
  // sits over the window, clear of the learner's face (18 Nov 2026).
  const headlineSize = "text-[clamp(1.625rem,7vw,2.25rem)] md:text-[clamp(2.25rem,5vw,3.75rem)] lg:text-[clamp(2.25rem,4.2vw,3.5rem)]";

  return (
    <>
      <section
        id="home"
        className="relative min-h-[86svh] flex flex-col items-center justify-center pt-16 overflow-hidden bg-charcoal"
      >
        {/* `decoding="async"` and not "sync": this is the LCP image and sync
            decoding blocks the main thread to paint it. With fetchpriority
            high and the preload in index.html it still arrives first - it
            just no longer stalls everything else to do it. */}
        <img
          src={heroPoster}
          srcSet={HERO_SRCSET}
          sizes={HERO_SRCSET ? HERO_SIZES : undefined}
          alt=""
          aria-hidden="true"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className={`absolute inset-0 w-full h-full object-cover object-[5%_center] lg:object-[50%_18%] transition-opacity duration-1000 motion-safe:animate-ken-burns brightness-110 saturate-[1.15] ${
            videoReady ? "opacity-0" : "opacity-100"
          }`}
        />
        {/* Always rendered, never sourced. A <video> with no `src` makes no
            request, which is what makes "do not fetch 32.5 MB" the default
            rather than a race against a timer. */}
        <video
          ref={videoRef}
          preload="none"
          loop
          muted
          playsInline
          aria-hidden="true"
          onCanPlay={() => setVideoReady(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* THE SCRIM IS THE ONLY THING BETWEEN THE HEADLINE AND THE SKY.
            The mid stop was 0.35, and 0.35 is not enough: sampled from
            hero-world.jpg in the band the text actually occupies, the photo
            behind the headline sits at L≈0.27-0.34, which put the ivory
            paragraph at 2.4-3.4:1 and the yellow headline line at ~2.5:1 -
            under AA for the paragraph, and under even the 3:1 large-text
            threshold for the yellow, which is the single most-read line on
            the page. At 0.55 the same band drops to L≈0.12: the paragraph
            measures 5.2:1 and the yellow line 5.9:1, both clear of AA.
            The top stop comes down from 0.6 to 0.55 so the field above the
            text stays even rather than getting darker than it needs to be. */}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(46,46,46,0.55) 0%, rgba(46,46,46,0.55) 45%, rgba(46,46,46,0.70) 100%)" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] max-w-full rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, hsl(60 100% 50% / 0.16) 0%, transparent 70%)" }}
        />

        <div className="relative z-10 flex-1 flex items-center justify-center w-full px-4 text-center pt-8 pb-24 sm:pb-32">
          {/*
            4 Oct 2026: `lg:max-w-2xl` -> `lg:max-w-4xl`.

            The note above says the headline column is 5xl "so the halves stay
            on one line at desktop width too", but the column was capped at 2xl
            (672px). At the lg size of clamp(2.25rem, 5vw, 3.75rem) - 60px at
            1440 - "Start Speaking Korean" needs about 700px, so the h1 broke
            into FOUR lines on every desktop, not the two the note describes:
            Start Speaking / Korean / From Your First Live / Class.

            4xl is 896px, which fits the longer half ("From Your First Live
            Class", ~870px) on one line. The paragraph is unaffected: it carries
            its own max-w-2xl below.
          */}
          <div className="max-w-5xl mx-auto lg:ml-auto lg:mr-[4%] lg:max-w-[48rem] flex flex-col items-center gap-5 sm:gap-6">

            {/* 1. Headline. Yellow as TYPE is correct here and only here - the
                ground behind it is the charcoal scrim above, never a light
                surface. It reads from the token now, not a typed "#FFFF00":
                the two happen to be the same colour today, but a hardcoded
                hex means the most prominent line on the page silently stops
                following the brand the day the yellow changes. */}
            <h1
              className="font-display font-extrabold text-ivory leading-[1.08] tracking-tight w-full"
              style={{ textShadow: "0 4px 40px rgba(20,20,18,0.9), 0 2px 8px rgba(20,20,18,0.8)" }}
            >
              <span className={`block ${headlineSize}`}>
                {isAr ? "التحدّث بالكورية يبدأ" : isId ? "Mulai Bicara Bahasa Korea" : de("Start Speaking Korean")}
              </span>
              <span
                className={`block mt-1 ${headlineSize} text-klovers-yellow`}
                style={{ textShadow: "0 0 60px rgba(255, 255, 0, 0.35), 0 4px 24px rgba(20,20,18,0.7)" }}
              >
                {isAr ? "من الحصة الأولى" : isId ? "Sejak Kelas Langsung Pertamamu" : de("From Your First Live Class")}
              </span>
            </h1>

            {/* 2. One supporting paragraph. */}
            <p
              className="text-ivory/90 text-base sm:text-lg leading-relaxed max-w-2xl"
              style={{ textShadow: "0 1px 10px rgba(20,20,18,0.85)" }}
            >
              {isAr
                ? "حصص كورية مباشرة أونلاين مع معلمة حقيقية، في مجموعات صغيرة، ومسار واضح من البداية حتى التحدث بثقة."
                : de("Live online Korean classes with a real teacher, small groups, and a clear path from beginner to confident conversation.")}
            </p>

            {/* 3. The action. */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center w-full max-w-xs sm:max-w-none mx-auto">
              <Button
                size="lg"
                asChild
                className="min-h-12 gap-2.5 text-base font-bold px-10 rounded-full shadow-2xl"
                style={{ boxShadow: "0 0 36px hsl(60 100% 50% / 0.3), 0 8px 24px rgba(20,20,18,0.4)" }}
              >
                <Link
                  to="/free-trial"
                  onClick={() => { try { logLeadEvent({ source_type: "free_trial", cta_label: "homepage_hero_free_trial", metadata: { language } }); } catch {} }}
                >
                  <KloverIcon name="game-lucky-bag" className="h-6 w-6" />
                  {isAr ? "حجز حصة مجانية" : isId ? "Pesan Kelas Gratis" : de("Book a Free Class")}
                  <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </Button>
              {isAr && (
                <Button
                  size="lg"
                  asChild
                  variant="outline"
                  className="min-h-12 gap-2.5 text-base font-semibold px-8 rounded-full bg-transparent hover:bg-ivory/10 text-ivory border-2 border-ivory/40 hover:border-ivory/60"
                >
                  <a
                    href={WHATSAPP_BASE}
                    onClick={(e) => { e.preventDefault(); trackAndOpenWhatsApp(WHATSAPP_BASE, { cta_label: "homepage_hero_whatsapp" }); }}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <KloverIcon name="chat-annyeong" className="h-6 w-6" />
                    السؤال عبر واتساب
                  </a>
                </Button>
              )}
            </div>

            {/* 4. Proof line. */}
            {/* /85, not /80. At /80 this line measured 4.54:1 against the
                darkest band of the photo - passing, but by five hundredths,
                and only after the scrim above was raised. /85 is 4.9:1 and
                costs nothing visually. */}
            <p className="text-ivory/85 text-sm font-medium" style={{ textShadow: "0 1px 8px rgba(20,20,18,0.8)" }}>
              {isAr
                ? "مجموعات صغيرة · بالعربية أو الإنجليزية · مناسبة للمبتدئين"
                : de("Small groups · 1:1 in English · Beginner friendly")}
            </p>

            {/* 5 and 6 (the next-class chip and the monthly-window caveat) moved
                below the promise cards on 4 Oct 2026 - see the note there. */}

            {/* 6 (the monthly-window caveat) also moved below the cards. */}
          </div>
        </div>

        {/* The video's only door. Top-end, under the header and clear of the
            centred content column on every breakpoint, because the button must
            not become a sixth thing competing with the headline, paragraph,
            action, proof line and next-class chip. It disappears once the
            video is playing. */}
        {offerVideo && !videoReady && (
          <button
            type="button"
            onClick={playVideo}
            className="absolute top-24 end-4 z-20 inline-flex min-h-11 items-center gap-2 rounded-full border border-ivory/35 bg-charcoal/70 px-4 text-xs font-semibold text-ivory backdrop-blur-sm transition-colors hover:border-ivory/60 hover:bg-charcoal/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {isAr ? "تشغيل الفيديو" : isId ? "Putar video" : de("Play video")}
          </button>
        )}
      </section>

      {/* ── The board's four promise cards, lifted onto the cover ── */}
      <div className="relative z-20 mx-auto max-w-6xl px-4 -mt-12 pb-12 sm:-mt-20">
        {/* 19 Nov 2026 (Re): Cluby is back on the homepage, "normally, do not
            over put it". After 18 Nov's removal the hero photo stays adult and
            photographic; Cluby only sits small on the top edge of the end-side
            card, standing still (no jump loop). He moves only when tapped:
            one hop and a short Korean line (components/TapCluby.tsx). */}
        <div className="absolute bottom-full end-8 z-10 md:end-10">
          <TapCluby
            src={CLUBY_BADGE.src}
            alt={isAr ? "كلوبي" : isId ? "Cluby" : de("Cluby")}
            width={CLUBY_BADGE.width}
            height={CLUBY_BADGE.height}
            loading="lazy"
            decoding="async"
            className="h-[84px] w-[65px] object-contain object-bottom drop-shadow-[0_10px_14px_rgba(46,46,46,0.4)] md:h-[120px] md:w-[92px] md:[@media(max-height:800px)]:h-[66px] md:[@media(max-height:800px)]:w-[51px]"
          />
        </div>
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {cards.map(({ icon, tone, title, body }) => (
            <div
              key={title}
              className={`rounded-2xl border border-charcoal/10 p-4 sm:p-5 ${tone} shadow-[0_18px_40px_-24px_rgba(46,46,46,0.75)]`}
            >
              <KloverIcon name={icon} className="mb-3 h-12 w-12 sm:h-14 sm:w-14" />
              {/* h2, not h3. The document runs h1 (hero) then these four, and
                  MeetTeacher's h2 only arrives after them - so the first
                  heading a screen-reader user met after the h1 skipped a
                  level. These are section-level statements in their own right
                  and they come first, so they take h2. */}
              <h2 className="font-display text-sm sm:text-base font-bold text-charcoal">{title}</h2>
              {/* /80, not /65. The cards alternate bg-klovers-yellow and
                  bg-ivory, and charcoal at 65% over those measures 4.39:1 and
                  4.38:1 - both under AA for text this size. At /80 it is
                  6.9:1 on either. */}
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-charcoal/80">{body}</p>
            </div>
          ))}
        </div>

        {/* ── The next class, and the one caveat that keeps it honest ──

            These two used to sit in the hero column, between the proof line
            and the Play button. The hero's own note (23 Sep 2026) says FIVE
            THINGS, NO MORE - headline, one paragraph, one action, one proof
            line, and at most ONE next-class line. By 3 Oct 2026 the first
            screen carried seven, with the chip and a paragraph of caveat
            competing with the headline for the reader's first glance.

            They move together, not one at a time: the chip is only honest
            because the paragraph explains that the trial window is monthly.
            Split apart, "Next free class: Friday, Nov 6" reads like any date
            the visitor could book.

            Restyled, because this is now the page background rather than the
            photo scrim they were written against: ivory-on-charcoal here would
            be invisible, so they use theme tokens and follow light and dark
            mode. The ping is motion-safe now too - it is decorative, and it
            ran regardless of prefers-reduced-motion before. */}
        <div className="mt-8 flex flex-col items-center gap-3 text-center">
          {nextClass && (
            <div className="inline-flex items-center gap-2 rounded-full border border-live-bright/40 bg-card px-4 py-1.5 text-xs text-foreground sm:text-sm">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-live-bright opacity-75 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-live-bright" />
              </span>
              <span>
                <span className="font-semibold text-foreground">{isAr ? "أقرب حصة مجانية:" : isId ? "Kelas gratis berikutnya:" : de("Next free class:")}</span>{" "}
                {nextClass.day} · {nextClass.time} {isAr ? "بالتوقيت المحلي" : isId ? "waktu lokalmu" : de("your time")}
                {nextClass.zoneName && <span className="text-muted-foreground"> ({nextClass.zoneName})</span>}
              </span>
            </div>
          )}

          <p className="max-w-2xl text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "الحصص التجريبية المجانية متاحة كل أسبوع. وإن لم يكن هذا الموعد مناسبًا، فاختبار تحديد المستوى مفتوح كل يوم: "
              : isId
                ? "Kelas percobaan gratis ada setiap minggu. Jika tanggal ini tidak cocok, tes penempatan terbuka setiap hari: "
                : de("Free trial classes run every week. If this date does not suit you, the placement test is open every day: ")}
            <Link
              to="/placement-test"
              onClick={() => { try { logLeadEvent({ source_type: "placement_test", cta_label: "homepage_hero_placement", metadata: { language } }); } catch {} }}
              className="font-semibold text-foreground underline underline-offset-4 hover:text-foreground/80"
            >
              {isAr ? "اختبار المستوى الآن" : isId ? "Ikuti tes penempatan" : de("Take the placement test")}
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default HeroSection;
