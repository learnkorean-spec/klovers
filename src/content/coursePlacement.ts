/**
 * Short level tests for English, Arabic and Hungarian (24 Dec 2026), so every
 * course has one like Korean. Four questions a level, easiest first. The first
 * option is always the right one; the page shuffles them. Three right out of
 * four opens the next level, otherwise the test stops there, so a beginner
 * answers four questions and not twenty.
 */
export type PlacementQuestion = { q: string; options: [string, string, string, string] };
export type PlacementTestKey = "english" | "hungarian" | "fusha" | "egyptian";
export const PASS_PER_LEVEL = 3;

const q = (text: string, ...options: [string, string, string, string]): PlacementQuestion => ({ q: text, options });

export const PLACEMENT_TESTS: Record<PlacementTestKey, PlacementQuestion[][]> = {
  english: [
    [q("She ___ a doctor.", "is", "are", "am", "be"),
      q("There ___ two books on the table.", "are", "is", "be", "has"),
      q("I ___ coffee every morning.", "drink", "drinks", "drinking", "am drink"),
      q("___ you like music?", "Do", "Does", "Are", "Is")],
    [q("We ___ to the beach last weekend.", "went", "go", "have gone", "going"),
      q("This bag is ___ than that one.", "cheaper", "cheap", "more cheap", "cheapest"),
      q("Look! It ___.", "is raining", "rains", "rain", "rained"),
      q("I'm going to the shop ___ some milk.", "to buy", "for buy", "buying", "buy")],
    [q("I ___ here since 2020.", "have lived", "live", "am living", "lived"),
      q("If it rains, we ___ at home.", "will stay", "stayed", "would stay", "staying"),
      q("He ___ dinner when I called.", "was cooking", "cooks", "has cooked", "is cooking"),
      q("You ___ smoke in the hospital. It is not allowed.", "mustn't", "don't have to", "needn't", "might not")],
    [q("The film ___ by millions of people last year.", "was watched", "watched", "has watched", "is watching"),
      q("If I ___ more time, I would learn Spanish.", "had", "have", "would have", "will have"),
      q("I am used to ___ up early.", "getting", "get", "got", "be getting"),
      q("She asked me where I ___.", "lived", "did I live", "do I live", "living")],
    [q("If they had left earlier, they ___ the train.", "would have caught", "would catch", "had caught", "will have caught"),
      q("Not only ___ late, but he also forgot the tickets.", "was he", "he was", "did he", "he is"),
      q("By next June, I ___ here for ten years.", "will have worked", "will work", "have worked", "am working"),
      q("I'd rather you ___ anyone about this.", "didn't tell", "not tell", "won't tell", "to not tell")],
  ],
  hungarian: [
    [q("Én magyar ___.", "vagyok", "vagy", "van", "vagyunk"),
      q("___ alma piros.", "Az", "A", "Ez", "Ezek"),
      q("Hol ___ a pályaudvar?", "van", "vagy", "vannak", "vagyok"),
      q("___ lakom.", "Budapesten", "Budapestban", "Budapestet", "Budapestnek")],
    [q("Tegnap moziba ___.", "mentem", "megyek", "menni", "mész"),
      q("Szeretem ___.", "a kávét", "a kávé", "kávéban", "egy kávé"),
      q("Ez a könyv ___, mint az.", "érdekesebb", "érdekes", "legérdekesebb", "érdekesen"),
      q("A könyv ___ van.", "az asztalon", "az asztalt", "az asztalra", "az asztalnak")],
    [q("Ha lenne időm, többet ___.", "olvasnék", "olvasok", "olvastam", "olvasni"),
      q("Azt mondta, ___ holnap jön.", "hogy", "mert", "bár", "ami"),
      q("Nem tudok eljönni, ___ beteg vagyok.", "mert", "hogy", "ezért", "vagy"),
      q("Be kell ___ az ablakot.", "csukni", "csukom", "csukott", "csukva")],
    [q("Ha tudtam ___, hogy jössz, főztem volna.", "volna", "lenne", "volt", "lett"),
      q("Az ajtó be ___ zárva.", "van", "kell", "tud", "fog"),
      q("Bár fáradt volt, ___ elment dolgozni.", "mégis", "ezért", "tehát", "mert"),
      q("___ többet gyakorolsz, annál jobban beszélsz.", "Minél", "Mennyi", "Annál", "Amikor")],
  ],
  fusha: [
    [q("___ اسمك؟", "ما", "أين", "متى", "كم"),
      q("هذه ___.", "مدرسة", "ولد", "كتاب", "قلم"),
      q("أذهب ___ المدرسة.", "إلى", "على", "عن", "هل"),
      q("هي ___ القهوة.", "تشرب", "يشرب", "أشرب", "نشرب")],
    [q("___ إلى السوق أمس.", "ذهبتُ", "أذهبُ", "سأذهبُ", "اذهبْ"),
      q("هذا البيت ___ من ذلك البيت.", "أكبر", "كبير", "كبيرة", "الأكبر"),
      q("عندي ثلاثة ___.", "كتب", "كتاب", "كتابان", "كتابًا"),
      q("لن ___ غدًا.", "أسافرَ", "سافرتُ", "سأسافرُ", "مسافرٌ")],
    [q("لم ___ الواجب.", "أكتبْ", "كتبتُ", "سأكتبُ", "كاتبٌ"),
      q("إنّ الطالبَ ___.", "مجتهدٌ", "مجتهدًا", "مجتهدٍ", "المجتهدَ"),
      q("الرجل ___ قابلته أمس طبيب.", "الذي", "التي", "الذين", "ماذا"),
      q("كان الجوُّ ___.", "جميلًا", "جميلٌ", "جميلٍ", "جميلةٌ")],
    [q("___ المشروعُ في العام الماضي.", "أُنجِزَ", "أَنجَزَ", "يُنجَزُ", "سيُنجَزُ"),
      q("لو درستَ ___.", "لنجحتَ", "ستنجحُ", "تنجحُ", "انجحْ"),
      q("جاء الطلابُ ___.", "مسرعين", "مسرعون", "المسرعين", "مسرعٌ"),
      q("لا ___ في ذلك.", "شكَّ", "شكٌّ", "شكًّا", "الشكَّ")],
  ],
  egyptian: [
    [q("اسمك ___؟", "إيه", "فين", "إمتى", "ليه"),
      q("أنا ___ قهوة.", "عايز", "فين", "بكام", "مين"),
      q("___ ده؟ بعشرين جنيه.", "بكام", "فين", "إمتى", "ليه"),
      q("هي ___ في القاهرة.", "ساكنة", "ساكن", "ساكنين", "يسكن")],
    [q("أنا ___ الشغل كل يوم.", "بروح", "رحت", "روح", "راحت"),
      q("امبارح ___ في البيت.", "كنت", "هكون", "بكون", "أكون"),
      q("بكرة ___ السوق.", "هروح", "رحت", "كنت", "راح"),
      q("أنا ___ عايز شاي.", "مش", "ما", "لا", "مفيش")],
    [q("___ ما رحتش الشغل؟ عشان كنت تعبان.", "ليه", "فين", "مين", "بكام"),
      q("لو ___ وقت، هاجي.", "عندي", "عليّا", "منّي", "بيّا"),
      q("القهوة دي ___ من دي.", "أحلى", "حلوة", "حلو", "الحلوة"),
      q("الراجل ___ شفته امبارح دكتور.", "اللي", "ليه", "كده", "فين")],
    [q("لو كنت ___، كنت جيت.", "عرفت", "هعرف", "عارفين", "معرفة"),
      q("بقالي سنتين ___ عربي.", "بتعلم", "اتعلمت", "هتعلم", "تعليم"),
      q("الأكل ___ قبل ما نوصل.", "اتاكل", "أكل", "بياكل", "هياكل"),
      q("رحت الشغل ___ إني كنت تعبان.", "مع", "من", "على", "عن")],
  ],
};

/** How many levels were passed: the answers are per level, true = right. */
export function levelsPassed(results: boolean[][]): number {
  let n = 0;
  for (const level of results) {
    if (level.filter(Boolean).length < PASS_PER_LEVEL) break;
    n++;
  }
  return n;
}

/** Where to start: the first level not passed, or the last one. 0-based. */
export const placedIndex = (passed: number, levels: number) => Math.min(passed, levels - 1);
