"""Buda (Hungarian) trial guide: "Your First Hungarian Class", English and Arabic editions.

Same layout as the Korean trial guide (A5, cream #FFF9EC page, brand yellow #FFFF00 only,
Klovers logo, "Page N of M" / "الصفحة N من M" footer). In the Arabic edition every
Hungarian/Arabic pair puts the Hungarian on the left and the Arabic on the right, and no
English or Latin pronunciation appears (Hungarian itself is the language being taught).

Usage: python3 books/trial-guide-hu/build.py   -> books/trial-guide-hu/out/trial-guide-hu-{en,ar}.pdf
"""
import base64, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
FONTS = REPO / "books/book-1/fonts"


def b64(p: Path, mime: str) -> str:
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


LOGO = b64(REPO / "public/klovers-logo.jpg", "image/jpeg")
TEACHER = b64(REPO / "src/assets/reham-teacher.jpg", "image/jpeg")
J = ROOT / "assets"  # 1920px originals from marketing-images/journey/hu (sharper than the 1200px site copies)
def jpg(p: Path) -> str:
    # Chrome stores WebP as raw pixels in the PDF (14 MB); a JPEG is passed through as-is.
    import io
    from PIL import Image
    buf = io.BytesIO(); Image.open(p).convert("RGB").save(buf, "JPEG", quality=88)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()


IMG_COVER = jpg(J / "budapest.webp")
IMG_WORDS = jpg(J / "kalocsa.webp")
IMG_PATH = jpg(J / "tihany.webp")

CSS = """
@font-face{font-family:Cairo;font-weight:400;src:url(fonts/cairo-arabic-400-normal.woff2)}
@font-face{font-family:Cairo;font-weight:700;src:url(fonts/cairo-arabic-700-normal.woff2)}
@page{size:A5;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Poppins,Cairo,sans-serif;color:#1a1a1a;background:#FFF9EC}
.ar body,html.ar{font-family:Cairo,Poppins,sans-serif}
.pg{width:148mm;height:210mm;position:relative;overflow:hidden;page-break-after:always;background:#FFF9EC}
.in{position:absolute;top:15mm;left:9mm;right:9mm;bottom:13mm}
.hd{position:absolute;top:5mm;left:9mm;right:9mm;display:flex;justify-content:space-between;align-items:center;font-size:6.5pt;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border-bottom:.3mm solid #1a1a1a;padding-bottom:1.5mm}
.ar .hd{letter-spacing:0}
.hd .logo{display:flex;align-items:center;gap:2mm}.hd img{width:6.5mm;height:6.5mm;border-radius:50%}
.ft{position:absolute;bottom:4mm;left:9mm;right:9mm;display:flex;justify-content:space-between;font-size:6.3pt;color:#555;border-top:.2mm solid #ccc;padding-top:1.5mm}
.pill{display:inline-block;background:#FFFF00;border:.3mm solid #1a1a1a;border-radius:3mm;font-size:6.8pt;font-weight:700;padding:.4mm 2.5mm;letter-spacing:.05em;text-transform:uppercase}
.ar .pill{letter-spacing:0}
h1{font-size:21pt;line-height:1.15;margin:3mm 0 3mm}
h2{font-size:11.5pt;margin:4mm 0 2mm}
p{font-size:9.4pt;line-height:1.6;margin-bottom:2.6mm}
.ar p{font-size:9.8pt;line-height:1.75}
.hu{font-weight:700;direction:ltr;unicode-bidi:isolate;font-family:Poppins,sans-serif}
.card{border:.35mm solid #FFFF00;background:#fff;border-radius:3mm;padding:3.2mm 3.8mm;margin:2.6mm 0;display:flex;gap:3mm;align-items:flex-start}
.card .n{min-width:7mm;height:7mm;border:.35mm solid #1a1a1a;background:#FFFF00;border-radius:1.8mm;font-weight:700;font-size:8.5pt;display:flex;align-items:center;justify-content:center}
.card b{display:block;font-size:10pt;margin-bottom:.6mm}.card span{display:block;font-size:8.8pt;line-height:1.45;color:#333}
.dark{background:#1a1a1a;color:#fff;border-radius:3mm;padding:4mm;margin-top:3mm}
.dark .who{display:flex;gap:3.5mm;align-items:center;margin:2mm 0 2.5mm}
.dark .who img{width:22mm;height:22mm;border-radius:50%;object-fit:cover;border:.6mm solid #FFFF00}
.dark .nm{font-size:13.5pt;font-weight:700;color:#FFFF00}
.dark .k{font-size:6.5pt;color:#FFFF00;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.ar .dark .k{letter-spacing:0}
.dark li{font-size:8.9pt;margin:1.8mm 0;list-style:none;display:flex;gap:2mm;line-height:1.45}
.dark li:before{content:"";min-width:2mm;height:2mm;margin-top:1.3mm;border-radius:50%;background:#FFFF00}
ul.dots li{font-size:9pt;list-style:none;display:flex;gap:2mm;margin:1.3mm 0;line-height:1.45}
ul.dots li:before{content:"";min-width:2mm;height:2mm;margin-top:1.4mm;border-radius:50%;border:.4mm solid #1a1a1a;background:#FFFF00}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:2mm;margin-top:3mm}
.tile{border:.35mm solid #FFFF00;background:#fff;border-radius:3mm;padding:3.5mm 3.5mm}
.tile.y{background:#FFFF00;border-color:#1a1a1a}
.tile b{display:block;font-size:12.5pt}.tile span{font-size:6.3pt;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.ar .tile span{letter-spacing:0;font-size:7pt}
table{width:100%;border-collapse:collapse;font-size:9pt;margin-top:2.5mm}
th{background:#FFFF00;font-size:7.5pt;padding:1.6mm;border:.3mm solid #1a1a1a}
td{border:.3mm solid #1a1a1a;padding:2.1mm 2.2mm;background:#fff;vertical-align:middle}
td.hu{font-size:11.5pt;text-align:left;white-space:nowrap}
.ar td.ar-t{text-align:right}
.scn{height:52mm;border-radius:3mm;overflow:hidden;border:.3mm solid #1a1a1a;margin:1mm 0 3mm}
.scn img{width:100%;height:100%;object-fit:cover;object-position:center 30%}
.note{font-size:8.4pt;color:#444;line-height:1.5;margin-top:2mm}
.links{display:grid;grid-template-columns:1fr 1fr;gap:2mm;margin-top:2mm}
.links div{border:.35mm solid #FFFF00;background:#fff;border-radius:2.5mm;padding:2.6mm 2.8mm;font-size:8.4pt;font-weight:700}
.links div.y{background:#FFFF00;border-color:#1a1a1a}
.links div small{display:block;font-weight:400;font-size:6.8pt;direction:ltr;text-align:start}
.ar .links div small{text-align:right}
.ready{border:.35mm solid #1a1a1a;border-radius:3mm;padding:3mm;margin-top:3mm;background:#fff}
.ready b{font-size:11pt}
.cover{background:#111}
.cover img.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:68% center}
.cover .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.55) 0%,rgba(0,0,0,0) 38%,rgba(0,0,0,0) 55%,rgba(0,0,0,.8) 100%)}
.cover .top{position:absolute;top:9mm;left:0;right:0;text-align:center;color:#fff}
.cover .top img{width:13mm;height:13mm;border-radius:50%}
.cover .top .b{font-size:8pt;font-weight:700;margin-top:1mm;letter-spacing:.1em}
.cover .free{position:absolute;top:9mm;right:9mm;width:16mm;height:16mm;border-radius:50%;background:#FFFF00;border:.5mm solid #1a1a1a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:8pt;transform:rotate(12deg)}
.ar .cover .free{right:auto;left:9mm;transform:rotate(-12deg)}
.cover .ttl{position:absolute;top:33mm;left:6mm;right:6mm;text-align:center}
.cover .ttl h1{font-size:29pt;color:#FFFF00;line-height:1.05;margin:0;-webkit-text-stroke:.5mm #1a1a1a;paint-order:stroke fill;text-shadow:0 1mm 0 #1a1a1a}
.cover .ttl .hu-sub{color:#fff;font-size:10.5pt;font-weight:700;margin-top:3mm;font-family:Poppins}
.cover .ttl .s{color:#fff;font-size:8.5pt;margin-top:1mm;text-shadow:0 0 2mm #000,0 0 1mm #000}
.cover .ttl .hu-sub{text-shadow:0 0 2mm #000}
.ar td{padding:1.1mm 2.2mm}.ar table{font-size:8.6pt}.ar .scn{height:46mm}.ar .scn.s7{height:32mm}.ar .card{padding:2.6mm 3.5mm;margin:2.2mm 0}.ar .box{margin-top:2mm;padding:2.4mm 3mm}.ar .read{margin:1.4mm 0}.ar .read span{padding:.8mm 2.5mm;font-size:10pt}
.scn.s7{height:44mm}
.read{display:flex;flex-wrap:wrap;gap:2mm;direction:ltr;justify-content:center;margin:2mm 0}
.read span{border:.35mm solid #1a1a1a;background:#fff;border-radius:2mm;padding:1.4mm 3mm;font-weight:700;font-size:11pt}
.box{border:.35mm solid #FFFF00;background:#fff;border-radius:3mm;padding:3mm;margin-top:3mm}
.box b{font-size:9.5pt}
.cover .bot{position:absolute;bottom:9mm;left:0;right:0;text-align:center}
.cover .bot .p{display:inline-block;background:#FFFF00;border-radius:4mm;padding:1.2mm 5mm;font-size:8pt;font-weight:700}
.cover .bot .t{color:#fff;font-size:7pt;font-weight:700;margin-top:2.5mm;letter-spacing:.05em}
"""

T = {
 "en": dict(
  dir="ltr", series="The Klovers Hungarian Book · Trial class", page="Page {n} of {m}",
  tagline="Learn Hungarian. Live Hungarian. Love Hungarian.",
  cover=dict(title="Your First<br>Hungarian Class", hu="Az első magyar órád", sub="What happens in your free trial lesson",
             pill="Free live lesson: 30 minutes", free="FREE", brand="Klovers · Buda"),
  p2=dict(h="About · Your teacher", pill="The lessons", title="About the Lessons", body=[
    "Buda is the Hungarian school of Klovers, the online academy that has taught Korean to students in more than fifteen countries since 2013.",
    "Lessons are live over video call. You can learn one to one, or in a small group with other beginners. Every rule is explained in English or Arabic first, because Hungarian grammar is unlike any language you already speak.",
    "The lessons follow your real goal: life in Hungary, a scholarship, a Hungarian family, or an exam. Not a fixed textbook order."],
    k="Your teacher", name="Reham Elshrkawy", hu="tanárnő", facts=[
    "Studied Hungarian on a Balassi Institute scholarship and lived in Budapest",
    "Teaching languages since 2013, founder of Klovers",
    "Years of interpreting and international operations work",
    "Explains every rule in English or Arabic and corrects your pronunciation live"],
    tiles=[("Since 2013","Teaching online",True),("15+ countries","Klovers students",False),("1:1 or group","Live lessons",False),("Video call","From anywhere",False)]),
  p3=dict(h="Your trial class", pill="Your trial", title="What happens in 30 minutes", steps=[
    ("Meet and set your goal", "A short hello, then why you want Hungarian and where you are starting. Starting from zero is completely fine."),
    ("Your first Hungarian", "A real mini lesson: the sounds that make Hungarian look scary, and your first greetings, with live pronunciation feedback."),
    ("Your next step", "You leave knowing your level, whether private or group lessons fit you better, and every question answered.")],
    before="Before the class", tips=[
    "Open the video call link we send you 5 minutes early.",
    "Use a laptop or phone with a working microphone. Camera is optional.",
    "Bring a notebook and pen: you will write your first Hungarian words.",
    "Think of one reason you want Hungarian. It shapes your whole plan."],
    tiles=[("30 mins","Your trial lesson",True),("1:1 or group","Your choice",False),("English or Arabic","Explanations",False),("A1 to B2","Level path",False)]),
  p4=dict(h="Your first sounds", pill="Kiejtés · Pronunciation", title="Hungarian Looks Hard. It Isn't.",
    intro="Hungarian is written exactly as it is spoken. Learn these letter pairs once and you can read almost any word. The stress always falls on the first syllable.",
    th=("Letter","Sounds like","Example","Meaning"), rows=[
    ("sz","s in sun","szia","hi"),("s","sh in shop","sör","beer"),("cs","ch in chair","csak","only"),
    ("zs","s in measure","zsák","sack"),("gy","d in due","egy","one"),("ny","ny in canyon","nem","no"),
    ("a","o in hot","alma","apple"),("á","a in father","ház","house"),("ö / ő","short / long, lips rounded","öt / ő","five / he, she")],
    note="A mark on a vowel (á, é, í, ó, ő, ú, ű) makes it long. Long and short vowels can change the meaning, so we practise them from day one.",
    trytitle="Try it: read these words out loud", words=["Budapest","magyar","kávé","szép","csoki","gulyás","köszönöm","egészségedre"],
    tryn="Coffee, beautiful, chocolate and \"cheers!\" are in there too. In the trial you will read them with your teacher."),
  p5=dict(h="Your first words", pill="Első szavak · First words", title="Say It in Your Trial",
    th=("Hungarian","English"), rows=[
    ("Szia!","Hi! / Bye! (friends)"),("Jó napot!","Good day! (polite)"),("Köszönöm.","Thank you."),
    ("Kérem.","Please. / You're welcome."),("A nevem Lina.","My name is Lina."),("Nem értem.","I don't understand."),
    ("Lassabban, kérem.","More slowly, please."),("Viszontlátásra!","Goodbye! (polite)")],
    note="Hungarian has a friendly form (te) and a polite form (Ön). In the trial you will hear when to use each one."),
  p6=dict(h="Your path", pill="Your path · Az utad", title="Lessons Built Around Your Goal", goals=[
    ("Life in Hungary","Shops, doctors, flats, offices and forms you can finally read."),
    ("Scholarship and university","Stipendium Hungaricum and Balassi prep, plus the Hungarian you need on campus."),
    ("Family and conversation","Talk with a Hungarian partner, in-laws and friends, not just read about it."),
    ("Official exams","Accredited exams such as ECL and Origó, level by level.")],
    th=("Level","What you can do"), rows=[
    ("A1","Greet, introduce yourself, numbers, shopping, simple questions"),
    ("A2","Daily life: appointments, directions, talking about your week"),
    ("B1","Conversations, simple letters and forms, most daily situations"),
    ("B2","Work, study and longer conversations with confidence")],
    note="Prices for private and group lessons depend on your country. You will see your exact options after the trial."),
  p7=dict(h="Your next step", pill="After the trial", title="What Happens Next", steps=[
    ("Choose private or group","Private lessons follow your own pace. Group lessons are lighter on the wallet and you practise with others."),
    ("Pick your days","We agree on lesson times that fit your week."),
    ("Start Unit 1","Your first real lesson builds on what you heard in the trial. Nothing is wasted.")],
    ready="Ready for your first Hungarian class?", readysub="Book the trial, bring your goal, and we start from there.",
    links=[("Book or change your trial","kloversegy.com/learn-hungarian#trial",True),("Free Hungarian articles","kloversegy.com/learn-hungarian/articles",False),
           ("Lessons and prices","kloversegy.com/learn-hungarian#pricing",False),("Questions? Contact us","kloversegy.com/contact",False)]),
 ),
 "ar": dict(
  dir="rtl", series="كتاب كلوفرز للمجرية · الحصة التجريبية", page="الصفحة {n} من {m}",
  tagline="تعلّم المجرية. عِش المجرية. أحبّ المجرية.",
  cover=dict(title="حصتك الأولى<br>في المجرية", hu="Az első magyar órád", sub="ماذا يحدث في حصتك التجريبية المجانية",
             pill="حصة مباشرة مجانية: 30 دقيقة", free="مجانًا", brand="كلوفرز · Buda"),
  p2=dict(h="عن الدروس · مدرّستك", pill="الدروس", title="عن الدروس", body=[
    "Buda هي مدرسة المجرية في كلوفرز، الأكاديمية الإلكترونية التي تُدرّس الكورية لطلاب في أكثر من خمس عشرة دولة منذ 2013.",
    "الدروس مباشرة عبر مكالمة فيديو. تستطيع أن تتعلم في حصص فردية، أو في مجموعة صغيرة مع مبتدئين آخرين. تُشرح كل قاعدة بالعربية أولًا، لأن قواعد المجرية لا تشبه أي لغة تعرفها.",
    "الدروس تتبع هدفك الحقيقي: الحياة في المجر، أو منحة دراسية، أو أسرة مجرية، أو امتحان. لا ترتيب كتاب ثابت."],
    k="مدرّستك", name="ريهام الشرقاوي", hu="tanárnő", facts=[
    "درست المجرية بمنحة من معهد بالاسي وعاشت في بودابست",
    "تُدرّس اللغات منذ 2013، ومؤسسة كلوفرز",
    "سنوات من العمل في الترجمة والعمليات الدولية",
    "تشرح كل قاعدة بالعربية وتصحح نطقك مباشرة أثناء الحصة"],
    tiles=[("منذ 2013","تدريس أونلاين",True),("أكثر من 15 دولة","طلاب كلوفرز",False),("فردي أو مجموعة","حصص مباشرة",False),("مكالمة فيديو","من أي مكان",False)]),
  p3=dict(h="حصتك التجريبية", pill="حصتك التجريبية", title="ماذا يحدث في 30 دقيقة", steps=[
    ("نتعارف ونحدد هدفك", "تحية قصيرة، ثم لماذا تريد المجرية ومن أين تبدأ. البدء من الصفر أمر طبيعي تمامًا."),
    ("أول كلماتك المجرية", "درس صغير حقيقي: الأصوات التي تجعل المجرية تبدو صعبة، وأول تحيّاتك، مع تصحيح النطق مباشرة."),
    ("خطوتك التالية", "تخرج وأنت تعرف مستواك، وهل تناسبك الحصص الفردية أم المجموعة، وكل أسئلتك مُجاب عنها.")],
    before="قبل الحصة", tips=[
    "افتح رابط مكالمة الفيديو الذي نرسله لك قبل الموعد بخمس دقائق.",
    "استخدم لابتوب أو موبايل فيه ميكروفون يعمل. الكاميرا اختيارية.",
    "أحضر كراسة وقلمًا: ستكتب أول كلماتك بالمجرية.",
    "فكّر في سبب واحد يجعلك تريد المجرية. هذا السبب يبني خطتك كلها."],
    tiles=[("30 دقيقة","حصتك التجريبية",True),("فردي أو مجموعة","اختيارك",False),("بالعربية","الشرح",False),('من <bdi>A1</bdi> إلى <bdi>B2</bdi>',"مسار المستويات",False)]),
  p4=dict(h="أول الأصوات", pill="Kiejtés · النطق", title="المجرية تبدو صعبة. وهي ليست كذلك.",
    intro="المجرية تُكتب كما تُنطق تمامًا. تعلّم هذه الحروف مرة واحدة وستقرأ أغلب الكلمات. والضغط دائمًا على المقطع الأول.",
    th=("الحرف","المثال","يُنطق مثل","المعنى"), rows=[
    ("sz","szia","س","مرحبًا"),("s","sör","ش","بيرة"),("cs","csak","تش","فقط"),
    ("zs","zsák","ج الشامية","كيس"),("gy","egy","دي خفيفة","واحد"),("ny","nem","ني خفيفة","لا"),
    ("a","alma","أو قصيرة","تفاحة"),("á","ház","آ طويلة","بيت"),("ö / ő","öt / ő","بين الواو والياء، قصير وطويل","خمسة / هو، هي")],
    note="العلامة فوق الحرف تجعله طويلًا، وقد تغيّر المعنى، لذلك نتدرب عليها من أول يوم.",
    trytitle="جرّب: اقرأ هذه الكلمات بصوت عالٍ", words=["Budapest","magyar","kávé","szép","csoki","gulyás","köszönöm","egészségedre"],
    tryn="بينها: قهوة، جميل، شوكولاتة، وشكرًا. ستقرؤها مع مدرّستك في الحصة."),
  p5=dict(h="أول كلماتك", pill="Első szavak · أول الكلمات", title="قلها في حصتك التجريبية",
    th=("بالمجرية","بالعربية"), rows=[
    ("Szia!","أهلًا! / باي! (مع الأصدقاء)"),("Jó napot!","نهارك سعيد! (بأدب)"),("Köszönöm.","شكرًا."),
    ("Kérem.","من فضلك. / العفو."),("A nevem Lina.","اسمي لينا."),("Nem értem.","لا أفهم."),
    ("Lassabban, kérem.","أبطأ من فضلك."),("Viszontlátásra!","مع السلامة! (بأدب)")],
    note="في المجرية صيغة ودّية (te) وصيغة مهذبة (Ön). في الحصة التجريبية ستعرف متى تستخدم كل واحدة."),
  p6=dict(h="مسارك", pill="مسارك · Az utad", title="دروس مبنية على هدفك", goals=[
    ("الحياة في المجر","المحلات والأطباء والسكن والمكاتب، والأوراق التي ستفهمها أخيرًا."),
    ("المنحة والجامعة","تحضير لمنحة Stipendium Hungaricum ومعهد بالاسي، والمجرية التي تحتاجها في الجامعة."),
    ("الأسرة والمحادثة","تحدّث مع شريك مجري وعائلته وأصدقائه، لا أن تقرأ عن ذلك فقط."),
    ("الامتحانات الرسمية","امتحانات معتمدة مثل ECL وOrigó، مستوى بعد مستوى.")],
    th=("المستوى","ماذا تستطيع أن تفعل"), rows=[
    ("A1","التحية، تقديم نفسك، الأرقام، التسوق، أسئلة بسيطة"),
    ("A2","الحياة اليومية: المواعيد، الاتجاهات، الحديث عن أسبوعك"),
    ("B1","محادثات، رسائل ونماذج بسيطة، أغلب مواقف الحياة اليومية"),
    ("B2","العمل والدراسة ومحادثات أطول بثقة")],
    note="أسعار الحصص الفردية والجماعية تختلف حسب بلدك. ستعرف خياراتك بالضبط بعد الحصة التجريبية."),
  p7=dict(h="خطوتك التالية", pill="بعد الحصة التجريبية", title="ماذا يحدث بعد ذلك", steps=[
    ("اختر فردي أو مجموعة","الحصص الفردية تمشي على سرعتك. والمجموعة أخف على الجيب وتتدرب فيها مع غيرك."),
    ("اختر أيامك","نتفق على مواعيد تناسب أسبوعك."),
    ("ابدأ الوحدة الأولى","أول درس حقيقي يُكمل ما سمعته في الحصة التجريبية. لا شيء يضيع.")],
    ready="جاهز لحصتك الأولى في المجرية؟", readysub="احجز الحصة التجريبية، وأحضر هدفك، ونبدأ من هناك.",
    links=[("احجز حصتك أو غيّر موعدها","kloversegy.com/ar/learn-hungarian#trial",True),("مقالات مجانية عن المجرية","kloversegy.com/ar/learn-hungarian/articles",False),
           ("الدروس والأسعار","kloversegy.com/ar/learn-hungarian#pricing",False),("عندك سؤال؟ تواصل معنا","kloversegy.com/contact",False)]),
 ),
}


def frame(L, inner, n, m, right):
    return (f'<section class="pg"><div class="hd"><span class="logo"><img src="{LOGO}">{L["series"]}</span><span>{right}</span></div>'
            f'<div class="in">{inner}</div><div class="ft"><span>kloversegy.com</span><span>{L["page"].format(n=n, m=m)}</span>'
            f'<span>{L["tagline"]}</span></div></section>')


def cards(steps):
    return "".join(f'<div class="card"><div class="n">{i+1:02d}</div><div><b>{a}</b><span>{b}</span></div></div>' for i, (a, b) in enumerate(steps))


def build(lang):
    L = T[lang]; c = L["cover"]; M = 7; ar = lang == "ar"
    pages = []
    pages.append(f'<section class="pg cover"><img class="bg" src="{IMG_COVER}"><div class="shade"></div>'
                 f'<div class="top"><img src="{LOGO}"><div class="b">{c["brand"]}</div></div><div class="free">{c["free"]}</div>'
                 f'<div class="ttl"><h1>{c["title"]}</h1><div class="hu-sub">{c["hu"]}</div><div class="s">{c["sub"]}</div></div>'
                 f'<div class="bot"><div class="p">{c["pill"]}</div><div class="t">{L["tagline"]}</div></div></section>')
    P = L["p2"]
    inner = (f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1>' + "".join(f"<p>{x}</p>" for x in P["body"]) +
             f'<div class="dark"><div class="k">{P["k"]}</div><div class="who"><img src="{TEACHER}"><div><div class="nm">{P["name"]}</div>'
             f'<div class="hu" style="font-size:8pt">{P["hu"]}</div></div></div><ul>' + "".join(f"<li>{x}</li>" for x in P["facts"]) + "</ul></div>" + '<div class="tiles">' + "".join(f'<div class="tile{" y" if y else ""}"><b>{x}</b><span>{z}</span></div>' for x, z, y in P["tiles"]) + "</div>")
    pages.append(frame(L, inner, 2, M, P["h"]))
    P = L["p3"]
    tiles = "".join(f'<div class="tile{" y" if y else ""}"><b>{a}</b><span>{b}</span></div>' for a, b, y in P["tiles"])
    inner = (f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1>' + cards(P["steps"]) +
             f'<h2>{P["before"]}</h2><ul class="dots">' + "".join(f"<li>{x}</li>" for x in P["tips"]) + f'</ul><div class="tiles">{tiles}</div>')
    pages.append(frame(L, inner, 3, M, P["h"]))
    P = L["p4"]
    if ar:  # Hungarian on the left, Arabic on the right (page is RTL, so Hungarian columns come last)
        head = "<tr>" + "".join(f"<th>{h}</th>" for h in P["th"]) + "</tr>"
        rows = "".join(f'<tr><td class="hu">{l}</td><td class="hu">{ex}</td><td class="ar-t" dir="rtl">{snd}</td><td class="ar-t" dir="rtl">{mn}</td></tr>' for l, ex, snd, mn in P["rows"])
        tbl = f'<table dir="ltr">{head}{rows}</table>'
    else:
        head = "<tr>" + "".join(f"<th>{h}</th>" for h in P["th"]) + "</tr>"
        rows = "".join(f'<tr><td class="hu">{l}</td><td>{snd}</td><td class="hu">{ex}</td><td>{mn}</td></tr>' for l, snd, ex, mn in P["rows"])
        tbl = f"<table>{head}{rows}</table>"
    inner = (f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1><p>{P["intro"]}</p>{tbl}<p class="note">{P["note"]}</p>'
             f'<div class="box"><b>{P["trytitle"]}</b><div class="read">' + "".join(f"<span>{w}</span>" for w in P["words"]) + f'</div><p class="note" style="margin:0">{P["tryn"]}</p></div>')
    pages.append(frame(L, inner, 4, M, P["h"]))
    P = L["p5"]
    if ar:
        head = f'<tr><th>{P["th"][0]}</th><th>{P["th"][1]}</th></tr>'
        rows = "".join(f'<tr><td class="hu">{h}</td><td class="ar-t" dir="rtl">{a}</td></tr>' for h, a in P["rows"])
        tbl = f'<table dir="ltr">{head}{rows}</table>'
    else:
        head = f'<tr><th>{P["th"][0]}</th><th>{P["th"][1]}</th></tr>'
        rows = "".join(f'<tr><td class="hu">{h}</td><td>{a}</td></tr>' for h, a in P["rows"])
        tbl = f"<table>{head}{rows}</table>"
    inner = f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1><div class="scn"><img src="{IMG_WORDS}"></div>{tbl}<p class="note">{P["note"]}</p>'
    pages.append(frame(L, inner, 5, M, P["h"]))
    P = L["p6"]
    head = f'<tr><th style="width:16mm">{P["th"][0]}</th><th>{P["th"][1]}</th></tr>'
    rows = "".join(f'<tr><td class="hu" style="text-align:center">{lv}</td><td>{d}</td></tr>' for lv, d in P["rows"])
    inner = (f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1>' + cards(P["goals"]) +
             f'<table>{head}{rows}</table><p class="note">{P["note"]}</p>')
    pages.append(frame(L, inner, 6, M, P["h"]))
    P = L["p7"]
    links = "".join(f'<div{" class=y" if y else ""}>{a}<small>{u}</small></div>' for a, u, y in P["links"])
    inner = (f'<span class="pill">{P["pill"]}</span><h1>{P["title"]}</h1><div class="scn s7"><img src="{IMG_PATH}"></div>' + cards(P["steps"]) +
             f'<div class="ready"><b>{P["ready"]}</b><p style="margin:1mm 0 0">{P["readysub"]}</p><div class="links">{links}</div></div>')
    pages.append(frame(L, inner, 7, M, P["h"]))
    html = (f'<!doctype html><html lang="{lang}" dir="{L["dir"]}" class="{lang}"><head><meta charset="utf-8"><style>{CSS}</style></head>'
            f'<body>{"".join(pages)}</body></html>')
    out = ROOT / "out"; out.mkdir(exist_ok=True)
    link = out / "fonts"
    if not link.exists():
        link.symlink_to(FONTS)
    h = out / f"trial-guide-hu-{lang}.html"; h.write_text(html, encoding="utf-8")
    pdf = out / f"trial-guide-hu-{lang}.pdf"
    subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={pdf}", h.as_uri()], check=True, capture_output=True)
    print("wrote", pdf)


if __name__ == "__main__":
    for lg in (sys.argv[1:] or ["en", "ar"]):
        build(lg)
