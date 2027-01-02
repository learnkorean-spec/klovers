#!/usr/bin/env python3
"""English edition of Book 1. Usage: python3 make_en.py -> out-en/book-1-en.pdf
Runs the same build.py and full.py with English text, left-to-right layout and Western digits.
All learner text comes from en.json (Arabic source string -> English). A missing string stops the build."""
import json, re, sys, subprocess, types, base64
from pathlib import Path
ROOT = Path(__file__).resolve().parent
EN = json.load(open(ROOT / "en.json"))
OUT = ROOT / "out-en"; OUT.mkdir(exist_ok=True)
if not (OUT / "fonts").exists(): (OUT / "fonts").symlink_to(ROOT / "fonts")
ARAB = re.compile("[\u0600-\u06FF]")
SLOGAN = "Learn Korean. Live it. Love it."

def tr(x):
    if isinstance(x, str):
        if not ARAB.search(x): return x.replace("←", "→")
        if x not in EN: raise SystemExit("no English for: " + x)
        return EN[x]
    if isinstance(x, list): return [tr(i) for i in x]
    if isinstance(x, dict):
        d = {k: tr(v) for k, v in x.items()}
        if d.get("kicker") == "Rule": d["kicker"] = "Grammar"
        if d.get("type") == "table":  # unit titles that are also table cells
            d["head"] = ["Past" if h == "The Past" else h for h in d["head"]]
            d["rows"] = [[{"The Object": "Object", "The Past": "Past"}.get(c, c) for c in r] for r in d["rows"]]
        if d.get("type") == "vocab": d["items"] = [[i, k, "word" if a == "Word" else a] for i, k, a in d["items"]]
        return d
    return x

def sub(src, pairs):
    for a, b in pairs:
        if a not in src: raise SystemExit("text to replace not found: " + a[:70])
        src = src.replace(a, b)
    return src

def load(name, src):
    m = types.ModuleType(name); m.__file__ = str(ROOT / (name + ".py")); sys.modules[name] = m
    exec(compile(src, name + ".py", "exec"), m.__dict__); return m

FOOT = ('تعلّم الكورية، عِشها، أحبّها.', SLOGAN)
PAGE = ("الصفحة {n(idx)} من {n(total)}", "Page {n(idx)} of {n(total)}")
b = (ROOT / "build.py").read_text(encoding="utf-8").split('if __name__ == "__main__"')[0]
b = sub(b, [
    ('AR = "٠١٢٣٤٥٦٧٨٩"', 'AR = "0123456789"'), FOOT, PAGE,
    ("الوحدة {n(u)}", "Unit {n(u)}"), ("كلوفرز <img", "Klovers <img"), ("استمع", "Listen"),
    ("في نهاية هذه الوحدة", "By the end of this unit"), ("المفردات", "Vocabulary"), ("ملاحظة", "Note"),
    ("قراءة: النص ثم الأسئلة", "Reading: the text, then the questions"),
    ("@font-face{font-family:Cairo;font-weight:400;src:url(../fonts/cairo-arabic-400-normal.woff2)}", "@font-face{font-family:Poppins;font-weight:400;src:url(../fonts/Poppins-Regular.ttf)}"),
    ("@font-face{font-family:Cairo;font-weight:700;src:url(../fonts/cairo-arabic-700-normal.woff2)}", "@font-face{font-family:Poppins;font-weight:700;src:url(../fonts/Poppins-Bold.ttf)}"),
    ("Cairo", "Poppins"), ("color:#1a1a1a;direction:rtl", "color:#1a1a1a;direction:ltr"),
    ("direction:rtl;text-align:right", "direction:ltr;text-align:left"), ("padding:1.6mm 2mm;text-align:right", "padding:1.6mm 2mm;text-align:left"),
    ("margin:1mm 5mm 1mm 0", "margin:1mm 0 1mm 5mm"), ("margin-left:2mm", "margin-right:2mm"), ("margin-left:1.5mm", "margin-right:1.5mm"), ("margin-left:5mm", "margin-right:5mm"),
    ('<div class="ch">{ch}</div></div>', '<div class="ch{" one" if any(len(w) > 9 for w, _ in b["items"]) else ""}">{ch}</div></div>'),
    ("grid-template-columns:1fr 1fr 12mm", "grid-template-columns:14mm 1fr 1fr"),
    ('''<div class="dl"><div class="dk">{e(k)}</div><div class="da">{e(a)}</div><span class="who">{e(w)}</span></div>''',
     '''<div class="dl"><span class="who">{e(w)}</span><div class="dk">{e(k)}</div><div class="da">{e(a)}</div></div>'''),
])
B = load("build", b)
B.CSS += "\n.ch.one{grid-template-columns:1fr}.opt{white-space:nowrap}body{line-height:1.5}.kr{line-height:1.5}.sub{font-size:8.6pt}.cl{font-size:8.2pt}.v .a{font-size:7.4pt;line-height:1.25}.who{font-size:7.5pt}.da{font-size:8.6pt}table{font-size:8.6pt}\n"

f = (ROOT / "full.py").read_text(encoding="utf-8")
head, tail = f.split("for it in range(5):")
head = sub(head, [
    ('json.load(open(ROOT / f"units/{i:02d}.json"))', 'TR(json.load(open(ROOT / f"units/{i:02d}.json")))'),
    ('ROOT / "out"', 'ROOT / "out-en"'), ('lang="ar" dir="rtl"', 'lang="en" dir="ltr"'), FOOT, PAGE, ("كلوفرز <img", "Klovers <img"),
    ('"مراجعة الوحدات ١ إلى ٥"', '"Review of Units 1 to 5"'), ('"الأعداد الصينية والكورية"', '"Sino-Korean and native Korean numbers"'),
    ('"مراجعة الوحدات ٦ إلى ١١"', '"Review of Units 6 to 11"'), ('"에 (الوقت) · الساعة والتاريخ"', '"에 (time) · the time and the date"'),
    ('"مراجعة الوحدات ١٣ إلى ١٧"', '"Review of Units 13 to 17"'), ('"مراجعة القواعد ١ إلى ٣٢"', '"Review of Grammar 1 to 32"'),
    ('"اختبار قصير"', '"Short quiz"'), ('"التدريب"', '"Practice"'), ('"تدريب شامل"', '"Mixed practice"'), ('"اختبار الوحدة"', '"Unit test"'),
    ('<div class="al">القراءة</div>', '<div class="al">Reading</div>'),
    ("المفردات: الأسئلة {n(h[1][0])} إلى {n(h[1][-1])}", "Vocabulary: questions {n(h[1][0])} to {n(h[1][-1])}"),
    ("القاعدة {n(h[1])}: الأسئلة ' + \"، \".join", "Grammar {n(h[1])}: questions ' + \", \".join"), ("لمعرفة ما يحتاج مراجعة:", "What to review:"),
    ("<h3>الوحدة {n(num)}", "<h3>Unit {n(num)}"), ("مفتاح الإجابات", "Answer Key"), ("راجعي إجاباتك هنا بعد الحل.", "Check your answers here when you finish."),
    ('"المحادثة"', '"Dialogue"'), ('<span class="okick">الوحدة', '<span class="okick">Unit'), ("القواعد: {e(", "Grammar: {e("), ("المفردات: {n(nvocab)} كلمة", "Vocabulary: {n(nvocab)} words"),
    ('b.get("title", "المفردات")', 'b.get("title", "Vocabulary")'), ("(تابع)", "(continued)"),
    ("مساحة للكتابة: ملاحظاتي وكلماتي الجديدة", "Writing space: my notes and new words"),
    ("المحتويات", "Contents"), ("<th>الوحدة</th><th>الموضوع</th><th>القواعد</th><th>الصفحة</th>", "<th>Unit</th><th>Topic</th><th>Grammar</th><th>Page</th>"),
    ("نهاية المستوى ١", "End of Level 1"),
    ("٣٢ قاعدة، وأول محادثات حقيقية مع لينا وآدم.<br>المستوى ٢ يأخذنا إلى مقهى المحادثة: جمل أطول، وخطط، ووصف، وقصص.", "32 grammar points, and your first real conversations with Lina and Adam.<br>Level 2 takes us to the Conversation Café: longer sentences, plans, descriptions and stories."),
    ("حقوق النشر", "Copyright"),
    ("<b>الكورية · المستوى ١: أول محادثة</b><br>الكتاب الكوري للمبتدئين<br>الطبعة الأولى، ٢٠٢٦<br>الناشر: كلوفرز · kloversegy.com<br>التأليف والإعداد: ريهام الشرقاوي<br>الصوتيات: متاحة للطلاب في لوحة الطالب على الموقع.",
     "<b>Korean · Level 1: First Conversations</b><br>The Korean book for beginners<br>First English edition, 2027<br>Publisher: Klovers · kloversegy.com<br>Written and prepared by Reham Elshrkawy<br>Audio: available to students in the student dashboard on the website."),
    ("© كلوفرز ٢٠٢٦. جميع الحقوق محفوظة. لا يجوز نسخ هذا الكتاب أو أي جزء منه أو نشره أو توزيعه بأي وسيلة، ورقية أو إلكترونية، دون إذن كتابي من الناشر. هذا الكتاب مخصص للاستخدام التعليمي لطلاب كلوفرز.",
     "© Klovers 2027. All rights reserved. No part of this book may be copied, published or distributed by any means, on paper or electronically, without written permission from the publisher. This book is for the learning use of Klovers students."),
    ("padding-right:5mm", "padding-left:5mm"), ('content:"";position:absolute;right:0', 'content:"";position:absolute;left:0'), ("margin-left:3mm", "margin-right:3mm"), ("Cairo", "Poppins"),
    ("assets/cover.pdf", "assets/cover-en.pdf"), ("book-1-body", "book-1-en-body"), ('"book-1.pdf"', '"book-1-en.pdf"'),
    # page text checks use the footer words
    ('"الكورية، ِع" not in b[4]', '"Live it" not in b[4]'), ('"ّبها" not in b[4]', '"Love it" not in b[4]'), ('"الصفحة" not in b[4]', '"Page " not in b[4]'), ('"تعلّم" not in b[4]', '"Learn Korean" not in b[4]'),
])
left = [l.strip()[:90] for l in head.split("\n") if ARAB.search(l.replace("\\u0600-\\u06FF", ""))]
if left: raise SystemExit("Arabic left in the code:\n" + "\n".join(left))

def cover():
    art = base64.b64encode((ROOT / "assets/cover-art.jpeg").read_bytes()).decode()
    css = B.CSS + """
.page.cv{padding:0;text-align:center}.cv img.a{position:absolute;left:0;bottom:0;width:100%;height:134mm;object-fit:cover}
.cv .k{position:absolute;top:9mm;left:50%;margin-left:-6mm;width:12mm;height:12mm;border-radius:50%;background:#FFFF00;font-weight:700;font-size:17pt;line-height:12mm}
.cv .k i{position:absolute;right:-1.5mm;bottom:-.8mm;width:6mm;height:6mm;border-radius:50%;background:#000;color:#FFFF00;font:700 9pt/6mm Poppins}
.cv .t{position:absolute;top:23mm;left:0;right:0}.cv h1{margin:1mm 0 0;font-size:40pt;line-height:1.1;color:#FFFF00;-webkit-text-stroke:3px #1a1a1a;paint-order:stroke fill}
.cv h2{margin:0;font-size:22pt;line-height:1.2}.cv .ko{font-family:KR;font-weight:700;font-size:11pt;margin-top:2mm}.cv .s{font-size:9.5pt;font-weight:700;margin-top:.6mm}
.cv .p{position:absolute;bottom:17mm;left:0;right:0}.cv .p span{background:#FFFF00;border-radius:6mm;padding:2mm 6mm;font-size:10pt;font-weight:700}
.cv .g{position:absolute;bottom:0;left:0;right:0;height:38mm;background:linear-gradient(transparent,rgba(0,0,0,.6))}.cv .l{position:absolute;bottom:8mm;left:0;right:0;color:#fff;font-size:9.5pt;font-weight:700}"""
    h = OUT / "cover-en.html"
    h.write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><style>{css}</style></head><body><section class="page cv"><img class="a" src="data:image/jpeg;base64,{art}"><div class="g"></div><div class="k">K<i>1</i></div>'
        f'<div class="t"><b style="font-size:10pt">Klovers</b><h1>Korean</h1><h2>First Conversations</h2><div class="ko">한국어 회화 1</div><div class="s">The Korean book for Level 1</div></div>'
        f'<div class="p"><span>Level 1 · Word Market</span></div><div class="l">{SLOGAN}</div></section></body></html>', encoding="utf-8")
    subprocess.run(["google-chrome","--headless=new","--no-sandbox","--disable-gpu","--no-pdf-header-footer",f"--print-to-pdf={ROOT/'assets/cover-en.pdf'}",h.as_uri()], check=True, capture_output=True)

cover()
m = types.ModuleType("full_en"); m.__file__ = str(ROOT / "full.py"); m.TR = tr
exec(compile(head + "for it in range(5):" + tail, "full.py", "exec"), m.__dict__)
