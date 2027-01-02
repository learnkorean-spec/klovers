# Book 2 (Arabic), brought to the book rules

The generator of Book 2 is lost, so `restyle.py` edits the finished PDF. Base it on the file in the admin
(books/book-2.pdf, 294 pages), never on the October draft on Reham's computer: that one has no opener photos for units 13 to 24.

`python3 restyle.py IN.pdf OUT.pdf [first-last]` then look at the lines it prints as LEFT.
Needs `pymupdf` and google-chrome. The PDFs themselves are not committed.
