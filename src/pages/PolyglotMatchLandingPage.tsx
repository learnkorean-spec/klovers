import { de } from "@/i18n/deRuntime";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ShieldCheck, MessageCircle, Lock, X, Heart } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { SITE_URL } from "@/lib/siteConfig";
import { exchangeStep } from "@/lib/exchangeFunnel";
import { ExchangeJourney } from "@/components/exchange/ExchangeJourney";

// PolyglotMatch — a distinct, dark "night mode" visual identity for the
// swipe-matching side of Language Exchange, shown as its own brand with a
// small "by Klovers" tag rather than folded into Klovers' yellow chrome.
// Deliberately does NOT use the global <Header>/<Footer>: this page is meant
// to read as its own product on first glance.
//
// This IS /exchange and /ar/exchange (9 Nov 2026, Re: "must be here") — the
// front door people land on. The actual swipe/match/chat app (unchanged) now
// lives one level down at /exchange/app, which every CTA on this page links
// to. /polyglotmatch redirects here so the short-lived standalone route
// doesn't become a dead or duplicate URL.
//
// Built from the "Midnight Match" design concept explored with Re; see the
// project doc claude/language-exchange-feature.md for context.

const PAGE_URL_EN = `${SITE_URL}/exchange`;
const PAGE_URL_AR = `${SITE_URL}/ar/exchange`;

const PolyglotMatchLandingPage = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const appPath = isAr ? "/ar/exchange/app" : "/exchange/app";
  const onStart = () => exchangeStep("landing_start");

  useEffect(() => {
    exchangeStep("landing_view");
  }, []);

  useSEO({
    title: isAr
      ? "PolyglotMatch: شريك لتبادل اللغة، من كلوفرز"
      : isId
      ? "PolyglotMatch, Pencocokan Pertukaran Bahasa dari Klovers"
      : de("PolyglotMatch: Language Exchange Partners, by Klovers"),
    description: isAr
      ? "اسحب وتطابق ومارس اللغة مع شريك. تبادل لغوي مجاني، بشخصيات رمزية بدل الصور، داخل كلوفرز."
      : isId
      ? "Geser, dapatkan kecocokan, dan berlatih bersama. Pencocokan pertukaran bahasa gratis, dengan avatar, bukan foto, di dalam Klovers."
      : de("Swipe, match, and practice together. Free language-exchange matching with avatars instead of photos, inside Klovers."),
    canonical: isAr ? PAGE_URL_AR : PAGE_URL_EN,
    alternates: { en: PAGE_URL_EN, ar: PAGE_URL_AR },
  });

  const dir = isAr ? "rtl" : "ltr";

  const steps = [
    {
      n: "١",
      nEn: "1",
      title: isAr ? "جهّز ملفك" : isId ? "Buat profilmu" : de("Build your profile"),
      body: isAr
        ? "شخصية ولغات وما تبحث عنه، في أقل من دقيقة."
        : isId
        ? "Avatar, bahasa, dan apa yang kamu cari. Kurang dari semenit."
        : de("Avatar, languages, and what you're looking for, in under a minute."),
      grad: "from-[#FF3EA5] to-[#8B5CF6]",
    },
    {
      n: "٢",
      nEn: "2",
      title: isAr ? "اسحب واكتشف" : isId ? "Geser dan temukan" : de("Swipe and discover"),
      body: isAr
        ? "تصفّح ملفات متعلمين آخرين، وأعجب بمن يثير اهتمامك."
        : isId
        ? "Jelajahi profil pelajar lain, dan sukai yang cocok denganmu."
        : de("Browse other learners' profiles and like the ones you connect with."),
      grad: "from-[#8B5CF6] to-[#FFE600] text-[#0C0A16]",
    },
    {
      n: "٣",
      nEn: "3",
      title: isAr ? "تطابق ثم محادثة" : isId ? "Cocok, lalu mengobrol" : de("Match, then chat"),
      body: isAr
        ? "عند التطابق المتبادل، تُفتح المحادثة فورًا داخل كلوفرز."
        : isId
        ? "Saat saling menyukai, obrolan langsung terbuka di dalam Klovers."
        : de("On a mutual like, the chat opens instantly inside Klovers."),
      grad: "from-[#FF3EA5] to-[#FFE600] text-[#0C0A16]",
    },
  ];

  const safety = isAr
    ? [
        "العمر 16 سنة أو أكثر فقط",
        "لا ترسل أبدًا أموالًا أو كلمات مرور",
        "التقِ في مكان عام أولًا",
        "إبلاغ وحظر فوريّان، في أي وقت",
      ]
    : isId
    ? [
        "Hanya untuk usia 16 tahun ke atas",
        "Jangan pernah kirim uang atau kata sandi",
        "Bertemu di tempat umum dulu",
        "Laporkan dan blokir langsung, kapan saja",
      ]
    : [
        de("16+ only"),
        de("Never send money or passwords"),
        de("Meet in a public place first"),
        de("Report and block instantly, anytime"),
      ];

  return (
    <div dir={dir} lang={language} className="min-h-screen bg-[#0C0A16] text-[#F3F1FA]">
      <style>{`
        .pm-display { font-family: 'Poppins', 'Cairo', sans-serif; }
        .pm-grad-text {
          background: linear-gradient(90deg,#FF3EA5,#8B5CF6,#FFE600,#FF3EA5);
          -webkit-background-clip: text; background-clip: text; color: transparent;
          background-size: 200% auto;
          animation: pm-grad-shift 6s ease-in-out infinite;
        }
        @keyframes pm-grad-shift { 0%, 100% { background-position: 0% center; } 50% { background-position: 100% center; } }
        @keyframes pm-fade-up { 0% { opacity: 0; transform: translateY(14px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes pm-float { 0%, 100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-10px) rotate(1.5deg); } }
        .pm-fade-up { animation: pm-fade-up 0.6s cubic-bezier(0.2,0.8,0.2,1) both; }
        .pm-float { animation: pm-float 5s ease-in-out infinite; }
        .pm-hero-card { transition: transform 0.35s cubic-bezier(0.2,0.8,0.2,1); }
        .pm-hero-card:hover { transform: scale(1.035) rotate(0deg) !important; animation-play-state: paused; }
        .pm-step-card { transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease; }
        .pm-step-card:hover { transform: translateY(-6px); border-color: rgba(255,62,165,0.4); box-shadow: 0 20px 40px -20px rgba(139,92,246,0.5); }
        .pm-pill { transition: transform 0.2s ease, background-color 0.2s ease; }
        .pm-pill:hover { transform: translateY(-2px); background-color: rgba(255,255,255,0.1); }
      `}</style>

      {/* ambient glow */}
      <div className="pointer-events-none fixed -top-24 right-[-120px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,62,165,0.30),transparent_70%)] blur-xl" />
      <div className="pointer-events-none fixed top-[420px] left-[-160px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,230,0,0.16),transparent_70%)] blur-xl" />

      {/* NAV — pinned ltr so the logo always sits on the left, even in the
          Arabic/RTL layout (brand mark position shouldn't flip). */}
      <div dir="ltr" className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <Link to={isAr ? "/ar" : "/"} className="flex items-center gap-2.5" aria-label={isAr ? "العودة إلى كلوفرز" : isId ? "Kembali ke Klovers" : de("Back to Klovers")}>
          <div className="flex h-10 w-10 items-center justify-center pm-fuse rounded-xl text-lg font-extrabold text-[#0C0A16]">
            P
          </div>
          <div className="flex flex-col leading-tight">
            <span className="pm-display text-[19px] font-extrabold tracking-tight">PolyglotMatch</span>
            <span className="text-[11px] font-bold text-[#FFE600] hover:text-[#FFF59A] transition">
              {isAr ? "من كلوفرز · by Klovers" : isId ? "dari Klovers" : de("by Klovers")}
            </span>
          </div>
        </Link>
        <Link
          to={appPath}
          onClick={onStart}
          className="pm-fuse-btn rounded-full px-5 py-2.5 text-sm font-extrabold transition hover:-translate-y-0.5"
        >
          {isAr ? "ابدأ الآن" : isId ? "Mulai mencocokkan" : de("Start matching")}
        </Link>
      </div>

      {/* HERO */}
      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-10 px-6 pb-12 pt-4 sm:gap-14 sm:pb-24 sm:pt-8">
        <div className="min-w-0 flex-[999_1_420px]">
          <span className="pm-fade-up inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-4 py-1.5 text-[13px] font-bold text-[#D9D4F0]">
            ⚡ {isAr ? "مجاني بالكامل" : isId ? "Sepenuhnya gratis" : de("Completely free")}
          </span>
          <h1 className="pm-display pm-fade-up mt-6 text-[36px] font-bold leading-[1.1] sm:text-[52px]" style={{ animationDelay: "80ms" }}>
            {isAr ? (
              <>
                اسحب. تطابق.
                <br />
                <span className="pm-grad-text">مارس اللغة مع شريك.</span>
              </>
            ) : isId ? (
              <>
                Geser. Cocok.
                <br />
                <span className="pm-grad-text">Berlatih bersama.</span>
              </>
            ) : (
              <>
                {de("Swipe. Match.")}
                <br />
                <span className="pm-grad-text">{de("Practice together.")}</span>
              </>
            )}
          </h1>
          <p className="pm-fade-up mt-6 max-w-[520px] text-[19px] leading-[1.8] text-[#C3BEDB]" style={{ animationDelay: "160ms" }}>
            {isAr
              ? "ابحث عن شريك لتبادل اللغة أو زميل يتعلم اللغة نفسها، ثم ابدأ المحادثة داخل كلوفرز."
              : isId
              ? "Temukan teman pertukaran bahasa, atau teman yang belajar bahasa yang sama, lalu mengobrol di dalam Klovers."
              : de("Find a language-exchange partner, or someone learning the same language as you, and chat inside Klovers.")}
          </p>
          <div className="pm-fade-up mt-8 flex flex-wrap gap-3.5" style={{ animationDelay: "240ms" }}>
            <Link
              to={appPath}
          onClick={onStart}
              className="inline-flex items-center justify-center pm-fuse-btn rounded-full px-6 py-3.5 text-[16px] sm:px-8 sm:py-4 sm:text-[17px] font-extrabold transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-10px_rgba(255,62,165,0.6)]"
            >
              {isAr ? "جرّب الآن مجانًا" : isId ? "Coba sekarang, gratis" : de("Try it now, free")}
            </Link>
            <a
              href="#safety"
              className="inline-flex items-center justify-center rounded-full border-2 border-white/35 px-6 py-3.5 text-[16px] sm:px-8 sm:py-4 sm:text-[17px] font-bold text-[#F3F1FA] transition hover:-translate-y-0.5 hover:border-white/60"
            >
              {isAr ? "قواعد السلامة" : isId ? "Aturan keamanan" : de("Safety rules")}
            </a>
          </div>
        </div>

        <div className="flex min-w-[280px] flex-1 justify-center">
          <div className="pm-float pm-hero-card w-full max-w-[340px] overflow-hidden rounded-[22px] border border-white/[0.08] bg-[#171329] shadow-[0_0_0_1px_rgba(255,230,0,0.35),0_20px_60px_-20px_rgba(255,62,165,0.5)]">
            <div className="relative h-[240px] overflow-hidden">
              <img
                src="/assets/exchange/avatars/lina-cafe-yellow.webp"
                alt={isAr ? "لينا من كلوفرز" : isId ? "Lina dari KLOVERS" : de("Lina from KLOVERS")}
                width={384}
                height={384}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171329] via-transparent to-transparent" />
              <span className="absolute start-3 top-3 rounded-full bg-[#FFE600] px-3 py-1 text-[11px] font-extrabold text-[#0C0A16]">
                {isAr ? "من قصة كلوفرز" : isId ? "Dari cerita KLOVERS" : de("From the KLOVERS story")}
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[17px] font-extrabold">{isAr ? "لينا" : isId ? "Lina" : de("Lina")}</div>
                  <div className="text-[13px] text-[#A79FC9]">
                    {isAr ? "تتعلم الكورية · دراما ومقاهٍ" : isId ? "Belajar bahasa Korea · K-drama & kafe" : de("Learning Korean · K-dramas & cafés")}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFE600]/40 bg-[#FFE600]/10 px-3 py-1 text-[13px] font-bold text-[#FFE600]">
                                    {isAr ? "مثال" : isId ? "Contoh" : de("Example")}
                </span>
              </div>
              <div className="mt-5 flex gap-3">
                <div className="flex flex-1 items-center justify-center rounded-2xl border border-white/10 bg-white/5 py-3.5 transition hover:-translate-y-0.5 hover:border-[#FF3EA5]/40 hover:bg-[#FF3EA5]/10">
                  <X className="h-5 w-5" />
                </div>
                <div className="flex flex-1 items-center justify-center pm-fuse-btn rounded-2xl py-3.5 transition hover:-translate-y-0.5 hover:brightness-110">
                  <Heart className="h-5 w-5 fill-[#0C0A16]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TRUST STRIP */}
      <div className="relative mx-auto flex max-w-6xl flex-wrap justify-center gap-2.5 px-6 pb-12 sm:gap-3.5 sm:pb-16">
        {(isAr
          ? [
              "🎭 شخصيات رمزية فقط، دون صور",
              "💬 محادثة داخل كلوفرز، دون رقم هاتف",
              "🔞 16+ وإبلاغ بضغطة واحدة",
              "👤 لكل عضو حساب على كلوفرز",
            ]
          : isId
          ? [
              "🎭 Hanya avatar, tanpa foto",
              "💬 Mengobrol di dalam Klovers, tanpa nomor telepon",
              "🔞 16+ dengan laporan sekali ketuk",
              "👤 Setiap anggota punya akun Klovers",
            ]
          : [
              de("🎭 Avatars only, no photos"),
              de("💬 Chat inside Klovers, no phone number needed"),
              de("🔞 16+ with one-tap reporting"),
              de("👤 Every member has a Klovers account"),
            ]
        ).map((pill) => (
          <span key={pill} className="pm-pill rounded-full border border-white/10 bg-white/[0.06] px-4 py-1.5 text-[13px] font-bold text-[#D9D4F0]">
            {pill}
          </span>
        ))}
      </div>

      {/* HOW IT WORKS */}
      <div className="relative mx-auto max-w-6xl px-6 pb-14 sm:pb-24">
        <h2 className="pm-display mb-7 text-center text-[26px] sm:mb-12 font-bold sm:text-[34px]">
          {isAr ? "ثلاث خطوات للعثور على شريك" : isId ? "Tiga langkah menemukan teman" : de("Three steps to a partner")}
        </h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="pm-step-card pm-fade-up rounded-[22px] border border-white/[0.08] bg-[#171329] p-5 flex items-start gap-4 sm:block sm:p-7"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${s.grad} font-extrabold`}>
                {isAr ? s.n : de(s.nEn)}
              </div>
              <div>
                <h3 className="mb-1 text-[19px] font-bold sm:mb-2 sm:mt-4">{s.title}</h3>
                <p className="text-[15px] leading-[1.8] text-[#BDB6D9]">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* THE JOURNEY CONTINUES (19 Nov 2026) */}
      <ExchangeJourney isAr={isAr} isId={isId} />

      {/* SAFETY */}
      <div id="safety" className="bg-[#120F22] px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF3EA5]/30 bg-[#FF3EA5]/10 px-4 py-1.5 text-[13px] font-bold text-[#FF8FC8]">
            <ShieldCheck className="h-3.5 w-3.5" /> {isAr ? "سلامتك أولًا" : isId ? "Keamananmu dulu" : de("Your safety first")}
          </span>
          <h2 className="pm-display mt-6 mb-8 text-[26px] font-bold sm:text-[32px]">
            {isAr ? "قواعد بسيطة تحافظ على الجميع" : isId ? "Aturan sederhana untuk semua" : de("A few simple rules for everyone")}
          </h2>
          <div className="grid gap-3 text-start sm:grid-cols-2 sm:gap-4">
            {safety.map((item) => (
              <div
                key={item}
                className="pm-step-card rounded-[22px] border border-white/[0.08] bg-[#171329] p-5 flex items-center gap-3"
              >
                <Lock className="h-4 w-4 shrink-0 text-[#A79FC9]" />
                <span className="text-[15px]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* COMMUNITY BANNER — purely decorative marketing art, never shown inside
          the actual swipe app. Features Cluby (KLOVERS' canon mascot, kept
          pixel-faithful to its reference) alongside two brand-new, original
          people who are NOT Adam/Lina and are not presented as a match
          candidate — this is chrome around the product, not a profile. */}
      <div className="relative mx-auto max-w-5xl px-6 pt-14 sm:pt-20">
        <div className="pm-step-card overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#171329]">
          <div className="grid items-center gap-0 sm:grid-cols-2">
            <img
              src="/assets/exchange/cluby-study-buddies.webp"
              width={1200}
              height={800}
              alt={isAr ? "كلوبي مع متعلمين يتبادلون اللغة" : isId ? "Cluby bersama pelajar yang bertukar bahasa" : de("Cluby with language-exchange learners")}
              className="h-[260px] w-full object-cover sm:h-[340px]"
              loading="lazy"
            />
            <div className="p-8 sm:p-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF3EA5]/30 bg-[#FF3EA5]/10 px-4 py-1.5 text-[13px] font-bold text-[#FF8FC8]">
                <Sparkles className="h-3.5 w-3.5" />
                {isAr ? "كلوبي يشجعك" : isId ? "Cluby mendukungmu" : de("Cluby's cheering you on")}
              </span>
              <h3 className="pm-display mt-4 text-[22px] font-bold sm:text-[26px]">
                {isAr
                  ? "تعلّم لغة جديدة مع أصدقاء حقيقيين"
                  : isId
                  ? "Belajar bahasa baru bersama teman belajar sungguhan"
                  : de("Learn a new language with real study buddies")}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.8] text-[#A79FC9]">
                {isAr
                  ? "تمرّنا معًا، وتبادلا الضحك، وتقدّما خطوة بخطوة."
                  : isId
                  ? "Berlatih, tertawa, dan maju bersama."
                  : de("Practice, laugh, and make progress together.")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="relative px-6 py-16 text-center sm:py-24">
        <h2 className="pm-display mb-4 text-[30px] font-bold sm:text-[40px]">
          <span className="pm-grad-text">{isAr ? "شريكك القادم" : isId ? "Kecocokan berikutmu" : de("Your next match")}</span>{" "}
          {isAr ? "على بُعد سحبة واحدة" : isId ? "tinggal satu geseran lagi" : de("is one swipe away")}
        </h2>
        <p className="mb-8 text-[16px] text-[#A79FC9]">
          {isAr ? "مجاني، ويستغرق إعداد الملف دقيقة تقريبًا." : isId ? "Gratis, dan profilmu siap dalam sekitar satu menit." : de("Free, and your profile takes about a minute.")}
        </p>
        <Link
          to={appPath}
          onClick={onStart}
          className="inline-flex items-center gap-2 pm-fuse-btn rounded-full px-12 py-[18px] text-[19px] font-extrabold transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-12px_rgba(255,62,165,0.7)]"
        >
          <Sparkles className="h-5 w-5" />
          {isAr ? "ابدأ التطابق الآن" : isId ? "Mulai mencocokkan sekarang" : de("Start matching now")}
        </Link>
      </div>

      <div className="border-t border-white/[0.08] px-6 py-6 text-center text-[13px] text-[#A79FC9]">
        <div className="flex items-center justify-center gap-1.5">
          <MessageCircle className="h-3.5 w-3.5" />
          {isAr ? "PolyglotMatch © ٢٠٢٦، من كلوفرز · تبادل اللغة" : isId ? "PolyglotMatch © 2026, dari Klovers. Pertukaran Bahasa" : de("PolyglotMatch © 2026, by Klovers · Language Exchange")}
        </div>
      </div>
    </div>
  );
};

export default PolyglotMatchLandingPage;
