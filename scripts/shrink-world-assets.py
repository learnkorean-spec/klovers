#!/usr/bin/env python3
"""Lighter World files (2 Jan 2027).

1. public/assets/world/tex/phone/*.webp: 1024 px copies of the 2048 px photos,
   loaded on phones (src/game/systems/photoTexture.ts). Each saves download and
   about 16 MB of graphics memory.
2. Roughness maps inside three props, 1024 -> 512 px. They hold no picture,
   only how shiny a spot is, so nobody sees the difference.

Run once from the repo root: python3 scripts/shrink-world-assets.py
"""
import io, json, struct
from pathlib import Path
from PIL import Image

W = Path("public/assets/world")

def phone():
    (W / "tex/phone").mkdir(exist_ok=True)
    for n in ["paving_diff", "stone_detail", "planks_diff", "plaster_detail", "roof_detail", "grain_detail"]:
        Image.open(W / f"tex/{n}.webp").resize((1024, 1024), Image.LANCZOS).save(W / f"tex/phone/{n}.webp", "webp", quality=82, method=6)

def views(b):
    yield b
    for e in b.get("extensions", {}).values():
        if "byteOffset" in e or "buffer" in e:
            yield e

def shrink(name, images):
    p = W / f"props/{name}.glb"
    d = p.read_bytes()
    n = struct.unpack("<I", d[12:16])[0]
    j = json.loads(d[20:20 + n]); body = d[28 + n:]
    new = {}
    for i in images:
        v = j["images"][i]["bufferView"]; b = j["bufferViews"][v]; o = b.get("byteOffset", 0)
        raw = body[o:o + b["byteLength"]]; im = Image.open(io.BytesIO(raw))
        if im.width <= 512: continue
        f = io.BytesIO(); im.resize((512, 512), Image.LANCZOS).save(f, "webp", quality=80, method=6)
        if len(f.getvalue()) < len(raw): new[v] = f.getvalue()
    out = bytearray()
    for v, b in enumerate(j["bufferViews"]):
        ext = b.get("extensions", {}).get("EXT_meshopt_compression")
        src = ext or b                       # where the real bytes are
        o = src.get("byteOffset", 0)
        raw = new.get(v) or body[o:o + src["byteLength"]]
        while len(out) % 8: out.append(0)
        src["byteOffset"] = len(out); src["byteLength"] = len(raw); out += raw
    while len(out) % 4: out.append(0)
    j["buffers"][0]["byteLength"] = len(out)
    js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4)
    p.write_bytes(b"glTF" + struct.pack("<II", 2, 28 + len(js) + len(out)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(out)) + b"BIN\0" + out)
    print(name, len(d), "->", p.stat().st_size)

phone()
shrink("gate-small", [2, 4, 7, 9])
shrink("tray", [2, 3])
