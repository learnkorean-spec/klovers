import { de } from "@/i18n/deRuntime";
import { MessageCircle, Facebook, Phone, Mail } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import { CONTACT_EMAIL } from "@/lib/siteConfig";
import { toArabicDigits } from "@/lib/trustFigures";
import InstallAppButton from "@/components/InstallAppButton";
import { openMessageBox } from "@/lib/messageBox";
import PageFaq from "@/components/PageFaq";

const TiktokIcon = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const Footer = () => {
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";

  const learnLinks = isAr
    ? [{ to: "/hangul-starter", label: "ورقة هانغول المجانية" }, { to: "/textbook", label: "الكتاب المدرسي" }, { to: "/games", label: "الألعاب" }, { to: "/review", label: "مراجعة المفردات" }, { to: "/placement-test", label: "اختبار تحديد المستوى" }, { to: "/shop", label: "متجر كلوفرز" }, { to: "/journey", label: "رحلة كوريا" }, { to: "/topik-exam-preparation", label: "التحضير لاختبار TOPIK" }, { to: "/learn-korean-kdramas", label: "تعلّم الكورية من الدراما" }, { to: "/scholarships", label: "المنح الدراسية" }]
    : isId
    ? [{ to: "/hangul-starter", label: "Lembar Hangul Gratis" }, { to: "/textbook", label: "Buku Teks" }, { to: "/games", label: "Permainan" }, { to: "/review", label: "Ulasan Kosakata" }, { to: "/placement-test", label: "Tes Penempatan" }, { to: "/shop", label: "Klovers Supply" }, { to: "/journey", label: "Perjalanan Korea" }, { to: "/topik-exam-preparation", label: "Persiapan Ujian TOPIK" }, { to: "/learn-korean-kdramas", label: "Belajar Korea dengan K-Drama" }, { to: "/scholarships", label: "Beasiswa" }]
    : [{ to: "/hangul-starter", label: "Free Hangul Sheet" }, { to: "/textbook", label: "Textbook" }, { to: "/games", label: "Games" }, { to: "/review", label: "Vocabulary Review" }, { to: "/placement-test", label: "Placement Test" }, { to: "/shop", label: "Klovers Supply" }, { to: "/journey", label: "Korea Journey" }, { to: "/topik-exam-preparation", label: "TOPIK Preparation" }, { to: "/learn-korean-kdramas", label: "Learn Korean with K-Dramas" }, { to: "/scholarships", label: "Scholarships" }];

  // Reham's personal 1:1 lessons (19 Oct 2026) — a separate, lighter-weight
  // offering from the Korean group courses above, so these get their own
  // footer column rather than being folded into "Learn".
  const personalLessonLinks = isAr
    ? [{ to: "/learn-hungarian", label: "المجرية (خاصة وجماعية)" }, { to: "/learn-english", label: "الإنجليزية (خاصة وجماعية)" }, { to: "/learn-arabic", label: "العربية (خاصة وجماعية)" }]
    : isId
    ? [{ to: "/learn-hungarian", label: "Hungaria (privat & grup)" }, { to: "/learn-english", label: "Inggris (privat & grup)" }, { to: "/learn-arabic", label: "Arab (privat & grup)" }]
    : [{ to: "/learn-hungarian", label: "Hungarian (private & group)" }, { to: "/learn-english", label: "English (private & group)" }, { to: "/learn-arabic", label: "Arabic (private & group)" }];

  const companyLinks = isAr
    ? [{ to: "/courses", label: "الدورات" }, { to: "/pricing", label: "الأسعار" }, { to: "/about", label: "من نحن" }, { to: "/blog", label: "المدونة" }, { to: "/contact", label: "تواصل معنا" }, { to: "/faq", label: "الأسئلة الشائعة" }]
    : isId
    ? [{ to: "/courses", label: "Kursus" }, { to: "/pricing", label: "Harga" }, { to: "/about", label: "Tentang Kami" }, { to: "/blog", label: "Blog" }, { to: "/contact", label: "Kontak" }, { to: "/faq", label: "FAQ" }]
    : [{ to: "/courses", label: "Courses" }, { to: "/pricing", label: "Pricing" }, { to: "/about", label: "About" }, { to: "/blog", label: "Blog" }, { to: "/contact", label: "Contact" }, { to: "/faq", label: "FAQ" }];

  /**
   * One hover for all three, and it is the brand's.
   *
   * These used to light up in Telegram blue, pure black and Facebook blue —
   * three colours Klovers does not own, on the one surface where the brand
   * signs its name. The ICON already says which platform each button is.
   */
  const social = [
    { href: "https://t.me/+Fu5T7d4wLMsxNDY9", Icon: MessageCircle, label: "Telegram" },
    { href: "https://www.tiktok.com/@kloversegy", Icon: TiktokIcon, label: "TikTok" },
    { href: "https://www.facebook.com/kloversegy", Icon: Facebook, label: "Facebook" },
  ];

  return (
    <>
    <PageFaq />
    <footer className="bg-foreground text-background">
      {/* Main footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 mb-10">

          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <span className="font-bold text-xl">{isAr ? "كلوفرز" : isId ? "Klovers" : de("Klovers")}</span>
            </Link>
            <p className="text-background/70 text-sm leading-relaxed mb-4">
              {t("footer", "tagline")}
            </p>
            <InstallAppButton />
            <div className="space-y-1.5 text-background/70 text-sm">
              <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2 py-1 hover:text-primary transition-colors">
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {CONTACT_EMAIL}
              </a>
              <a href="tel:+201010003084" className="flex items-center gap-2 py-1 hover:text-primary transition-colors">
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> +201010003084
              </a>
              <button
                type="button"
                onClick={() => openMessageBox("footer")}
                className="flex min-h-11 items-center gap-2 py-1 font-semibold text-background hover:text-primary transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {isAr ? "راسلنا من هنا" : isId ? "Kirim pesan di sini" : de("Send us a message")}
              </button>
            </div>
          </div>

          {/* Learn */}
          <div>
            <h3 className="font-semibold mb-4 text-background">{isAr ? "تعلم" : isId ? "Belajar" : de("Learn")}</h3>
            <ul className="space-y-1">
              {learnLinks.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-background/65 hover:text-primary text-sm transition-colors">
                    {de(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Personal lessons (Hungarian, English, Arabic — 19 Oct 2026) */}
          <div>
            <h3 className="font-semibold mb-4 text-background">{isAr ? "دروس خاصة وجماعية" : isId ? "Les Privat & Grup" : de("Private & Group Lessons")}</h3>
            <ul className="space-y-1">
              {personalLessonLinks.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-background/65 hover:text-primary text-sm transition-colors">
                    {de(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-4 text-background">{isAr ? "الشركة" : isId ? "Perusahaan" : de("Company")}</h3>
            <ul className="space-y-1">
              {companyLinks.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1 text-background/65 hover:text-primary text-sm transition-colors">
                    {de(label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            {/* h3, not h4. The page runs h1 (hero) then an h2 per section, so
                an h4 here skipped a level for anyone navigating by headings. */}
            <h3 className="font-semibold mb-4 text-background">{t("footer", "joinCommunity")}</h3>
            <p className="text-background/60 text-xs mb-4 leading-relaxed">
              {isAr
                ? "مجتمع يجمع متعلمي اللغة الكورية حول العالم، ومساحة للتواصل معهم."
                : isId
                ? "Bergabunglah dengan komunitas kami dan terhubung dengan pelajar bahasa Korea di seluruh dunia."
                : de("Join our community and connect with Korean learners worldwide.")}
            </p>
            <div className="flex gap-2 flex-wrap">
              {social.map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="h-11 w-11 rounded-lg border border-background/25 flex items-center justify-center text-background/70 transition-all hover:bg-klovers-yellow hover:border-klovers-yellow hover:text-charcoal"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
            {/* TeacherOn badge: also verifies the website link on Reham's TeacherOn profile */}
            <a
              href="https://www.teacheron.com/tutor/fiHa?r=fiHa"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4"
            >
              <img
                src="https://www.teacheron.com/resources/assets/img/badges/writeToReview.png"
                alt={de("Write a review for Reham on TeacherOn")}
                width={160}
                height={68}
                loading="lazy"
              />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar.
          The name is written here rather than read from translations'
          footer.copyright, which still says "Klovers Korean Courses": the
          23 Sep review found the brand named "Academy" everywhere else and
          "Korean Courses" only here. */}
      <div className="border-t border-background/15">
        <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* /70, not /45. On the charcoal footer the old value measured
              3.9:1 - under AA's 4.5:1 for text this size, on the copyright
              line, which is the one piece of text a reader has no other way
              to reach. /70 is 7.2:1. */}
          <p className="text-background/70 text-xs">
            © {isAr ? toArabicDigits(new Date().getFullYear()) : new Date().getFullYear()}{" "}
            {isAr ? "كلوفرز. جميع الحقوق محفوظة." : isId ? "Klovers. Semua hak dilindungi." : de("Klovers. All rights reserved.")}
          </p>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="inline-block py-1 text-background/75 hover:text-background text-xs transition-colors">
              {isAr ? "سياسة الخصوصية" : isId ? "Kebijakan Privasi" : de("Privacy Policy")}
            </Link>
            <Link to="/terms" className="inline-block py-1 text-background/75 hover:text-background text-xs transition-colors">
              {isAr ? "الشروط والأحكام" : isId ? "Syarat Layanan" : de("Terms of Service")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
};

export default Footer;
