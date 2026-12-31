import type { StaticCopy } from "@/lib/staticCopy";

/** The article exactly as it came in the HTML; our own build output, no visitor text in it. */
const StaticArticle = ({ copy }: { copy: StaticCopy }) => (
  <main id="main-content" className="pt-24 pb-16">
    <article
      data-testid="static-article"
      lang={copy.lang}
      dir={copy.dir}
      className="prose prose-base container mx-auto max-w-3xl px-4 text-foreground prose-headings:text-foreground prose-a:text-foreground prose-strong:text-foreground prose-img:rounded-xl"
      dangerouslySetInnerHTML={{ __html: copy.html }}
    />
  </main>
);

export default StaticArticle;
