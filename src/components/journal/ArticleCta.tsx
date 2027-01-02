import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import KloverIcon from "@/components/KloverIcon";
import { useNextFreeClass, freeClassHref } from "@/components/NextFreeClassTime";
import { arabicTwinOf } from "@/lib/arabicRoutes";
import { articleLevel } from "@/lib/articleVocab";
import { trackJourney } from "@/lib/journeyAnalytics";
import { de } from "@/i18n/deRuntime";

/**
 * The two offers inside an article (2 Jan 2027).
 *
 * In 28 days 809 sessions opened an article and 6 pressed a course button.
 * About 270 articles sent that button straight to the payment or course pages
 * (/enroll-now, /enroll, /courses): far too big a step for someone who came to
 * read about ghosts or family words. Of the same readers, 21 went on to the
 * Hangul game by themselves. So:
 *
 *  - early in the text: the small step, the free Hangul game (or the placement
 *    test when the article is above beginner level);
 *  - at the end: the free class, with its real next time.
 *
 * Articles with their own destination (textbook, scholarships, contact) keep it.
 */
const COLD_TARGETS = ["/enroll-now", "/enroll", "/courses", "/free-trial"];
export const usesArticleCta = (ctaUrl?: string | null) =>
  !ctaUrl || COLD_TARGETS.includes(ctaUrl.replace(/^\/ar(?=\/)/, "").replace(/[?#].*$/, ""));

interface Props {
  slug: string;
  ctaText?: string | null;
  /** The words: the reader's display language. */
  isAr: boolean;
  isId: boolean;
  /** The article itself is Arabic, so its links open the Arabic pages. */
  arabicArticle: boolean;
}

const local = (path: string, ar: boolean) => (ar ? arabicTwinOf(path) ?? path : path);

export const ArticleEarlyCta = ({ slug, isAr, isId, arabicArticle }: Props) => {
  const test = articleLevel(slug) !== "beginner" || /topik/.test(slug);
  const click = (cta: string) => trackJourney("course_cta_clicked", { cta, position: "early", slug });
  return (
    <aside className="my-10 flex flex-col gap-4 rounded-2xl border-2 border-klovers-yellow bg-card p-5 sm:flex-row sm:items-center">
      <KloverIcon name={test ? "growth-chart" : "chat-annyeong"} className="h-14 w-14 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-lg font-bold leading-snug text-foreground">
          {test
            ? isAr ? "ما مستواك في الكورية؟" : isId ? "Di level mana bahasa Koreamu?" : de("What is your Korean level?")
            : isAr ? "هل يمكنك قراءة 한국؟" : isId ? "Bisa membaca 한국?" : de("Can you read 한국?")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {test
            ? isAr ? "اختبار مجاني دون تسجيل، والنتيجة فورية." : isId ? "Tes gratis tanpa daftar, hasilnya langsung." : de("A free test with no sign-up. You see the result at once.")
            : isAr ? "الحروف الكورية أسهل مما تبدو. لعبة مجانية قصيرة، دون تسجيل." : isId ? "Huruf Korea lebih mudah dari kelihatannya. Game gratis dan singkat, tanpa daftar." : de("Korean letters are easier than they look. A short free game, no sign-up.")}
        </p>
      </div>
      <Button asChild className="min-h-11 shrink-0 gap-2">
        <Link
          to={test ? local("/placement-test", arabicArticle) : `${local("/games", arabicArticle)}?game=hangul`}
          onClick={() => click(test ? "article_placement" : "article_hangul_game")}
        >
          {test
            ? isAr ? "بدء الاختبار" : isId ? "Mulai tes" : de("Start the test")
            : isAr ? "تجربة اللعبة" : isId ? "Coba gamenya" : de("Try the game")}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </Button>
    </aside>
  );
};

export const ArticleEndCta = ({ slug, ctaText, isAr, isId, arabicArticle }: Props) => {
  const next = useNextFreeClass();
  const click = (cta: string) => trackJourney("course_cta_clicked", { cta, position: "end", slug });
  return (
    <aside className="mt-12 space-y-4 rounded-2xl border border-primary/20 bg-primary/5 p-6 text-center sm:p-8">
      {ctaText && <p className="text-sm font-bold text-foreground/80">{ctaText}</p>}
      <p className="text-xl font-bold text-foreground">
        {isAr ? "أول حصة مجانية مع معلمة حقيقية، دون بطاقة بنكية" : isId ? "Kelas pertamamu gratis bersama guru sungguhan, tanpa kartu kredit" : de("Your first class is free, with a real teacher and no credit card")}
      </p>
      {next && <p className="text-sm font-semibold text-foreground">{next}</p>}
      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="w-full gap-2 sm:w-auto">
          <Link to={local(freeClassHref(next), arabicArticle)} onClick={() => click("article_free_class")}>
            {isAr ? "حجز حصة مجانية" : isId ? "Pesan Kelas Gratis" : de("Book Free Class")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
          <Link to={local("/pricing", arabicArticle)} onClick={() => click("article_cta_pricing")}>
            {isAr ? "عرض الدورات والأسعار" : isId ? "Lihat Kursus & Harga" : de("View Courses & Pricing")}
          </Link>
        </Button>
      </div>
    </aside>
  );
};
