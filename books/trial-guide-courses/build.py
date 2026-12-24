"""Free trial guides for English (Voca) and Arabic (maktub), English and Arabic editions.

Same five pages and cover style as the Hungarian trial guide (books/trial-guide-hu/build.py),
in each course's own colours. Short on purpose: no teaching pages in a 30-minute trial guide.

Usage: python3 books/trial-guide-courses/build.py  -> public/books/Klovers-{English,Arabic}-Trial-Guide-{EN,AR}.pdf
"""
import importlib.util, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
spec = importlib.util.spec_from_file_location("hu", REPO / "books/trial-guide-hu/build.py")
hu = importlib.util.module_from_spec(spec); spec.loader.exec_module(hu)
IMG = REPO / "public/images/articles"
CLUBY = hu.b64(REPO / "public/assets/cluby/cluby-wave.webp", "image/webp")

# Voca is maroon and yellow; maktub is forest green with its own bright green.
COURSES = {
    "english": dict(file="English", ink="#650000", accent="#FFFF00", cover=IMG / "voca/english-for-travel-2.jpg", path=IMG / "voca/small-talk-in-english.jpg"),
    "arabic": dict(file="Arabic", ink="#0b2d1f", accent="#39FF14", cover=IMG / "maktub/egyptian-arabic-phrases-for-beginners-2.jpg", path=IMG / "maktub/arabic-calligraphy-styles.jpg"),
}

T = {
 ("english", "en"): dict(
  dir="ltr", series="Voca · Free trial class", page="Page {n} of {m}", tagline="Learn English. Live English.",
  cover=dict(title="Your First<br>English Class", sub="What happens in your free trial class", pill="Free live class: 30 minutes", free="FREE", brand="Klovers · Voca"),
  p2=dict(h="About · Your teacher", pill="The classes", title="About the Classes", body=[
    "Voca is the English school of Klovers, the online academy that has taught Korean to students in more than fifteen countries since 2013.",
    "Classes are live over video call. You can learn one to one, or in a small group at your level.",
    "We teach from Raymond Murphy's Grammar in Use books, and most of the class is you speaking."],
    k="Your teacher", name="Reham Elshrkawy", facts=[
    "Teaching languages since 2013, founder of Klovers",
    "Years of interpreting and international operations work in English",
    "Speaks English, Arabic, Korean and Hungarian, so she knows what learning a language feels like",
    "Corrects your grammar and pronunciation live, in the class"],
    tiles=[("Since 2013", "Teaching online", True), ("15+ countries", "Klovers students", False), ("1:1 or group", "Live classes", False), ("Video call", "From anywhere", False)]),
  p3=dict(h="Your trial class", pill="Your trial", title="What Happens in 30 Minutes", steps=[
    ("Say hello", "A short introduction: who you are, and why you want better English."),
    ("Speak a little", "Simple questions and short answers. This shows your level, and mistakes are welcome."),
    ("Your next step", "You leave knowing your level, the right kind of class for you, and the days that fit.")],
    before="Before the class", tips=[
    "Open the class link five minutes early.",
    "Use a phone or a laptop with a working microphone. The camera is optional.",
    "Have a notebook and a pen next to you.",
    "Think of one reason you want English. It shapes the whole plan."],
    tiles=[("30 mins", "Your trial class", True), ("Free", "No payment", False), ("In a group", "With other students", False), ("A1 to B2", "Course levels", False)]),
  p6=dict(h="Your path", pill="Your path", title="Classes Built Around Your Goal", goals=[
    ("Work", "Meetings, emails and job interviews."), ("Study and IELTS", "Reading, writing and exam practice when you reach the right level."),
    ("Travel", "Airports, hotels, restaurants and directions."), ("Everyday conversation", "Talk with people without translating in your head.")],
    th=("Level", "What you can do"), rows=[
    ("A1", "Introduce yourself and talk about your day"), ("A2", "Handle travel, shopping and simple work talk"),
    ("B1", "Speak with confidence about familiar topics"), ("B1+", "Join a discussion or a job interview"), ("B2", "Work in English and get ready for IELTS")],
    note="Prices depend on your country and are on the site: kloversegy.com/learn-english#pricing"),
  p7=dict(h="Your next step", pill="After the trial", title="What Happens Next", steps=[
    ("Choose private or group", "Private classes follow your own pace. A group costs less and you practise with others."),
    ("Pick your days", "Choose the times that fit your week."),
    ("Start your level", "The first class continues from what you did in the trial.")],
    ready="Ready for your first English class?", readysub="Book the trial, and we start from there.",
    links=[("Book your trial", "kloversegy.com/learn-english#trial", True), ("Test your level", "kloversegy.com/placement-test/english", False),
           ("Practise for free", "kloversegy.com/practice/english", False), ("Questions? Contact us", "kloversegy.com/contact", False)])),
 ("english", "ar"): dict(
  dir="rtl", series="Voca · الحصة التجريبية المجانية", page="الصفحة {n} من {m}", tagline="تعلّم الإنجليزية وعِشها.",
  cover=dict(title="حصتك الأولى<br>في الإنجليزية", sub="ماذا يحدث في حصتك التجريبية المجانية", pill="حصة مباشرة مجانية: 30 دقيقة", free="مجانًا", brand="كلوفرز · Voca"),
  p2=dict(h="عن الدروس · المعلمة", pill="الدروس", title="عن الدروس", body=[
    "Voca هي مدرسة الإنجليزية في كلوفرز، الأكاديمية الإلكترونية التي تُدرّس الكورية لطلاب في أكثر من خمس عشرة دولة منذ 2013.",
    "الدروس مباشرة عبر مكالمة فيديو. يمكنك التعلم في حصص فردية، أو في مجموعة صغيرة من مستواك نفسه، والشرح بالعربية.",
    "ندرّس من كتب <bdi>Grammar in Use</bdi> لريموند مورفي، وأغلب وقت الحصة تتحدث فيه أنت."],
    k="المعلمة", name="ريهام الشرقاوي", facts=[
    "تُدرّس اللغات منذ 2013، ومؤسسة كلوفرز",
    "سنوات من العمل بالإنجليزية في الترجمة والعمليات الدولية",
    "تتحدث العربية والإنجليزية والكورية والمجرية، وتعرف ما يمر به متعلم اللغة",
    "تشرح القواعد بالعربية وتصحح النطق مباشرة أثناء الحصة"],
    tiles=[("منذ 2013", "تدريس عبر الإنترنت", True), ("أكثر من 15 دولة", "طلاب كلوفرز", False), ("فردي أو مجموعة", "حصص مباشرة", False), ("مكالمة فيديو", "من أي مكان", False)]),
  p3=dict(h="حصتك التجريبية", pill="حصتك التجريبية", title="ماذا يحدث في 30 دقيقة", steps=[
    ("نتعارف", "تعريف قصير: من أنت، ولماذا تريد تحسين لغتك الإنجليزية."),
    ("تتحدث قليلًا", "أسئلة بسيطة وإجابات قصيرة نعرف منها مستواك، والخطأ مرحّب به."),
    ("خطوتك التالية", "تخرج وأنت تعرف مستواك، ونوع الحصص المناسب لك، والأيام المناسبة.")],
    before="قبل الحصة", tips=[
    "افتح رابط الحصة قبل الموعد بخمس دقائق.",
    "استخدم هاتفًا أو حاسوبًا به ميكروفون يعمل. الكاميرا اختيارية.",
    "ضع دفترًا وقلمًا بجانبك.",
    "فكّر في سبب واحد يجعلك تريد الإنجليزية، فهو يحدد خطتك كلها."],
    tiles=[("30 دقيقة", "حصتك التجريبية", True), ("مجانًا", "دون أي دفع", False), ("في مجموعة", "مع طلاب آخرين", False), ("من <bdi>A1</bdi> إلى <bdi>B2</bdi>", "مستويات الدورة", False)]),
  p6=dict(h="مسارك", pill="مسارك", title="دروس مبنية على هدفك", goals=[
    ("العمل", "الاجتماعات والرسائل ومقابلات العمل."), ("الدراسة واختبار <bdi>IELTS</bdi>", "القراءة والكتابة والتدريب على الاختبار عند بلوغ المستوى المناسب."),
    ("السفر", "المطار والفندق والمطعم والسؤال عن الطريق."), ("المحادثة اليومية", "تتحدث مع الناس دون ترجمة في ذهنك.")],
    th=("المستوى", "ماذا تستطيع أن تفعل"), rows=[
    ("A1", "تعرّف بنفسك وتتحدث عن يومك"), ("A2", "تتعامل في السفر والتسوق ومواقف العمل البسيطة"),
    ("B1", "تتحدث بثقة في المواضيع المألوفة"), ("B1+", "تشارك في نقاش أو مقابلة عمل"), ("B2", "تعمل بالإنجليزية وتستعد لاختبار IELTS")],
    note="الأسعار حسب بلدك وهي منشورة على الموقع: <bdi>kloversegy.com/ar/learn-english#pricing</bdi>"),
  p7=dict(h="خطوتك التالية", pill="بعد الحصة التجريبية", title="ماذا يحدث بعد ذلك", steps=[
    ("اختر حصصًا فردية أو جماعية", "الحصص الفردية تسير حسب سرعتك، والمجموعة أقل تكلفة وتتدرب فيها مع غيرك."),
    ("اختر أيامك", "اختر المواعيد التي تناسب أسبوعك."),
    ("ابدأ مستواك", "أول حصة تُكمل ما بدأته في الحصة التجريبية.")],
    ready="جاهز لحصتك الأولى في الإنجليزية؟", readysub="احجز الحصة التجريبية، ونبدأ من هناك.",
    links=[("احجز حصتك", "kloversegy.com/ar/learn-english#trial", True), ("اختبر مستواك", "kloversegy.com/ar/placement-test/english", False),
           ("تدرّب مجانًا", "kloversegy.com/ar/practice/english", False), ("لديك سؤال؟ تواصل معنا", "kloversegy.com/ar/contact", False)])),
 ("arabic", "en"): dict(
  dir="ltr", series="maktub · Free trial class", page="Page {n} of {m}", tagline="Arabic made simple.",
  cover=dict(title="Your First<br>Arabic Class", sub="What happens in your free trial class", pill="Free live class: 30 minutes", free="FREE", brand="Klovers · maktub"),
  p2=dict(h="About · Your teacher", pill="The classes", title="About the Classes", body=[
    "maktub is the Arabic school of Klovers, the online academy that has taught Korean to students in more than fifteen countries since 2013.",
    "Classes are live over video call and explained in English. You can learn one to one, or in a small group at your level.",
    "There are two tracks: Fusha (Modern Standard Arabic) for reading, writing and formal use, and Egyptian Arabic for speaking with people."],
    k="Your teacher", name="Reham Elshrkawy", facts=[
    "Native Egyptian Arabic speaker, teaching languages since 2013",
    "Founder of Klovers", "Years of Korean and Arabic interpreting and international operations work",
    "Explains every rule in English and corrects your pronunciation live"],
    tiles=[("Since 2013", "Teaching online", True), ("15+ countries", "Klovers students", False), ("1:1 or group", "Live classes", False), ("Video call", "From anywhere", False)]),
  p3=dict(h="Your trial class", pill="Your trial", title="What Happens in 30 Minutes", steps=[
    ("Say hello", "A short introduction: who you are, and why you want Arabic. Starting from zero is completely fine."),
    ("Your first Arabic", "Your first greetings out loud, with live help on the sounds that are new to you."),
    ("Your next step", "You leave knowing whether Fusha or Egyptian suits you, the right kind of class, and the days that fit.")],
    before="Before the class", tips=[
    "Open the class link five minutes early.",
    "Use a phone or a laptop with a working microphone. The camera is optional.",
    "Have a notebook and a pen next to you.",
    "Think of one reason you want Arabic. It decides your track."],
    tiles=[("30 mins", "Your trial class", True), ("Free", "No payment", False), ("In English", "Explanations", False), ("A1 to B2", "Course levels", False)]),
  p6=dict(h="Your path", pill="Your path", title="Classes Built Around Your Goal", goals=[
    ("Life in Egypt", "Shops, taxis, neighbours and friends, in Egyptian Arabic."), ("Reading and study", "Books, news and religious texts, in Fusha."),
    ("Work", "Meetings, messages and formal letters."), ("Family and conversation", "Talk with an Arabic-speaking partner, in-laws and friends.")],
    th=("Level", "What you can do"), rows=[
    ("A1", "Fusha: read the letters. Egyptian: greet people and shop"), ("A2", "Fusha: read short texts. Egyptian: get around town"),
    ("B1", "Fusha: follow the news. Egyptian: chat freely"), ("B2", "Fusha: write formally. Egyptian: enjoy films and jokes")],
    note="Prices depend on your country and are on the site: kloversegy.com/learn-arabic#pricing"),
  p7=dict(h="Your next step", pill="After the trial", title="What Happens Next", steps=[
    ("Choose private or group", "Private classes follow your own pace. A group costs less and you practise with others."),
    ("Pick your days", "Choose the times that fit your week."),
    ("Start your level", "The first class continues from what you did in the trial.")],
    ready="Ready for your first Arabic class?", readysub="Book the trial, and we start from there.",
    links=[("Book your trial", "kloversegy.com/learn-arabic#trial-booking", True), ("Test your level", "kloversegy.com/placement-test/arabic", False),
           ("Practise for free", "kloversegy.com/practice/arabic", False), ("Questions? Contact us", "kloversegy.com/contact", False)])),
 ("arabic", "ar"): dict(
  dir="rtl", series="maktub · الحصة التجريبية المجانية", page="الصفحة {n} من {m}", tagline="العربية ببساطة.",
  cover=dict(title="حصتك الأولى<br>في العربية", sub="ماذا يحدث في حصتك التجريبية المجانية", pill="حصة مباشرة مجانية: 30 دقيقة", free="مجانًا", brand="كلوفرز · maktub"),
  p2=dict(h="عن الدروس · المعلمة", pill="الدروس", title="عن الدروس", body=[
    "maktub هي مدرسة العربية لغير الناطقين بها في كلوفرز، الأكاديمية الإلكترونية التي تُدرّس الكورية لطلاب في أكثر من خمس عشرة دولة منذ 2013.",
    "الدروس مباشرة عبر مكالمة فيديو، والشرح بالإنجليزية. يمكنك التعلم في حصص فردية، أو في مجموعة صغيرة من مستواك نفسه.",
    "للدورة مساران: الفصحى للقراءة والكتابة والاستخدام الرسمي، والعامية المصرية للحديث مع الناس."],
    k="المعلمة", name="ريهام الشرقاوي", facts=[
    "لغتها الأم العربية، وتُدرّس اللغات منذ 2013", "مؤسسة كلوفرز",
    "سنوات من الترجمة بين الكورية والعربية والعمليات الدولية",
    "تشرح كل قاعدة بالإنجليزية وتصحح النطق مباشرة أثناء الحصة"],
    tiles=[("منذ 2013", "تدريس عبر الإنترنت", True), ("أكثر من 15 دولة", "طلاب كلوفرز", False), ("فردي أو مجموعة", "حصص مباشرة", False), ("مكالمة فيديو", "من أي مكان", False)]),
  p3=dict(h="حصتك التجريبية", pill="حصتك التجريبية", title="ماذا يحدث في 30 دقيقة", steps=[
    ("نتعارف", "تعريف قصير: من أنت، ولماذا تريد تعلم العربية. البدء من الصفر أمر طبيعي تمامًا."),
    ("أول كلماتك العربية", "أول التحيات بصوتك، مع مساعدة مباشرة في الأصوات الجديدة عليك."),
    ("خطوتك التالية", "تخرج وأنت تعرف هل تناسبك الفصحى أم العامية، ونوع الحصص المناسب، والأيام المناسبة.")],
    before="قبل الحصة", tips=[
    "افتح رابط الحصة قبل الموعد بخمس دقائق.",
    "استخدم هاتفًا أو حاسوبًا به ميكروفون يعمل. الكاميرا اختيارية.",
    "ضع دفترًا وقلمًا بجانبك.",
    "فكّر في سبب واحد يجعلك تريد العربية، فهو يحدد مسارك."],
    tiles=[("30 دقيقة", "حصتك التجريبية", True), ("مجانًا", "دون أي دفع", False), ("بالإنجليزية", "الشرح", False), ("من <bdi>A1</bdi> إلى <bdi>B2</bdi>", "مستويات الدورة", False)]),
  p6=dict(h="مسارك", pill="مسارك", title="دروس مبنية على هدفك", goals=[
    ("الحياة في مصر", "المتاجر والمواصلات والجيران والأصدقاء، بالعامية المصرية."), ("القراءة والدراسة", "الكتب والأخبار والنصوص الدينية، بالفصحى."),
    ("العمل", "الاجتماعات والرسائل والخطابات الرسمية."), ("الأسرة والمحادثة", "الحديث مع شريك الحياة وأسرته والأصدقاء.")],
    th=("المستوى", "ماذا تستطيع أن تفعل"), rows=[
    ("A1", "الفصحى: قراءة الحروف. العامية: التحية والتسوق"), ("A2", "الفصحى: قراءة نصوص قصيرة. العامية: التنقل في المدينة"),
    ("B1", "الفصحى: متابعة الأخبار. العامية: محادثة حرة"), ("B2", "الفصحى: الكتابة الرسمية. العامية: الأفلام والنكتة")],
    note="الأسعار حسب بلدك وهي منشورة على الموقع: <bdi>kloversegy.com/ar/learn-arabic#pricing</bdi>"),
  p7=dict(h="خطوتك التالية", pill="بعد الحصة التجريبية", title="ماذا يحدث بعد ذلك", steps=[
    ("اختر حصصًا فردية أو جماعية", "الحصص الفردية تسير حسب سرعتك، والمجموعة أقل تكلفة وتتدرب فيها مع غيرك."),
    ("اختر أيامك", "اختر المواعيد التي تناسب أسبوعك."),
    ("ابدأ مستواك", "أول حصة تُكمل ما بدأته في الحصة التجريبية.")],
    ready="جاهز لحصتك الأولى في العربية؟", readysub="احجز الحصة التجريبية، ونبدأ من هناك.",
    links=[("احجز حصتك", "kloversegy.com/ar/learn-arabic#trial-booking", True), ("اختبر مستواك", "kloversegy.com/ar/placement-test/arabic", False),
           ("تدرّب مجانًا", "kloversegy.com/ar/practice/arabic", False), ("لديك سؤال؟ تواصل معنا", "kloversegy.com/ar/contact", False)])),
}

# The pictures are 1440px wide, so the cover shows them as a full-width band
# (about 250 dpi) and not stretched over the whole page.
CSS = """
.cover{background:INK}.cover img.bg{inset:auto;left:0;top:68mm;width:148mm;height:99mm;object-position:center}
.cover .shade{background:linear-gradient(180deg,INK 0,INK 68mm,transparent 82mm,transparent 154mm,INK 167mm,INK 100%)}
.cover .ttl{top:32mm}.cover .ttl .s{font-size:10pt;font-weight:700;text-shadow:none;margin-top:4mm}
.cover .cluby{position:absolute;bottom:7mm;height:44mm}.ltr .cluby{right:5mm}.rtl .cluby{left:5mm}
.cover .q{position:absolute;bottom:7mm;width:28mm;background:ACC;border-radius:3mm;padding:1.5mm;text-align:center;font-size:7.5pt;font-weight:700;color:#111;text-decoration:none}
.ltr .q{left:6mm}.rtl .q{right:6mm}.cover .q svg{display:block;width:100%;height:auto;margin-bottom:.8mm}
.hd{text-transform:none}.tile b{font-size:11.5pt}.scn img{object-position:center 35%!important}
"""


def tiles(items):
    return '<div class="tiles">' + "".join(f'<div class="tile{" y" if y else ""}"><b>{a}</b><span>{b}</span></div>' for a, b, y in items) + "</div>"


def build(course, lang):
    C, L = COURSES[course], T[course, lang]
    c, M = L["cover"], 5
    book = "https://" + L["p7"]["links"][0][1]
    paint = lambda s: s.replace("#0C1D2E", C["ink"]).replace("#FFFF00", C["accent"])
    pages = [f'<section class="pg cover {L["dir"]}"><img class="bg" src="{hu.jpg(C["cover"])}"><div class="shade"></div>'
             f'<div class="top"><img src="{hu.LOGO}"><div class="b">{c["brand"]}</div></div><div class="free">{c["free"]}</div>'
             f'<div class="ttl"><h1>{c["title"]}</h1><div class="s">{c["sub"]}</div></div><img class="cluby" src="{CLUBY}">'
             f'<div class="bot"><div class="p">{c["pill"]}</div><div class="t">{L["tagline"]}</div></div>'
             f'<a class="q" href="{book}">{hu.qr(book)}{"امسح واحجز" if lang == "ar" else "Scan to book"}</a></section>']
    P = L["p2"]
    pages.append(hu.frame(L, f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1>' + "".join(f"<p>{x}</p>" for x in P["body"]) +
                 f'<div class="dark"><div class="k">{P["k"]}</div><div class="who"><img src="{hu.TEACHER}"><div class="nm">{P["name"]}</div></div><ul>' +
                 "".join(f"<li>{x}</li>" for x in P["facts"]) + "</ul></div>" + tiles(P["tiles"]), 2, M, P["h"]))
    P = L["p3"]
    pages.append(hu.frame(L, f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1>' + hu.cards(P["steps"]) +
                 f'<h2>{P["before"]}</h2><ul class="dots">' + "".join(f"<li>{x}</li>" for x in P["tips"]) + "</ul>" + tiles(P["tiles"]), 3, M, P["h"]))
    P = L["p6"]
    rows = "".join(f'<tr><td class="hu" style="text-align:center">{lv}</td><td>{d}</td></tr>' for lv, d in P["rows"])
    pages.append(hu.frame(L, f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1>' + hu.cards(P["goals"]) +
                 f'<table><tr><th style="width:16mm">{P["th"][0]}</th><th>{P["th"][1]}</th></tr>{rows}</table><p class="note">{P["note"]}</p>', 4, M, P["h"]))
    P = L["p7"]
    links = "".join(f'<div{" class=y" if y else ""}>{a}<small>{u}</small></div>' for a, u, y in P["links"])
    pages.append(hu.frame(L, f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1><div class="scn s7"><img src="{hu.jpg(C["path"])}"></div>' + hu.cards(P["steps"]) +
                 hu.ready(lang, P, links), 5, M, P["h"]))
    css = paint(hu.CSS + hu.END_CSS) + CSS.replace("INK", C["ink"]).replace("ACC", C["accent"])
    title = c["title"].replace("<br>", " ")
    html = (f'<!doctype html><html lang="{lang}" dir="{L["dir"]}" class="{lang}"><head><meta charset="utf-8"><title>{title}</title><style>{css}</style></head><body>'
            + paint("".join(pages)) + "</body></html>")
    out = ROOT / "out"; out.mkdir(exist_ok=True)
    if not (out / "fonts").exists():
        (out / "fonts").symlink_to(hu.FONTS)
    h = out / f"{course}-{lang}.html"; h.write_text(html, encoding="utf-8")
    pdf = REPO / f"public/books/Klovers-{C['file']}-Trial-Guide-{lang.upper()}.pdf"
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer", f"--print-to-pdf={pdf}", h.as_uri()], check=True, capture_output=True)
    print("wrote", pdf)


if __name__ == "__main__":
    for key in T:
        build(*key)
