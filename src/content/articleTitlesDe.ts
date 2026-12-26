/** Light list for the article block on the landing pages; the texts are in src/content/*ArticlesDe.json. */
export const DE_TEASER: Record<string, { heading: string; count: number; list: { slug: string; title: string; description: string }[] }> = {
  "/learn-english": {
    "heading": "Englisch lernen: Artikel auf Deutsch",
    "count": 20,
    "list": [
      {
        "slug": "english-from-zero-first-month",
        "title": "Englisch von null: ein realistischer Plan für den ersten Monat",
        "description": "Vier Wochen, 25 Minuten am Tag: Was du als Anfänger mit Deutsch als Muttersprache zuerst lernst, was du schon kannst und was warten darf."
      },
      {
        "slug": "false-friends-german-english",
        "title": "Falsche Freunde: 25 englische Wörter, die Deutsche in die Irre führen",
        "description": "become, gift, brave, chef, eventually und actually: Was sie wirklich heißen, was du stattdessen sagen willst und wie du sie dir dauerhaft merkst."
      },
      {
        "slug": "common-english-mistakes-german-speakers",
        "title": "Die 10 häufigsten Englischfehler von Deutschsprachigen",
        "description": "since oder for, much oder many, Wortstellung, Present Perfect, informations: Woher diese Fehler kommen und mit welchem Satz du sie loswirst."
      }
    ]
  }
};
