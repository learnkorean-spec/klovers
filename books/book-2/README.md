# Book 2 (Arabic), brought to the book rules

The generator of Book 2 is lost, so `restyle.py` edits the finished PDF. It needs two sources:
the October draft (293 pages, D:\\BOOKS\\Klovers Books\\_drafts) has the boxes right, the admin file (books/book-2.pdf, 294 pages) has
the newer icons and photos but its rule boxes are empty.

`python3 assemble.py OCTOBER.pdf ADMIN.pdf base.pdf`, then

`python3 restyle.py IN.pdf OUT.pdf [first-last]` then look at the lines it prints as LEFT.
Needs `pymupdf` and google-chrome. The PDFs themselves are not committed.
