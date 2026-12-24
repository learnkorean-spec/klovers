import { useLanguage } from "@/contexts/LanguageContext";
import { RATING, trustCopy } from "@/lib/trustFigures";

/**
 * The same proof under the buttons of every course: the Google rating and the
 * teacher's own students. Both are about Klovers and its teacher, not about
 * one language, so they are true on each page (Re, 24 Dec 2026).
 */
const CourseTrustLine = ({ className = "" }: { className?: string }) => {
  const { language } = useLanguage();
  const trust = trustCopy(language);
  return (
    <p className={`mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm ${className}`}>
      <a href={RATING.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
        {trust.rating}
      </a>
      <span aria-hidden="true">·</span>
      <span>{trust.studentsTaught}</span>
    </p>
  );
};

export default CourseTrustLine;
