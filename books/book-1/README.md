# Book 1 generator (A0 style)

`python3 build.py 05` reads `units/05.json` and writes `out/unit-05.pdf` (A5, cream #FFF9EC,
"الوحدة" instead of "الحصة", no class counts or minutes, footer "الصفحة N من M").
Needs `google-chrome` and the bundled fonts in `fonts/`. Icons come from `public/picture-library/icons`.
One JSON per unit: title, goals, vocab (icon id, Korean, Arabic), grammar, dialogue, practice.
Status: units 5-24 done. Units 1-4 still need their JSON.
- always use brand yellow #FFFF00 (no other yellows)
- layout rule: Korean on the left, Arabic on the right (dialogue, example tables)

## Full book

`python3 full.py` builds `out/book-1.pdf`: cover (`assets/cover.pdf`, page 1 of the old book), contents,
units 1-24 with whole-book page numbers, answer key (`answers_key.json`, parsed from the old key; reading answers
come from the unit JSON), end page and copyright page. Status: all 24 units authored. Still open: teacher review of the
Korean, conversation scene images, audio for the remaining pages.

Needs `pip install pymupdf qrcode pillow`. A correct build is 186 pages with Cairo embedded; about 155 to 160 pages means
the fonts did not load (the paths in `build.py` are relative to `out/`).

## English edition

`python3 make_en.py` builds `out-en/book-1-en.pdf` (176 pages): the same units, pictures and answer key, left to right.
English text lives in `en.json` (Arabic source string -> English). If a unit's Arabic text changes, add its new line there;
the build stops on any string with no English.


## Line by line check, 2 January 2027

All 24 units, the answer key and the English text were read and corrected. Some Arabic notes hold invisible direction marks
(U+200F beside a bracket that touches Korean, U+2066 and U+2069 around a Korean sentence). Keep them: without them the brackets
turn over and the Korean is shown in the wrong order. The same marks are in the keys of `en.json`.
