"""Free Hungarian alphabet sheet (EN/AR), 5 A5 pages, same shape as the Hangul starter sheet."""
import importlib.util, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parent; REPO = ROOT.parents[1]; OUT = ROOT/"out"; OUT.mkdir(exist_ok=True)
spec = importlib.util.spec_from_file_location("hu", REPO/"books/trial-guide-hu/build.py")
hu = importlib.util.module_from_spec(spec); spec.loader.exec_module(hu)
CSS = """
.g .c .l{font-size:16pt}.card{padding:2.2mm 3mm;margin:1.8mm 0}
.g{display:grid;gap:2mm;direction:ltr;margin-top:2mm}
.g .c{border:.35mm solid #FFFF00;background:#fff;border-radius:2.5mm;text-align:center;padding:1.6mm .5mm}
.c .l{font:700 17pt Poppins;line-height:1.2}.c .s{font-size:7.6pt;font-weight:700;line-height:1.35}.c .e{font:700 8.6pt Poppins;margin-top:.8mm}.c .m{font-size:7pt;color:#3A5668;line-height:1.3}
h1{font-size:17pt}h2{margin:3.5mm 0 1mm}
"""
# letter, English sound, Arabic sound, example, English meaning, Arabic meaning
V = [("a","o in hot","أو قصيرة","alma","apple","تفاحة"),("á","a in father","آ طويلة","ház","house","بيت"),
("e","e in bed","فتحة ممالة","ember","person","إنسان"),("é","ay in day","إيه طويلة","kék","blue","أزرق"),
("i","i in sit","كسرة","itt","here","هنا"),("í","ee in see","ي طويلة","víz","water","ماء"),
("o","o in go, short","ضمة مفتوحة","orr","nose","أنف"),("ó","o in go, long","أو طويلة","só","salt","ملح"),
("ö","ur in fur, short","بين الفتحة والضمة","öt","five","خمسة"),("ő","ur in fur, long","مثل ö لكن أطول","ő","he, she","هو، هي"),
("u","u in put","ضمة","ujj","finger","إصبع"),("ú","oo in moon","و طويلة","út","road","طريق"),
("ü","French u, short","بين الضمة والكسرة","üveg","bottle","زجاجة"),("ű","French u, long","مثل ü لكن أطول","tű","needle","إبرة")]
C = [("b","b","ب","busz","bus","حافلة"),("c","ts in cats","تس","cica","kitty","قطة"),("d","d","د","dió","walnut","جوز"),
("f","f","ف","fa","tree","شجرة"),("g","g in go","ج المصرية","gomb","button","زر"),("h","h","هـ","hal","fish","سمكة"),
("j","y in yes","ي","jó","good","جيد"),("k","k","ك","kés","knife","سكين"),("l","l","ل","ló","horse","حصان"),
("m","m","م","méz","honey","عسل"),("n","n","ن","nap","sun, day","شمس، يوم"),("p","p","پ (ب مهموسة)","pék","baker","خباز"),
("r","rolled r","ر","rózsa","rose","وردة"),("s","sh in shop","ش","sör","beer","بيرة"),("t","t","ت","tó","lake","بحيرة"),
("v","v","ڤ","vonat","train","قطار"),("z","z","ز","zöld","green","أخضر"),("q w x y","","","taxi","foreign words","كلمات أجنبية")]
D = [("cs","ch in chair","تش","csoki","chocolate","شوكولاتة"),("dz","ds in kids","دز","edző","coach","مدرّب"),
("dzs","j in jam","دج","dzsem","jam","مربى"),("gy","d in due","دي خفيفة","gyerek","child","طفل"),
("ly","y in yes","ي","lyuk","hole","ثقب"),("ny","ny in canyon","ني خفيفة","nyár","summer","صيف"),
("sz","s in sun","س","szép","beautiful","جميل"),("ty","t in tune","تي خفيفة","tyúk","hen","دجاجة"),("zs","s in measure","ج الشامية","zsák","sack","كيس")]

T = {
"en": dict(dir="ltr", series="Klovers · Buda", page="Page {n} of {m}", tagline="Learn Hungarian. Live Hungarian. Love Hungarian.",
 cover=("Hungarian","on a few pages","Magyar ábécé · Hungarian alphabet sheet","Free sheet","FREE"),
 h=["Vowels","Consonants","Letter pairs","Next step"],
 p2=("How Hungarian is read","Hungarian is written the way it is spoken. The alphabet has 44 letters, and the stress always falls on the first syllable.","The 14 vowels","A mark such as á or ő makes the vowel long, and it can change the meaning."),
 p3=("Single consonants","Most of them sound as you expect. Watch c, j, s and r.","q, w, x and y appear mainly in foreign words and old family names."),
 p4=("Letter pairs: one sound each","These count as single letters of the alphabet.","Three facts that make it easy",["Each letter keeps its sound, so you can read a new word aloud.","Stress the first syllable, every time.","No need to memorise all 44 first: you practise them with your teacher."]),
 p5=("Start with a real teacher, free","The next step is a free 30-minute live trial: your first letters, correct pronunciation and the right starting point.",[("Free trial class","30 minutes live with the teacher"),("Private or group lessons","At your own pace, or with other beginners"),("A1 to B2","A level path built around your goal")],
  [("Book the free trial class","kloversegy.com/learn-hungarian#trial",True),("Lessons and prices","kloversegy.com/learn-hungarian#pricing",False),("Free Hungarian articles","kloversegy.com/learn-hungarian/articles",False)],
  "© 2026 Klovers · Free sheet for personal and classroom use. You may print and share it unchanged.")),
"ar": dict(dir="rtl", series="كلوفرز · Buda", page="الصفحة {n} من {m}", tagline="تعلّم المجرية. عِشها. أحبّها.",
 cover=("المجرية","في صفحات","Magyar ábécé · ورقة الحروف المجرية","ورقة مجانية","مجانًا"),
 h=["حروف المد والحركة","الحروف الساكنة","الحروف المزدوجة","الخطوة التالية"],
 p2=("كيف تُقرأ المجرية","المجرية تُكتب كما تُنطق. الأبجدية 44 حرفًا، والضغط دائمًا على المقطع الأول.","الحروف المتحركة الـ14","العلامة فوق الحرف مثل á أو ő تجعله طويلًا، وقد تغيّر المعنى."),
 p3=("الحروف الساكنة المفردة","أغلبها سهل. انتبه إلى: <bdi dir=ltr>c, j, s, r</bdi>.","حروف <bdi dir=ltr>q, w, x, y</bdi> تظهر غالبًا في الكلمات الأجنبية وأسماء العائلات القديمة."),
 p4=("حرفان أو ثلاثة بصوت واحد","كل مجموعة منها تُعدّ حرفًا واحدًا في الأبجدية.","ثلاث حقائق تجعلها سهلة",["لكل حرف صوته الثابت، فتستطيع قراءة الكلمة الجديدة بصوت عالٍ.","الضغط على المقطع الأول دائمًا.","لا حاجة لحفظ الـ44 أولًا: ستتدرب عليها مع مدرّستك."]),
 p5=("البداية مع معلمة حقيقية، مجانًا","الخطوة التالية حصة تجريبية مباشرة مجانية مدتها 30 دقيقة: أول الحروف، ونطق صحيح، ونقطة البداية المناسبة.",[("الحصة التجريبية المجانية","30 دقيقة مباشرة مع المعلمة"),("دروس فردية أو مجموعة","على سرعتك، أو مع مبتدئين آخرين"),('من <bdi>A1</bdi> إلى <bdi>B2</bdi>',"مسار مستويات مبني على هدفك")],
  [("احجز الحصة التجريبية المجانية","kloversegy.com/ar/learn-hungarian#trial",True),("الدروس والأسعار","kloversegy.com/ar/learn-hungarian#pricing",False),("مقالات مجانية عن المجرية","kloversegy.com/ar/learn-hungarian/articles",False)],
  "© 2026 كلوفرز · ورقة مجانية للاستخدام الشخصي والتعليمي، يُسمح بطباعتها ومشاركتها كما هي.")),
}

def grid(rows, lang, cols, pad=""):
    ar = lang == "ar"
    return f'<div class="g" style="grid-template-columns:repeat({cols},1fr)">' + "".join(
        f'<div class="c" style="{pad}"><div class="l">{l}</div><div class="s" dir="auto">{a if ar else e}</div><div class="e">{w}</div><div class="m" dir="auto">{ma if ar else me}</div></div>'
        for l, e, a, w, me, ma in rows) + "</div>"

for lang in ("en", "ar"):
    L = T[lang]; a, b, pill, script, free = L["cover"]
    cover = (f'<section class="pg cover"><img class="bg" src="{hu.IMG_WORDS}" style="object-position:center"><div class="shade" style="background:linear-gradient(180deg,rgba(0,0,0,.7),rgba(0,0,0,.1) 45%,rgba(0,0,0,.8))"></div>'
        f'<div class="top"><img src="{hu.LOGO}"><div class="b">{L["series"]}</div></div><div class="free">{free}</div>'
        f'<div class="ttl"><h1>{a}<br>{b}</h1><div class="s" style="margin-top:3mm;font-weight:700">{pill}</div></div>'
        f'<div class="bot"><div class="p">{script}</div><div class="t">{L["tagline"]}</div></div></section>')
    p = L["p2"]; q = L["p3"]; r = L["p4"]; s = L["p5"]
    inner = [
      f'<h1>{p[0]}</h1><p>{p[1]}</p><h2>{p[2]}</h2>' + grid(V, lang, 4, "padding:2.6mm .5mm") + f'<p class="note">{p[3]}</p>',
      f'<h1>{q[0]}</h1><p>{q[1]}</p>' + grid(C, lang, 3, "padding:1mm .5mm") + f'<p class="note">{q[2]}</p>',
      f'<h1>{r[0]}</h1><p>{r[1]}</p>' + grid(D, lang, 3, "padding:2.4mm .5mm") + f'<div class="box"><b>{r[2]}</b><ul class="dots">' + "".join(f"<li>{x}</li>" for x in r[3]) + "</ul></div>",
      f'<h1>{s[0]}</h1><p>{s[1]}</p><div class="scn" style="height:32mm"><img style="object-position:center 12%" src="{hu.IMG_PATH}"></div>' + hu.cards(s[2]) + '<div class="links" style="grid-template-columns:1fr 1fr">' + "".join(f'<div{" class=y" if y else ""}>{t}<small>{u}</small></div>' for t, u, y in s[3]) + f'</div><p class="note">{s[4]}</p>']
    body = cover + "".join(hu.frame(L, x, i + 2, 5, L["h"][i]) for i, x in enumerate(inner))
    h = OUT/f"sheet-{lang}.html"; pdf = OUT/f"Klovers-Hungarian-Alphabet-Sheet-{lang.upper()}.pdf"
    h.write_text(f'<!doctype html><html lang="{lang}" dir="{L["dir"]}" class="{lang}"><head><meta charset="utf-8"><style>{hu.CSS}{CSS}</style></head><body>{body}</body></html>', encoding="utf-8")
    if not (OUT/"fonts").exists(): (OUT/"fonts").symlink_to(hu.FONTS)
    subprocess.run(["google-chrome","--headless=new","--no-sandbox","--disable-gpu","--no-pdf-header-footer",f"--print-to-pdf={pdf}",h.as_uri()], check=True, capture_output=True)
