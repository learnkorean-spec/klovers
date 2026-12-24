import { de } from "@/i18n/deRuntime";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import KloverIcon, { type KloverIconName } from "@/components/KloverIcon";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { trackAndOpenWhatsApp, logLeadEvent } from "@/lib/leadTracking";
import { COMMUNITY, RATING, STUDENTS_TAUGHT, toArabicDigits } from "@/lib/trustFigures";
import PriceTeaser from "@/components/PriceTeaser";
import { openMessageBox } from "@/lib/messageBox";

/**
 * The last ask on the homepage.
 *
 * 23 Sep 2026, CRO pass:
 *  - The heading was "One Free Class. That's All We Ask." (translations.ts
 *    `finalCta.title`) - an obligation frame. It is an invitation now,
 *    written here in both languages.
 *  - The three facts use the same labels as the rest of the page: 200+ is the
 *    students Reham has taught herself; the Google rating keeps its source.
 *  - The community tile says "social media community", matching the band -
 *    2,000+ counts followers, never students.
 *  - The real price teaser sits under the button (PriceTeaser.tsx).
 *  - 25 Sep 2026 (QA): the guarantee tile sat beside a FREE class and promised
 *    a refund of it. It now says the first class is free, and states the
 *    Terms policy (refund or rebook after the first PAID class) as written.
 *  - The two quiet links are 44px tap targets (they measured 20px at 375px).
 *
 * 24 Sep 2026: THE SCENE. The yellow band, the three bouncing flat characters
 * and the handwritten texture gave way to one painted scene: Cluby on a hill
 * pointing at the Seoul skyline at sunset. The picture meets the page at both
 * edges (gradients from and to the page background), the heading sits in the
 * empty sky, and the ticket overlaps the bottom fade. The phone gets its own
 * 4:5 crop with more sky. The aspect ratio is fixed per breakpoint so the
 * heading's percentage offset lands in the sky before the image loads.
 *
 * 5 Oct 2026 (homepage length): at wide screens the 16:9 scene grew to
 * ~1,200px tall. It is now capped at 720px from md (object-cover crops the
 * edges of sky and grass; the heading still sits in the sky), and the
 * bottom padding is smaller. The WhatsApp link uses the Klovers chat icon
 * instead of a generic lucide one (brand-guard sweep).
 *
 * Numbers are static on purpose: a count-up renders every intermediate value
 * as a finished claim. They come from @/lib/trustFigures, the one place every
 * page reads them from.
 */
const SOCIAL_PROOF = [
  { icon: "diploma-scroll" as KloverIconName, value: STUDENTS_TAUGHT, en: "Students taught by Reham", ar: "طالب تعلّموا مع ريهام" },
  { icon: "badge-blossom" as KloverIconName, value: `${RATING.value} / 5`, en: `From ${RATING.count} Google reviews`, ar: `من ${toArabicDigits(RATING.count)} مراجعات جوجل` },
  { icon: "globe-plane" as KloverIconName, value: "EN", valueAr: "عربي · إنجليزي", en: "1:1 lessons in English", ar: "حصص بالعربية أو الإنجليزية" },
];

const QUIET_LINK =
  "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ivory/85 underline decoration-ivory/30 underline-offset-4 transition-colors hover:text-ivory hover:decoration-ivory/60";

const FinalCTA = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);

  // Starts visible: the heading and the button must never wait on an observer.
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.2 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  const reveal = (delay: string) =>
    `transition-all duration-700 ${delay} ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-background pb-16 md:pb-20"
    >
      {/* ── The scene: Cluby pointing at Seoul, heading in the sky ── */}
      <div className="relative">
        <picture>
          {/* 18 Nov 2026 (Re: "replace this"): the Adam + Lina street scene put
              both faces under the heading and cut Adam's head off. Back to the
              canon owner of this slot (Cluby alone, invite_user_forward): Cluby
              waving from a hanok terrace over Seoul, empty sky above for the
              heading. New file names so Vercel's 30-day image cache can't
              serve the old picture. */}
          <source media="(max-width: 767px)" srcSet="/assets/cluby/cta-cluby-seoul-mobile.webp" />
          <img
            src="/assets/cluby/cta-cluby-seoul.webp"
            alt={isAr ? "كلوبي يلوّح من شرفة هانوك فوق سيول وقت الغروب" : isId ? "Cluby melambai dari teras hanok di atas Seoul saat senja" : de("Cluby waving from a hanok terrace above Seoul at sunset")}
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            className="block aspect-[4/5] w-full object-cover md:aspect-[16/9] md:max-h-[720px] md:object-[center_70%]"
          />
        </picture>

        {/* The page flows into the sky, and the hill flows back into the page.

            BOTH FADES ARE `from-background`, so neither can ever draw a hard
            edge against the page in either theme.

            The heading block (top-[11%]) is `text-charcoal`, so it needs a
            LIGHT ground: measured 7.94:1 on ivory and ~3.62:1 for the h2 /
            ~2.7:1 for the `text-charcoal/80` subhead where the ground is
            near-black. `from-background` gives it that ground in light mode
            for free, because light --background IS ivory (41 100% 96.3%).

            Dark mode is the theme where those two needs pull apart - --background
            is near-black (60 14.3% 6.9%), so a fade that matches the page
            leaves charcoal type unreadable. This used to be solved by making
            the top fade ivory in BOTH themes, which cost a visible band of
            near-white where the dark page met the image: a permanent seam
            traded for a contrast fix that only dark mode needed.

            So the fade matches the page again, and the light ground is now
            drawn where it is actually needed - a soft pool behind the heading,
            dark mode only. Nothing to blend at the section's edge, and the
            type keeps its ground. The pool is a radial gradient rather than
            `backdrop-blur`, for the reason recorded elsewhere in this repo: a
            blur over a large layer costs a pass on every repaint, and this
            section repaints while its stamp animates. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-gradient-to-b from-background to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-background to-transparent" />

        <div className={`absolute inset-x-0 top-[11%] px-4 text-center md:top-[8%] ${reveal("")}`}>
          {/* The heading's ground, drawn only in dark mode — see the note on
              the fade above. Light mode still gets it from the fade itself.
              Widened past the text box so the pool has no edge of its own to
              read as a rectangle. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-8 -top-8 bottom-0 hidden bg-[radial-gradient(70%_78%_at_50%_50%,rgba(255,249,236,0.94)_0%,rgba(255,249,236,0.72)_48%,rgba(255,249,236,0)_78%)] dark:block"
          />
          <h2
            className="relative mx-auto max-w-3xl text-[1.75rem] font-extrabold leading-tight text-charcoal sm:text-3xl lg:text-5xl"
            style={{ textShadow: "0 1px 14px rgba(255,249,236,0.65)" }}
          >
            {isAr ? "بداية الرحلة مع الكورية" : isId ? "Siap Memulai Perjalanan Bahasa Koreamu?" : de("Ready to Start Your Korean Journey?")}
          </h2>
          <p
            className="relative mx-auto mt-3 max-w-2xl text-base leading-relaxed text-charcoal/80 lg:text-lg"
            style={{ textShadow: "0 1px 10px rgba(255,249,236,0.6)" }}
          >
            {isAr
              ? "الحصة الأولى مجانية: تعارف مع المعلمة، وتجربة لطريقة الحصة، ثم القرار بعد ذلك إن كانت كلوفرز مناسبة."
              : de("Your first class is free. Meet your teacher, see how the class works, and decide if Klovers is right for you.")}
          </p>
        </div>
      </div>

      <div className="container relative z-10 mx-auto -mt-12 px-4 sm:-mt-20 md:-mt-28 lg:-mt-32">

        <div className={`relative mx-auto max-w-4xl ${reveal("")}`}>

          <div className="animate-stamp absolute -end-2 -top-8 z-20 grid h-20 w-20 place-items-center rounded-full border-2 border-dashed border-klovers-yellow bg-charcoal text-center shadow-lg md:-end-5 md:-top-10 md:h-24 md:w-24" aria-hidden="true">
            <span>
              <span className="block text-xl font-extrabold leading-none text-klovers-yellow md:text-2xl">{isAr ? "مجاناً" : isId ? "GRATIS" : de("FREE")}</span>
              <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-widest text-ivory">{isAr ? "أول حصة" : isId ? "Kelas pertama" : de("1st class")}</span>
            </span>
          </div>

          <div className="card-edge relative grid overflow-hidden rounded-3xl bg-charcoal shadow-[0_24px_60px_-30px_rgba(46,46,46,0.8)] transition-transform duration-300 md:grid-cols-[13rem_1fr] md:hover:-rotate-[0.6deg]">

            {/* Stub */}
            <div className="relative flex flex-row items-center justify-center gap-4 bg-klovers-yellow px-6 py-6 text-charcoal md:flex-col md:gap-1 md:py-10">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] md:mb-1">{isAr ? "تذكرة دخول" : isId ? "Tiket masuk" : de("Admit one")}</p>
              {/* 30 is TYPED, and it can diverge. The real trial length is
                  data: useUpcomingTrialSlots.ts reads `duration_min ?? 30`
                  from the get_trial_availability RPC. No prop or context
                  carries that slot into this component, so the number stays
                  written here - if the duration changes in the database,
                  change it here too. */}
              <p className="font-display text-6xl font-extrabold leading-none md:text-7xl">{isAr ? "٣٠" : "30"}</p>
              <div className="text-start md:text-center">
                <p className="text-sm font-extrabold uppercase tracking-wide">{isAr ? "دقيقة" : isId ? "menit" : "minutes"}</p>
                <p className="text-xs font-bold uppercase tracking-wide">{isAr ? "حصة مجانية" : isId ? "kelas gratis" : de("free class")}</p>
              </div>

              <span aria-hidden="true" className="absolute inset-x-6 bottom-0 border-b-2 border-dashed border-charcoal/40 md:inset-x-auto md:inset-y-6 md:end-0 md:border-b-0 md:border-e-2" />
              <span aria-hidden="true" className="absolute -bottom-3 start-[-0.75rem] h-6 w-6 rounded-full bg-background md:bottom-auto md:start-auto md:-top-3 md:end-[-0.75rem]" />
              <span aria-hidden="true" className="absolute -bottom-3 end-[-0.75rem] h-6 w-6 rounded-full bg-background md:-bottom-3 md:end-[-0.75rem]" />
            </div>

            {/* Body */}
            <div className="px-6 py-8 text-center md:px-10 md:py-10 md:text-start">
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:justify-start">
                {SOCIAL_PROOF.map(({ icon, value, valueAr, en, ar }: { icon: KloverIconName; value: string; valueAr?: string; en: string; ar: string }) => (
                  <div key={en} className="flex items-center gap-2">
                    <KloverIcon name={icon} className="h-9 w-9" />
                    <div className="text-start">
                      <p className="text-sm font-extrabold leading-none text-ivory" dir={isAr && valueAr ? "rtl" : "ltr"}>{isAr ? (valueAr ?? toArabicDigits(value).replace(".", "٫")) : value}</p>
                      <p className="mt-0.5 text-[11px] text-ivory/65">{isAr ? ar : de(en)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex flex-col items-center gap-4 md:items-start">
                <Button
                  size="lg"
                  asChild
                  className="h-13 min-w-[240px] gap-2 rounded-full px-10 text-base font-bold"
                  onClick={() => { try { logLeadEvent({ source_type: "free_trial", cta_label: "final_cta_free_trial", metadata: { language } }); } catch {} }}
                >
                  <Link to="/free-trial">
                    {isAr ? "حجز حصة مجانية" : isId ? "Pesan Kelas Gratismu" : de("Book Your Free Class")}
                    <ArrowRight className="h-5 w-5 rtl:rotate-180" />
                  </Link>
                </Button>

                <PriceTeaser source="final_cta" className="!text-ivory/70 [&_strong]:!text-ivory [&_a]:!text-ivory [&_a]:!decoration-ivory/40" />

                <div className="flex flex-wrap items-center justify-center gap-x-6 md:justify-start">
                  <Link to="/placement-test" className={QUIET_LINK}>
                    <KloverIcon name="game-topik-sheet" className="h-5 w-5" />
                    {isAr ? "أو تحديد المستوى مجانًا" : isId ? "atau ikuti tes penempatan gratis" : de("or take the free placement test")}
                  </Link>
                  <a
                    href={WHATSAPP_BASE}
                    onClick={(e) => { e.preventDefault(); trackAndOpenWhatsApp(WHATSAPP_BASE, { cta_label: "final_cta_homepage" }); }}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={QUIET_LINK}
                  >
                    <KloverIcon name="chat-annyeong" className="h-5 w-5" />
                    {isAr ? "أو التواصل عبر واتساب" : isId ? "atau hubungi kami di WhatsApp" : de("or message us on WhatsApp")}
                  </a>
                  <button type="button" onClick={() => openMessageBox("final_cta_homepage")} className={QUIET_LINK}>
                    <KloverIcon name="chat-annyeong" className="h-5 w-5" />
                    {isAr ? "أو اترك رسالة هنا" : isId ? "atau tinggalkan pesan di sini" : de("or leave a message here")}
                  </button>
                </div>

                {/* 30 minutes: typed, and it can diverge from the stub above.
                    The real duration is `duration_min ?? 30` in
                    useUpcomingTrialSlots.ts - see the note there. */}
                <p className="text-xs text-ivory/60">
                  {isAr ? "بدون بطاقة بنكية · ٣٠ دقيقة · معلمة حقيقية" : isId ? "Tanpa kartu kredit · 30 menit · Pengajar sungguhan" : de("No credit card · 30 minutes · A real teacher")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className={`mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-2 ${reveal("delay-300")}`}>
          <div className="flex items-center gap-3 rounded-2xl border-2 border-charcoal bg-ivory px-5 py-4 text-start">
            <KloverIcon name="calendar-check" className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-sm font-extrabold leading-tight text-charcoal">
                {isAr ? "أول حصة مجانية" : isId ? "Kelas pertamamu gratis" : de("Your first class is free")}
              </p>
              <p className="mt-0.5 text-xs text-charcoal/75">
                {isAr ? "دون دفع ودون بطاقة بنكية. وبعد الاشتراك، إن لم تكن الحصة المدفوعة الأولى مناسبة، يُردّ المبلغ أو يُعاد الحجز." : isId ? "Tidak perlu bayar, tidak perlu kartu. Setelah mendaftar, jika kelas berbayar pertamamu kurang cocok, kami kembalikan uangmu atau jadwalkan ulang." : de("Nothing to pay and no card needed. Once you enroll, if your first paid class isn't right for you, we refund or rebook.")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border-2 border-charcoal bg-ivory px-5 py-4 text-start">
            <KloverIcon name="chat-annyeong" className="h-9 w-9 shrink-0" />
            {/* Was the 2,000+ community line, which the CommunityBand above
                already says; replaced 18 Nov 2026 so the CTA does not repeat. */}
            <p className="text-sm font-bold leading-snug text-charcoal">
              {isAr
                ? "حصص مباشرة أونلاين، من أي مكان في العالم"
                : de("Live online classes, from anywhere in the world")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
