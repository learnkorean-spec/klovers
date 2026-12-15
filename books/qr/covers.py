"""One cover style (the Hungarian trial guide cover) for every trial PDF, with a tappable booking QR."""
import importlib.util, io, subprocess
from pathlib import Path
import segno
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
ROOT = Path(__file__).resolve().parent; REPO = ROOT.parents[1]; OUT = ROOT/"out"; OUT.mkdir(exist_ok=True)
spec = importlib.util.spec_from_file_location("hu", REPO/"books/trial-guide-hu/build.py")
hu = importlib.util.module_from_spec(spec); spec.loader.exec_module(hu)
S = "https://kloversegy.com"
K = REPO/"public/assets/journey/korea"; J = hu.J
HUCSS = """
.cover{background:#0C1D2E!important}.cover .shade{background:linear-gradient(180deg,#0C1D2E 0,#0C1D2E 70mm,rgba(12,29,46,0) 82mm,rgba(12,29,46,0) 160mm,#0C1D2E 169mm,#0C1D2E 100%)!important}
.cover .ttl .s{text-shadow:0 0 1mm #0C1D2E,0 0 2mm #0C1D2E!important}
"""
CSS = """
html,body{width:148mm;height:210mm;overflow:hidden}.pg{page-break-after:auto}
.q{position:absolute;left:6mm;bottom:8mm;width:27mm;background:#FFFF00;border:.4mm solid #1a1a1a;border-radius:3mm;padding:1.5mm;text-align:center;font-size:7.5pt;font-weight:700}
.cover .shade{background:linear-gradient(180deg,rgba(0,0,0,.7) 0%,rgba(0,0,0,.45) 30%,rgba(0,0,0,0) 46%,rgba(0,0,0,0) 62%,rgba(0,0,0,.8) 100%)}
.cover .ttl{top:31mm}.cover .ttl .s{font-weight:700;text-shadow:0 0 1mm #000,0 0 2mm #000,0 0 3mm #000}
.cover{background:#14100c}.cover img.bg{inset:auto;left:0;top:70mm;width:148mm;height:99mm;object-position:center!important}
.cover .shade{background:linear-gradient(180deg,#14100c 0,#14100c 70mm,rgba(20,16,12,0) 82mm,rgba(20,16,12,0) 160mm,#14100c 169mm,#14100c 100%)}
.cover .ttl{top:29mm}.q{bottom:4mm!important}.cover .bot{bottom:13mm}
.q svg{display:block;width:100%;height:auto;margin-bottom:.8mm}
"""
# kind -> (picture, horizontal crop, booking path, source pdf, {lang: (title, small line, sub, pill)})
BOOKS = {
 "Korean-Trial-Guide": (K/"seoul.webp", 76, "/free-trial", lambda l: REPO/f"public/trial-guide-{l}.pdf", {
   "ar": ("حصتك الأولى<br>في الكورية","한국어 첫걸음","ماذا يحدث في حصتك التجريبية المجانية","حصة مباشرة مجانية: 30 دقيقة"),
   "en": ("Your First<br>Korean Class","한국어 첫걸음","What happens in your free trial lesson","Free live lesson: 30 minutes")}),
 "Hangul-Sheet": (K/"jeonju.webp", 76, "/free-trial", lambda l: REPO/f"public/hangul-starter-{l}.pdf", {
   "ar": ("الهانغل<br>في صفحات","한글","ورقة الحروف الكورية","ورقة مجانية"),
   "en": ("Hangul<br>on a few pages","한글","Korean alphabet sheet","Free sheet")}),
 "Hungarian-Trial-Guide": (J/"budapest.webp", 68, "/learn-hungarian#trial", lambda l: REPO/f"books/trial-guide-hu/out/Klovers-Hungarian-Trial-Guide-{l.upper()}.pdf", {
   l: tuple(hu.T[l]["cover"][k] for k in ("title","hu","sub","pill")) for l in ("ar","en")}),
 "Hungarian-Alphabet-Sheet": (J/"kalocsa.webp", 70, "/learn-hungarian#trial", lambda l: REPO/f"books/alphabet-hu/out/Klovers-Hungarian-Alphabet-Sheet-{l.upper()}.pdf", {
   "ar": ("المجرية<br>في صفحات","Magyar ábécé","ورقة الحروف المجرية","ورقة مجانية"),
   "en": ("Hungarian<br>on a few pages","Magyar ábécé","Hungarian alphabet sheet","Free sheet")}),
}
for kind, (pic, x, path, src, text) in BOOKS.items():
    img = hu.jpg(pic)
    for lang in ("ar", "en"):
        ar = lang == "ar"; url = S + ("/ar" if ar else "") + path
        title, small, sub, pill = text[lang]; L = hu.T[lang]
        hun = kind.startswith("Hungarian")
        brand = L["cover"]["brand"] if hun else ("كلوفرز" if ar else "Klovers")
        tag = L["tagline"] if hun else ("تعلّم الكورية. عِشها. أحبّها." if ar else "Learn Korean. Live Korean. Love Korean.")
        q = segno.make(url, error="m"); w_, h_ = q.symbol_size(4, 2); b = io.BytesIO()
        q.save(b, kind="svg", border=2, scale=4, dark=("#0C1D2E" if hun else "#000"), light="#fff", xmldecl=False)
        svg = b.getvalue().decode().replace("<svg ", f'<svg viewBox="0 0 {w_} {h_}" ', 1)
        page = (f'<section class="pg cover"><img class="bg" src="{img}" style="object-position:{x}% center"><div class="shade"></div>'
                f'<div class="top"><img src="{hu.LOGO}"><div class="b">{brand}</div></div><div class="free">{L["cover"]["free"]}</div>'
                f'<div class="ttl"><h1>{title}</h1><div class="hu-sub">{small}</div><div class="s">{sub}</div></div>'
                f'<div class="bot"><div class="p">{pill}</div><div class="t">{tag}</div></div>'
                f'<div class="q">{svg}{"امسح واحجز" if ar else "Scan to book"}</div></section>')
        h = OUT/"cover.html"; pdf = OUT/"cover.pdf"
        h.write_text(f'<!doctype html><html lang="{lang}" dir="{L["dir"]}" class="{lang}"><head><meta charset="utf-8"><style>{hu.CSS}{CSS}{HUCSS if hun else ''}</style></head><body>{page}</body></html>', encoding="utf-8")
        if not (OUT/"fonts").exists(): (OUT/"fonts").symlink_to(hu.FONTS)
        subprocess.run(["google-chrome","--headless=new","--no-sandbox","--disable-gpu","--no-pdf-header-footer",f"--print-to-pdf={pdf}",h.as_uri()], check=True, capture_output=True)
        w = PdfWriter(); w.add_page(PdfReader(str(pdf)).pages[0])
        for p in PdfReader(str(src(lang))).pages[1:]: w.add_page(p)
        H = float(w.pages[0].mediabox.height); mm = 72/25.4
        w.add_annotation(0, Link(rect=(6*mm, 4*mm, 33*mm, 39*mm), url=url))
        w.write(str(OUT/f"Klovers-{kind}-{lang.upper()}.pdf"))
(OUT/"cover.html").unlink(); (OUT/"cover.pdf").unlink()
