import { de } from "@/i18n/deRuntime";
import { Link } from "react-router-dom";
import { Landmark, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { logEngagementEvent } from "@/lib/leadTracking";
import OptimizedImage from "@/components/OptimizedImage";

/**
 * CultureHeritageSection — "Korean isn't just grammar, it's a whole culture."
 *
 * This component has no live mount point (confirmed orphan, see
 * KNOWN_ORPHAN_BACKLOG in src/config/__tests__/kloversWorld.test.ts); it is
 * translated to Bahasa for consistency with the rest of the Bahasa rollout,
 * same as EggTeaser/HomeGamesSection. The `slugId` values follow the existing
 * `-ar` suffix convention by name only — unlike the EN/AR slugs below, they
 * were not checked against a live `blog_posts` row, since there is nothing
 * mounted here to actually click through yet. Verify before mounting this.
 *
 * Every tile here is a real, already-published Klovers blog post — verified
 * live in `blog_posts` (Supabase) before this was written, both EN and AR
 * versions, `published = true`. That matters because a sibling component,
 * WhyLearnKorean.tsx, deliberately ships with an empty image map and a
 * comment explaining why: "putting images of unchecked provenance on the
 * homepage is not a thing to do quietly." These images aren't unchecked —
 * they're the same photos already live on kloversegy.com/blog, just given a
 * second, better-lit home on the page that's supposed to hook a new visitor.
 *
 * Deliberately NOT used here: the older local files in public/assets/blog
 * (gyeongbokgung.jpg, joseon-dynasty.jpg, dangun-myth.jpg, hwarang-warriors.jpg
 * and a few others) that would have made a richer "history" set. They don't
 * appear as `hero_image` on any published post — the two posts that cover
 * that ground (Gumiho, Dokkaebi) actually serve their images from Supabase
 * Storage instead, which is a strong signal these particular local files are
 * orphaned from an earlier content pipeline, not vetted for this. Same
 * standard as WhyLearnKorean: don't add unverified images quietly. If Re
 * confirms where they're from, they're a natural follow-up to this section.
 *
 * Placement: after CommunityBand, before WhyLearnKorean — "Interest" band in
 * the page's existing AIDA ordering (see comments in Index.tsx), deepening
 * the "K-Culture" motivation card right before it's presented as a reason.
 *
 * 2026-09-20: the ground was #141414 and the scrims pure black. Neither is in
 * the brand's five colours, so both are Charcoal now and the text is Ivory.
 *
 * 2026-09-22: tile clicks were calling logLeadEvent (source_type
 * "culture_section", not even a member of the LeadSource union), mirroring
 * every click to the Meta Pixel / GA4 as a `Lead` conversion. Browsing a
 * culture blog post from the homepage is curiosity, not the same intent
 * signal as booking a trial — at tile-click volume this quietly dilutes real
 * ad-optimisation data. Switched to logEngagementEvent, which still writes
 * to lead_events for funnel analysis but fires no pixel. See leadTracking.ts.
 */

interface Tile {
  image: string;
  kickerEn: string;
  kickerAr: string;
  kickerId: string;
  titleEn: string;
  titleAr: string;
  titleId: string;
  blurbEn: string;
  blurbAr: string;
  blurbId: string;
  slugEn: string;
  slugAr: string;
  slugId: string;
  altEn: string;
  altAr: string;
  altId: string;
}

const TILES: Tile[] = [
  {
    image: "/assets/blog/hangul-science.jpg",
    kickerEn: "Est. 1443",
    kickerAr: "منذ ١٤٤٣",
    kickerId: "Sejak 1443",
    titleEn: "Hangul: Built to Be Learned in a Day",
    titleAr: "الهانغول: أبجدية صُممت لتُتعلّم في يوم",
    titleId: "Hangul: Dirancang untuk Dipelajari dalam Sehari",
    blurbEn: "King Sejong commissioned it so ordinary people, not just scholars, could read and write.",
    blurbAr: "أمر بها الملك سيجونغ ليتمكّن عامة الناس، لا العلماء وحدهم، من القراءة والكتابة.",
    blurbId: "Raja Sejong menciptakannya agar rakyat biasa, bukan hanya cendekiawan, bisa membaca dan menulis.",
    slugEn: "learn-korean-alphabet-hangul-guide",
    slugAr: "learn-korean-alphabet-hangul-guide-ar",
    slugId: "learn-korean-alphabet-hangul-guide-id",
    altEn: "Korean Hangul characters written on paper",
    altAr: "حروف الهانغول مكتوبة على ورقة",
    altId: "Huruf Hangul Korea ditulis di atas kertas",
  },
  {
    image: "/assets/blog/hanbok-fashion.jpg",
    kickerEn: "Tradition",
    kickerAr: "تقليد",
    kickerId: "Tradisi",
    titleEn: "Hanbok, Korea's Traditional Dress",
    titleAr: "الهانبوك: الزي الكوري التقليدي",
    titleId: "Hanbok, Pakaian Tradisional Korea",
    blurbEn: "How it went from everyday wear to the outfit worn at every major celebration today.",
    blurbAr: "قصة تحوّله من لباس يومي إلى الزي الذي يُلبس في كل مناسبة كبرى.",
    blurbId: "Bagaimana ia berubah dari pakaian sehari-hari menjadi busana untuk setiap perayaan besar hari ini.",
    slugEn: "hanbok-korean-traditional-clothing",
    slugAr: "hanbok-korean-traditional-clothing-ar",
    slugId: "hanbok-korean-traditional-clothing-id",
    altEn: "Traditional Korean Hanbok dress",
    altAr: "الزي التقليدي الكوري الهانبوك",
    altId: "Gaun tradisional Korea Hanbok",
  },
  {
    image: "/assets/blog/seollal-new-year.jpg",
    kickerEn: "Holidays",
    kickerAr: "أعياد",
    kickerId: "Hari Raya",
    titleEn: "Seollal & Chuseok",
    titleAr: "سولال وتشوسوك",
    titleId: "Seollal & Chuseok",
    blurbEn: "Korea's two biggest holidays: the rituals, the foods, and the words every learner should know.",
    blurbAr: "أهم عيدين في الثقافة الكورية: طقوسهما وأطباقهما الخاصة.",
    blurbId: "Dua hari raya terbesar Korea: ritual, makanan, dan kosakata yang perlu diketahui setiap pembelajar.",
    slugEn: "korean-traditional-holidays-chuseok-seollal",
    slugAr: "korean-traditional-holidays-chuseok-seollal-ar",
    slugId: "korean-traditional-holidays-chuseok-seollal-id",
    altEn: "Colorful Korean traditional Chuseok harvest festival table with rice cakes and fruit",
    altAr: "مائدة عيد تشوسوك الكوري التقليدي مع كعك الأرز والفواكه الملونة",
    altId: "Meja perayaan panen Chuseok Korea yang penuh warna dengan kue beras dan buah",
  },
  {
    image: "/assets/blog/korean-wedding.jpg",
    kickerEn: "Ceremony",
    kickerAr: "طقوس",
    kickerId: "Upacara",
    titleEn: "Inside a Korean Wedding",
    titleAr: "داخل حفل زفاف كوري",
    titleId: "Di Dalam Pernikahan Korea",
    blurbEn: "From the modern Western-style ceremony to the traditional Pyebaek ritual.",
    blurbAr: "من الحفل الحديث بالطراز الغربي إلى طقس البييباك التقليدي.",
    blurbId: "Dari upacara bergaya Barat modern hingga ritual tradisional Pyebaek.",
    slugEn: "korean-wedding-traditions-guide",
    slugAr: "korean-wedding-traditions-guide-ar",
    slugId: "korean-wedding-traditions-guide-id",
    altEn: "Traditional Korean wedding hanbok and pyebaek ceremony setting",
    altAr: "هانبوك زفاف كوري تقليدي وطقس البييباك",
    altId: "Hanbok pernikahan tradisional Korea dan suasana upacara pyebaek",
  },
  {
    image: "/assets/blog/korean-honorifics.jpg",
    kickerEn: "Language & Respect",
    kickerAr: "اللغة والاحترام",
    kickerId: "Bahasa & Kesopanan",
    titleEn: "Why Korean Has 7 Speech Levels",
    titleAr: "لماذا للكورية ٧ مستويات كلام؟",
    titleId: "Mengapa Bahasa Korea Punya 7 Tingkat Bicara",
    blurbEn: "Formal, polite, casual: how the language itself encodes who you're speaking to.",
    blurbAr: "الرسمي والمهذب والعادي: كيف تعكس اللغة نفسها علاقتك بمن تتحدث معه.",
    blurbId: "Formal, sopan, santai: bagaimana bahasa itu sendiri menunjukkan dengan siapa kamu berbicara.",
    slugEn: "korean-speech-levels-honorifics-guide",
    slugAr: "korean-speech-levels-honorifics-guide-ar",
    slugId: "korean-speech-levels-honorifics-guide-id",
    altEn: "Korean business professionals bowing respectfully showing formal speech level usage",
    altAr: "محترفون كوريون ينحنون باحترام يظهرون مستويات الكلام الرسمي",
    altId: "Profesional bisnis Korea membungkuk dengan hormat menunjukkan penggunaan tingkat bicara formal",
  },
  {
    image: "/assets/blog/korean-music.jpg",
    kickerEn: "Hallyu",
    kickerAr: "الموجة الكورية",
    kickerId: "Hallyu",
    titleEn: "Learning Korean Through K-Pop",
    titleAr: "تعلّم الكورية عبر الكيبوب",
    titleId: "Belajar Bahasa Korea Lewat K-Pop",
    blurbEn: "Millions of fans are already absorbing Korean by accident: how to turn that into real fluency.",
    blurbAr: "ملايين المعجبين يتعلّمون الكورية دون أن يشعروا، فكيف يتحوّل ذلك إلى طلاقة حقيقية؟",
    blurbId: "Jutaan penggemar sudah menyerap bahasa Korea tanpa sadar: begini cara mengubahnya jadi kemahiran sungguhan.",
    slugEn: "learn-korean-through-kpop-bts-blackpink",
    slugAr: "learn-korean-through-kpop-bts-blackpink-ar",
    slugId: "learn-korean-through-kpop-bts-blackpink-id",
    altEn: "Concert stage with colorful lights and a massive crowd of fans",
    altAr: "ميكروفون على مسرح حفل موسيقى كيبوب مع أضواء ملونة",
    altId: "Panggung konser dengan lampu warna-warni dan kerumunan penggemar yang besar",
  },
  {
    image: "/assets/blog/korean-superstitions.jpg",
    kickerEn: "Folklore",
    kickerAr: "فولكلور",
    kickerId: "Cerita Rakyat",
    titleEn: "Korean Zodiac & Fortune-Telling",
    titleAr: "الأبراج والتنجيم الكوري",
    titleId: "Zodiak & Ramalan Korea",
    blurbEn: "Saju, the 12 animal signs, and gunghap compatibility readings, still very much alive today.",
    blurbAr: "الساجو، والحيوانات الاثني عشرية، وقراءات التوافق، تقليد ما زال حاضرًا اليوم.",
    blurbId: "Saju, 12 shio hewan, dan ramalan kecocokan gunghap, masih sangat hidup hingga kini.",
    slugEn: "korean-zodiac-fortune-telling-guide",
    slugAr: "korean-zodiac-fortune-telling-guide-ar",
    slugId: "korean-zodiac-fortune-telling-guide-id",
    altEn: "Traditional Korean zodiac animal illustrations representing fortune telling",
    altAr: "رسوم حيوانات الأبراج الكورية التقليدية ترمز للتنجيم",
    altId: "Ilustrasi hewan zodiak tradisional Korea yang mewakili ramalan nasib",
  },
  {
    image: "/assets/blog/tteokbokki.jpg",
    kickerEn: "Street Food",
    kickerAr: "أكل الشارع",
    kickerId: "Jajanan Kaki Lima",
    titleEn: "A Taste of Korean Street Food",
    titleAr: "طعم أكل الشارع الكوري",
    titleId: "Mencicipi Jajanan Kaki Lima Korea",
    blurbEn: "From tteokbokki to hotteok: the dishes, the carts, and the words to order with confidence.",
    blurbAr: "من التوكبوكي إلى الهوتوك: الأطباق والمفردات اللازمة للطلب بثقة.",
    blurbId: "Dari tteokbokki hingga hotteok: hidangan, gerobaknya, dan kosakata untuk memesan dengan percaya diri.",
    slugEn: "korean-street-food-guide",
    slugAr: "korean-street-food-guide-ar",
    slugId: "korean-street-food-guide-id",
    altEn: "Korean street food stall with tteokbokki and skewers",
    altAr: "عربة أكل شارع كورية تعرض التوكبوكي والأسياخ",
    altId: "Gerobak jajanan kaki lima Korea dengan tteokbokki dan sate",
  },
  {
    image: "/assets/blog/dokkaebi-goblin.jpg",
    kickerEn: "K-Drama Icon",
    kickerAr: "أيقونة درامية",
    kickerId: "Ikon K-Drama",
    titleEn: "Dokkaebi: The Korean Goblin Myth",
    titleAr: "دوكايبي: أسطورة العفريت الكوري",
    titleId: "Dokkaebi: Mitos Hantu Korea",
    blurbEn: "Origins, powers, and how the 2016 K-drama Goblin made this folklore figure a global icon.",
    blurbAr: "أصل الأسطورة وقدراتها، وكيف حوّلها مسلسل ٢٠١٦ إلى أيقونة عالمية.",
    blurbId: "Asal usul, kekuatannya, dan bagaimana drama Korea Goblin tahun 2016 menjadikan tokoh cerita rakyat ini ikon dunia.",
    slugEn: "dokkaebi-korean-goblin-myth-kdrama",
    slugAr: "dokkaebi-korean-goblin-myth-kdrama-ar",
    slugId: "dokkaebi-korean-goblin-myth-kdrama-id",
    altEn: "Dokkaebi Korean goblin from folklore",
    altAr: "عفريت Dokkaebi الكوري من الفولكلور",
    altId: "Dokkaebi, hantu Korea dari cerita rakyat",
  },
  {
    image: "/assets/blog/gumiho-legend.jpg",
    kickerEn: "1,000-Year Myth",
    kickerAr: "أسطورة ألفية",
    kickerId: "Mitos 1.000 Tahun",
    titleEn: "Gumiho: The Nine-Tailed Fox",
    titleAr: "الغوميهو: الثعلب ذو الذيول التسعة",
    titleId: "Gumiho: Rubah Berekor Sembilan",
    blurbEn: "The legend behind Korea's most iconic shapeshifter, and why K-dramas still return to her.",
    blurbAr: "أسطورة عمرها ألف عام وراء أشهر كائن متحوّل في الفولكلور الكوري.",
    blurbId: "Legenda di balik makhluk pengubah wujud paling ikonik Korea, dan mengapa drama Korea masih kembali padanya.",
    slugEn: "gumiho-nine-tailed-fox-korean-folklore",
    slugAr: "gumiho-nine-tailed-fox-korean-folklore-ar",
    slugId: "gumiho-nine-tailed-fox-korean-folklore-id",
    altEn: "Gumiho nine-tailed fox in Korean folklore",
    altAr: "غوميهو ثعلب ذو تسعة ذيول في الفولكلور الكوري",
    altId: "Gumiho, rubah berekor sembilan dalam cerita rakyat Korea",
  },];

const CultureHeritageSection = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";

  return (
    <section className="py-20 md:py-28 bg-charcoal relative overflow-hidden">
      {/* Faint decorative Korean text, echoing the hero's backdrop treatment
          so this section reads as part of the same visual system. */}
      <span
        aria-hidden="true"
        className="absolute -top-10 -right-10 select-none pointer-events-none font-ko-hand font-normal leading-none"
        style={{ fontSize: "clamp(140px, 22vw, 320px)", color: "rgba(255,255,0,0.03)" }}
      >
        문화
      </span>

      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-12 md:mb-16 space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-ivory/10 border border-ivory/15 px-4 py-2 rounded-full text-sm font-medium text-ivory">
            <Landmark className="h-4 w-4 text-klovers-yellow" />
            {isAr ? "ثقافة وتاريخ" : isId ? "Budaya & Sejarah" : de("Culture & History")}
          </div>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-ivory tracking-tight leading-tight">
            {isAr ? "لغة تفتح لك ثقافة كاملة" : isId ? "Satu Bahasa Membuka Seluruh Budaya" : de("A Language Opens a Culture")}
          </h2>
          <p className="text-ivory/70 text-base md:text-lg leading-relaxed">
            {isAr
              ? "الكورية ليست مجرد قواعد ومفردات، بل تاريخ ممتد وتقاليد حية وثقافة يحبها الملايين حول العالم. كل درس هنا يصل المتعلّم بشيء حقيقي."
              : isId
                ? "Bahasa Korea bukan sekadar tata bahasa dan kosakata, melainkan sejarah berabad-abad, tradisi yang masih hidup, dan budaya yang dicintai jutaan orang di seluruh dunia. Setiap pelajaran di sini menyentuh sesuatu yang nyata."
                : de("Korean isn't just grammar and vocabulary; it's centuries of history, living traditions, and a culture millions of people are falling for. Every lesson here touches something real.")}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 max-w-6xl mx-auto">
          {TILES.map((tile) => {
            const slug = isAr ? tile.slugAr : isId ? tile.slugId : tile.slugEn;
            const title = isAr ? tile.titleAr : isId ? tile.titleId : de(tile.titleEn);
            const kicker = isAr ? tile.kickerAr : isId ? tile.kickerId : de(tile.kickerEn);
            const blurb = isAr ? tile.blurbAr : isId ? tile.blurbId : de(tile.blurbEn);
            const alt = isAr ? tile.altAr : isId ? tile.altId : de(tile.altEn);

            return (
              <Link
                key={tile.slugEn}
                to={`/blog/${slug}`}
                className="group relative rounded-2xl overflow-hidden shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
                onClick={() => { try { logEngagementEvent({ source_type: "culture_section", cta_label: `culture_${tile.slugEn}` }); } catch {} }}
              >
                <div className="relative w-full aspect-[3/4] overflow-hidden">
                  <OptimizedImage
                    src={tile.image}
                    alt={alt}
                    variant="card"
                    // OptimizedImage's card variant hardcodes aspect-video
                    // (16:9) on its own wrapper div; without `!` this outer
                    // aspect-[3/4] card would show a letterboxed image with
                    // empty space below it rather than filling the tile.
                    className="!aspect-[3/4] h-full w-full transition-transform duration-500 group-hover:scale-110"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        "linear-gradient(to bottom, rgba(46,46,46,0.05) 0%, rgba(46,46,46,0.30) 45%, rgba(46,46,46,0.94) 100%)",
                    }}
                  />
                  <div className="absolute inset-0 flex flex-col justify-end p-3 md:p-4">
                    <span className="inline-block w-fit mb-1.5 text-[10px] md:text-xs font-bold uppercase tracking-wide text-klovers-yellow bg-charcoal/60 rounded-full px-2 py-0.5">
                      {kicker}
                    </span>
                    <h3 className="text-ivory font-bold text-sm md:text-base leading-snug mb-1">
                      {title}
                    </h3>
                    <p className="hidden md:block text-ivory/75 text-xs leading-relaxed line-clamp-2">
                      {blurb}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="text-center mt-10 md:mt-12">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-ivory/80 hover:text-ivory text-sm font-semibold underline underline-offset-4 decoration-ivory/30 hover:decoration-ivory/60 transition-colors"
          >
            {isAr ? "اكتشف المزيد عن ثقافة كوريا" : isId ? "Jelajahi lebih banyak budaya Korea" : de("Discover more of Korean culture")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CultureHeritageSection;
