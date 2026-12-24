import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
files = sys.argv[4:]
ims = [Image.open(f).convert("RGB") for f in files]
h = max(int(i.height * w / i.width) for i in ims)
sheet = Image.new("RGB", (cols * w, ((len(ims) + cols - 1) // cols) * h), "black")
for n, (f, i) in enumerate(zip(files, ims)):
    t = i.resize((w, int(i.height * w / i.width)))
    ImageDraw.Draw(t).text((8, 8), f.split("/")[-1], fill="red")
    sheet.paste(t, ((n % cols) * w, (n // cols) * h))
sheet.save(out, quality=85)
