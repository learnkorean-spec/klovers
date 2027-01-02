#!/usr/bin/env python3
"""The clean base for restyle.py: python3 assemble.py OCTOBER.pdf ADMIN.pdf OUT.pdf

The admin file (Nov 2026) has the newer icons and photos but its dark boxes were lost: the box with the form of every
rule is empty, the second contents table has no head and Cluby stands on a black square. The October draft has all of
these right. So: October pages, with the admin's opener and vocabulary pages, its dialogue pages where October had no photo, and any picture that is newer there.
Page k of October is page k+1 of the admin file (it has one more page, "ماذا ستتعلّم", rebuilt in restyle.py)."""
import re, sys
import pymupdf as M
from PIL import Image, ImageChops, ImageStat

old, new = M.open(sys.argv[1]), M.open(sys.argv[2])
for p in new:                                            # white page -> cream
    for x in p.get_contents():
        s = new.xref_stream(x).decode("latin1")
        t = re.sub(r"1 1 1 rg 1 1 1 RG\s*/G3 gs\s+(1 -?\d+ 559 794 re)", r"1 .9765 .9255 rg 1 .9765 .9255 RG/G3 gs \1", s, count=1)
        if t != s: new.update_stream(x, t.encode("latin1"))
new = M.open("pdf", new.tobytes()); out = M.open(); took, pics = [], []
def shot(pg, r): 
    x = pg.get_pixmap(dpi=40, clip=r); return Image.frombytes("RGB", (x.width, x.height), x.samples)
for i in range(len(old)):
    if i == 0: out.insert_pdf(new, from_page=0, to_page=0); continue   # cover
    t = new[i + 1].get_text()
    if "دقيقة" in t and i > 4 or "مفردات الحصة" in t and i > 4 or "محادثة" in t and not [x for x in old[i].get_image_info() if x["bbox"][2] - x["bbox"][0] > 120]:
        out.insert_pdf(new, from_page=i + 1, to_page=i + 1); took.append(i + 1); continue
    out.insert_pdf(old, from_page=i, to_page=i)
    for im in new[i + 1].get_image_info():
        r = M.Rect(im["bbox"]) & new[i + 1].rect
        if r.width < 120 or r.height < 80: continue      # Cluby and QR codes: October's are right
        a, b = shot(old[i], r), shot(new[i + 1], r)
        if sum(ImageStat.Stat(ImageChops.difference(a, b.resize(a.size))).mean) / 3 > 9:
            out[i].show_pdf_page(r, new, i + 1, clip=r); pics.append(i + 1)
out.save(sys.argv[3], garbage=4, deflate=True); print("pages", len(out), "admin pages", len(took), "newer pictures on", pics)
