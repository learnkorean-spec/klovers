#!/usr/bin/env python3
"""Book 2 (Arabic) brought to Reham's book rules, on the finished PDF (its generator is lost).

  python3 restyle.py IN.pdf OUT.pdf [first-last]

- "الوحدة" instead of "الحصة", no class counts and no lesson length
- brand yellow #FFFF00 only: the pale tints become the book's own sand colour
- Korean on the left, Arabic on the right in the example rows
- adjectives in the vocabulary read as adjectives (예쁘다 = جميل, not جمال)
New words are set by Chrome in the book's fonts (Cairo, Noto Sans KR) and laid over the old ones.
"""
import html, json, pathlib, re, subprocess, sys, tempfile
import pymupdf as M

ROOT = pathlib.Path(__file__).resolve().parent
FONTS = ROOT.parent / "book-1" / "fonts"
AR = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")
FROM_AR = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
num_ar = lambda n: str(n).translate(AR)
CREAM = (1, .9765, .9255)
LAST = [("حصص تنقلك", "أربع وعشرون وحدة تنقلك من الكلمة المفردة إلى الجملة الكاملة. تتعلّم فيها كيف تصف، وكيف"), ("قواعد من توبيك", "٣٣ قاعدة من توبيك ١"), ("ثمانون كلمة", "أكثر من ٣٠٠ كلمة بالصور"), ("ست محادثات", "٢٠ محادثة كاملة"), ("واجب كتابة", "واجب كتابة لكل وحدة"), ("مكان الباركود", "QR")]
SAND = (.9725, .9451, .8863)
TITLES = json.load(open(ROOT / "titles.json"))            # unit -> Arabic title
_L = json.load(open(ROOT / "lines.json"))
LINES = _L["lines"]                                       # [pattern in the PDF's text, new text]
TESTS = _L["tests"]                                       # "write in Korean" lines that quote a changed gloss
GLOSS = json.load(open(ROOT / "glosses.json"))            # Korean word -> Arabic

def recolour(doc):
    """Pale yellow (solid #FFFFCC, or #FFFF00 at 10%) -> sand, in every content stream."""
    done = set()
    for page in doc:
        faint = set()
        kind, val = doc.xref_get_key(page.xref, "Resources/ExtGState")
        for name, ref in re.findall(r"/(\w+) (\d+) 0 R", val or ""):
            ca = doc.xref_get_key(int(ref), "ca")
            if ca[0] in ("float", "int", "real") and float(ca[1]) < .25: faint.add(name)
        for x in page.get_contents():
            if x in done: continue
            done.add(x); s = doc.xref_stream(x).decode("latin1")
            sand = "%.4f %.4f %.4f" % SAND
            t = re.sub(r"(?<![\d.])1 1 \.8(?:\d*)? (RG|rg)", lambda m: f"{sand} {m[1]}", s)
            t = re.sub(r"1 \.894[0-9]* \.984[0-9]* (RG|rg)", lambda m: f"{sand} {m[1]}", t)
            def fix(m):
                return f"{sand} RG {sand} rg\n/G3 gs" if m[1] in faint else m[0]
            t = re.sub(r"1 1 0 RG 1 1 0 rg\n/(\w+) gs", fix, t)
            if t != s: doc.update_stream(x, t.encode("latin1"))

def text_of(line): return "".join(s["text"] for s in line["spans"])
HANGUL = re.compile("[가-힣ㄱ-ㅣ]"); ARABIC = re.compile("[\u0600-\u06ff]")

def kr(s):
    """Korean runs in their own left-to-right span."""
    return re.sub(r"[‑\-(]*[가-힣ㄱ-ㅣ](?:[가-힣ㄱ-ㅣ /·()‑\-]*[가-힣ㄱ-ㅣ)])?", lambda m: f'<span class="k">{m[0]}</span>', html.escape(s))

class Overlay:
    def __init__(self): self.items = []
    def put(self, page, rect, text, size, colour, weight=700, align="right", bg=None):
        self.items.append((page, M.Rect(rect), text, size, colour, weight, align, bg))
    def render(self, doc):
        if not self.items: return
        css = "".join(f"@font-face{{font-family:{f};font-weight:{w};src:url({FONTS.as_uri()}/{n}-{w}-normal.woff2)}}" for f, n in (("Cairo", "cairo-arabic"), ("KR", "noto-sans-kr-korean")) for w in (400, 700))
        divs = ""
        for i, (_, r, t, size, c, w, al, _) in enumerate(self.items):
            divs += f'<div class="p" style="font-size:{size}pt;color:#{c:06x};font-weight:{w};text-align:{al};width:{r.width:.2f}pt;height:{r.height:.2f}pt;line-height:{r.height:.2f}pt">{kr(t)}</div>'
        W, H = 420, 60
        doc_html = f"<!doctype html><meta charset=utf-8><style>{css}@page{{size:{W}pt {H}pt;margin:0}}*{{margin:0;padding:0}}body{{font-family:Cairo,KR,'Liberation Sans'}}.s{{width:{W}pt;height:{H}pt;overflow:hidden;page-break-after:always}}.p{{direction:rtl;white-space:nowrap;overflow:visible}}.k{{direction:ltr;unicode-bidi:isolate;font-family:KR}}</style>" + "".join(f'<div class="s">{d}</div>' for d in re.findall(r'<div class="p".*?</div>', divs))
        with tempfile.TemporaryDirectory() as tmp:
            h = pathlib.Path(tmp) / "o.html"; h.write_text(doc_html, encoding="utf-8"); p = pathlib.Path(tmp) / "o.pdf"
            subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--allow-file-access-from-files", "--no-pdf-header-footer", f"--print-to-pdf={p}", h.as_uri()], check=True, capture_output=True)
            o = M.open(p.read_bytes() and "pdf", p.read_bytes())
        assert len(o) >= len(self.items), (len(o), len(self.items))
        for i, (pno, r, *_, bg) in enumerate(self.items):
            pg = doc[pno]
            if bg: pg.draw_rect(r, color=None, fill=bg)
            pg.show_pdf_page(r, o, i, clip=M.Rect(0, 0, r.width, r.height))

def main(src, dst, span=None):
    doc = M.open(src); recolour(doc)
    unit_at(doc, 0)
    a, b = (map(int, span.split("-"))) if span else (1, len(doc))
    base = M.open("pdf", doc.tobytes())                   # recoloured copy, source of the moved cells
    over, moves, log = Overlay(), [], []
    for i in range(a - 1, b):
        pg = doc[i]; kill = []; drop_gfx = []
        lines = [l for bl in pg.get_text("dict")["blocks"] for l in bl.get("lines", [])]
        vocab = any("مفردات" in text_of(l) and l["bbox"][1] < 75 for l in lines)
        for l in lines:
            t = text_of(l).strip(); r = M.Rect(l["bbox"]); sp = l["spans"][0]; size, col = sp["size"], sp["color"]
            if r.y0 > 555:                                 # footer: one page later, because of the page added after the cover
                mid = [M.Rect(x["bbox"]) for x in l["spans"] if x["text"].strip() and 150 < x["bbox"][0] < 300]
                if mid and i < len(doc) - 1:
                    if not any(x[0] == i and x[2].startswith("الصفحة") for x in over.items): over.put(i, (165, 563, 262, 585), f"الصفحة {num_ar(i + 2)} من {num_ar(len(doc) + 1)}", 7.6, 0x595959, 400, "center", CREAM)
                    kill += mid; continue
            if i in (1, 2) and r.y0 > (175 if i == 1 else 128):                 # page numbers of the contents
                for x in l["spans"]:
                    q, tx = M.Rect(x["bbox"]), x["text"].strip()
                    if q.x0 > 350 and re.match(r"^[٠-٩]+$", tx):
                        over.put(i, (q.x0 - 12, q.y0, q.x1 + 12, q.y1), num_ar(int(tx[::-1].translate(FROM_AR)) + 1), x["size"], x["color"], align="center"); kill.append(q)
            last = next((v for k, v in LAST if i == len(doc) - 1 and re.search(k, t)), None)
            if last:
                own = [M.Rect(x["bbox"]) for x in l["spans"] if "kloversegy" not in x["text"]]; kill += own
                if last != "QR": over.put(i, (r.x0 - 25, r.y0, r.x1 + 25, r.y1) if r.y0 < 300 else (r.x0 - 60, r.y0, r.x1, r.y1), last, size, col, 400 if r.y0 < 300 else 700, "center" if r.y0 < 300 else "right")
                continue
            if r.y1 < 36 and re.search(r"[٠-٩]+ الحصة", t):  # running head (the logo may share the line)
                r = M.Rect(next(x for x in reversed(l["spans"]) if "الحصة" in x["text"])["bbox"]); col, size = 0x2e2e2e, 8.8
                own = [M.Rect(x["bbox"]) for x in l["spans"] if x["bbox"][0] > 86 or x["text"].strip() not in ("K", "كلوفرز") and x["bbox"][2] > 200]
                for x in own: r |= x
                r.x0 = max(r.x0, 100)
                over.put(i, (r.x1 - 230, r.y0, r.x1, r.y1), f"الوحدة {str(unit_at(doc, i)).translate(AR)} — {TITLES[str(unit_at(doc, i))]}", size, col); kill.append(r); continue
            if re.match(r"^[٠-٩]+ الحصة$", t) and size < 10 and r.y0 > 300:   # opener pill
                over.put(i, (r.x0 - 12, r.y0, r.x1 + 12, r.y1), f"الوحدة {str(unit_at(doc, i)).translate(AR)}", size, col, align="center"); kill.append(r); continue
            if "دقيقة" in t and size < 9:                  # "time 60 minutes" pill
                kill.append(r); drop_gfx.append(r + (-12, -6, 12, 6)); continue
            num = re.match(r"^([٠-٩–]+)( و[٠-٩]+)? من الحص(?:ص|ة|تني)$", t)
            tail = re.match(r"^(✓?)([٠-٩]+) الحصة(✓?)$", t)
            listed = re.match(r"^.+— ([٠-٩]+) الحصة$", t)
            if num and not num[2]: hit = ("من الوحدات " if "–" in num[1] else "من الوحدة ") + num[1][::-1]
            elif num: hit = "من الوحدتين ١ و٢"
            elif tail: hit = "الوحدة " + tail[2][::-1]
            elif listed: hit = f"الوحدة {listed[1][::-1]} — " + TITLES[listed[1][::-1].translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))]
            elif "اكتبوا بالكورية" in t: hit = next((f"١. اكتبوا بالكورية: {v}." for k, v in TESTS.items() if re.search(k, t)), None)
            else: hit = next((n for p, n in LINES if re.search(p, t)), None)
            if hit is not None:
                # the tick of the answer key and the "ملاحظة" label share the line: leave them alone
                own = [x for x in l["spans"] if x["text"].strip() and x["text"].strip() not in ("✓", "مالحظة")]
                r = M.Rect(own[0]["bbox"])
                for x in own[1:]: r |= M.Rect(x["bbox"])
                size, col, sp = own[0]["size"], own[0]["color"], own[0]
                over.put(i, (max(22, r.x0 - 120), r.y0, r.x1, r.y1), hit, size, col, 400 if any("egular" in x["font"] for x in l["spans"]) else 700); kill.append(r); continue
            if vocab and r.y0 > 75 and not HANGUL.search(t):
                k = [x for x in lines if HANGUL.search(text_of(x)) and abs((x["bbox"][0] + x["bbox"][2]) / 2 - (r.x0 + r.x1) / 2) < 12 and 0 < r.y0 - x["bbox"][1] < 22]
                w = text_of(k[0]).strip() if k else None
                if w in GLOSS:
                    c = (r.x0 + r.x1) / 2; over.put(i, (c - 40, r.y0, c + 40, r.y1), GLOSS[w], size, col, 400, "center"); kill.append(r)
            if "حص" in t and r not in kill: log.append((i + 1, t))
        # example rows: Korean against the right edge, Arabic against the left one
        if not vocab:
            sp_all = [s for l in lines for s in l["spans"] if s["text"].strip() and s["size"] < 10.6]
            for s0 in [s for s in sp_all if HANGUL.search(s["text"]) and abs(s["bbox"][2] - 379) < 5]:
                y = (s0["bbox"][1] + s0["bbox"][3]) / 2
                row = [s for s in sp_all if s["bbox"][1] < y < s["bbox"][3]]
                left = [s for s in row if s["bbox"][0] < 48]
                if not left or HANGUL.match(left[0]["text"].strip()) and not any(ARABIC.search(s["text"]) for s in row): continue
                row.sort(key=lambda s: s["bbox"][0])
                gaps = [(row[k + 1]["bbox"][0] - max(s["bbox"][2] for s in row[:k + 1]), k) for k in range(len(row) - 1)]
                if not gaps or max(gaps)[0] < 8: continue
                k = max(gaps)[1]; A, K = M.Rect(), M.Rect()
                for s in row[:k + 1]: A |= M.Rect(s["bbox"])
                for s in row[k + 1:]: K |= M.Rect(s["bbox"])
                if any(ARABIC.search(s["text"]) for s in row[k + 1:]) or not any(ARABIC.search(s["text"]) for s in row[:k + 1]): continue
                y0, y1 = min(A.y0, K.y0), max(A.y1, K.y1)
                A.y0 = K.y0 = y0; A.y1 = K.y1 = y1
                moves.append((i, M.Rect(A.x0, y0, A.x0 + K.width, y1), K)); moves.append((i, M.Rect(K.x1 - A.width, y0, K.x1, y1), A)); kill += [A, K]
        for k in kill: pg.add_redact_annot(M.Rect(k.x0, k.y0 + k.height * .42, k.x1, k.y1 - k.height * .42), fill=False)
        if kill: pg.apply_redactions(images=M.PDF_REDACT_IMAGE_NONE, graphics=M.PDF_REDACT_LINE_ART_NONE, text=M.PDF_REDACT_TEXT_REMOVE)
        for g in drop_gfx: pg.add_redact_annot(g, fill=False)
        if drop_gfx: pg.apply_redactions(images=M.PDF_REDACT_IMAGE_NONE, graphics=M.PDF_REDACT_LINE_ART_REMOVE_IF_COVERED, text=M.PDF_REDACT_TEXT_NONE)
    for pno, dest, clip in moves: doc[pno].show_pdf_page(dest, base, pno, clip=clip)
    over.render(doc)
    if not span: finish(doc)
    if span: doc.select(list(range(a - 1, b)))
    doc.save(dst, garbage=4, deflate=True, use_objstms=1)
    print("pages", len(doc), "moved rows", len(moves) // 2, "new words", len(over.items))
    for x in log: print("LEFT", *x)

INTRO = [("وصف الأشياء والأشخاص بجملة كاملة", "لا بكلمة واحدة: «الخبز الذي أصنعه كل يوم»"), ("٣٣ قاعدة جديدة", "من القاعدة ٣٣ إلى ٦٥، استكمالًا للكتاب الأول"), ("٢٠ محادثة في مقهى المحادثة", "بالصوت: امسح الرمز المطبوع على صورة المحادثة"), ("أكثر من ٣٠٠ كلمة بالصور", "١٦ كلمة في كل وحدة، ومعها تدريب"), ("الاستعداد لامتحان TOPIK I", "أسئلة بنمط الامتحان وواجب كتابة في كل وحدة")]
def finish(doc):
    """A QR code in place of the "QR goes here" box, and the "what you will learn" page after the cover."""
    import qrcode, io
    q = qrcode.QRCode(border=1, box_size=8); q.add_data("https://kloversegy.com/ar"); q.make(); b = io.BytesIO(); q.make_image().save(b, format="PNG")
    doc[-1].insert_image(M.Rect(324, 496, 360, 532), stream=b.getvalue())
    css = "".join(f"@font-face{{font-family:{f};font-weight:{w};src:url({FONTS.as_uri()}/{n}-{w}-normal.woff2)}}" for f, n in (("Cairo", "cairo-arabic"), ("KR", "noto-sans-kr-korean")) for w in (400, 700))
    rows = "".join(f'<div class="r"><b class="n">{num_ar(k + 1)}</b><div><b>{h}</b><p>{p}</p></div></div>' for k, (h, p) in enumerate(INTRO))
    page = f"<!doctype html><html dir=rtl><meta charset=utf-8><style>{css}@page{{size:420pt 595.92pt;margin:0}}*{{margin:0;box-sizing:border-box}}body{{font-family:Cairo,'Liberation Sans';color:#2e2e2e;background:#FFF9EC;width:420pt;height:594pt;padding:44pt 32pt;-webkit-print-color-adjust:exact}}h1{{font-size:20pt;margin:8pt 0 4pt}}.u{{width:52pt;height:4pt;border-radius:2pt;background:#FFFF00;margin-bottom:16pt}}.r{{display:flex;gap:12pt;align-items:center;background:#fff;border:1.2pt solid #FFFF00;border-radius:12pt;padding:10pt 14pt;margin-bottom:10pt;font-size:12pt}}.n{{background:#FFFF00;border-radius:50%;width:28pt;height:28pt;line-height:28pt;text-align:center;flex:none}}p{{font-size:9.5pt;color:#595959}}.d{{background:#2e2e2e;color:#fff;border-radius:12pt;padding:12pt 16pt;font-size:10.5pt;margin-top:16pt}}.d b{{color:#FFFF00}}</style><h1>ماذا ستتعلّم في هذا الكتاب؟</h1><div class=u></div>{rows}<div class=d><b>٢٤ وحدة:</b> ٢٠ وحدة جديدة و٤ وحدات مراجعة، ومفتاح إجابات كامل في آخر الكتاب.</div></html>"
    with tempfile.TemporaryDirectory() as tmp:
        h = pathlib.Path(tmp) / "i.html"; h.write_text(page, encoding="utf-8"); p = pathlib.Path(tmp) / "i.pdf"
        subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--allow-file-access-from-files", "--no-pdf-header-footer", f"--print-to-pdf={p}", h.as_uri()], check=True, capture_output=True)
        one = M.open("pdf", p.read_bytes()); assert len(one) == 1
    # head and foot come from the contents page, so they match the rest of the book
    src = M.open("pdf", doc.tobytes())
    one[0].show_pdf_page(M.Rect(0, 0, 420, 36), src, 1, clip=M.Rect(0, 0, 420, 36)); one[0].show_pdf_page(M.Rect(0, 558, 420, 595.9), src, 1, clip=M.Rect(0, 558, 420, 595.9))
    over = Overlay(); over.put(0, (250, 13, 389, 30), "نظرة سريعة", 8.8, 0x2e2e2e, 700, "right", CREAM); over.put(0, (165, 567, 262, 581), f"الصفحة ٢ من {num_ar(len(doc) + 1)}", 7.6, 0x595959, 400, "center", CREAM); over.render(one)
    doc.insert_pdf(one, start_at=1)

def norm(s): return re.sub(r"[^\u0621-\u064a]", "", s)
_units = None
def unit_at(doc, i):
    """The unit of page i: running heads change with the unit; an opener has none and takes the next page's."""
    global _units
    if _units is None:
        heads, order, _units = [], [], []
        for p in doc:
            h = next((text_of(l).strip() for bl in p.get_text("dict")["blocks"] for l in bl.get("lines", []) if l["bbox"][3] < 36 and "الحصة" in text_of(l)), None)
            heads.append(h)
            if h and h not in order: order.append(h)
        nxt = None
        for h in reversed(heads):
            nxt = h or nxt; _units.append(order.index(nxt) + 1 if nxt else 0)
        _units.reverse(); assert len(order) == 24, order
    return _units[i]

if __name__ == "__main__": main(*sys.argv[1:])
