// Generated from the Buda Hungarian grammar guide (units 1 to 5). Recordings: public/hu/audio/<id>.mp3 and <id>-slow.mp3
export type BudaTrack = { id: string; unit: number; title: string; lines: string[] };

const TITLE_EN: [string, string][] = [
  ["الحروف: المجموعة", "Letters: group"], ["الوحدة", "Unit"], ["التكوين", "how it is built"], ["المحادثة", "conversation"],
  ["كلمات الدرس", "words"], ["نص القراءة", "reading text"], ["نموذج الإجابة", "model answer"],
];
/** The Arabic title in English, for readers of the English site. */
export const budaTrackTitle = (title: string) => TITLE_EN.reduce((t, [ar, en]) => t.replace(ar, en), title);

export const BUDA_TRACKS: BudaTrack[] = [
 {
  "id": "abc1",
  "unit": 0,
  "title": "الحروف: المجموعة 1",
  "lines": [
   "alma",
   "ágy",
   "eper",
   "ég",
   "ing",
   "híd",
   "orr",
   "óra",
   "öt",
   "ősz",
   "ujj",
   "út",
   "ül",
   "tű"
  ]
 },
 {
  "id": "abc2",
  "unit": 0,
  "title": "الحروف: المجموعة 2",
  "lines": [
   "banán",
   "dió",
   "fa",
   "hal",
   "kutya",
   "ló",
   "méz",
   "nap",
   "pénz",
   "tej",
   "vonat",
   "zene"
  ]
 },
 {
  "id": "abc3",
  "unit": 0,
  "title": "الحروف: المجموعة 3",
  "lines": [
   "cica",
   "gomb",
   "jég",
   "rózsa",
   "só"
  ]
 },
 {
  "id": "abc4",
  "unit": 0,
  "title": "الحروف: المجموعة 4",
  "lines": [
   "csoki",
   "edző",
   "dzsem",
   "gyerek",
   "lyuk",
   "nyúl",
   "szem",
   "tyúk",
   "zsák"
  ]
 },
 {
  "id": "abc5",
  "unit": 0,
  "title": "الحروف: المجموعة 5",
  "lines": [
   "Quito",
   "watt",
   "taxi",
   "York"
  ]
 },
 {
  "id": "u1-rule",
  "unit": 1,
  "title": "الوحدة 1: التكوين",
  "lines": [
   "Diák vagyok, vagyok, én.",
   "Otthon vagy, vagy, te.",
   "Lina itt van, van.",
   "Jól vagyunk, vagyunk, mi.",
   "Hol vagytok, vagytok, ti.",
   "Otthon vannak, vannak."
  ]
 },
 {
  "id": "u1-words",
  "unit": 1,
  "title": "الوحدة 1: كلمات الدرس",
  "lines": [
   "név",
   "ország",
   "város",
   "diák",
   "tanár",
   "orvos",
   "ápoló",
   "mérnök",
   "ügyvéd",
   "sofőr",
   "pilóta",
   "szakács",
   "egyiptomi",
   "magyar",
   "szaúdi",
   "jordán",
   "angol",
   "fiatal",
   "idős",
   "magas",
   "alacsony",
   "kedves",
   "vicces",
   "csendes",
   "okos",
   "szép",
   "nagy",
   "kicsi",
   "boldog",
   "szomorú",
   "fáradt",
   "éhes",
   "szomjas",
   "mérges",
   "beteg",
   "egészséges",
   "kész",
   "elfoglalt",
   "késő",
   "korai",
   "meleg",
   "hideg",
   "jó",
   "rossz",
   "itt",
   "ott",
   "otthon",
   "nős",
   "egyedülálló",
   "barát"
  ]
 },
 {
  "id": "u1-read",
  "unit": 1,
  "title": "الوحدة 1: نص القراءة",
  "lines": [
   "Szia! Lina vagyok. Egyiptomi vagyok, és diák vagyok.",
   "Húsz éves vagyok. Ádám a barátom. Ő nem diák, ő mérnök.",
   "Nagyon kedves és vicces. Ma itt vagyunk, Budapesten.",
   "A város nagy és szép. Hideg van, de boldog vagyok.",
   "A családom nincs itt. Ők otthon vannak, Kairóban."
  ]
 },
 {
  "id": "u1-talk",
  "unit": 1,
  "title": "الوحدة 1: المحادثة",
  "lines": [
   "Szia! Nóra vagyok. Ki vagy te?",
   "Lina vagyok. Örvendek!",
   "Magyar vagy?",
   "Nem, egyiptomi vagyok. Diák vagyok.",
   "Hol van a családod?",
   "Otthon vannak, Kairóban."
  ]
 },
 {
  "id": "u1-model",
  "unit": 1,
  "title": "الوحدة 1: نموذج الإجابة",
  "lines": [
   "Szia! Mona vagyok.",
   "Egyiptomi vagyok, és Kairóban vagyok.",
   "Huszonöt éves vagyok.",
   "Diák vagyok.",
   "A barátom Salim. Ő tanár.",
   "Ő nagyon kedves és vicces.",
   "Ma meleg van, de jól vagyunk."
  ]
 },
 {
  "id": "u2-rule",
  "unit": 2,
  "title": "الوحدة 2: التكوين",
  "lines": [
   "Ki ez, Ki.",
   "Mi ez, Mi.",
   "Hol van a bolt, Hol.",
   "Honnan vagy, Honnan.",
   "Hogy vagy, Hogy.",
   "Hány alma, Hány.",
   "Mennyibe kerül, Mennyi.",
   "Milyen a ház, Milyen.",
   "Mikor van az óra, Mikor.",
   "Miért vagy szomorú, Miért."
  ]
 },
 {
  "id": "u2-words",
  "unit": 2,
  "title": "الوحدة 2: كلمات الدرس",
  "lines": [
   "bolt",
   "piac",
   "ár",
   "olcsó",
   "drága",
   "pénz",
   "készpénz",
   "kártya",
   "méret",
   "szín",
   "piros",
   "kék",
   "zöld",
   "sárga",
   "fekete",
   "fehér",
   "barna",
   "szürke",
   "rózsaszín",
   "narancssárga",
   "lila",
   "nadrág",
   "farmer",
   "szoknya",
   "kabát",
   "dzseki",
   "cipő",
   "csizma",
   "zokni",
   "sál",
   "sapka",
   "táska",
   "pénztárca",
   "karóra",
   "gyűrű",
   "ing",
   "póló",
   "ruha",
   "pamut",
   "bőr",
   "vásárló",
   "eladó",
   "blokk",
   "kedvezmény",
   "akció",
   "nyitva",
   "zárva",
   "forint",
   "közel",
   "messze"
  ]
 },
 {
  "id": "u2-read",
  "unit": 2,
  "title": "الوحدة 2: نص القراءة",
  "lines": [
   "Ez egy bolt Budapesten. Mi van itt? Táska, cipő, sál és sapka.",
   "Hol van a sapka? Ott van. Milyen színű? Kék.",
   "Mennyibe kerül? Ezer forint. Olcsó!",
   "És a cipő? A cipő fekete, és drága.",
   "Ki az eladó? Nóra. Nóra magyar. Nyitva van a bolt? Igen, nyitva van."
  ]
 },
 {
  "id": "u2-talk",
  "unit": 2,
  "title": "الوحدة 2: المحادثة",
  "lines": [
   "Jó napot! Mennyibe kerül ez a póló?",
   "Ötezer forint.",
   "Pamut?",
   "Igen, pamut.",
   "Akciós ez a cipő?",
   "Sajnos nem."
  ]
 },
 {
  "id": "u2-model",
  "unit": 2,
  "title": "الوحدة 2: نموذج الإجابة",
  "lines": [
   "Ez egy bolt Budapesten.",
   "Mi van itt? Póló, nadrág, cipő és táska.",
   "Hol van a táska? Itt van.",
   "Milyen színű a táska? Fekete.",
   "Mennyibe kerül? Ötezer forint.",
   "Drága a táska? Nem, olcsó.",
   "A cipő piros és drága."
  ]
 },
 {
  "id": "u3-rule",
  "unit": 3,
  "title": "الوحدة 3: التكوين",
  "lines": [
   "ülök, beszélek, tanulok, én.",
   "ülsz, beszélsz, tanulsz, te.",
   "ül, beszél, tanul, ő.",
   "ülünk, beszélünk, tanulunk, mi.",
   "ültök, beszéltek, tanultok, ti.",
   "ülnek, beszélnek, tanulnak, ők."
  ]
 },
 {
  "id": "u3-words",
  "unit": 3,
  "title": "الوحدة 3: كلمات الدرس",
  "lines": [
   "tanul",
   "beszél",
   "ül",
   "áll",
   "sétál",
   "fut",
   "vár",
   "kér",
   "ért",
   "ír",
   "süt",
   "énekel",
   "táncol",
   "rajzol",
   "csinál",
   "jár",
   "örül",
   "nevet",
   "sír",
   "tanít",
   "segít",
   "sportol",
   "vásárol",
   "telefonál",
   "utazik",
   "most",
   "ma",
   "holnap",
   "mindig",
   "gyakran",
   "néha",
   "soha",
   "reggel",
   "délben",
   "este",
   "éjjel",
   "utca",
   "tér",
   "híd",
   "megálló",
   "állomás",
   "park",
   "kávézó",
   "étterem",
   "pékség",
   "patika",
   "bank",
   "posta",
   "kórház",
   "forgalom"
  ]
 },
 {
  "id": "u3-read",
  "unit": 3,
  "title": "الوحدة 3: نص القراءة",
  "lines": [
   "Ma meleg van. Most a kávézóban ülök, és magyarul tanulok.",
   "Ádám a parkban sétál. Lina telefonál.",
   "A gyerekek táncolnak és énekelnek. Nóra rajzol.",
   "Mi nevetünk és beszélünk. Este az étteremben ülünk.",
   "Te is tanulsz most?"
  ]
 },
 {
  "id": "u3-talk",
  "unit": 3,
  "title": "الوحدة 3: المحادثة",
  "lines": [
   "Szia, Lina! Most mit csinálsz?",
   "Egy kávézóban ülök, és tanulok.",
   "Egyedül vagy?",
   "Nem, Nóra is itt van. Ő rajzol.",
   "Én a parkban sétálok.",
   "Jó sétát!"
  ]
 },
 {
  "id": "u3-model",
  "unit": 3,
  "title": "الوحدة 3: نموذج الإجابة",
  "lines": [
   "Most otthon ülök, és magyarul tanulok.",
   "Anyám telefonál.",
   "Apám a parkban sétál.",
   "A húgom rajzol.",
   "A bátyám énekel.",
   "Mi nevetünk és beszélünk.",
   "Este az étteremben ülünk."
  ]
 },
 {
  "id": "u4-rule",
  "unit": 4,
  "title": "الوحدة 4: التكوين",
  "lines": [
   "Igen, tanulok, Tanulsz.",
   "Rajzolok, Mit csinálsz.",
   "Lina énekel, Ki énekel.",
   "A parkban ülünk, Hol ültök.",
   "Mert boldog vagyok, Miért nevetsz.",
   "Este tanulok, Mikor tanulsz.",
   "A boltba megyek, Hová mész."
  ]
 },
 {
  "id": "u4-words",
  "unit": 4,
  "title": "الوحدة 4: كلمات الدرس",
  "lines": [
   "telefon",
   "üzenet",
   "hívás",
   "videó",
   "fénykép",
   "bejegyzés",
   "alkalmazás",
   "jelszó",
   "töltő",
   "képernyő",
   "billentyűzet",
   "fülhallgató",
   "kamera",
   "számítógép",
   "laptop",
   "internet",
   "hív",
   "küld",
   "kap",
   "keres",
   "letölt",
   "feltölt",
   "megoszt",
   "töröl",
   "ment",
   "válaszol",
   "kérdez",
   "hallgat",
   "néz",
   "olvas",
   "pihen",
   "megy",
   "jön",
   "hová",
   "honnan",
   "miért",
   "mert",
   "mikor",
   "kérdés",
   "válasz",
   "titok",
   "igazság",
   "hazugság",
   "nyom",
   "tanú",
   "gyanúsított",
   "nyomozó",
   "történet",
   "játék",
   "zene"
  ]
 },
 {
  "id": "u4-read",
  "unit": 4,
  "title": "الوحدة 4: نص القراءة",
  "lines": [
   "Szia, Ádám! Hol vagy? A parkban vagyok.",
   "Mit csinálsz? Olvasok és pihenek.",
   "És Lina? Mit csinál? Ő a boltba megy.",
   "Miért? Mert nincs kenyér.",
   "Mikor mész haza? Este megyek. Jó, szia!"
  ]
 },
 {
  "id": "u4-talk",
  "unit": 4,
  "title": "الوحدة 4: المحادثة",
  "lines": [
   "Ádám, mit csinálsz?",
   "Játszom a telefonon.",
   "Nem tanulsz?",
   "Most nem, pihenek.",
   "És hová megy a húgod?",
   "A pékségbe megy."
  ]
 },
 {
  "id": "u4-model",
  "unit": 4,
  "title": "الوحدة 4: نموذج الإجابة",
  "lines": [
   "Szia! Hol vagy? Otthon vagyok.",
   "Mit csinálsz? Magyarul tanulok.",
   "Hová mész este? A boltba megyek.",
   "Miért? Mert nincs tej.",
   "Ki megy a boltba? Én.",
   "Mikor mész haza? Nyolckor megyek.",
   "Jó, szia!"
  ]
 },
 {
  "id": "u5-rule",
  "unit": 5,
  "title": "الوحدة 5: التكوين",
  "lines": [
   "dolgozom, iszom, eszem, én.",
   "dolgozol, iszol, eszel, te.",
   "dolgozik, iszik, eszik, ő.",
   "dolgozunk, iszunk, eszünk, mi.",
   "dolgoztok, isztok, esztek, ti.",
   "dolgoznak, isznak, esznek, ők."
  ]
 },
 {
  "id": "u5-words",
  "unit": 5,
  "title": "الوحدة 5: كلمات الدرس",
  "lines": [
   "felkel",
   "felébred",
   "mosakszik",
   "zuhanyozik",
   "öltözik",
   "fésülködik",
   "reggelizik",
   "ebédel",
   "vacsorázik",
   "eszik",
   "iszik",
   "főz",
   "takarít",
   "mosogat",
   "vasal",
   "dolgozik",
   "lakik",
   "alszik",
   "lefekszik",
   "indul",
   "érkezik",
   "játszik",
   "imádkozik",
   "pihen",
   "tévézik",
   "kenyér",
   "sajt",
   "tojás",
   "tej",
   "víz",
   "tea",
   "kávé",
   "gyümölcs",
   "zöldség",
   "hús",
   "csirke",
   "hal",
   "rizs",
   "leves",
   "reggel",
   "délután",
   "este",
   "hétfő",
   "kedd",
   "szerda",
   "csütörtök",
   "péntek",
   "szombat",
   "vasárnap",
   "hétvége"
  ]
 },
 {
  "id": "u5-read",
  "unit": 5,
  "title": "الوحدة 5: نص القراءة",
  "lines": [
   "Reggel hatkor kelek fel. Zuhanyozom, és nyolckor reggelizem.",
   "Kenyeret eszem, és teát iszom. Aztán dolgozom.",
   "Délben ebédelek. Anyám otthon főz. Apám bankban dolgozik.",
   "Este vacsorázunk. Utána olvasok.",
   "Este nem iszom kávét. Tizenegykor lefekszem."
  ]
 },
 {
  "id": "u5-talk",
  "unit": 5,
  "title": "الوحدة 5: المحادثة",
  "lines": [
   "Lina, mikor kelsz fel?",
   "Hatkor kelek fel. Aztán reggelizem.",
   "Mit iszol reggel?",
   "Teát iszom. És te?",
   "Kávét. Délelőtt dolgozom.",
   "Én tanulok."
  ]
 },
 {
  "id": "u5-model",
  "unit": 5,
  "title": "الوحدة 5: نموذج الإجابة",
  "lines": [
   "Reggel hétkor kelek fel.",
   "Zuhanyozom, aztán reggelizem.",
   "Teát iszom, és dolgozom.",
   "Kettőkor ebédelek.",
   "Utána pihenek.",
   "Este vacsorázunk, és olvasok.",
   "Tizenegykor lefekszem."
  ]
 }
];
