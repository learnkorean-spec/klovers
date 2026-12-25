/**
 * Practice between classes for English, Arabic (Fusha and Egyptian) and
 * Hungarian (24 Dec 2026). One table for the three courses: every row is the
 * same sentence in each language, so all courses always have the same practice.
 * Arabic meanings on the site use the Fusha column.
 */
export interface PracticeRow { en: string; hu: string; fusha: string; egyptian: string }
export interface PracticeTheme { id: string; en: string; ar: string; rows: PracticeRow[] }

const r = (en: string, hu: string, fusha: string, egyptian: string): PracticeRow => ({ en, hu, fusha, egyptian });

export const PRACTICE_THEMES: PracticeTheme[] = [
  { id: "greetings", en: "Meeting people", ar: "التعارف", rows: [
    r("Hello!", "Szia!", "مرحبًا!", "أهلًا!"),
    r("Good morning.", "Jó reggelt!", "صباح الخير.", "صباح الخير."),
    r("How are you?", "Hogy vagy?", "كيف حالك؟", "إزيك؟"),
    r("I am fine, thank you.", "Jól vagyok, köszönöm.", "أنا بخير، شكرًا.", "أنا كويس، شكرًا."),
    r("What is your name?", "Hogy hívnak?", "ما اسمك؟", "اسمك إيه؟"),
    r("My name is Sara.", "A nevem Sára.", "اسمي سارة.", "اسمي سارة."),
    r("Nice to meet you.", "Örülök, hogy megismertelek.", "سعدت بلقائك.", "فرصة سعيدة."),
    r("Goodbye!", "Viszlát!", "مع السلامة!", "مع السلامة!"),
  ] },
  { id: "polite", en: "Polite phrases", ar: "عبارات مهذبة", rows: [
    r("Please.", "Kérem.", "من فضلك.", "لو سمحت."),
    r("Excuse me.", "Elnézést.", "عذرًا.", "بعد إذنك."),
    r("I don't understand.", "Nem értem.", "لا أفهم.", "مش فاهم."),
    r("Please speak slowly.", "Kérem, beszéljen lassan.", "تكلّم ببطء من فضلك.", "اتكلم بالراحة لو سمحت."),
    r("Can you repeat that?", "Meg tudná ismételni?", "هل يمكنك أن تعيد ذلك؟", "ممكن تقول تاني؟"),
    r("I don't know.", "Nem tudom.", "لا أعرف.", "مش عارف."),
    r("No problem.", "Semmi baj.", "لا مشكلة.", "مفيش مشكلة."),
    r("I am sorry.", "Sajnálom.", "أنا آسف.", "معلش، أنا آسف."),
  ] },
  { id: "food", en: "Café and food", ar: "المقهى والطعام", rows: [
    r("I would like a coffee.", "Egy kávét kérek.", "أريد قهوة.", "عايز قهوة."),
    r("A glass of water, please.", "Egy pohár vizet kérek.", "كوب ماء من فضلك.", "كوباية مية لو سمحت."),
    r("The bill, please.", "A számlát kérem.", "الحساب من فضلك.", "الحساب لو سمحت."),
    r("I am hungry.", "Éhes vagyok.", "أنا جائع.", "أنا جعان."),
    r("The food is delicious.", "Az étel finom.", "الطعام لذيذ.", "الأكل حلو قوي."),
    r("I don't eat meat.", "Nem eszem húst.", "لا آكل اللحم.", "مش باكل لحمة."),
    r("Do you have tea?", "Van teájuk?", "هل عندكم شاي؟", "عندكم شاي؟"),
    r("The bread is fresh.", "A kenyér friss.", "الخبز طازج.", "العيش طازة."),
  ] },
  { id: "shopping", en: "Shopping", ar: "التسوق", rows: [
    r("How much is this?", "Mennyibe kerül ez?", "بكم هذا؟", "بكام ده؟"),
    r("It is too expensive.", "Ez túl drága.", "هذا غالٍ جدًا.", "ده غالي قوي."),
    r("It is cheap.", "Ez olcsó.", "هذا رخيص.", "ده رخيص."),
    r("I want a bigger size.", "Nagyobb méretet szeretnék.", "أريد مقاسًا أكبر.", "عايز مقاس أكبر."),
    r("Can I pay by card?", "Fizethetek kártyával?", "هل يمكنني الدفع بالبطاقة؟", "ينفع أدفع بالكارت؟"),
    r("I am just looking.", "Csak nézelődöm.", "أنا أتفرج فقط.", "بتفرج بس."),
    r("I will take it.", "Megveszem.", "سآخذه.", "هاخده."),
    r("Where is the market?", "Hol van a piac?", "أين السوق؟", "فين السوق؟"),
  ] },
  { id: "city", en: "Getting around", ar: "التنقل", rows: [
    r("Where is the station?", "Hol van az állomás?", "أين المحطة؟", "فين المحطة؟"),
    r("Turn left.", "Forduljon balra.", "انعطف يسارًا.", "خش شمال."),
    r("Go straight ahead.", "Menjen egyenesen.", "سِر إلى الأمام.", "امشي على طول."),
    r("Is it far?", "Messze van?", "هل المكان بعيد؟", "المكان بعيد؟"),
    r("One ticket, please.", "Egy jegyet kérek.", "تذكرة واحدة من فضلك.", "تذكرة واحدة لو سمحت."),
    r("When does the train leave?", "Mikor indul a vonat?", "متى يغادر القطار؟", "القطر هيمشي إمتى؟"),
    r("Stop here, please.", "Itt álljon meg, kérem.", "قف هنا من فضلك.", "اقف هنا لو سمحت."),
    r("I am lost.", "Eltévedtem.", "ضللتُ الطريق.", "أنا تهت."),
  ] },
  { id: "day", en: "My day", ar: "يومي", rows: [
    r("I wake up at seven.", "Hétkor kelek.", "أستيقظ في السابعة.", "بصحى الساعة سبعة."),
    r("I go to work.", "Dolgozni megyek.", "أذهب إلى العمل.", "بروح الشغل."),
    r("I am busy today.", "Ma elfoglalt vagyok.", "أنا مشغول اليوم.", "أنا مشغول النهارده."),
    r("What time is it?", "Hány óra van?", "كم الساعة؟", "الساعة كام؟"),
    r("See you tomorrow.", "Holnap találkozunk.", "أراك غدًا.", "أشوفك بكرة."),
    r("I am tired.", "Fáradt vagyok.", "أنا متعب.", "أنا تعبان."),
    r("I study in the evening.", "Este tanulok.", "أدرس في المساء.", "بذاكر بالليل."),
    r("I go to bed late.", "Későn fekszem le.", "أنام متأخرًا.", "بنام متأخر."),
  ] },
  { id: "people", en: "People and family", ar: "الناس والأسرة", rows: [
    r("This is my mother.", "Ő az édesanyám.", "هذه أمي.", "دي أمي."),
    r("I have two children.", "Két gyerekem van.", "عندي طفلان.", "عندي طفلين."),
    r("Where do you live?", "Hol laksz?", "أين تسكن؟", "ساكن فين؟"),
    r("I live in Cairo.", "Kairóban lakom.", "أسكن في القاهرة.", "أنا ساكن في القاهرة."),
    r("What is your job?", "Mi a foglalkozásod?", "ما عملك؟", "بتشتغل إيه؟"),
    r("I am a teacher.", "Tanár vagyok.", "أنا معلم.", "أنا مدرس."),
    r("I am from Egypt.", "Egyiptomból jöttem.", "أنا من مصر.", "أنا من مصر."),
    r("He is my friend.", "Ő a barátom.", "هو صديقي.", "ده صاحبي."),
  ] },
  { id: "plans", en: "Yesterday and next week", ar: "أمس والأسبوع القادم", rows: [
    r("Yesterday I was at home.", "Tegnap otthon voltam.", "أمس كنت في البيت.", "امبارح كنت في البيت."),
    r("I went to the doctor.", "Voltam orvosnál.", "ذهبت إلى الطبيب.", "رحت للدكتور."),
    r("What did you do yesterday?", "Mit csináltál tegnap?", "ماذا فعلت أمس؟", "عملت إيه امبارح؟"),
    r("I will travel next week.", "Jövő héten utazom.", "سأسافر الأسبوع القادم.", "هسافر الأسبوع الجاي."),
    r("I want to learn more.", "Többet szeretnék tanulni.", "أريد أن أتعلم أكثر.", "عايز أتعلم أكتر."),
    r("It was a good day.", "Jó nap volt.", "كان يومًا جيدًا.", "كان يوم حلو."),
    r("I have never been there.", "Még sosem voltam ott.", "لم أذهب إلى هناك قط.", "عمري ما رحت هناك."),
    r("We will meet on Friday.", "Pénteken találkozunk.", "سنلتقي يوم الجمعة.", "هنتقابل يوم الجمعة."),
  ] },
];
