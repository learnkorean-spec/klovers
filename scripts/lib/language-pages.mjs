/**
 * language-pages.mjs - the German, Bahasa and Chinese crawler HTML of the pages
 * in language-page-meta.mjs (26 Dec 2026). Same facts as the English bodies in
 * prerender-meta.mjs and marketing-bodies.mjs: change them together.
 * Classes for these readers are taught in English, so the copy says so.
 * React replaces this text on load. No "$" and no backticks inside the copy.
 */
export const ARTICLES_MARKER = "<!--local-articles-->";

const wrap = (lang, id, html) =>
  `<div id="${id}-prerendered" lang="${lang}" dir="ltr">\n      ${html.trim()}\n    </div>`;
const faq = (items) => items.map(({ q, a }) => `<h3>${q}</h3>\n      <p>${a}</p>`).join("\n      ");
/** TOPIK pass marks: [paper, level, points]. */
const topikTable = (heads, paper, level) =>
  `<table><tr>${heads.map((h) => `<th>${h}</th>`).join("")}</tr>${[["I", 1, 80], ["I", 2, 140], ["II", 3, 120], ["II", 4, 150], ["II", 5, 190], ["II", 6, 230]]
    .map(([p, l, s]) => `<tr><td>${paper(p, p === "I" ? 200 : 300)}</td><td>${level(l)}</td><td>${s}</td></tr>`).join("")}</table>`;

const DE_FAQ = [
  { q: "Brauche ich Vorkenntnisse?", a: "Nein. Wir fangen ganz vorne an: Hangul-Buchstaben, Aussprache und Sätze für den Alltag. Wer bei null startet, ist hier richtig." },
  { q: "Wie viele Lernende sind in einer Gruppe?", a: "Die Gruppen bleiben klein. So kommst du in jeder Stunde zum Sprechen und bekommst persönliche Rückmeldung." },
  { q: "Über welche Plattform läuft der Unterricht?", a: "Alle Live-Stunden laufen über Google Meet. Den Link bekommst du vor jeder Stunde. Kein Download nötig, du kannst mit jedem Browser teilnehmen." },
  { q: "Was, wenn ich eine Stunde verpasse?", a: "Gruppenstunden werden aufgezeichnet und mit den angemeldeten Lernenden geteilt. Im Einzelunterricht kannst du mit 24 Std. Vorlauf verschieben. Keine Stunde geht verloren." },
];

const DE = {
  "/": wrap("de", "home", `
      <h1>Sprich Koreanisch ab deiner ersten Live-Stunde</h1>
      <p><strong>Klovers ist eine Online-Akademie für Koreanisch mit Live-Unterricht bei einer echten Lehrerin, in kleinen Gruppen oder einzeln, auf Englisch oder Arabisch.</strong> Gegründet wurde sie von Reham Elshrkawy, die seit 13 Jahren Koreanisch unterrichtet. Alle beginnen mit einer kostenlosen Probestunde und einem kostenlosen Einstufungstest.</p>
      <p><a href="/de/free-trial">Kostenlose Stunde buchen</a> oder <a href="/de/placement-test">den kostenlosen Einstufungstest machen</a> und deine Stufe finden.</p>
      <p>Gruppenunterricht kostet 60 US-Dollar im Monat für 4 Live-Stunden. In einigen Ländern gilt ein eigener Preis. <a href="/de/pricing">Die Preisseite</a> zeigt den Preis für dein Land.</p>
      <h2>So unterrichten wir</h2>
      <ul>
        <li><strong>Klare Erklärungen</strong>: jeder Punkt einfach erklärt.</li>
        <li><strong>Kleine Gruppen</strong>: du sprichst in jeder Stunde.</li>
        <li><strong>Direkte Rückmeldung</strong>: die Aussprache wird live korrigiert.</li>
        <li><strong>Ein klarer Weg</strong>: erst Hangul, dann Stufe 1 bis 6.</li>
      </ul>
      <h2>Deine Lehrerin</h2>
      <p>Reham Elshrkawy unterrichtet seit 13 Jahren Koreanisch und hat selbst mehr als 200 Lernende unterrichtet. Sie hat koreanische Sprache und Literatur an der Fakultät Al-Alsun studiert.</p>
      <h2>Mehr als Live-Unterricht</h2>
      <ul>
        <li><a href="/games">Koreanische Lernspiele</a>: kostenlos Hangul, Wortschatz und Grammatik üben.</li>
        <li><a href="/de/courses">Lernweg</a>: Hangul, dann Stufe 1 bis 6.</li>
        <li><a href="/de/blog">Das Journal</a>: Artikel auf Deutsch über Korea und das Koreanischlernen.</li>
      </ul>
      <h2>Häufige Fragen</h2>
      ${faq(DE_FAQ)}
      <p><a href="/de/courses">Kurse</a> · <a href="/de/pricing">Preise</a> · <a href="/de/topik-exam-preparation">TOPIK-Vorbereitung</a> · <a href="/de/about">Über uns</a> · <a href="/de/contact">Kontakt</a></p>`),
  "/courses": wrap("de", "courses", `
      <h1>Koreanischkurse: von Hangul bis Stufe 6</h1>
      <p>Koreanisch live online lernen, mit echter Lehrerin und auf Englisch. Jede Stunde dauert 60 Minuten, einmal pro Woche. Eine Stufe umfasst 24 Stunden in 6 Monaten. Nur die Hangul-Grundlagen sind kürzer: 4 Stunden.</p>
      <h2>Hangul-Grundlagen (4 Stunden)</h2>
      <p>Koreanisch lesen und schreiben von null an: die Grundvokale und Grundkonsonanten und wie eine Silbe aufgebaut ist, dann gespannte und behauchte Konsonanten und zusammengesetzte Vokale, der Endkonsonant (Batchim), Ausspracheregeln und deine ersten Sätze.</p>
      <h2>Stufe 1 bis 6 (je 24 Stunden, 6 Monate)</h2>
      <ul>
        <li><strong>Stufe 1</strong>: Begrüßungen, Gegenwart und Vergangenheit, Sätze für den Alltag. Richtung TOPIK 1.</li>
        <li><strong>Stufe 2</strong>: längere Sätze, genug für einen ganzen Tag auf Koreanisch. Richtung TOPIK 2.</li>
        <li><strong>Stufe 3</strong>: echte Themen, komplexere Grammatik, formelle und lockere Sprache. Richtung TOPIK 3.</li>
        <li><strong>Stufe 4</strong>: Diskussion, abstrakte Themen, längere Hörtexte, strukturiertes Schreiben. Richtung TOPIK 4.</li>
        <li><strong>Stufe 5</strong>: Feinheiten in Ton, Höflichkeit und Andeutung. Richtung TOPIK 5.</li>
        <li><strong>Stufe 6</strong>: fast muttersprachliches Verstehen. Richtung TOPIK 6.</li>
      </ul>
      <h2>Außerdem</h2>
      <p>Lese- und Sprechtraining für alle, die die Grammatik schon können, und <a href="/de/topik-exam-preparation">TOPIK-Vorbereitung</a> für einen Prüfungstermin, den du schon gebucht hast.</p>
      <p><a href="/de/free-trial">Kostenlose Probestunde buchen</a> · <a href="/de/placement-test">Kostenloser Einstufungstest</a> · <a href="/de/pricing">Preise</a></p>`),
  "/pricing": wrap("de", "pricing", `
      <h1>Klovers Preise und Pläne</h1>
      <p>Die Preise richten sich nach dem Land und erscheinen auf dieser Seite in deiner Währung. Wähle dein Land, um deinen Preis zu sehen.</p>
      <h2>Gruppenunterricht</h2>
      <p>Kleine Live-Gruppen, einmal pro Woche, nach einem festen Lehrplan. Die Pläne laufen 1 Monat (4 Stunden), 3 Monate (12 Stunden) oder 6 Monate (24 Stunden). Längere Pläne kosten pro Monat weniger.</p>
      <h2>Einzelunterricht</h2>
      <p>Stunden zu zweit mit der Lehrerin, mit flexiblen Terminen und in deinem Tempo.</p>
      <h2>Das ist in jedem Plan enthalten</h2>
      <ul>
        <li>Live-Stunden von 60 Minuten mit der Lehrerin, einmal pro Woche</li>
        <li>Der feste Weg von den Hangul-Grundlagen bis Stufe 6</li>
        <li>Gruppenstunden werden aufgezeichnet und mit den angemeldeten Lernenden geteilt</li>
        <li>Ein Lernbereich mit Anwesenheit, aktueller Stufe und verbleibenden Stunden, dazu kostenlose Lernspiele und Vokabeltraining</li>
        <li>Ein Klovers-Zertifikat nach jeder Stufe</li>
      </ul>
      <h2>Zahlung und Garantie</h2>
      <p>Außerhalb Ägyptens buchst du zuerst und zahlst später per Banküberweisung. Nichts wird automatisch abgebucht oder verlängert. Wenn dir die erste bezahlte Stunde nicht zusagt, erstatten wir das Geld oder buchen dich um. Alle Bedingungen stehen in den <a href="/terms">Nutzungsbedingungen (Englisch)</a>.</p>
      <h2>Unsicher, welcher Plan passt?</h2>
      <p>Beginne mit der kostenlosen Probestunde oder dem kostenlosen Einstufungstest. Beide zeigen dir, welche Stufe passt.</p>
      <p><a href="/de/free-trial">Kostenlose Probestunde buchen</a> · <a href="/de/placement-test">Kostenloser Einstufungstest</a> · <a href="/de/courses">Kurse</a></p>`),
  "/free-trial": wrap("de", "free-trial", `
      <h1>Buche deine kostenlose Koreanischstunde</h1>
      <p>Koreanisch kostenlos ausprobieren: eine Live-Stunde von 30 Minuten mit unserer Lehrerin, auf Englisch. Ohne Kreditkarte und ohne Konto. Wähle einen Termin, trage Name, E-Mail und WhatsApp-Nummer ein, und wir schicken dir den Link per E-Mail.</p>
      <h2>Das passiert in der Probestunde</h2>
      <ol>
        <li>Eine Beispielstunde von 30 Minuten mit unserer Lehrerin</li>
        <li>Eine kurze Einstufung, um deine Stufe zu finden</li>
        <li>Persönliche Empfehlungen für den nächsten Schritt</li>
      </ol>
      <h2>Für wen ist die Stunde?</h2>
      <p>Für alle, die noch nie Hangul gelesen haben, und für alle, die schon etwas Koreanisch können und die richtige Stufe suchen.</p>
      <h2>Das brauchst du</h2>
      <ul>
        <li>Eine stabile Internetverbindung und einen Computer, ein Tablet oder ein Handy</li>
        <li>Etwa 30 Minuten und keine Vorbereitung: Die Stunde beginnt mit 안녕하세요</li>
        <li>Eine E-Mail-Adresse für den Link und eine WhatsApp-Nummer für Erinnerungen</li>
      </ul>
      <h2>Nach der Probestunde</h2>
      <p>Du zahlst nichts und gehst keine Verpflichtung ein. Wenn du weitermachen möchtest, empfiehlt dir die Lehrerin eine Stufe, und die <a href="/de/pricing">Preisseite</a> zeigt die Pläne in deiner Währung.</p>
      <p><a href="/de/courses">Kurse</a> · <a href="/de/pricing">Preise</a> · <a href="/de/placement-test">Einstufungstest</a></p>`),
  "/enroll-now": wrap("de", "enroll-now", `
      <h1>Wähle deinen Plan</h1>
      <p>Wähle Unterrichtsform, Land und Dauer.</p>
      <p><strong>5,0</strong> bei Google (7 Bewertungen) · <strong>mehr als 200</strong> Lernende in 13 Jahren · <strong>Hangul bis Stufe 6</strong></p>
      <h2>In drei Schritten anmelden</h2>
      <ol>
        <li><strong>Plan wählen</strong>: Gruppenunterricht oder Einzelunterricht, dein Land und eine Dauer. Der Preis richtet sich nach deinem Land.</li>
        <li><strong>Termin</strong>: Wähle deine Koreanisch-Stufe, deine Zeitzone und deinen Wunschtag.</li>
        <li><strong>Zahlen und anmelden</strong>: Außerhalb Ägyptens buchst du zuerst und zahlst später per Banküberweisung. Jede Zahlung ist einmalig, nichts wird automatisch verlängert.</li>
      </ol>
      <h2>Wie geht es weiter?</h2>
      <ol>
        <li><strong>Zahlung bestätigt</strong>: Kartenzahlungen werden sofort bestätigt.</li>
        <li><strong>Termin gefunden</strong>: Wir bestätigen deinen Platz innerhalb von 24 Stunden.</li>
        <li><strong>Erste Stunde</strong>: Wir schicken dir den Link zum Unterricht.</li>
      </ol>
      <p>Hilfe bei der Anmeldung? <a href="https://wa.me/201010003084">Schreib uns auf WhatsApp</a></p>
      <p><a href="/de/pricing">Preise</a> · <a href="/de/free-trial">Kostenlose Probestunde</a> · <a href="/de/placement-test">Einstufungstest</a></p>`),
  "/placement-test": wrap("de", "placement-test", `
      <h1>Finde deine Koreanisch-Stufe</h1>
      <p><strong>Kostenlos und ohne Anmeldung.</strong> Lesefragen in den echten TOPIK-Formaten. Ein Test mit 52 Fragen, die leichtesten zuerst, für Stufe 1 bis 4. Wenn die Fragen zu schwer werden, kannst du ihn selbst beenden.</p>
      <h2>Diese Stufen misst der Test</h2>
      <ul>
        <li>Hangul (한글 기초)</li>
        <li>Stufe 1 (1급)</li>
        <li>Stufe 2 (2급)</li>
        <li>Stufe 3 (3급)</li>
        <li>Stufe 4 (4급)</li>
      </ul>
      <p>Du beantwortest, was du kannst. Deine Gesamtpunktzahl bestimmt die Stufe, so wie bei den Punktegrenzen von TOPIK.</p>
      <h2>So läuft der Test</h2>
      <ul>
        <li>Fragen in den echten TOPIK-Leseformaten</li>
        <li>52 Fragen, du kannst früher aufhören</li>
        <li>Schließen und später weitermachen: dein Stand ist gespeichert</li>
        <li>Kein Wörterbuch, kein Übersetzer</li>
      </ul>
      <h2>Du kannst Hangul noch nicht lesen?</h2>
      <p>Dann gibt es keine Fragen, und du kommst direkt zu deinem Ergebnis. Das ist kein Durchfallen, sondern genau die Stufe, mit der wir anfangen.</p>
      <h2>Nach dem Ergebnis</h2>
      <p>Sieh deine Stufe und deine Antworten, speichere das Ergebnis, wähle eine Gruppenzeit oder buche deine kostenlose Probestunde.</p>
      <p><a href="/de/free-trial">Kostenlose Probestunde buchen</a> · <a href="/de/courses">Kurse</a> · <a href="/de/pricing">Preise</a> · <a href="/de/topik-exam-preparation">TOPIK-Vorbereitung</a></p>`),
  "/about": wrap("de", "about", `
      <h1>Über Klovers</h1>
      <p>Koreanischunterricht von einer Absolventin der Koreanistik, die seit 13 Jahren unterrichtet, auf Englisch und Arabisch.</p>
      <ul>
        <li><strong>13+</strong> Jahre Unterricht</li>
        <li><strong>200+</strong> Lernende</li>
        <li><strong>5,0</strong> aus 7 Google-Bewertungen</li>
        <li><strong>Hangul bis Stufe 6</strong></li>
      </ul>
      <h2>Rehams Geschichte</h2>
      <p>Klovers wurde von Reham gegründet, die ihre Liebe zum Koreanischen über K-Dramen und K-Pop entdeckt hat. Nach Jahren des Lernens und Unterrichtens hat sie Klovers aufgebaut, damit Koreanischunterricht für Lernende überall zugänglich, gut aufgebaut und angenehm ist. Aus kleinen Nachhilfestunden sind mehr als 200 Lernende in 13 Jahren geworden.</p>
      <h2>Wie wir unterrichten</h2>
      <p>Sprachunterricht soll zum Mitmachen einladen, einen klaren Aufbau haben und Spaß machen. Wir üben vom ersten Tag an Gespräche und bauen dazu eine solide Grammatik auf. Dialoge aus K-Dramen und Texte aus dem K-Pop bringen echte Sprache in den Unterricht.</p>
      <h2>Erfahrung</h2>
      <ul>
        <li>Mehr als 13 Jahre Koreanischunterricht, seit 2013</li>
        <li>Vorbereitung auf die TOPIK-Prüfung</li>
        <li>Lehrplan für alle Stufen, von Hangul bis fortgeschritten</li>
        <li>Live-Unterricht zum Mitmachen</li>
      </ul>
      <p><a href="/de/placement-test">Kostenloser Einstufungstest</a> · <a href="/de/pricing">Preise</a> · <a href="/de/free-trial">Kostenlose Probestunde</a> · <a href="/de/courses">Kurse</a></p>`),
  "/contact": wrap("de", "contact", `
      <h1>Kontakt</h1>
      <p>Hast du Fragen? Schreib uns. Nachrichten gehen direkt an die Lehrerin Reham, und wir antworten per WhatsApp oder E-Mail. Der ganze Unterricht ist live und online, du kannst also aus jedem Land teilnehmen.</p>
      <h2>Wobei wir helfen</h2>
      <ul>
        <li>Welche Stufe zu dir passt und wo du anfängst</li>
        <li>Zeiten für Gruppen und Termine für Einzelunterricht</li>
        <li>Zahlung</li>
        <li>Digitale Bücher im Shop</li>
        <li>TOPIK-Vorbereitung</li>
      </ul>
      <h2>WhatsApp</h2>
      <p>So erreichst du uns am schnellsten: <a href="https://wa.me/201010003084">wa.me/201010003084</a></p>
      <h2>E-Mail</h2>
      <p>learnkorean@kloversegy.com</p>
      <p><strong>Garantie:</strong> Wenn deine erste bezahlte Stunde nicht passt, erstatten wir das Geld oder buchen dich um.</p>
      <p><a href="/de/free-trial">Kostenlose Probestunde buchen</a> · <a href="/de/placement-test">Einstufungstest</a> · <a href="/de/pricing">Preise</a> · <a href="/de/about">Über Klovers</a></p>`),
  "/topik-exam-preparation": wrap("de", "topik-exam-preparation", `
      <h1>So funktioniert die TOPIK-Prüfung, und so bereitest du dich vor</h1>
      <p>Die zwei Prüfungen, ihre Teile und Zeiten, die Punkte für jede Stufe und ein realistischer Weg dorthin.</p>
      <h2>Zwei Prüfungen, sechs Stufen</h2>
      <h3>TOPIK I</h3>
      <p>Stufe 1 und 2, höchstens 200 Punkte</p>
      <ul>
        <li>Hören: 30 Fragen, 40 Minuten</li>
        <li>Lesen: 40 Fragen, 60 Minuten</li>
        <li>Nur Multiple Choice, zusammen 100 Minuten</li>
      </ul>
      <h3>TOPIK II</h3>
      <p>Stufe 3 bis 6, höchstens 300 Punkte</p>
      <ul>
        <li>Hören: 50 Fragen, 60 Minuten</li>
        <li>Schreiben: 4 Aufgaben (51 bis 54), 50 Minuten</li>
        <li>Lesen: 50 Fragen, 70 Minuten</li>
      </ul>
      <table><tr><th>Prüfung</th><th>Stufe</th><th>Mindestpunkte</th></tr><tr><td>TOPIK I (von 200)</td><td>Stufe 1</td><td>80</td></tr><tr><td>TOPIK I (von 200)</td><td>Stufe 2</td><td>140</td></tr><tr><td>TOPIK II (von 300)</td><td>Stufe 3</td><td>120</td></tr><tr><td>TOPIK II (von 300)</td><td>Stufe 4</td><td>150</td></tr><tr><td>TOPIK II (von 300)</td><td>Stufe 5</td><td>190</td></tr><tr><td>TOPIK II (von 300)</td><td>Stufe 6</td><td>230</td></tr></table>
      <p>Über deine Stufe entscheidet die Gesamtpunktzahl, nicht ein einzelner Teil. Das Ergebnis gilt zwei Jahre. Welche Stufe eine Universität, ein Arbeitgeber oder ein Visum verlangt, steht in deren eigenen Vorgaben.</p>
      <h2>Termine und Anmeldung</h2>
      <p>TOPIK findet mehrmals im Jahr statt. Welche Termine es gibt, wo sie stattfinden und wann die Anmeldung öffnet, ist je nach Land verschieden. Die aktuellen Termine stehen auf der offiziellen Seite: <a href="https://www.topik.go.kr" rel="noopener">topik.go.kr</a>.</p>
      <h2>So bereitest du dich vor</h2>
      <h3>Mach zuerst eine alte Prüfung</h3>
      <p>Eine ganze alte Prüfung unter echten Zeitbedingungen zeigt dir, welcher Teil dich Punkte kostet.</p>
      <h3>Lerne den Wortschatz der Prüfung</h3>
      <p>Die meisten Punkte beim Lesen und Hören gehen durch unbekannte Wörter verloren, nicht durch unbekannte Grammatik.</p>
      <h3>Übe die Schreibaufgaben 51 bis 54 einzeln</h3>
      <p>Jede Aufgabe hat ein festes Format: kurze Antworten, eine Grafikbeschreibung und ein Aufsatz mit 600 bis 700 Zeichen.</p>
      <h3>Zum Schluss ganze Prüfungen auf Zeit</h3>
      <p>In den letzten Wochen ganze Prüfungen auf Zeit schreiben und jede falsche Antwort durchgehen.</p>
      <p>Alte Prüfungen gibt es kostenlos auf der offiziellen TOPIK-Seite.</p>
      <h2>Der TOPIK-Kurs von Klovers</h2>
      <p>Prüfungstechnik für einen Termin, den du schon im Kalender hast. Live unterrichtet von Reham, auf Englisch.</p>
      <ul>
        <li>Alte Prüfungen unter echten Zeitbedingungen</li>
        <li>Strategie für Hören und Lesen</li>
        <li>Schreiben: Aufgaben 51 bis 54</li>
        <li>Ein Lernplan bis zu deinem Prüfungstag</li>
      </ul>
      <p><a href="/de/free-trial">Kostenlose Stunde buchen</a> · <a href="/de/placement-test">Erst deine Stufe finden</a> · <a href="/de/courses">Kurse</a></p>`),
  "/blog": wrap("de", "blog-index", `
      <h1>Klovers Journal</h1>
      <p>Artikel, Wörter, Geschichten und Erfahrungen rund um Korea und die koreanische Sprache, auf Deutsch.</p>
      ${ARTICLES_MARKER}
      <p><a href="/de/free-trial">Kostenlose Koreanischstunde buchen</a> · <a href="/de/courses">Koreanischkurse</a> · <a href="/de/placement-test">Einstufungstest</a></p>`),
};

const ID_FAQ = [
  { q: "Apakah saya perlu pengalaman untuk mulai?", a: "Tidak. Kami mulai dari dasar: huruf Hangul, pelafalan, dan ungkapan sehari-hari. Pemula total ada di tempat yang tepat." },
  { q: "Berapa murid dalam satu kelas grup?", a: "Grup dijaga tetap kecil, jadi kamu tetap mendapat perhatian dan waktu untuk berbicara bahasa Korea di setiap sesi." },
  { q: "Platform apa yang dipakai untuk kelas?", a: "Semua kelas langsung memakai Google Meet. Kamu menerima tautan sebelum setiap sesi. Tidak perlu mengunduh apa pun." },
  { q: "Bagaimana jika saya tidak bisa hadir di satu kelas?", a: "Kelas grup direkam dan dibagikan kepada murid yang terdaftar. Murid privat bisa mengubah jadwal dengan pemberitahuan 24 jam sebelumnya." },
];
const ID = {
  "/": wrap("id", "home", `
      <h1>Mulai Berbicara Bahasa Korea Sejak Kelas Langsung Pertama</h1>
      <p><strong>Klovers adalah akademi bahasa Korea online dengan kelas langsung bersama pengajar sungguhan, dalam grup kecil atau privat, dalam bahasa Inggris atau Arab.</strong> Klovers didirikan oleh Reham Elshrkawy, yang telah mengajar bahasa Korea selama 13 tahun. Semua murid mulai dengan kelas percobaan gratis dan tes penempatan gratis.</p>
      <p><a href="/id/free-trial">Pesan kelas gratis</a> atau <a href="/id/placement-test">ikuti tes penempatan gratis</a> untuk mengetahui levelmu.</p>
      <p>Kelas grup berharga 60 dolar AS per bulan untuk 4 kelas langsung. Beberapa negara punya harga lokal, dan <a href="/id/pricing">halaman harga</a> menampilkan harga untuk negaramu.</p>
      <h2>Cara kami mengajar</h2>
      <ul>
        <li><strong>Penjelasan yang jelas</strong>: setiap poin dijelaskan dengan sederhana.</li>
        <li><strong>Grup kecil</strong>: kamu berbicara di setiap kelas.</li>
        <li><strong>Koreksi langsung</strong>: pelafalan dikoreksi saat itu juga.</li>
        <li><strong>Jalur yang jelas</strong>: Hangul dulu, lalu Level 1 sampai 6.</li>
      </ul>
      <h2>Kenali pengajarmu</h2>
      <p>Reham Elshrkawy telah mengajar bahasa Korea selama 13 tahun dan mengajar sendiri lebih dari 200 murid. Ia belajar bahasa dan sastra Korea di Fakultas Al-Alsun.</p>
      <h2>Lebih dari kelas langsung</h2>
      <ul>
        <li><a href="/games">Game belajar bahasa Korea</a>: latihan gratis Hangul, kosakata, dan tata bahasa.</li>
        <li><a href="/id/courses">Jalur belajar</a>: Hangul, lalu Level 1 sampai 6.</li>
        <li><a href="/id/blog">Jurnal</a>: artikel berbahasa Indonesia tentang Korea dan belajar bahasa Korea.</li>
      </ul>
      <h2>Pertanyaan umum</h2>
      ${faq(ID_FAQ)}
      <p><a href="/id/courses">Kursus</a> · <a href="/id/pricing">Harga</a> · <a href="/id/topik-exam-preparation">Persiapan TOPIK</a> · <a href="/id/about">Tentang kami</a> · <a href="/id/contact">Kontak</a></p>`),
  "/courses": wrap("id", "courses", `
      <h1>Kursus Bahasa Korea: dari Hangul sampai Level 6</h1>
      <p>Kelas bahasa Korea online langsung bersama pengajar sungguhan, dalam bahasa Inggris. Setiap kelas 60 menit, sekali seminggu. Satu level terdiri dari 24 kelas selama 6 bulan, kecuali Dasar Hangul yang hanya 4 kelas.</p>
      <h2>Dasar Hangul (4 kelas)</h2>
      <p>Membaca dan menulis bahasa Korea dari nol: vokal dan konsonan dasar serta cara menyusun suku kata, lalu konsonan tegang dan beraspirasi serta vokal gabungan, konsonan akhir (batchim), aturan pelafalan, dan kalimat pertamamu.</p>
      <h2>Level 1 sampai 6 (24 kelas, 6 bulan per level)</h2>
      <ul>
        <li><strong>Level 1</strong>: sapaan, waktu kini dan lampau, kalimat sehari-hari. Menuju TOPIK 1.</li>
        <li><strong>Level 2</strong>: kalimat lebih panjang, cukup untuk menjalani satu hari dalam bahasa Korea. Menuju TOPIK 2.</li>
        <li><strong>Level 3</strong>: topik nyata, tata bahasa lebih kompleks, bahasa formal dan santai. Menuju TOPIK 3.</li>
        <li><strong>Level 4</strong>: diskusi, topik abstrak, menyimak lebih panjang, tulisan terstruktur. Menuju TOPIK 4.</li>
        <li><strong>Level 5</strong>: nuansa nada, kesopanan, dan makna tersirat. Menuju TOPIK 5.</li>
        <li><strong>Level 6</strong>: pemahaman mendekati penutur asli. Menuju TOPIK 6.</li>
      </ul>
      <h2>Juga tersedia</h2>
      <p>Latihan membaca dan berbicara bagi yang sudah menguasai tata bahasa, dan <a href="/id/topik-exam-preparation">persiapan TOPIK</a> untuk tanggal ujian yang sudah kamu pesan.</p>
      <p><a href="/id/free-trial">Pesan kelas percobaan gratis</a> · <a href="/id/placement-test">Tes penempatan gratis</a> · <a href="/id/pricing">Harga</a></p>`),
  "/pricing": wrap("id", "pricing", `
      <h1>Harga dan Paket Klovers</h1>
      <p>Harga ditentukan berdasarkan negara dan tampil dalam mata uangmu di halaman ini. Pilih negaramu untuk melihat harganya.</p>
      <h2>Kelas grup</h2>
      <p>Grup kecil langsung, sekali seminggu, mengikuti kurikulum terstruktur. Paket berlaku 1 bulan (4 kelas), 3 bulan (12 kelas), atau 6 bulan (24 kelas). Paket lebih panjang lebih murah per bulannya.</p>
      <h2>Kelas privat</h2>
      <p>Kelas satu lawan satu dengan jadwal fleksibel, sesuai kecepatanmu.</p>
      <h2>Yang termasuk dalam setiap paket</h2>
      <ul>
        <li>Kelas langsung 60 menit bersama pengajar, sekali seminggu</li>
        <li>Jalur terstruktur dari Dasar Hangul sampai Level 6</li>
        <li>Kelas grup direkam dan dibagikan kepada murid yang terdaftar</li>
        <li>Dasbor murid dengan kehadiran, level saat ini, dan sisa kelas, plus game latihan dan ulasan kosakata gratis</li>
        <li>Sertifikat Klovers setelah setiap level</li>
      </ul>
      <h2>Pembayaran dan jaminan</h2>
      <p>Di luar Mesir, pesan dulu dan bayar nanti lewat transfer bank. Tidak ada penagihan otomatis. Jika kelas berbayar pertama tidak cocok, kami mengembalikan uangmu atau menjadwalkan ulang. Syarat lengkap ada di halaman <a href="/terms">Ketentuan Layanan (bahasa Inggris)</a>.</p>
      <h2>Belum yakin memilih paket?</h2>
      <p>Mulai dengan kelas percobaan gratis atau tes penempatan gratis. Keduanya menunjukkan level yang cocok untukmu.</p>
      <p><a href="/id/free-trial">Pesan kelas percobaan gratis</a> · <a href="/id/placement-test">Tes penempatan gratis</a> · <a href="/id/courses">Kursus</a></p>`),
  "/free-trial": wrap("id", "free-trial", `
      <h1>Pesan Kelas Bahasa Korea Gratismu</h1>
      <p>Coba bahasa Korea gratis: satu kelas langsung 30 menit bersama pengajar kami, dalam bahasa Inggris. Tanpa kartu kredit dan tanpa akun. Pilih sesi, isi nama, email, dan nomor WhatsApp, lalu kami kirim tautan kelas lewat email.</p>
      <h2>Yang terjadi di kelas percobaan</h2>
      <ol>
        <li>Contoh kelas 30 menit bersama pengajar kami</li>
        <li>Pengecekan level</li>
        <li>Saran pribadi untuk langkah berikutnya</li>
      </ol>
      <h2>Untuk siapa kelas ini?</h2>
      <p>Untuk pemula total yang belum pernah membaca Hangul, dan untuk yang sudah tahu sedikit bahasa Korea dan ingin menemukan level yang tepat.</p>
      <h2>Yang kamu perlukan</h2>
      <ul>
        <li>Internet yang stabil dan komputer, tablet, atau ponsel</li>
        <li>Sekitar 30 menit, tanpa persiapan: kelas dimulai dari 안녕하세요</li>
        <li>Alamat email untuk tautan kelas dan nomor WhatsApp untuk pengingat</li>
      </ul>
      <h2>Setelah kelas percobaan</h2>
      <p>Tidak ada biaya dan tidak ada kewajiban. Jika ingin lanjut, pengajar menyarankan level awal, dan <a href="/id/pricing">halaman harga</a> menampilkan paket dalam mata uangmu.</p>
      <p><a href="/id/courses">Kursus</a> · <a href="/id/pricing">Harga</a> · <a href="/id/placement-test">Tes penempatan</a></p>`),
  "/enroll-now": wrap("id", "enroll-now", `
      <h1>Pilih Paketmu</h1>
      <p>Pilih jenis kelas, negara, dan durasi.</p>
      <p><strong>5,0</strong> di Google (7 ulasan) · <strong>lebih dari 200</strong> murid selama 13 tahun · <strong>Hangul sampai Level 6</strong></p>
      <h2>Daftar dalam tiga langkah</h2>
      <ol>
        <li><strong>Pilih paket</strong>: kelas grup atau privat, negaramu, dan durasi. Harga mengikuti negaramu.</li>
        <li><strong>Jadwal</strong>: pilih level bahasa Koreamu, zona waktu, dan hari yang kamu inginkan.</li>
        <li><strong>Bayar dan daftar</strong>: di luar Mesir, pesan dulu dan bayar nanti lewat transfer bank. Setiap pembayaran hanya sekali, tidak ada perpanjangan otomatis.</li>
      </ol>
      <h2>Apa selanjutnya?</h2>
      <ol>
        <li><strong>Pembayaran dikonfirmasi</strong>: pembayaran kartu dikonfirmasi seketika.</li>
        <li><strong>Jadwal ditemukan</strong>: kami mengonfirmasi tempatmu dalam 24 jam.</li>
        <li><strong>Kelas pertama</strong>: kami mengirim tautan kelas.</li>
      </ol>
      <p>Butuh bantuan mendaftar? <a href="https://wa.me/201010003084">WhatsApp kami</a></p>
      <p><a href="/id/pricing">Harga</a> · <a href="/id/free-trial">Kelas percobaan gratis</a> · <a href="/id/placement-test">Tes penempatan</a></p>`),
  "/placement-test": wrap("id", "placement-test", `
      <h1>Temukan level bahasa Koreamu</h1>
      <p><strong>Gratis, tanpa mendaftar.</strong> Soal membaca dalam format TOPIK asli. Satu tes berisi 52 soal, dari yang termudah, mencakup level 1 sampai 4. Jika soalnya sudah terlalu sulit, kamu bisa mengakhirinya sendiri.</p>
      <h2>Level yang diukur</h2>
      <ul>
        <li>Hangul (한글 기초)</li>
        <li>Level 1 (1급)</li>
        <li>Level 2 (2급)</li>
        <li>Level 3 (3급)</li>
        <li>Level 4 (4급)</li>
      </ul>
      <p>Jawab yang kamu bisa. Total nilaimu menentukan level, seperti batas nilai TOPIK.</p>
      <h2>Cara kerja tes</h2>
      <ul>
        <li>Soal dalam format membaca TOPIK asli</li>
        <li>52 soal, dan kamu bisa selesai lebih awal</li>
        <li>Tutup dan lanjutkan nanti: progresmu tersimpan</li>
        <li>Tanpa kamus, tanpa penerjemah</li>
      </ul>
      <h2>Belum bisa membaca Hangul?</h2>
      <p>Tidak ada soal, kamu langsung ke hasil. Itu bukan gagal, justru dari level itulah kami mulai.</p>
      <h2>Setelah hasilmu keluar</h2>
      <p>Lihat level dan jawabanmu, simpan hasilnya, pilih waktu grup, atau pesan kelas percobaan gratis.</p>
      <p><a href="/id/free-trial">Pesan kelas percobaan gratis</a> · <a href="/id/courses">Kursus</a> · <a href="/id/pricing">Harga</a> · <a href="/id/topik-exam-preparation">Persiapan TOPIK</a></p>`),
  "/about": wrap("id", "about", `
      <h1>Tentang Klovers</h1>
      <p>Kelas bahasa Korea dari lulusan bahasa Korea yang telah mengajar selama 13 tahun, dalam bahasa Inggris dan Arab.</p>
      <ul>
        <li><strong>13+</strong> tahun mengajar</li>
        <li><strong>200+</strong> murid</li>
        <li><strong>5,0</strong> dari 7 ulasan Google</li>
        <li><strong>Hangul sampai Level 6</strong></li>
      </ul>
      <h2>Kisah Reham</h2>
      <p>Klovers didirikan oleh Reham, yang menemukan kecintaannya pada bahasa Korea lewat K-drama dan K-pop. Setelah bertahun-tahun belajar dan mengajar, ia membangun Klovers supaya belajar bahasa Korea mudah diakses, terstruktur, dan menyenangkan bagi murid di mana saja. Dari sesi les kecil, kini lebih dari 200 murid telah diajar selama 13 tahun.</p>
      <h2>Cara kami mengajar</h2>
      <p>Belajar bahasa sebaiknya interaktif, terstruktur, dan menyenangkan. Kami melatih percakapan sejak hari pertama sambil membangun tata bahasa yang kuat. Dialog K-drama dan lirik K-pop membawa bahasa nyata ke dalam kelas.</p>
      <h2>Pengalaman</h2>
      <ul>
        <li>Lebih dari 13 tahun mengajar bahasa Korea, sejak 2013</li>
        <li>Persiapan ujian TOPIK</li>
        <li>Kurikulum untuk semua level, dari Hangul sampai mahir</li>
        <li>Kelas langsung yang interaktif</li>
      </ul>
      <p><a href="/id/placement-test">Tes penempatan gratis</a> · <a href="/id/pricing">Harga</a> · <a href="/id/free-trial">Kelas percobaan gratis</a> · <a href="/id/courses">Kursus</a></p>`),
  "/contact": wrap("id", "contact", `
      <h1>Hubungi Kami</h1>
      <p>Punya pertanyaan? Pesanmu langsung sampai ke pengajar, Reham, dan kami membalas lewat WhatsApp atau email. Semua kelas langsung dan online, jadi kamu bisa ikut dari negara mana pun.</p>
      <h2>Yang bisa kamu tanyakan</h2>
      <ul>
        <li>Level yang cocok dan dari mana harus mulai</li>
        <li>Jadwal kelas grup dan kelas privat</li>
        <li>Pembayaran</li>
        <li>Buku digital di toko</li>
        <li>Persiapan ujian TOPIK</li>
      </ul>
      <h2>WhatsApp</h2>
      <p>Cara tercepat menghubungi kami: <a href="https://wa.me/201010003084">wa.me/201010003084</a></p>
      <h2>Email</h2>
      <p>learnkorean@kloversegy.com</p>
      <p><strong>Jaminan:</strong> jika kelas berbayar pertama tidak cocok, kami mengembalikan uangmu atau menjadwalkan ulang.</p>
      <p><a href="/id/free-trial">Pesan kelas percobaan gratis</a> · <a href="/id/placement-test">Tes penempatan</a> · <a href="/id/pricing">Harga</a> · <a href="/id/about">Tentang Klovers</a></p>`),
  "/topik-exam-preparation": wrap("id", "topik-exam-preparation", `
      <h1>Cara kerja ujian TOPIK dan cara mempersiapkannya</h1>
      <p>Dua ujian, bagian dan waktunya, nilai yang dibutuhkan tiap level, dan cara realistis untuk siap.</p>
      <h2>Dua ujian, enam level</h2>
      <h3>TOPIK I</h3>
      <p>Level 1 dan 2, nilai maksimal 200</p>
      <ul>
        <li>Menyimak: 30 soal, 40 menit</li>
        <li>Membaca: 40 soal, 60 menit</li>
        <li>Semua pilihan ganda, total 100 menit</li>
      </ul>
      <h3>TOPIK II</h3>
      <p>Level 3 sampai 6, nilai maksimal 300</p>
      <ul>
        <li>Menyimak: 50 soal, 60 menit</li>
        <li>Menulis: 4 soal (51 sampai 54), 50 menit</li>
        <li>Membaca: 50 soal, 70 menit</li>
      </ul>
      ${topikTable(["Ujian", "Level", "Nilai minimal"], (p, n) => `TOPIK ${p} (dari ${n})`, (l) => `Level ${l}`)}
      <p>Levelmu ditentukan oleh nilai total, bukan oleh satu bagian saja. Hasil berlaku dua tahun. Level yang diminta universitas, perusahaan, atau visa mengikuti aturan mereka masing-masing.</p>
      <h2>Tanggal ujian dan pendaftaran</h2>
      <p>TOPIK diadakan beberapa kali setahun. Sesi, lokasi, dan waktu pendaftaran berbeda di tiap negara. Tanggal terbaru ada di situs resmi: <a href="https://www.topik.go.kr" rel="noopener">topik.go.kr</a>.</p>
      <h2>Cara mempersiapkan diri</h2>
      <h3>Kerjakan satu soal ujian lama dulu</h3>
      <p>Satu ujian lama penuh dengan waktu asli menunjukkan bagian mana yang paling banyak mengurangi nilaimu.</p>
      <h3>Bangun kosakata ujian</h3>
      <p>Sebagian besar nilai yang hilang saat membaca dan menyimak disebabkan kata yang tidak dikenal, bukan tata bahasa.</p>
      <h3>Latih soal menulis 51 sampai 54 secara terpisah</h3>
      <p>Setiap soal punya format tetap: jawaban singkat, deskripsi grafik, dan esai 600 sampai 700 karakter.</p>
      <h3>Akhiri dengan ujian penuh berwaktu</h3>
      <p>Di minggu-minggu terakhir, kerjakan ujian penuh dengan waktu asli, lalu periksa setiap jawaban yang salah.</p>
      <p>Soal ujian lama tersedia gratis di situs resmi TOPIK.</p>
      <h2>Jalur TOPIK Klovers</h2>
      <p>Teknik ujian untuk tanggal TOPIK yang sudah ada di kalendermu. Diajarkan langsung oleh Reham dalam bahasa Inggris.</p>
      <ul>
        <li>Soal ujian lama dengan waktu asli</li>
        <li>Strategi menyimak dan membaca</li>
        <li>Menulis: soal 51 sampai 54</li>
        <li>Rencana belajar sampai hari ujian</li>
      </ul>
      <p><a href="/id/free-trial">Pesan kelas gratis</a> · <a href="/id/placement-test">Cari tahu levelmu dulu</a> · <a href="/id/courses">Kursus</a></p>`),
  "/blog": wrap("id", "blog-index", `
      <h1>Jurnal Klovers</h1>
      <p>Artikel, kata, cerita, dan pengalaman tentang Korea dan bahasa Korea, dalam bahasa Indonesia.</p>
      ${ARTICLES_MARKER}
      <p><a href="/id/free-trial">Pesan kelas bahasa Korea gratis</a> · <a href="/id/courses">Kursus bahasa Korea</a> · <a href="/id/placement-test">Tes penempatan</a></p>`),
};

const ZH_FAQ = [
  { q: "开始学之前需要有基础吗？", a: "完全不需要。我们从最基础的开始：韩文字母、发音和日常用语。零基础来这里正合适。" },
  { q: "小班课有多少学员？", a: "班级人数不多，每节课你都能得到关注，也有时间开口说韩语。" },
  { q: "用什么平台上课？", a: "所有直播课都使用 Google Meet。每节课前你会收到链接。无需下载，用任何浏览器都能加入。" },
  { q: "缺课了怎么办？", a: "小班课会录像并分享给已报名的学员。私教课提前 24 小时通知即可改期。不会浪费任何一节课。" },
];
const ZH = {
  "/": wrap("zh-CN", "home", `
      <h1>从第一节直播课开始说韩语</h1>
      <p><strong>Klovers 是一所线上韩语学校，由真人老师直播授课，小班或一对一，用英语或阿拉伯语讲解。</strong>创始人 Reham Elshrkawy 教韩语已有 13 年。每位学员都从免费体验课和免费分级测试开始。</p>
      <p><a href="/zh/free-trial">预约免费课</a>，或<a href="/zh/placement-test">参加免费分级测试</a>，了解自己的级别。</p>
      <p>价格因国家而异。小班课每月 25 至 60 美元，含 4 节直播课，中国为每月 40 美元。<a href="/zh/pricing">价格页面</a>会以你当地的货币显示价格。</p>
      <h2>我们怎样教</h2>
      <ul>
        <li><strong>讲解清楚</strong>：每个知识点都讲得简单明白。</li>
        <li><strong>小班授课</strong>：每节课你都会开口说。</li>
        <li><strong>当场纠正</strong>：发音在课上直接纠正。</li>
        <li><strong>路线清晰</strong>：先学韩文字母，再从 1 级学到 6 级。</li>
      </ul>
      <h2>认识你的老师</h2>
      <p>Reham Elshrkawy 教韩语已有 13 年，亲自教过 200 多名学员。她在 Al-Alsun 语言学院学习韩国语言文学。</p>
      <h2>不只是直播课</h2>
      <ul>
        <li><a href="/games">韩语学习游戏</a>：免费练习韩文字母、词汇和语法。</li>
        <li><a href="/zh/courses">学习路线</a>：韩文字母，然后 1 级到 6 级。</li>
        <li><a href="/zh/blog">期刊</a>：关于韩国和学韩语的中文文章。</li>
      </ul>
      <h2>常见问题</h2>
      ${faq(ZH_FAQ)}
      <p><a href="/zh/courses">课程</a> · <a href="/zh/pricing">价格</a> · <a href="/zh/topik-exam-preparation">TOPIK 备考</a> · <a href="/zh/about">关于我们</a> · <a href="/zh/contact">联系我们</a></p>`),
  "/courses": wrap("zh-CN", "courses", `
      <h1>韩语课程：从韩文字母到 6 级</h1>
      <p>真人老师线上直播，用英语讲解。每节课 60 分钟，每周一次。每个级别 24 节课，为期 6 个月。韩文字母入门只有 4 节课。</p>
      <h2>韩文字母入门（4 节课）</h2>
      <p>从零开始学读写韩语：基本元音和辅音，音节怎样组成；紧音、送气音和复合元音；收音（batchim）；发音规则和你的第一批句子。</p>
      <h2>1 级到 6 级（每级 24 节课，6 个月）</h2>
      <ul>
        <li><strong>1 级</strong>：问候、现在时和过去时、日常句子。对应 TOPIK 1 级。</li>
        <li><strong>2 级</strong>：更长的句子，足够用韩语应付一整天。对应 TOPIK 2 级。</li>
        <li><strong>3 级</strong>：真实话题、更复杂的语法、正式和随意的说法。对应 TOPIK 3 级。</li>
        <li><strong>4 级</strong>：讨论、抽象话题、更长的听力、有条理的写作。对应 TOPIK 4 级。</li>
        <li><strong>5 级</strong>：语气、礼貌和言外之意的细微差别。对应 TOPIK 5 级。</li>
        <li><strong>6 级</strong>：接近母语者的理解力。对应 TOPIK 6 级。</li>
      </ul>
      <h2>其他课程</h2>
      <p>面向已掌握语法的学员的阅读与口语练习，以及面向已报名考试者的 <a href="/zh/topik-exam-preparation">TOPIK 备考</a>。</p>
      <p><a href="/zh/free-trial">预约免费体验课</a> · <a href="/zh/placement-test">免费分级测试</a> · <a href="/zh/pricing">价格</a></p>`),
  "/pricing": wrap("zh-CN", "pricing", `
      <h1>Klovers 价格与方案</h1>
      <p>价格按国家设定，并在本页以你的货币显示。选择你的国家即可查看价格。</p>
      <h2>小班课</h2>
      <p>直播小班，每周一次，按固定课程体系进行。方案为 1 个月（4 节课）、3 个月（12 节课）或 6 个月（24 节课）。时间越长，每月价格越低。</p>
      <h2>私教课</h2>
      <p>一对一授课，时间灵活，按你的节奏学习。</p>
      <h2>每个方案都包含</h2>
      <ul>
        <li>老师直播授课，每节 60 分钟，每周一次</li>
        <li>从韩文字母入门到 6 级的完整路线</li>
        <li>小班课录像，分享给已报名的学员</li>
        <li>学员主页，可查看出勤、当前级别和剩余课时，还有免费练习游戏和词汇复习</li>
        <li>每完成一个级别获得 Klovers 结业证书</li>
      </ul>
      <h2>付款与保障</h2>
      <p>埃及以外的学员先预约，之后用银行转账付款。不会自动扣费。如果第一节付费课不适合你，我们会退款或为你改约。完整条款见<a href="/terms">服务条款（英文）</a>。</p>
      <h2>不确定选哪个方案？</h2>
      <p>先上免费体验课或做免费分级测试，两者都能告诉你适合哪个级别。</p>
      <p><a href="/zh/free-trial">预约免费体验课</a> · <a href="/zh/placement-test">免费分级测试</a> · <a href="/zh/courses">课程</a></p>`),
  "/free-trial": wrap("zh-CN", "free-trial", `
      <h1>预约免费韩语课</h1>
      <p>免费体验韩语：一节 30 分钟的直播课，由我们的老师用英语授课。无需信用卡，无需注册。选好时间，填写姓名、邮箱和 WhatsApp 号码，我们会把上课链接发到你的邮箱。</p>
      <h2>体验课内容</h2>
      <ol>
        <li>与老师一起上 30 分钟的示范课</li>
        <li>了解你的韩语级别</li>
        <li>针对下一步的个人建议</li>
      </ol>
      <h2>适合谁</h2>
      <p>适合从没读过韩文字母的零基础学员，也适合已经会一些韩语、想找到合适级别的学员。</p>
      <h2>你需要准备</h2>
      <ul>
        <li>稳定的网络，以及电脑、平板或手机</li>
        <li>大约 30 分钟，无需预习：课程从 안녕하세요 开始</li>
        <li>接收链接的邮箱，以及接收提醒的 WhatsApp 号码</li>
      </ul>
      <h2>体验课之后</h2>
      <p>无需付费，也没有任何义务。如果想继续学，老师会推荐起始级别，<a href="/zh/pricing">价格页面</a>会以你的货币显示方案。</p>
      <p><a href="/zh/courses">课程</a> · <a href="/zh/pricing">价格</a> · <a href="/zh/placement-test">分级测试</a></p>`),
  "/enroll-now": wrap("zh-CN", "enroll-now", `
      <h1>选择你的方案</h1>
      <p>选择课程类型、国家和时长。</p>
      <p>Google 评分 <strong>5.0</strong>（7 条评价） · 13 年教过 <strong>200 多名</strong>学员 · <strong>韩文字母到 6 级</strong></p>
      <h2>三步报名</h2>
      <ol>
        <li><strong>选择方案</strong>：小班课或私教课、你的国家和时长。价格由国家决定。</li>
        <li><strong>安排时间</strong>：选择你的韩语级别、时区和希望上课的日子。</li>
        <li><strong>付款报名</strong>：埃及以外的学员先预约，之后用银行转账付款。每次付款都是一次性的，不会自动续费。</li>
      </ol>
      <h2>接下来</h2>
      <ol>
        <li><strong>确认付款</strong>：银行卡付款立即确认。</li>
        <li><strong>安排课程</strong>：我们在 24 小时内确认你的名额。</li>
        <li><strong>第一节课</strong>：我们把上课链接发给你。</li>
      </ol>
      <p>报名需要帮助？<a href="https://wa.me/201010003084">在 WhatsApp 上联系我们</a></p>
      <p><a href="/zh/pricing">价格</a> · <a href="/zh/free-trial">免费体验课</a> · <a href="/zh/placement-test">分级测试</a></p>`),
  "/placement-test": wrap("zh-CN", "placement-test", `
      <h1>测一测你的韩语级别</h1>
      <p><strong>免费，无需注册。</strong>采用真实 TOPIK 形式的阅读题。共 52 题，由易到难，覆盖 1 级到 4 级。题目太难时，你可以自己结束测试。</p>
      <h2>测试的级别</h2>
      <ul>
        <li>韩文字母（한글 기초）</li>
        <li>1 级（1급）</li>
        <li>2 级（2급）</li>
        <li>3 级（3급）</li>
        <li>4 级（4급）</li>
      </ul>
      <p>会做的就做，总分决定你的级别，方法与 TOPIK 的分数线相同。</p>
      <h2>测试方式</h2>
      <ul>
        <li>真实 TOPIK 阅读题型</li>
        <li>52 题，可以提前结束</li>
        <li>关闭后可以继续，进度会保存</li>
        <li>不用词典，不用翻译工具</li>
      </ul>
      <h2>还不会读韩文字母？</h2>
      <p>那就不用答题，直接看结果。这不是不及格，我们正是从这个级别开始教的。</p>
      <h2>得到结果之后</h2>
      <p>查看级别和答题情况，保存结果，选择小班时间，或预约免费体验课。</p>
      <p><a href="/zh/free-trial">预约免费体验课</a> · <a href="/zh/courses">课程</a> · <a href="/zh/pricing">价格</a> · <a href="/zh/topik-exam-preparation">TOPIK 备考</a></p>`),
  "/about": wrap("zh-CN", "about", `
      <h1>关于 Klovers</h1>
      <p>由韩国语专业毕业、教学 13 年的老师授课，用英语和阿拉伯语讲解。</p>
      <ul>
        <li><strong>13+</strong> 年教学经验</li>
        <li><strong>200+</strong> 名学员</li>
        <li><strong>5.0</strong> 分，来自 7 条 Google 评价</li>
        <li><strong>韩文字母到 6 级</strong></li>
      </ul>
      <h2>Reham 的故事</h2>
      <p>Klovers 由 Reham 创立，她因为韩剧和 K-pop 爱上了韩语。经过多年的学习和教学，她创办了 Klovers，希望让各地的学员都能轻松、系统、愉快地学韩语。从小型辅导课起步，13 年来已教过 200 多名学员。</p>
      <h2>教学理念</h2>
      <p>学语言应该有互动、有条理，也有乐趣。我们从第一天就练习对话，同时打好语法基础，并把韩剧对白和 K-pop 歌词带进课堂。</p>
      <h2>经验</h2>
      <ul>
        <li>自 2013 年起教授韩语，超过 13 年</li>
        <li>TOPIK 考试备考</li>
        <li>从韩文字母到高级的完整课程</li>
        <li>互动式直播教学</li>
      </ul>
      <p><a href="/zh/placement-test">免费分级测试</a> · <a href="/zh/pricing">价格</a> · <a href="/zh/free-trial">免费体验课</a> · <a href="/zh/courses">课程</a></p>`),
  "/contact": wrap("zh-CN", "contact", `
      <h1>联系我们</h1>
      <p>有问题吗？你的留言会直接送到老师 Reham 那里，我们通过 WhatsApp 或邮件回复。所有课程都是线上直播，在任何国家都能参加。</p>
      <h2>可以咨询的内容</h2>
      <ul>
        <li>适合你的级别和起点</li>
        <li>小班课时间和私教课安排</li>
        <li>付款方式</li>
        <li>商店里的电子书</li>
        <li>TOPIK 备考</li>
      </ul>
      <h2>WhatsApp</h2>
      <p>最快的联系方式：<a href="https://wa.me/201010003084">wa.me/201010003084</a></p>
      <h2>邮箱</h2>
      <p>learnkorean@kloversegy.com</p>
      <p><strong>保障：</strong>如果第一节付费课不适合你，我们会退款或为你改约。</p>
      <p><a href="/zh/free-trial">预约免费体验课</a> · <a href="/zh/placement-test">分级测试</a> · <a href="/zh/pricing">价格</a> · <a href="/zh/about">关于 Klovers</a></p>`),
  "/topik-exam-preparation": wrap("zh-CN", "topik-exam-preparation", `
      <h1>TOPIK 考试怎样进行，又该怎样准备</h1>
      <p>两种考试、各部分和时间、每个级别所需的分数，以及切实可行的备考方法。</p>
      <h2>两种考试，六个级别</h2>
      <h3>TOPIK I</h3>
      <p>1 级和 2 级，满分 200 分</p>
      <ul>
        <li>听力：30 题，40 分钟</li>
        <li>阅读：40 题，60 分钟</li>
        <li>全部为选择题，共 100 分钟</li>
      </ul>
      <h3>TOPIK II</h3>
      <p>3 级到 6 级，满分 300 分</p>
      <ul>
        <li>听力：50 题，60 分钟</li>
        <li>写作：4 题（第 51 到 54 题），50 分钟</li>
        <li>阅读：50 题，70 分钟</li>
      </ul>
      ${topikTable(["考试", "级别", "最低分数"], (p, n) => `TOPIK ${p}（满分 ${n}）`, (l) => `${l} 级`)}
      <p>级别由总分决定，而不是某一部分的分数。成绩两年内有效。大学、公司或签证要求的级别各不相同，请查看对方的规定。</p>
      <h2>考试日期与报名</h2>
      <p>TOPIK 每年举行多次，但各国的场次、地点和报名时间不同。最新日期请看官方网站：<a href="https://www.topik.go.kr" rel="noopener">topik.go.kr</a>。</p>
      <h2>怎样备考</h2>
      <h3>先做一套真题</h3>
      <p>按真实时间完整做一套真题，就能看出哪一部分丢分最多。</p>
      <h3>积累考试词汇</h3>
      <p>阅读和听力丢分，大多是因为不认识单词，而不是不懂语法。</p>
      <h3>单独练习写作第 51 到 54 题</h3>
      <p>每道题都有固定形式：简短填空、图表描述，以及 600 到 700 字的作文。</p>
      <h3>最后按时间做整套题</h3>
      <p>考前几周按考试时间做整套题，再逐一分析错题。</p>
      <p>TOPIK 官方网站免费提供历年真题。</p>
      <h2>Klovers 的 TOPIK 专项</h2>
      <p>面向已确定考试日期的学员，专门训练应试方法，由 Reham 用英语直播授课。</p>
      <ul>
        <li>按真实考试时间做真题</li>
        <li>听力和阅读策略</li>
        <li>写作：第 51 到 54 题</li>
        <li>一直排到考试当天的学习计划</li>
      </ul>
      <p><a href="/zh/free-trial">预约免费课</a> · <a href="/zh/placement-test">先测测你的级别</a> · <a href="/zh/courses">课程</a></p>`),
  "/blog": wrap("zh-CN", "blog-index", `
      <h1>Klovers 期刊</h1>
      <p>关于韩国和韩语的中文文章、词汇、故事与体验。</p>
      ${ARTICLES_MARKER}
      <p><a href="/zh/free-trial">预约免费韩语课</a> · <a href="/zh/courses">韩语课程</a> · <a href="/zh/placement-test">分级测试</a></p>`),
};

/** Per language: the page bodies, the homepage FAQ and three short labels. */
export const LANGUAGE_PAGES = {
  de: { bodies: DE, faq: DE_FAQ, home: "Startseite", articles: (n) => `Alle Artikel (${n})`, skyline: "Skyline von Seoul in der Abenddämmerung" },
  id: { bodies: ID, faq: ID_FAQ, home: "Beranda", articles: (n) => `Semua artikel (${n})`, skyline: "Cakrawala Seoul saat senja" },
  zh: { bodies: ZH, faq: ZH_FAQ, home: "首页", articles: (n) => `全部文章（${n}）`, skyline: "黄昏时分的首尔天际线" },
};
