/**
 * lang-article-images.mjs: the pictures of the Voca, Buda and maktub articles
 * (10 Dec 2026). Voca and Buda were made in the admin AI Room Lab ("Real places"
 * photo tool); maktub's hero photos came over from mkatub.kloversegy.com; their inline
 * pictures and all pictures of later articles were made in the AI Room Lab.
 *
 * LANG_ARTICLE_IMAGES[brandKey][slug] = { hero, inline, thumb }. hero and
 * inline are { src, altEn, altAr, width, height }; thumb is the small card
 * picture on the articles index. Files live in public/images/articles/<brand>/.
 * The prerender uses these for og:image, the Article JSON-LD and a visible
 * <img>; src/pages/LangArticlesPages.tsx shows the same pictures. An article
 * with no entry simply has no picture.
 */
export const LANG_ARTICLE_IMAGES = {
  "voca": {
    "english-from-zero-first-month": {
      "hero": {
        "src": "/images/articles/voca/english-from-zero-first-month.jpg",
        "altEn": "A learner studying English at a desk with a notebook, a laptop lesson and a coffee",
        "altAr": "متعلّمة تذاكر الإنجليزية على مكتب مع دفتر ودرس على اللابتوب وفنجان قهوة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-from-zero-first-month-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-from-zero-first-month-2.jpg",
        "altEn": "Hands writing in a notebook next to vocabulary flashcards",
        "altAr": "يد تكتب في دفتر بجانب بطاقات كلمات",
        "width": 1440,
        "height": 960
      }
    },
    "british-or-american-english": {
      "hero": {
        "src": "/images/articles/voca/british-or-american-english.jpg",
        "altEn": "A traveller between a red London phone box and a yellow taxi",
        "altAr": "مسافر يقف بين كابينة هاتف لندنية حمراء وتاكسي أصفر",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/british-or-american-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/british-or-american-english-2.jpg",
        "altEn": "Two friends comparing words on their phones in a cafe",
        "altAr": "صديقان يقارنان كلمات على هاتفيهما في مقهى",
        "width": 1440,
        "height": 960
      }
    },
    "how-long-to-learn-english": {
      "hero": {
        "src": "/images/articles/voca/how-long-to-learn-english.jpg",
        "altEn": "A learner checking weekly progress on a wall calendar",
        "altAr": "متعلّم يتابع تقدّمه الأسبوعي على تقويم الحائط",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/how-long-to-learn-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/how-long-to-learn-english-2.jpg",
        "altEn": "A winding staircase rising towards warm light",
        "altAr": "درج حلزوني يصعد نحو ضوء دافئ",
        "width": 1440,
        "height": 960
      }
    },
    "pronunciation-mistakes-arabic-speakers": {
      "hero": {
        "src": "/images/articles/voca/pronunciation-mistakes-arabic-speakers.jpg",
        "altEn": "A woman practising English pronunciation in front of a mirror",
        "altAr": "امرأة تتدرّب على نطق الإنجليزية أمام المرآة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/pronunciation-mistakes-arabic-speakers-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/pronunciation-mistakes-arabic-speakers-2.jpg",
        "altEn": "A phone recording a voice memo next to a notebook and headphones",
        "altAr": "هاتف يسجّل رسالة صوتية بجانب دفتر وسماعات",
        "width": 1440,
        "height": 960
      }
    },
    "grammar-you-need-first": {
      "hero": {
        "src": "/images/articles/voca/grammar-you-need-first.jpg",
        "altEn": "A grammar workbook being filled in with a pencil, seen from above",
        "altAr": "كتاب تمارين قواعد يُحلّ بالقلم الرصاص، من أعلى",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/grammar-you-need-first-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/grammar-you-need-first-2.jpg",
        "altEn": "An online English lesson seen over the student's shoulder",
        "altAr": "حصة إنجليزي أونلاين من خلف كتف الطالب",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-work-emails-meetings": {
      "hero": {
        "src": "/images/articles/voca/english-for-work-emails-meetings.jpg",
        "altEn": "A professional writing an email in a modern office",
        "altAr": "موظف يكتب بريدًا إلكترونيًا في مكتب حديث",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-work-emails-meetings-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-work-emails-meetings-2.jpg",
        "altEn": "A team meeting where one colleague presents and others take notes",
        "altAr": "اجتماع فريق يتحدث فيه زميل ويدوّن الآخرون",
        "width": 1440,
        "height": 960
      }
    },
    "job-interview-in-english": {
      "hero": {
        "src": "/images/articles/voca/job-interview-in-english.jpg",
        "altEn": "A candidate shaking hands with an interviewer",
        "altAr": "مرشّح يصافح مسؤول المقابلة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/job-interview-in-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/job-interview-in-english-2.jpg",
        "altEn": "A person rehearsing interview answers in front of a laptop",
        "altAr": "شخص يتدرّب على إجابات المقابلة أمام اللابتوب",
        "width": 1440,
        "height": 960
      }
    },
    "ielts-or-toefl": {
      "hero": {
        "src": "/images/articles/voca/ielts-or-toefl.jpg",
        "altEn": "A student sitting an exam in a quiet exam hall",
        "altAr": "طالب يؤدّي امتحانًا في قاعة هادئة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/ielts-or-toefl-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/ielts-or-toefl-2.jpg",
        "altEn": "A student practising a listening exercise with headphones",
        "altAr": "طالبة تتدرّب على الاستماع بالسماعات",
        "width": 1440,
        "height": 960
      }
    },
    "tutor-or-app": {
      "hero": {
        "src": "/images/articles/voca/tutor-or-app.jpg",
        "altEn": "A learner with a language app on the phone and a live lesson on the laptop",
        "altAr": "متعلّم معه تطبيق لغة على الهاتف وحصة مباشرة على اللابتوب",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/tutor-or-app-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/tutor-or-app-2.jpg",
        "altEn": "A phone showing flashcards beside a paper notebook",
        "altAr": "هاتف يعرض بطاقات كلمات بجانب دفتر ورقي",
        "width": 1440,
        "height": 960
      }
    },
    "one-to-one-or-group-lessons": {
      "hero": {
        "src": "/images/articles/voca/one-to-one-or-group-lessons.jpg",
        "altEn": "A small group of adult learners with their teacher",
        "altAr": "مجموعة صغيرة من المتعلّمين الكبار مع معلّمتهم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/one-to-one-or-group-lessons-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/one-to-one-or-group-lessons-2.jpg",
        "altEn": "A one-to-one online lesson on a laptop",
        "altAr": "حصة فردية أونلاين على اللابتوب",
        "width": 1440,
        "height": 960
      }
    },
    "understand-but-cannot-reply": {
      "hero": {
        "src": "/images/articles/voca/understand-but-cannot-reply.jpg",
        "altEn": "Two people chatting on a park bench",
        "altAr": "شخصان يتحدثان على مقعد في حديقة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/understand-but-cannot-reply-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/understand-but-cannot-reply-2.jpg",
        "altEn": "A young man recording a voice message while walking",
        "altAr": "شاب يسجّل رسالة صوتية أثناء المشي",
        "width": 1440,
        "height": 960
      }
    },
    "learning-from-films-and-series": {
      "hero": {
        "src": "/images/articles/voca/learning-from-films-and-series.jpg",
        "altEn": "A learner watching a series at night with a notebook",
        "altAr": "متعلّم يشاهد مسلسلًا ليلًا ومعه دفتر",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/learning-from-films-and-series-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/learning-from-films-and-series-2.jpg",
        "altEn": "A hand noting phrases while a video plays on a laptop",
        "altAr": "يد تدوّن عبارات بينما يعمل فيديو على اللابتوب",
        "width": 1440,
        "height": 960
      }
    },
    "confusing-english-words": {
      "hero": {
        "src": "/images/articles/voca/confusing-english-words.jpg",
        "altEn": "A learner thinking over a dictionary and sticky notes",
        "altAr": "متعلّمة تفكّر أمام قاموس وأوراق ملاحظات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/confusing-english-words-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/confusing-english-words-2.jpg",
        "altEn": "Two learners comparing notes in a library",
        "altAr": "متعلّمان يقارنان ملاحظاتهما في مكتبة",
        "width": 1440,
        "height": 960
      }
    },
    "writing-sentence-to-paragraph": {
      "hero": {
        "src": "/images/articles/voca/writing-sentence-to-paragraph.jpg",
        "altEn": "A person writing by hand at a cafe table",
        "altAr": "شخص يكتب بخط يده على طاولة مقهى",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/writing-sentence-to-paragraph-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/writing-sentence-to-paragraph-2.jpg",
        "altEn": "A handwritten draft with red-pen corrections",
        "altAr": "مسودة مكتوبة بخط اليد مع تصحيحات بالقلم الأحمر",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-travel": {
      "hero": {
        "src": "/images/articles/voca/english-for-travel.jpg",
        "altEn": "A traveller checking in at an airport counter",
        "altAr": "مسافر عند مكتب تسجيل السفر في المطار",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-travel-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-travel-2.jpg",
        "altEn": "A tourist ordering from a waiter at a street cafe",
        "altAr": "سائح يطلب من النادل في مقهى على الرصيف",
        "width": 1440,
        "height": 960
      }
    },
    "how-to-study-essential-grammar-in-use": {
      "hero": {
        "src": "/images/articles/voca/how-to-study-essential-grammar-in-use.jpg",
        "altEn": "An open grammar workbook with exercises and a pencil",
        "altAr": "كتاب قواعد مفتوح مع تمارين وقلم رصاص",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/how-to-study-essential-grammar-in-use-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/how-to-study-essential-grammar-in-use-2.jpg",
        "altEn": "A learner highlighting a workbook with a yellow highlighter",
        "altAr": "متعلّم يظلّل كتاب التمارين بقلم أصفر",
        "width": 1440,
        "height": 960
      }
    },
    "twenty-minutes-a-day-routine": {
      "hero": {
        "src": "/images/articles/voca/twenty-minutes-a-day-routine.jpg",
        "altEn": "A kitchen timer, morning coffee and flashcards",
        "altAr": "مؤقّت مطبخ وقهوة الصباح وبطاقات كلمات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/twenty-minutes-a-day-routine-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/twenty-minutes-a-day-routine-2.jpg",
        "altEn": "A commuter studying vocabulary on a phone on the train",
        "altAr": "راكب يذاكر كلمات على هاتفه في القطار",
        "width": 1440,
        "height": 960
      }
    },
    "what-you-pay-for-online-english": {
      "hero": {
        "src": "/images/articles/voca/what-you-pay-for-online-english.jpg",
        "altEn": "A learner comparing course options on a laptop",
        "altAr": "متعلّمة تقارن بين خيارات الدورات على اللابتوب",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/what-you-pay-for-online-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/what-you-pay-for-online-english-2.jpg",
        "altEn": "A learner taking notes in a live online lesson",
        "altAr": "متعلّمة تدوّن ملاحظات في حصة مباشرة أونلاين",
        "width": 1440,
        "height": 960
      }
    },
    "present-perfect-or-past-simple": {
      "hero": {
        "src": "/images/articles/voca/present-perfect-or-past-simple.jpg",
        "altEn": "A learner drawing a timeline in her notebook with travel photos on the wall",
        "altAr": "متعلّمة ترسم خطًا زمنيًا في دفترها وصور سفر على الحائط",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/present-perfect-or-past-simple-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/present-perfect-or-past-simple-2.jpg",
        "altEn": "A traveller looking at old train tickets on a London platform",
        "altAr": "مسافر ينظر إلى تذاكر قطار قديمة على رصيف في لندن",
        "width": 1440,
        "height": 960
      }
    },
    "prepositions-in-on-at": {
      "hero": {
        "src": "/images/articles/voca/prepositions-in-on-at.jpg",
        "altEn": "A cosy café corner with a cup on the table and a man at a window desk",
        "altAr": "ركن مقهى دافئ فيه فنجان على الطاولة ورجل يجلس عند مكتب بجوار النافذة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/prepositions-in-on-at-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/prepositions-in-on-at-2.jpg",
        "altEn": "A woman waiting at a corner bus stop in Cairo",
        "altAr": "سيدة تنتظر عند محطة حافلات على ناصية شارع في القاهرة",
        "width": 1440,
        "height": 960
      }
    },
    "phrasal-verbs-everyday": {
      "hero": {
        "src": "/images/articles/voca/phrasal-verbs-everyday.jpg",
        "altEn": "A young man picking up his jacket and turning off the lights as he leaves home",
        "altAr": "شاب يلتقط سترته ويطفئ الأنوار وهو يغادر البيت صباحًا",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/phrasal-verbs-everyday-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/phrasal-verbs-everyday-2.jpg",
        "altEn": "Two friends working out together in a Dubai gym",
        "altAr": "صديقان يتمرنان معًا في صالة رياضية في دبي",
        "width": 1440,
        "height": 960
      }
    },
    "articles-a-an-the": {
      "hero": {
        "src": "/images/articles/voca/articles-a-an-the.jpg",
        "altEn": "A fruit cart in a Cairo market with an apple, an orange and bananas",
        "altAr": "عربة فاكهة في سوق بالقاهرة عليها تفاحة وبرتقالة وموز",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/articles-a-an-the-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/articles-a-an-the-2.jpg",
        "altEn": "A student picking one book from a library shelf",
        "altAr": "طالب يختار كتابًا واحدًا من رف مكتبة",
        "width": 1440,
        "height": 960
      }
    },
    "ielts-speaking-tips": {
      "hero": {
        "src": "/images/articles/voca/ielts-speaking-tips.jpg",
        "altEn": "A candidate rehearsing quietly before her IELTS speaking test",
        "altAr": "متقدّمة تراجع إجاباتها بهدوء قبل اختبار المحادثة في الآيلتس",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/ielts-speaking-tips-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/ielts-speaking-tips-2.jpg",
        "altEn": "Two friends practising a timed speaking task at home",
        "altAr": "صديقان يتدربان على المحادثة مع ضبط الوقت في البيت",
        "width": 1440,
        "height": 960
      }
    },
    "ielts-writing-task-2": {
      "hero": {
        "src": "/images/articles/voca/ielts-writing-task-2.jpg",
        "altEn": "A student writing an essay by hand under a desk lamp at night",
        "altAr": "طالب يكتب مقالًا بخط يده تحت ضوء مصباح المكتب ليلًا",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/ielts-writing-task-2-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/ielts-writing-task-2-2.jpg",
        "altEn": "Hands planning an essay outline on paper",
        "altAr": "يدان تخططان لهيكل مقال على الورق",
        "width": 1440,
        "height": 960
      }
    },
    "small-talk-in-english": {
      "hero": {
        "src": "/images/articles/voca/small-talk-in-english.jpg",
        "altEn": "Two people chatting while waiting in a London café queue",
        "altAr": "شخصان يتبادلان الحديث أثناء الانتظار في طابور مقهى بلندن",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/small-talk-in-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/small-talk-in-english-2.jpg",
        "altEn": "Colleagues chatting by the coffee machine in an office kitchen",
        "altAr": "زملاء يتحدثون بجوار ماكينة القهوة في مطبخ المكتب",
        "width": 1440,
        "height": 960
      }
    },
    "phone-calls-in-english": {
      "hero": {
        "src": "/images/articles/voca/phone-calls-in-english.jpg",
        "altEn": "A young man on a work call with a headset, taking notes",
        "altAr": "شاب في مكالمة عمل بسماعة رأس يدوّن ملاحظات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/phone-calls-in-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/phone-calls-in-english-2.jpg",
        "altEn": "A woman on a video call on her balcony at sunset",
        "altAr": "سيدة في مكالمة فيديو على شرفتها وقت الغروب",
        "width": 1440,
        "height": 960
      }
    },
    "english-tenses-map": {
      "hero": {
        "src": "/images/articles/voca/english-tenses-map.jpg",
        "altEn": "A teacher pointing at a timeline drawn on a whiteboard",
        "altAr": "معلّمة تشير إلى خط زمني مرسوم على السبورة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-tenses-map-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-tenses-map-2.jpg",
        "altEn": "Coloured sticky notes arranged in rows on a study desk",
        "altAr": "أوراق لاصقة ملونة مرتبة في صفوف على مكتب مذاكرة",
        "width": 1440,
        "height": 960
      }
    },
    "how-to-think-in-english": {
      "hero": {
        "src": "/images/articles/voca/how-to-think-in-english.jpg",
        "altEn": "A young man walking through an autumn park, thinking",
        "altAr": "شاب يمشي في حديقة خريفية وهو يفكّر",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/how-to-think-in-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/how-to-think-in-english-2.jpg",
        "altEn": "A woman talking to herself while cooking",
        "altAr": "سيدة تكلّم نفسها وهي تطبخ",
        "width": 1440,
        "height": 960
      }
    },
    "remember-new-english-words": {
      "hero": {
        "src": "/images/articles/voca/remember-new-english-words.jpg",
        "altEn": "A commuter reviewing word cards on the Cairo metro",
        "altAr": "راكب يراجع بطاقات الكلمات في مترو القاهرة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/remember-new-english-words-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/remember-new-english-words-2.jpg",
        "altEn": "Hand-made word cards sorted into small piles beside a calendar",
        "altAr": "بطاقات كلمات مكتوبة باليد مرتبة في مجموعات صغيرة بجوار تقويم",
        "width": 1440,
        "height": 960
      }
    },
    "english-podcasts-listening": {
      "hero": {
        "src": "/images/articles/voca/english-podcasts-listening.jpg",
        "altEn": "A woman listening to a podcast while jogging on the corniche",
        "altAr": "سيدة تستمع إلى بودكاست أثناء الجري على الكورنيش",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-podcasts-listening-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-podcasts-listening-2.jpg",
        "altEn": "A student listening on headphones with a notebook open",
        "altAr": "طالبة تستمع بسماعات الرأس ودفترها مفتوح",
        "width": 1440,
        "height": 960
      }
    },
    "help-your-child-learn-english": {
      "hero": {
        "src": "/images/articles/voca/help-your-child-learn-english.jpg",
        "altEn": "A mother reading a picture book with her daughter",
        "altAr": "أم تقرأ كتابًا مصورًا مع ابنتها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/help-your-child-learn-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/help-your-child-learn-english-2.jpg",
        "altEn": "A father and son naming fruits together in the kitchen",
        "altAr": "أب وابنه يسمّيان الفواكه معًا في المطبخ",
        "width": 1440,
        "height": 960
      }
    },
    "english-cv-and-cover-letter": {
      "hero": {
        "src": "/images/articles/voca/english-cv-and-cover-letter.jpg",
        "altEn": "A young woman editing a printed CV at a co-working space",
        "altAr": "شابة تراجع سيرتها الذاتية المطبوعة في مساحة عمل مشتركة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-cv-and-cover-letter-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-cv-and-cover-letter-2.jpg",
        "altEn": "A candidate handing in his application at an office reception",
        "altAr": "متقدّم يسلّم ملفه في استقبال إحدى الشركات",
        "width": 1440,
        "height": 960
      }
    },
    "english-at-the-doctor": {
      "hero": {
        "src": "/images/articles/voca/english-at-the-doctor.jpg",
        "altEn": "A patient explaining his symptoms to a doctor",
        "altAr": "مريض يشرح أعراضه للطبيب",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-at-the-doctor-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-at-the-doctor-2.jpg",
        "altEn": "A pharmacist explaining a medicine to a customer",
        "altAr": "صيدلانية تشرح الدواء لزبونة",
        "width": 1440,
        "height": 960
      }
    },
    "cefr-levels-explained": {
      "hero": {
        "src": "/images/articles/voca/cefr-levels-explained.jpg",
        "altEn": "A winding set of stone steps in a sunlit garden, a person climbing, sense of progress",
        "altAr": "صورة توضيحية لمقال: مستويات CEFR من A1 إلى C2: أين أنتم وماذا يعني ذلك",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/cefr-levels-explained-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/cefr-levels-explained-2.jpg",
        "altEn": "A row of stone steps leading up in a sunny garden, no people, soft light",
        "altAr": "صورة توضيحية لمقال: مستويات CEFR من A1 إلى C2: أين أنتم وماذا يعني ذلك",
        "width": 1440,
        "height": 960
      }
    },
    "collocations-natural-english": {
      "hero": {
        "src": "/images/articles/voca/collocations-natural-english.jpg",
        "altEn": "A tray with a cup of tea and a plate of toast on a breakfast table, window light, close-up",
        "altAr": "صورة توضيحية لمقال: الكلمات التي تأتي معًا Collocations: سر الإنجليزية الطبيعية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/collocations-natural-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/collocations-natural-english-2.jpg",
        "altEn": "Sticky notes with word pairs stuck on a kitchen wall, shallow focus",
        "altAr": "صورة توضيحية لمقال: الكلمات التي تأتي معًا Collocations: سر الإنجليزية الطبيعية",
        "width": 1440,
        "height": 960
      }
    },
    "common-grammar-mistakes-arabic-speakers": {
      "hero": {
        "src": "/images/articles/voca/common-grammar-mistakes-arabic-speakers.jpg",
        "altEn": "A teacher gently correcting a student notebook with a pencil at a desk, supportive mood",
        "altAr": "صورة توضيحية لمقال: أخطاء القواعد الشائعة عند المتعلمين العرب وكيف تتخلصون منها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/common-grammar-mistakes-arabic-speakers-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/common-grammar-mistakes-arabic-speakers-2.jpg",
        "altEn": "A notebook with a pencil and an eraser on a desk, corrections in pencil, soft light",
        "altAr": "صورة توضيحية لمقال: أخطاء القواعد الشائعة عند المتعلمين العرب وكيف تتخلصون منها",
        "width": 1440,
        "height": 960
      }
    },
    "comparatives-and-superlatives": {
      "hero": {
        "src": "/images/articles/voca/comparatives-and-superlatives.jpg",
        "altEn": "Three differently sized coffee cups lined up on a cafe counter, a hand reaching for the biggest",
        "altAr": "صورة توضيحية لمقال: المقارنة في الإنجليزية: bigger وmore expensive وthe best",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/comparatives-and-superlatives-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/comparatives-and-superlatives-2.jpg",
        "altEn": "Three wooden boxes of increasing size on a table, soft daylight",
        "altAr": "صورة توضيحية لمقال: المقارنة في الإنجليزية: bigger وmore expensive وthe best",
        "width": 1440,
        "height": 960
      }
    },
    "countable-and-uncountable-nouns": {
      "hero": {
        "src": "/images/articles/voca/countable-and-uncountable-nouns.jpg",
        "altEn": "A grocery shopper choosing apples and rice at a bright supermarket aisle",
        "altAr": "صورة توضيحية لمقال: الأسماء المعدودة وغير المعدودة: لماذا لا نقول informations",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/countable-and-uncountable-nouns-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/countable-and-uncountable-nouns-2.jpg",
        "altEn": "A table with a bowl of rice and a few apples in a row, top-down view",
        "altAr": "صورة توضيحية لمقال: الأسماء المعدودة وغير المعدودة: لماذا لا نقول informations",
        "width": 1440,
        "height": 960
      }
    },
    "duolingo-english-test-guide": {
      "hero": {
        "src": "/images/articles/voca/duolingo-english-test-guide.jpg",
        "altEn": "A student taking an online test on a laptop at home with a webcam, calm focus, desk lamp",
        "altAr": "صورة توضيحية لمقال: اختبار Duolingo English Test: ما هو وكيف تستعدون له؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/duolingo-english-test-guide-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/duolingo-english-test-guide-2.jpg",
        "altEn": "A phone and laptop side by side on a desk with a timer, headphones, pen, soft light",
        "altAr": "صورة توضيحية لمقال: اختبار Duolingo English Test: ما هو وكيف تستعدون له؟",
        "width": 1440,
        "height": 960
      }
    },
    "english-at-the-airport": {
      "hero": {
        "src": "/images/articles/voca/english-at-the-airport.jpg",
        "altEn": "A traveller at an airport check-in desk handing a passport to a smiling agent, bright terminal",
        "altAr": "صورة توضيحية لمقال: الإنجليزية في المطار: من الحجز حتى الخروج بعد الجمارك",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-at-the-airport-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-at-the-airport-2.jpg",
        "altEn": "A passport and boarding pass on a suitcase at an airport terminal, shallow focus",
        "altAr": "صورة توضيحية لمقال: الإنجليزية في المطار: من الحجز حتى الخروج بعد الجمارك",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-customer-service": {
      "hero": {
        "src": "/images/articles/voca/english-for-customer-service.jpg",
        "altEn": "A customer service agent with a headset speaking calmly at a modern call centre desk",
        "altAr": "صورة توضيحية لمقال: الإنجليزية لخدمة العملاء ووظائف الكول سنتر",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-customer-service-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-customer-service-2.jpg",
        "altEn": "Close-up of a headset on a desk beside a notepad with hand-written phrases",
        "altAr": "صورة توضيحية لمقال: الإنجليزية لخدمة العملاء ووظائف الكول سنتر",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-freelancers": {
      "hero": {
        "src": "/images/articles/voca/english-for-freelancers.jpg",
        "altEn": "A freelancer working from a cafe in Cairo with a laptop on a video call, headset on, smiling",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للعمل الحر: العروض والرسائل والمكالمات مع العملاء الأجانب",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-freelancers-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-freelancers-2.jpg",
        "altEn": "A tidy home desk with a laptop, notebook and plant, morning light",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للعمل الحر: العروض والرسائل والمكالمات مع العملاء الأجانب",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-hotels-and-hospitality": {
      "hero": {
        "src": "/images/articles/voca/english-for-hotels-and-hospitality.jpg",
        "altEn": "A hotel receptionist welcoming a guest at a bright hotel lobby desk, smiling",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للعاملين في الفنادق والضيافة: عبارات الاستقبال والخدمة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-hotels-and-hospitality-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-hotels-and-hospitality-2.jpg",
        "altEn": "A hotel reception bell and key cards on a marble counter, warm light",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للعاملين في الفنادق والضيافة: عبارات الاستقبال والخدمة",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-it-and-programmers": {
      "hero": {
        "src": "/images/articles/voca/english-for-it-and-programmers.jpg",
        "altEn": "Two software developers discussing code on a monitor in a modern Cairo office, relaxed",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للمبرمجين وأصحاب مجال التقنية: ما تحتاجونه فعلًا",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-it-and-programmers-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-it-and-programmers-2.jpg",
        "altEn": "A laptop with code on screen next to a coffee mug on a tidy desk, evening light",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للمبرمجين وأصحاب مجال التقنية: ما تحتاجونه فعلًا",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-medical-students": {
      "hero": {
        "src": "/images/articles/voca/english-for-medical-students.jpg",
        "altEn": "Medical students in white coats discussing a case on a hospital corridor, textbooks in hand",
        "altAr": "صورة توضيحية لمقال: الإنجليزية لطلاب الطب والتمريض: المصطلحات وعرض الحالات وقراءة الأبحاث",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-medical-students-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-medical-students-2.jpg",
        "altEn": "A stethoscope resting on an open textbook with a pen, soft light",
        "altAr": "صورة توضيحية لمقال: الإنجليزية لطلاب الطب والتمريض: المصطلحات وعرض الحالات وقراءة الأبحاث",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-university-study-abroad": {
      "hero": {
        "src": "/images/articles/voca/english-for-university-study-abroad.jpg",
        "altEn": "International students walking across a leafy British university campus with backpacks, chatting",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للدراسة في الخارج: ما تحتاجونه قبل أن تسافروا",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-university-study-abroad-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-university-study-abroad-2.jpg",
        "altEn": "A stack of university books and a lanyard on a library table, daylight",
        "altAr": "صورة توضيحية لمقال: الإنجليزية للدراسة في الخارج: ما تحتاجونه قبل أن تسافروا",
        "width": 1440,
        "height": 960
      }
    },
    "english-idioms-everyday": {
      "hero": {
        "src": "/images/articles/voca/english-idioms-everyday.jpg",
        "altEn": "Colleagues laughing together over coffee in a modern office kitchen, relaxed conversation",
        "altAr": "صورة توضيحية لمقال: تعابير إنجليزية يومية تستحق أن تعرفوها، وكيف تستخدمونها بأمان",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-idioms-everyday-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-idioms-everyday-2.jpg",
        "altEn": "A notebook with colourful hand-drawn doodles next to a coffee mug, top-down view",
        "altAr": "صورة توضيحية لمقال: تعابير إنجليزية يومية تستحق أن تعرفوها، وكيف تستخدمونها بأمان",
        "width": 1440,
        "height": 960
      }
    },
    "english-in-restaurants-and-shopping": {
      "hero": {
        "src": "/images/articles/voca/english-in-restaurants-and-shopping.jpg",
        "altEn": "A waiter taking an order from a couple at a cosy London restaurant table",
        "altAr": "صورة توضيحية لمقال: الإنجليزية في المطاعم والتسوق: عبارات تحتاجونها في السفر",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-in-restaurants-and-shopping-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-in-restaurants-and-shopping-2.jpg",
        "altEn": "A restaurant table set for two with a menu card and candle, warm light",
        "altAr": "صورة توضيحية لمقال: الإنجليزية في المطاعم والتسوق: عبارات تحتاجونها في السفر",
        "width": 1440,
        "height": 960
      }
    },
    "english-numbers-dates-prices": {
      "hero": {
        "src": "/images/articles/voca/english-numbers-dates-prices.jpg",
        "altEn": "A shopper paying at a market stall in London, handing over cash, stallholder smiling, colourful fruit",
        "altAr": "صورة توضيحية لمقال: الأرقام والتواريخ والسنوات والأسعار بالإنجليزية: كيف تقولونها بشكل صحيح",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-numbers-dates-prices-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-numbers-dates-prices-2.jpg",
        "altEn": "Close-up of a wall calendar and a receipt on a desk with a pen, daylight",
        "altAr": "صورة توضيحية لمقال: الأرقام والتواريخ والسنوات والأسعار بالإنجليزية: كيف تقولونها بشكل صحيح",
        "width": 1440,
        "height": 960
      }
    },
    "english-presentation-skills": {
      "hero": {
        "src": "/images/articles/voca/english-presentation-skills.jpg",
        "altEn": "A confident speaker presenting to a small audience in a bright conference room, gesturing at a screen",
        "altAr": "صورة توضيحية لمقال: كيف تقدّمون عرضًا تقديميًا بالإنجليزية بثقة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-presentation-skills-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-presentation-skills-2.jpg",
        "altEn": "A laptop on a podium with a clicker and a glass of water, empty seats behind, soft light",
        "altAr": "صورة توضيحية لمقال: كيف تقدّمون عرضًا تقديميًا بالإنجليزية بثقة",
        "width": 1440,
        "height": 960
      }
    },
    "english-question-forms": {
      "hero": {
        "src": "/images/articles/voca/english-question-forms.jpg",
        "altEn": "A traveller asking a station employee for help at a bright London train station, friendly exchange",
        "altAr": "صورة توضيحية لمقال: كيف تكوّنون الأسئلة بالإنجليزية بشكل صحيح",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-question-forms-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-question-forms-2.jpg",
        "altEn": "A student holding a small stack of index cards with question prompts, hand-written, shallow depth of field",
        "altAr": "صورة توضيحية لمقال: كيف تكوّنون الأسئلة بالإنجليزية بشكل صحيح",
        "width": 1440,
        "height": 960
      }
    },
    "formal-or-informal-english": {
      "hero": {
        "src": "/images/articles/voca/formal-or-informal-english.jpg",
        "altEn": "A man in a suit and a man in casual clothes shaking hands outside an office building",
        "altAr": "صورة توضيحية لمقال: الإنجليزية الرسمية وغير الرسمية: كيف تختارون النبرة المناسبة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/formal-or-informal-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/formal-or-informal-english-2.jpg",
        "altEn": "A tie and a casual cap placed side by side on a wooden table",
        "altAr": "صورة توضيحية لمقال: الإنجليزية الرسمية وغير الرسمية: كيف تختارون النبرة المناسبة",
        "width": 1440,
        "height": 960
      }
    },
    "gerund-or-infinitive": {
      "hero": {
        "src": "/images/articles/voca/gerund-or-infinitive.jpg",
        "altEn": "A young man studying English on a balcony in Alexandria with the sea behind him, notebook and headphones",
        "altAr": "صورة توضيحية لمقال: enjoy doing أم want to do؟ متى نستخدم ing ومتى نستخدم to",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/gerund-or-infinitive-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/gerund-or-infinitive-2.jpg",
        "altEn": "Open grammar book with coloured sticky tabs and a highlighter on a desk, soft daylight",
        "altAr": "صورة توضيحية لمقال: enjoy doing أم want to do؟ متى نستخدم ing ومتى نستخدم to",
        "width": 1440,
        "height": 960
      }
    },
    "graded-readers-reading-english": {
      "hero": {
        "src": "/images/articles/voca/graded-readers-reading-english.jpg",
        "altEn": "A young woman reading a paperback on a sofa in a sunlit Cairo living room, relaxed",
        "altAr": "صورة توضيحية لمقال: القراءة بالإنجليزية مع القصص المتدرجة: ماذا تقرؤون في كل مستوى؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/graded-readers-reading-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/graded-readers-reading-english-2.jpg",
        "altEn": "A neat stack of small paperback books with a pair of glasses on top, wooden shelf",
        "altAr": "صورة توضيحية لمقال: القراءة بالإنجليزية مع القصص المتدرجة: ماذا تقرؤون في كل مستوى؟",
        "width": 1440,
        "height": 960
      }
    },
    "if-conditionals-english": {
      "hero": {
        "src": "/images/articles/voca/if-conditionals-english.jpg",
        "altEn": "A young woman by a rainy window with a notebook, thoughtful, umbrella leaning on the wall, cosy flat in Manchester",
        "altAr": "صورة توضيحية لمقال: جمل الشرط في الإنجليزية: الأولى والثانية والثالثة بدون خوف",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/if-conditionals-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/if-conditionals-english-2.jpg",
        "altEn": "A notebook page with arrows and diagrams drawn in pencil next to a cup of tea, top-down view",
        "altAr": "صورة توضيحية لمقال: جمل الشرط في الإنجليزية: الأولى والثانية والثالثة بدون خوف",
        "width": 1440,
        "height": 960
      }
    },
    "intermediate-plateau-english": {
      "hero": {
        "src": "/images/articles/voca/intermediate-plateau-english.jpg",
        "altEn": "A hiker pausing on a long flat trail in the Lake District with a mountain ahead, determined",
        "altAr": "صورة توضيحية لمقال: لماذا توقف تقدمي في الإنجليزية؟ وكيف تتجاوزون مرحلة الجمود",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/intermediate-plateau-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/intermediate-plateau-english-2.jpg",
        "altEn": "A long straight path across green hills toward a distant mountain, no people",
        "altAr": "صورة توضيحية لمقال: لماذا توقف تقدمي في الإنجليزية؟ وكيف تتجاوزون مرحلة الجمود",
        "width": 1440,
        "height": 960
      }
    },
    "linking-words-and-connectors": {
      "hero": {
        "src": "/images/articles/voca/linking-words-and-connectors.jpg",
        "altEn": "A pedestrian bridge connecting two riverbanks in London at sunset, a few walkers",
        "altAr": "صورة توضيحية لمقال: كلمات الربط في الإنجليزية: however وbecause وalthough وكيف تستخدمونها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/linking-words-and-connectors-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/linking-words-and-connectors-2.jpg",
        "altEn": "A rope bridge detail linking two wooden posts, soft daylight",
        "altAr": "صورة توضيحية لمقال: كلمات الربط في الإنجليزية: however وbecause وalthough وكيف تستخدمونها",
        "width": 1440,
        "height": 960
      }
    },
    "mistake-notebook-english": {
      "hero": {
        "src": "/images/articles/voca/mistake-notebook-english.jpg",
        "altEn": "A student writing in a notebook with corrected sentences, a red pen and a cup of tea, desk at home",
        "altAr": "صورة توضيحية لمقال: دفتر الأخطاء: أسرع طريقة لتتعلموا من أخطائكم في الإنجليزية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/mistake-notebook-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/mistake-notebook-english-2.jpg",
        "altEn": "A notebook with a list in pencil, a red pen and a mug of tea, top-down view",
        "altAr": "صورة توضيحية لمقال: دفتر الأخطاء: أسرع طريقة لتتعلموا من أخطائكم في الإنجليزية",
        "width": 1440,
        "height": 960
      }
    },
    "modal-verbs-can-could-should-must": {
      "hero": {
        "src": "/images/articles/voca/modal-verbs-can-could-should-must.jpg",
        "altEn": "Two friends at a London cafe table, one politely asking a question while the other nods, laptop and notebook between them",
        "altAr": "صورة توضيحية لمقال: الأفعال الناقصة في الإنجليزية: can وcould وshould وmust ومعانيها الحقيقية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/modal-verbs-can-could-should-must-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/modal-verbs-can-could-should-must-2.jpg",
        "altEn": "Hands arranging small wooden blocks on a desk next to an open grammar notebook, soft window light",
        "altAr": "صورة توضيحية لمقال: الأفعال الناقصة في الإنجليزية: can وcould وshould وmust ومعانيها الحقيقية",
        "width": 1440,
        "height": 960
      }
    },
    "oet-english-for-healthcare-professionals": {
      "hero": {
        "src": "/images/articles/voca/oet-english-for-healthcare-professionals.jpg",
        "altEn": "A nurse talking kindly with an elderly patient at a hospital bedside, bright ward",
        "altAr": "صورة توضيحية لمقال: اختبار OET للأطباء والممرضين: ما هو وكيف تستعدون",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/oet-english-for-healthcare-professionals-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/oet-english-for-healthcare-professionals-2.jpg",
        "altEn": "A stethoscope and a clipboard on a hospital desk, soft light",
        "altAr": "صورة توضيحية لمقال: اختبار OET للأطباء والممرضين: ما هو وكيف تستعدون",
        "width": 1440,
        "height": 960
      }
    },
    "overcome-fear-of-speaking-english": {
      "hero": {
        "src": "/images/articles/voca/overcome-fear-of-speaking-english.jpg",
        "altEn": "A shy student taking a breath before speaking in a small friendly class, encouraging classmates",
        "altAr": "صورة توضيحية لمقال: الخوف من الكلام بالإنجليزية: لماذا يحدث وكيف تتغلبون عليه",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/overcome-fear-of-speaking-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/overcome-fear-of-speaking-english-2.jpg",
        "altEn": "A microphone on a small stage in an empty bright classroom, soft light",
        "altAr": "صورة توضيحية لمقال: الخوف من الكلام بالإنجليزية: لماذا يحدث وكيف تتغلبون عليه",
        "width": 1440,
        "height": 960
      }
    },
    "passive-voice-english": {
      "hero": {
        "src": "/images/articles/voca/passive-voice-english.jpg",
        "altEn": "A tour guide showing a group of visitors a historic stone building in Edinburgh, people looking up",
        "altAr": "صورة توضيحية لمقال: المبني للمجهول في الإنجليزية: متى ولماذا نستخدمه؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/passive-voice-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/passive-voice-english-2.jpg",
        "altEn": "Close-up of a pencil underlining sentences in a printed English article on a wooden table",
        "altAr": "صورة توضيحية لمقال: المبني للمجهول في الإنجليزية: متى ولماذا نستخدمه؟",
        "width": 1440,
        "height": 960
      }
    },
    "present-simple-or-present-continuous": {
      "hero": {
        "src": "/images/articles/voca/present-simple-or-present-continuous.jpg",
        "altEn": "A busy morning street scene with commuters walking, a cyclist and a coffee kiosk, London",
        "altAr": "صورة توضيحية لمقال: المضارع البسيط أم المستمر: متى نستخدم كل واحد؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/present-simple-or-present-continuous-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/present-simple-or-present-continuous-2.jpg",
        "altEn": "A wall clock and a cup of tea on a kitchen counter, morning light",
        "altAr": "صورة توضيحية لمقال: المضارع البسيط أم المستمر: متى نستخدم كل واحد؟",
        "width": 1440,
        "height": 960
      }
    },
    "pte-academic-guide": {
      "hero": {
        "src": "/images/articles/voca/pte-academic-guide.jpg",
        "altEn": "A student wearing headphones taking a computer-based test in a quiet exam centre, focused",
        "altAr": "صورة توضيحية لمقال: اختبار PTE Academic: ما هو وكيف تستعدون له",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/pte-academic-guide-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/pte-academic-guide-2.jpg",
        "altEn": "A laptop and headphones on an exam desk with a timer, soft light",
        "altAr": "صورة توضيحية لمقال: اختبار PTE Academic: ما هو وكيف تستعدون له",
        "width": 1440,
        "height": 960
      }
    },
    "relative-clauses-who-which-that": {
      "hero": {
        "src": "/images/articles/voca/relative-clauses-who-which-that.jpg",
        "altEn": "A teacher at a whiteboard explaining to a small adult class, hands gesturing, no readable writing",
        "altAr": "صورة توضيحية لمقال: جمل الوصل who وwhich وthat: كيف تربطون الجمل مثل الناطقين",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/relative-clauses-who-which-that-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/relative-clauses-who-which-that-2.jpg",
        "altEn": "A notebook with hand-drawn arrows connecting sentence parts and a pencil, top-down",
        "altAr": "صورة توضيحية لمقال: جمل الوصل who وwhich وthat: كيف تربطون الجمل مثل الناطقين",
        "width": 1440,
        "height": 960
      }
    },
    "reported-speech-english": {
      "hero": {
        "src": "/images/articles/voca/reported-speech-english.jpg",
        "altEn": "Two friends chatting on a park bench, one retelling a story with animated gestures, autumn day",
        "altAr": "صورة توضيحية لمقال: الكلام المنقول Reported Speech: كيف تنقلون ما قاله الآخرون",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/reported-speech-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/reported-speech-english-2.jpg",
        "altEn": "Two coffee cups facing each other across a cafe table, a notebook between them",
        "altAr": "صورة توضيحية لمقال: الكلام المنقول Reported Speech: كيف تنقلون ما قاله الآخرون",
        "width": 1440,
        "height": 960
      }
    },
    "shadowing-technique-speaking": {
      "hero": {
        "src": "/images/articles/voca/shadowing-technique-speaking.jpg",
        "altEn": "A young woman walking outdoors with earbuds, speaking softly, practising, Alexandria seafront",
        "altAr": "صورة توضيحية لمقال: تقنية Shadowing: تحدثوا الإنجليزية بتقليد الناطقين خطوة بخطوة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/shadowing-technique-speaking-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/shadowing-technique-speaking-2.jpg",
        "altEn": "Earbuds and a phone on a table beside a notebook, soft light",
        "altAr": "صورة توضيحية لمقال: تقنية Shadowing: تحدثوا الإنجليزية بتقليد الناطقين خطوة بخطوة",
        "width": 1440,
        "height": 960
      }
    },
    "silent-letters-and-spelling": {
      "hero": {
        "src": "/images/articles/voca/silent-letters-and-spelling.jpg",
        "altEn": "A child and a parent reading a picture book together at a kitchen table, curious faces",
        "altAr": "صورة توضيحية لمقال: لماذا يبدو الإملاء الإنجليزي غريبًا؟ الحروف الصامتة وعادات تساعدكم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/silent-letters-and-spelling-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/silent-letters-and-spelling-2.jpg",
        "altEn": "Scrabble-like wooden letter tiles spread on a table, some forming a word, shallow depth of field",
        "altAr": "صورة توضيحية لمقال: لماذا يبدو الإملاء الإنجليزي غريبًا؟ الحروف الصامتة وعادات تساعدكم",
        "width": 1440,
        "height": 960
      }
    },
    "toefl-ibt-preparation-plan": {
      "hero": {
        "src": "/images/articles/voca/toefl-ibt-preparation-plan.jpg",
        "altEn": "A student studying at a library desk with a laptop and a planner, late afternoon light",
        "altAr": "صورة توضيحية لمقال: التحضير لاختبار TOEFL iBT: خطة تناسب المتعلم العربي",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/toefl-ibt-preparation-plan-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/toefl-ibt-preparation-plan-2.jpg",
        "altEn": "A weekly planner open on a desk with a pen and a laptop, top-down view",
        "altAr": "صورة توضيحية لمقال: التحضير لاختبار TOEFL iBT: خطة تناسب المتعلم العربي",
        "width": 1440,
        "height": 960
      }
    },
    "word-stress-and-intonation": {
      "hero": {
        "src": "/images/articles/voca/word-stress-and-intonation.jpg",
        "altEn": "A teacher and an adult learner practising speaking face to face in a bright classroom, expressive gestures",
        "altAr": "صورة توضيحية لمقال: النبر والتنغيم في الإنجليزية: لماذا لا يفهمنا الناس أحيانًا رغم صحة الكلمات؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/word-stress-and-intonation-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/word-stress-and-intonation-2.jpg",
        "altEn": "Headphones resting on an open notebook beside a laptop showing an audio waveform",
        "altAr": "صورة توضيحية لمقال: النبر والتنغيم في الإنجليزية: لماذا لا يفهمنا الناس أحيانًا رغم صحة الكلمات؟",
        "width": 1440,
        "height": 960
      }
    },
    "adjective-preposition-combinations": {
      "hero": {
        "src": "/images/articles/voca/adjective-preposition-combinations.jpg",
        "altEn": "An open sketchbook with pencils beside a window overlooking the ancient stone steps of Amman's citadel hill",
        "altAr": "صورة توضيحية لمقال: الصفات مع حروف الجر: interested in وafraid of وgood at وغيرها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/adjective-preposition-combinations-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/adjective-preposition-combinations-2.jpg",
        "altEn": "A hiker seen from behind standing at a misty cliff edge looking over the sea",
        "altAr": "صورة توضيحية لمقال: الصفات مع حروف الجر: interested in وafraid of وgood at وغيرها",
        "width": 1440,
        "height": 960
      }
    },
    "adverbs-in-english-position-and-use": {
      "hero": {
        "src": "/images/articles/voca/adverbs-in-english-position-and-use.jpg",
        "altEn": "A cyclist far away riding quickly along a green country lane lined with hedgerows",
        "altAr": "صورة توضيحية لمقال: الظروف في الإنجليزية: أين نضع always وquickly وvery؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/adverbs-in-english-position-and-use-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/adverbs-in-english-position-and-use-2.jpg",
        "altEn": "A slow ceiling fan turning above a quiet old Cairo cafe with empty brass-topped tables",
        "altAr": "صورة توضيحية لمقال: الظروف في الإنجليزية: أين نضع always وquickly وvery؟",
        "width": 1440,
        "height": 960
      }
    },
    "causative-have-get-something-done": {
      "hero": {
        "src": "/images/articles/voca/causative-have-get-something-done.jpg",
        "altEn": "A barber's chair, scissors and comb in an empty traditional barbershop in warm light",
        "altAr": "صورة توضيحية لمقال: have something done وget something done: عندما يفعل غيرنا الشيء لنا",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/causative-have-get-something-done-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/causative-have-get-something-done-2.jpg",
        "altEn": "A car mechanic's bay with a raised car on a lift and tools on the wall, no faces visible",
        "altAr": "صورة توضيحية لمقال: have something done وget something done: عندما يفعل غيرنا الشيء لنا",
        "width": 1440,
        "height": 960
      }
    },
    "connected-speech-linking-english": {
      "hero": {
        "src": "/images/articles/voca/connected-speech-linking-english.jpg",
        "altEn": "Passersby blurred in motion crossing a busy glass walkway in a Dubai business district",
        "altAr": "صورة توضيحية لمقال: الكلام المتصل في الإنجليزية: لماذا لا نفهم الناطقين بها؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/connected-speech-linking-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/connected-speech-linking-english-2.jpg",
        "altEn": "A river flowing smoothly through linked stone arches of a long viaduct in autumn light",
        "altAr": "صورة توضيحية لمقال: الكلام المتصل في الإنجليزية: لماذا لا نفهم الناطقين بها؟",
        "width": 1440,
        "height": 960
      }
    },
    "connected-speech-listening-english": {
      "hero": {
        "src": "/images/articles/voca/connected-speech-listening-english.jpg",
        "altEn": "Sound waves visualized on a laptop audio editor beside studio headphones on a dark desk",
        "altAr": "صورة توضيحية لمقال: لماذا لا نفهم الإنجليزية السريعة؟ الكلام المتصل وgonna وwanna",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/connected-speech-listening-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/connected-speech-listening-english-2.jpg",
        "altEn": "Two people at a distance chatting quickly over coffee in a busy mall food court, backs mostly turned",
        "altAr": "صورة توضيحية لمقال: لماذا لا نفهم الإنجليزية السريعة؟ الكلام المتصل وgonna وwanna",
        "width": 1440,
        "height": 960
      }
    },
    "determiners-this-that-each-every-all": {
      "hero": {
        "src": "/images/articles/voca/determiners-this-that-each-every-all.jpg",
        "altEn": "Rows of colorful ceramic plates stacked in a Fez pottery shop, one plate held in front, hands only",
        "altAr": "صورة توضيحية لمقال: المحددات في الإنجليزية: this وthat وeach وevery وall وboth",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/determiners-this-that-each-every-all-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/determiners-this-that-each-every-all-2.jpg",
        "altEn": "Rows of identical bicycles parked at a city bike rack, one bike standing slightly apart",
        "altAr": "صورة توضيحية لمقال: المحددات في الإنجليزية: this وthat وeach وevery وall وboth",
        "width": 1440,
        "height": 960
      }
    },
    "english-cooking-and-recipes": {
      "hero": {
        "src": "/images/articles/voca/english-cooking-and-recipes.jpg",
        "altEn": "A tagine pot steaming on a wooden counter surrounded by fresh herbs, lemons and spice bowls",
        "altAr": "صورة توضيحية لمقال: الطبخ بالإنجليزية: افهموا الوصفات وتكلموا عن الأكل بسهولة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-cooking-and-recipes-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-cooking-and-recipes-2.jpg",
        "altEn": "A cook's hands chopping vegetables on a worn wooden board in a bright home kitchen, face out of frame",
        "altAr": "صورة توضيحية لمقال: الطبخ بالإنجليزية: افهموا الوصفات وتكلموا عن الأكل بسهولة",
        "width": 1440,
        "height": 960
      }
    },
    "english-directions-and-public-transport": {
      "hero": {
        "src": "/images/articles/voca/english-directions-and-public-transport.jpg",
        "altEn": "A red double-decker bus passing a rain-slick London street corner with motion blur and blurred commuters",
        "altAr": "صورة توضيحية لمقال: الاتجاهات والمواصلات العامة بالإنجليزية: اسألوا وافهموا الجواب",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-directions-and-public-transport-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-directions-and-public-transport-2.jpg",
        "altEn": "A driverless metro train arriving at an elevated station with a long empty platform and city towers behind",
        "altAr": "صورة توضيحية لمقال: الاتجاهات والمواصلات العامة بالإنجليزية: اسألوا وافهموا الجواب",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-banking-and-money": {
      "hero": {
        "src": "/images/articles/voca/english-for-banking-and-money.jpg",
        "altEn": "A stack of coins and a small ceramic piggy bank on a wooden desk beside a closed laptop in soft morning window light",
        "altAr": "صورة توضيحية لمقال: الإنجليزية في البنك: كلمات وجمل لإدارة أموالكم بثقة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-banking-and-money-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-banking-and-money-2.jpg",
        "altEn": "A woman seen from behind walking through a bright modern bank lobby with glass walls and polished marble floors",
        "altAr": "صورة توضيحية لمقال: الإنجليزية في البنك: كلمات وجمل لإدارة أموالكم بثقة",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-project-updates-and-deadlines": {
      "hero": {
        "src": "/images/articles/voca/english-for-project-updates-and-deadlines.jpg",
        "altEn": "A glass meeting room with a whiteboard covered in blank colored sticky notes and an empty conference table at dusk",
        "altAr": "صورة توضيحية لمقال: تحديثات المشاريع والمواعيد النهائية بالإنجليزية: جمل تُظهر احترافكم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-project-updates-and-deadlines-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-project-updates-and-deadlines-2.jpg",
        "altEn": "Two colleagues seen from behind standing at a tall office window reviewing a city skyline during sunset",
        "altAr": "صورة توضيحية لمقال: تحديثات المشاريع والمواعيد النهائية بالإنجليزية: جمل تُظهر احترافكم",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-school-life": {
      "hero": {
        "src": "/images/articles/voca/english-for-school-life.jpg",
        "altEn": "An empty classroom with wooden desks in rows, chairs tucked in and afternoon sun across the floor",
        "altAr": "صورة توضيحية لمقال: الحياة المدرسية بالإنجليزية: مفردات للطلاب وأولياء الأمور",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-school-life-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-school-life-2.jpg",
        "altEn": "A university campus lawn with students far in the distance walking between old stone buildings under palm trees",
        "altAr": "صورة توضيحية لمقال: الحياة المدرسية بالإنجليزية: مفردات للطلاب وأولياء الأمور",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-social-media": {
      "hero": {
        "src": "/images/articles/voca/english-for-social-media.jpg",
        "altEn": "A smartphone lying on a cafe table next to a latte with blurred screen glow and warm background light",
        "altAr": "صورة توضيحية لمقال: الإنجليزية على وسائل التواصل: افهموا المنشورات واكتبوا تعليقات طبيعية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-social-media-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-social-media-2.jpg",
        "altEn": "A group of friends seen from behind sitting on a Cairo rooftop at night holding phones against city lights",
        "altAr": "صورة توضيحية لمقال: الإنجليزية على وسائل التواصل: افهموا المنشورات واكتبوا تعليقات طبيعية",
        "width": 1440,
        "height": 960
      }
    },
    "english-for-sports-and-fitness": {
      "hero": {
        "src": "/images/articles/voca/english-for-sports-and-fitness.jpg",
        "altEn": "Rows of dumbbells on a rack in an empty modern gym with morning light through tall windows",
        "altAr": "صورة توضيحية لمقال: الرياضة واللياقة بالإنجليزية: مفردات النادي والملعب والتعليق",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-for-sports-and-fitness-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-for-sports-and-fitness-2.jpg",
        "altEn": "A lone runner seen from behind jogging along the Nile corniche at sunrise",
        "altAr": "صورة توضيحية لمقال: الرياضة واللياقة بالإنجليزية: مفردات النادي والملعب والتعليق",
        "width": 1440,
        "height": 960
      }
    },
    "english-vowel-sounds-arabic-speakers": {
      "hero": {
        "src": "/images/articles/voca/english-vowel-sounds-arabic-speakers.jpg",
        "altEn": "A small side-view microphone on a stand in a simple recording corner with foam panels on the wall",
        "altAr": "صورة توضيحية لمقال: أصوات الحروف المتحركة في الإنجليزية: ship وsheep وbad وbed",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-vowel-sounds-arabic-speakers-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-vowel-sounds-arabic-speakers-2.jpg",
        "altEn": "A mirror reflecting a speaker's hands raised near the chin as they practice, face out of frame",
        "altAr": "صورة توضيحية لمقال: أصوات الحروف المتحركة في الإنجليزية: ship وsheep وbad وbed",
        "width": 1440,
        "height": 960
      }
    },
    "english-weather-vocabulary": {
      "hero": {
        "src": "/images/articles/voca/english-weather-vocabulary.jpg",
        "altEn": "A black umbrella leaning against a stone wall with rain puddles reflecting grey sky on a cobbled lane",
        "altAr": "صورة توضيحية لمقال: الطقس بالإنجليزية: مفردات وجمل تفتح لكم باب الحديث مع أي شخص",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-weather-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-weather-vocabulary-2.jpg",
        "altEn": "Heat haze rising over a sunlit desert highway with distant dunes and a single car far away",
        "altAr": "صورة توضيحية لمقال: الطقس بالإنجليزية: مفردات وجمل تفتح لكم باب الحديث مع أي شخص",
        "width": 1440,
        "height": 960
      }
    },
    "english-word-order-sentence-structure": {
      "hero": {
        "src": "/images/articles/voca/english-word-order-sentence-structure.jpg",
        "altEn": "Colored wooden letter-free building blocks lined up in a neat row on a pale desk",
        "altAr": "صورة توضيحية لمقال: ترتيب الكلمات في الجملة الإنجليزية: الفاعل ثم الفعل ثم المفعول",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/english-word-order-sentence-structure-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/english-word-order-sentence-structure-2.jpg",
        "altEn": "A train of camels walking in single file across red desert sand in Wadi Rum",
        "altAr": "صورة توضيحية لمقال: ترتيب الكلمات في الجملة الإنجليزية: الفاعل ثم الفعل ثم المفعول",
        "width": 1440,
        "height": 960
      }
    },
    "everyday-technology-vocabulary-english": {
      "hero": {
        "src": "/images/articles/voca/everyday-technology-vocabulary-english.jpg",
        "altEn": "A tangle of charging cables and a wireless router with blinking lights on a tidy home desk",
        "altAr": "صورة توضيحية لمقال: مفردات التقنية اليومية بالإنجليزية: من الهاتف إلى المشاكل التقنية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/everyday-technology-vocabulary-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/everyday-technology-vocabulary-english-2.jpg",
        "altEn": "A person seen from behind fixing a laptop at a sunny Amman cafe table with hills in the background",
        "altAr": "صورة توضيحية لمقال: مفردات التقنية اليومية بالإنجليزية: من الهاتف إلى المشاكل التقنية",
        "width": 1440,
        "height": 960
      }
    },
    "future-forms-will-going-to-present-continuous": {
      "hero": {
        "src": "/images/articles/voca/future-forms-will-going-to-present-continuous.jpg",
        "altEn": "A paper calendar on a kitchen wall with blank squares, a pen and a suitcase waiting by the door",
        "altAr": "صورة توضيحية لمقال: المستقبل في الإنجليزية: will أم going to أم المضارع المستمر؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/future-forms-will-going-to-present-continuous-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/future-forms-will-going-to-present-continuous-2.jpg",
        "altEn": "A person seen from behind looking over a rooftop terrace at the Atlas mountains at sunrise",
        "altAr": "صورة توضيحية لمقال: المستقبل في الإنجليزية: will أم going to أم المضارع المستمر؟",
        "width": 1440,
        "height": 960
      }
    },
    "guess-unknown-words-from-context": {
      "hero": {
        "src": "/images/articles/voca/guess-unknown-words-from-context.jpg",
        "altEn": "A magnifying glass resting on an open paperback with blurred text and a closed dictionary beside it",
        "altAr": "صورة توضيحية لمقال: كيف تخمنون معنى الكلمة الجديدة من السياق دون قاموس",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/guess-unknown-words-from-context-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/guess-unknown-words-from-context-2.jpg",
        "altEn": "A person seen from behind reading on a stone terrace overlooking the Roman theatre in Amman",
        "altAr": "صورة توضيحية لمقال: كيف تخمنون معنى الكلمة الجديدة من السياق دون قاموس",
        "width": 1440,
        "height": 960
      }
    },
    "ielts-writing-task-1-guide": {
      "hero": {
        "src": "/images/articles/voca/ielts-writing-task-1-guide.jpg",
        "altEn": "A desk with a blank graph-paper notepad, ruler, pencil and calculator under a bright lamp",
        "altAr": "صورة توضيحية لمقال: IELTS Writing Task 1: كيف تصفون الرسوم البيانية والجداول؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/ielts-writing-task-1-guide-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/ielts-writing-task-1-guide-2.jpg",
        "altEn": "Students seen from behind sitting in rows in a quiet exam hall with sunlight through high windows",
        "altAr": "صورة توضيحية لمقال: IELTS Writing Task 1: كيف تصفون الرسوم البيانية والجداول؟",
        "width": 1440,
        "height": 960
      }
    },
    "inversion-never-have-i-english": {
      "hero": {
        "src": "/images/articles/voca/inversion-never-have-i-english.jpg",
        "altEn": "A dramatic mountain peak at sunrise with a lone hiking trail disappearing into clouds",
        "altAr": "صورة توضيحية لمقال: الانقلاب في الجملة الإنجليزية: Never have I seen وRarely do we",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/inversion-never-have-i-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/inversion-never-have-i-english-2.jpg",
        "altEn": "A tiny figure far away standing on a vast empty beach under a huge stormy sky",
        "altAr": "صورة توضيحية لمقال: الانقلاب في الجملة الإنجليزية: Never have I seen وRarely do we",
        "width": 1440,
        "height": 960
      }
    },
    "listening-for-gist-and-detail": {
      "hero": {
        "src": "/images/articles/voca/listening-for-gist-and-detail.jpg",
        "altEn": "A vintage radio with glowing dial on a wooden shelf next to a notebook and a pen",
        "altAr": "صورة توضيحية لمقال: الاستماع للفكرة العامة وللتفاصيل: مهارتان تحتاجان إلى تدريب مختلف",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/listening-for-gist-and-detail-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/listening-for-gist-and-detail-2.jpg",
        "altEn": "Someone seen from behind sitting on a Budapest bridge bench wearing headphones facing the river",
        "altAr": "صورة توضيحية لمقال: الاستماع للفكرة العامة وللتفاصيل: مهارتان تحتاجان إلى تدريب مختلف",
        "width": 1440,
        "height": 960
      }
    },
    "much-many-few-little-quantifiers": {
      "hero": {
        "src": "/images/articles/voca/much-many-few-little-quantifiers.jpg",
        "altEn": "A crowded supermarket produce aisle with piles of apples and oranges in baskets and shoppers blurred far away",
        "altAr": "صورة توضيحية لمقال: much وmany وfew وlittle وa lot of: كيف نعبر عن الكمية؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/much-many-few-little-quantifiers-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/much-many-few-little-quantifiers-2.jpg",
        "altEn": "A spice market stall with towering cones of colorful spices and a few small bowls beside them",
        "altAr": "صورة توضيحية لمقال: much وmany وfew وlittle وa lot of: كيف نعبر عن الكمية؟",
        "width": 1440,
        "height": 960
      }
    },
    "p-and-b-sounds-english": {
      "hero": {
        "src": "/images/articles/voca/p-and-b-sounds-english.jpg",
        "altEn": "A lit candle flame flickering beside a sheet of tissue paper held in hands, no faces shown",
        "altAr": "صورة توضيحية لمقال: الفرق بين p وb في الإنجليزية: لماذا تصبح pen كأنها ben؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/p-and-b-sounds-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/p-and-b-sounds-english-2.jpg",
        "altEn": "A blown-up row of colorful balloons tied to a market stall in an old Cairo street",
        "altAr": "صورة توضيحية لمقال: الفرق بين p وb في الإنجليزية: لماذا تصبح pen كأنها ben؟",
        "width": 1440,
        "height": 960
      }
    },
    "past-perfect-and-past-continuous-english": {
      "hero": {
        "src": "/images/articles/voca/past-perfect-and-past-continuous-english.jpg",
        "altEn": "An abandoned old train station platform with overgrown rails and a rusty lamp in misty light",
        "altAr": "صورة توضيحية لمقال: الماضي التام والماضي المستمر: كيف نروي قصة بالإنجليزية؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/past-perfect-and-past-continuous-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/past-perfect-and-past-continuous-english-2.jpg",
        "altEn": "A figure from behind standing at a rain-streaked window looking out at a dark evening street",
        "altAr": "صورة توضيحية لمقال: الماضي التام والماضي المستمر: كيف نروي قصة بالإنجليزية؟",
        "width": 1440,
        "height": 960
      }
    },
    "phrasal-verbs-for-travel": {
      "hero": {
        "src": "/images/articles/voca/phrasal-verbs-for-travel.jpg",
        "altEn": "A packed suitcase standing beside a taxi at a curb with a modern skyline softly blurred behind it",
        "altAr": "صورة توضيحية لمقال: الأفعال المركبة في السفر: check in وset off وجميع ما يلزمكم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/phrasal-verbs-for-travel-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/phrasal-verbs-for-travel-2.jpg",
        "altEn": "A traveler seen from behind walking down a narrow blue-washed alley with a backpack at dawn",
        "altAr": "صورة توضيحية لمقال: الأفعال المركبة في السفر: check in وset off وجميع ما يلزمكم",
        "width": 1440,
        "height": 960
      }
    },
    "phrasal-verbs-for-work": {
      "hero": {
        "src": "/images/articles/voca/phrasal-verbs-for-work.jpg",
        "altEn": "A tidy office desk with a notebook, pen and coffee cup and a monitor with a blurred screen",
        "altAr": "صورة توضيحية لمقال: الأفعال المركبة في العمل: مجموعة تجعل كلامكم أكثر طبيعية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/phrasal-verbs-for-work-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/phrasal-verbs-for-work-2.jpg",
        "altEn": "Colleagues at a distance gathering around a long table in an open plan office, shot from the far end",
        "altAr": "صورة توضيحية لمقال: الأفعال المركبة في العمل: مجموعة تجعل كلامكم أكثر طبيعية",
        "width": 1440,
        "height": 960
      }
    },
    "phrasal-verbs-with-get": {
      "hero": {
        "src": "/images/articles/voca/phrasal-verbs-with-get.jpg",
        "altEn": "A commuter train pulling into a quiet suburban platform at golden hour with a single person waiting far off",
        "altAr": "صورة توضيحية لمقال: الفعل get ومشتقاته: دليل مبسّط لأكثر الأفعال المركبة استخدامًا",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/phrasal-verbs-with-get-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/phrasal-verbs-with-get-2.jpg",
        "altEn": "A tram stop in Budapest with an old yellow tram arriving along the Danube bank at dusk",
        "altAr": "صورة توضيحية لمقال: الفعل get ومشتقاته: دليل مبسّط لأكثر الأفعال المركبة استخدامًا",
        "width": 1440,
        "height": 960
      }
    },
    "prepositions-of-movement-english": {
      "hero": {
        "src": "/images/articles/voca/prepositions-of-movement-english.jpg",
        "altEn": "A stone bridge crossing a river with a footpath winding through a green meadow toward a distant tunnel",
        "altAr": "صورة توضيحية لمقال: حروف جر الحركة: to وinto وthrough وacross وalong بوضوح",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/prepositions-of-movement-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/prepositions-of-movement-english-2.jpg",
        "altEn": "A person far away walking through an arched doorway then along a sunlit courtyard in an old medina",
        "altAr": "صورة توضيحية لمقال: حروف جر الحركة: to وinto وthrough وacross وalong بوضوح",
        "width": 1440,
        "height": 960
      }
    },
    "present-perfect-continuous-english": {
      "hero": {
        "src": "/images/articles/voca/present-perfect-continuous-english.jpg",
        "altEn": "A dusty pair of work boots and a half-built brick wall at a construction site in warm afternoon light",
        "altAr": "صورة توضيحية لمقال: المضارع التام المستمر: متى نقول I have been working؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/present-perfect-continuous-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/present-perfect-continuous-english-2.jpg",
        "altEn": "A gardener's back as they kneel weeding a long allotment bed with tools beside them",
        "altAr": "صورة توضيحية لمقال: المضارع التام المستمر: متى نقول I have been working؟",
        "width": 1440,
        "height": 960
      }
    },
    "punctuation-in-english-writing": {
      "hero": {
        "src": "/images/articles/voca/punctuation-in-english-writing.jpg",
        "altEn": "An old fountain pen resting on a sheet of blank cream paper beside an inkwell and a candle",
        "altAr": "صورة توضيحية لمقال: علامات الترقيم في الإنجليزية: الفاصلة والنقطة والفاصلة العليا",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/punctuation-in-english-writing-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/punctuation-in-english-writing-2.jpg",
        "altEn": "A close-up of a vintage typewriter's keys and metal arms with a blank page rolled in",
        "altAr": "صورة توضيحية لمقال: علامات الترقيم في الإنجليزية: الفاصلة والنقطة والفاصلة العليا",
        "width": 1440,
        "height": 960
      }
    },
    "r-and-l-sounds-english": {
      "hero": {
        "src": "/images/articles/voca/r-and-l-sounds-english.jpg",
        "altEn": "A single streetlight glowing beside a country road at dusk, with a signless right-hand bend ahead",
        "altAr": "صورة توضيحية لمقال: صوتا r وl في الإنجليزية: كيف نفرق بين right وlight؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/r-and-l-sounds-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/r-and-l-sounds-english-2.jpg",
        "altEn": "A ring of lanterns hanging above a quiet courtyard in Marrakech with a light bulb glow",
        "altAr": "صورة توضيحية لمقال: صوتا r وl في الإنجليزية: كيف نفرق بين right وlight؟",
        "width": 1440,
        "height": 960
      }
    },
    "reading-news-in-english": {
      "hero": {
        "src": "/images/articles/voca/reading-news-in-english.jpg",
        "altEn": "A folded newspaper with blurred print and a cup of tea on a cafe table by a rainy window",
        "altAr": "صورة توضيحية لمقال: قراءة الأخبار بالإنجليزية: من العناوين إلى التفاصيل دون إرهاق",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/reading-news-in-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/reading-news-in-english-2.jpg",
        "altEn": "A newsstand-style kiosk's rack of blurred magazines on a city street corner in soft morning light",
        "altAr": "صورة توضيحية لمقال: قراءة الأخبار بالإنجليزية: من العناوين إلى التفاصيل دون إرهاق",
        "width": 1440,
        "height": 960
      }
    },
    "renting-a-flat-english": {
      "hero": {
        "src": "/images/articles/voca/renting-a-flat-english.jpg",
        "altEn": "A set of brass keys resting on the windowsill of an empty sunlit flat with bare wooden floors",
        "altAr": "صورة توضيحية لمقال: استئجار شقة بالإنجليزية: المفردات والأسئلة التي تحمي حقكم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/renting-a-flat-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/renting-a-flat-english-2.jpg",
        "altEn": "A tall old apartment building courtyard in Budapest with wrought iron balconies and a person far away climbing stairs",
        "altAr": "صورة توضيحية لمقال: استئجار شقة بالإنجليزية: المفردات والأسئلة التي تحمي حقكم",
        "width": 1440,
        "height": 960
      }
    },
    "separable-phrasal-verbs-rules": {
      "hero": {
        "src": "/images/articles/voca/separable-phrasal-verbs-rules.jpg",
        "altEn": "A jacket being hung on a coat hook by a doorway with a pair of boots on the floor below",
        "altAr": "صورة توضيحية لمقال: الأفعال المركبة القابلة للفصل: متى نفصل الفعل عن الحرف؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/separable-phrasal-verbs-rules-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/separable-phrasal-verbs-rules-2.jpg",
        "altEn": "Hands taking a switched-off lamp from a wooden shelf in a bright room, faces out of frame",
        "altAr": "صورة توضيحية لمقال: الأفعال المركبة القابلة للفصل: متى نفصل الفعل عن الحرف؟",
        "width": 1440,
        "height": 960
      }
    },
    "skimming-and-scanning-english-reading": {
      "hero": {
        "src": "/images/articles/voca/skimming-and-scanning-english-reading.jpg",
        "altEn": "A reading lamp illuminating an open book with a highlighter and sticky tabs in a quiet library nook",
        "altAr": "صورة توضيحية لمقال: القراءة السريعة والقراءة الانتقائية: skimming وscanning بالإنجليزية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/skimming-and-scanning-english-reading-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/skimming-and-scanning-english-reading-2.jpg",
        "altEn": "A reader seen from behind in a grand old library hall with tall shelves and arched windows",
        "altAr": "صورة توضيحية لمقال: القراءة السريعة والقراءة الانتقائية: skimming وscanning بالإنجليزية",
        "width": 1440,
        "height": 960
      }
    },
    "spaced-repetition-english-vocabulary-review": {
      "hero": {
        "src": "/images/articles/voca/spaced-repetition-english-vocabulary-review.jpg",
        "altEn": "A neat row of blank index cards in small wooden boxes arranged like a card catalogue on a desk",
        "altAr": "صورة توضيحية لمقال: المراجعة المتباعدة: كيف تثبتون الإنجليزية في الذاكرة طويلة المدى؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/spaced-repetition-english-vocabulary-review-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/spaced-repetition-english-vocabulary-review-2.jpg",
        "altEn": "A wall calendar and a small hourglass beside a stack of notebooks on a sunlit study table",
        "altAr": "صورة توضيحية لمقال: المراجعة المتباعدة: كيف تثبتون الإنجليزية في الذاكرة طويلة المدى؟",
        "width": 1440,
        "height": 960
      }
    },
    "stay-motivated-learning-english": {
      "hero": {
        "src": "/images/articles/voca/stay-motivated-learning-english.jpg",
        "altEn": "A person seen from behind climbing stone steps up a hill at sunrise above old Amman rooftops",
        "altAr": "صورة توضيحية لمقال: كيف تحافظون على حماسكم لتعلم الإنجليزية عندما يضعف؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/stay-motivated-learning-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/stay-motivated-learning-english-2.jpg",
        "altEn": "A desk plant sprouting beside a small notebook and mug in warm morning light",
        "altAr": "صورة توضيحية لمقال: كيف تحافظون على حماسكم لتعلم الإنجليزية عندما يضعف؟",
        "width": 1440,
        "height": 960
      }
    },
    "subject-verb-agreement-english": {
      "hero": {
        "src": "/images/articles/voca/subject-verb-agreement-english.jpg",
        "altEn": "A row of identical wooden chairs and one single chair standing apart on a quiet village hall floor",
        "altAr": "صورة توضيحية لمقال: تطابق الفاعل والفعل في الإنجليزية: لماذا ينسى الجميع حرف s؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/subject-verb-agreement-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/subject-verb-agreement-english-2.jpg",
        "altEn": "A flock of pigeons and one lone pigeon on a cobbled Budapest square in morning mist",
        "altAr": "صورة توضيحية لمقال: تطابق الفاعل والفعل في الإنجليزية: لماذا ينسى الجميع حرف s؟",
        "width": 1440,
        "height": 960
      }
    },
    "tag-questions-english": {
      "hero": {
        "src": "/images/articles/voca/tag-questions-english.jpg",
        "altEn": "Two cups of tea on a small cafe table with a half-open book and a quiet street outside",
        "altAr": "صورة توضيحية لمقال: الأسئلة الذيلية في الإنجليزية: isn't it وdon't you وغيرها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/tag-questions-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/tag-questions-english-2.jpg",
        "altEn": "Two friends seen from behind strolling along a Dubai marina promenade at golden hour",
        "altAr": "صورة توضيحية لمقال: الأسئلة الذيلية في الإنجليزية: isn't it وdon't you وغيرها",
        "width": 1440,
        "height": 960
      }
    },
    "teenagers-learning-english-tips": {
      "hero": {
        "src": "/images/articles/voca/teenagers-learning-english-tips.jpg",
        "altEn": "A cozy bedroom desk with a laptop, headphones and a stack of paperbacks lit by a desk lamp, no one present",
        "altAr": "صورة توضيحية لمقال: المراهقون وتعلم الإنجليزية: كيف نساعد ابننا أو ابنتنا؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/teenagers-learning-english-tips-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/teenagers-learning-english-tips-2.jpg",
        "altEn": "A parent and teenager seen from behind sitting on a sofa at home looking at a laptop together",
        "altAr": "صورة توضيحية لمقال: المراهقون وتعلم الإنجليزية: كيف نساعد ابننا أو ابنتنا؟",
        "width": 1440,
        "height": 960
      }
    },
    "th-sound-english-pronunciation": {
      "hero": {
        "src": "/images/articles/voca/th-sound-english-pronunciation.jpg",
        "altEn": "A pair of hands holding a small handheld mirror near a window, blurred reflection only",
        "altAr": "صورة توضيحية لمقال: صوت th في الإنجليزية: كيف ننطق think وthis بدون s وz؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/th-sound-english-pronunciation-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/th-sound-english-pronunciation-2.jpg",
        "altEn": "A close-up of a glass of water with a lemon slice on a pale table, soft side light",
        "altAr": "صورة توضيحية لمقال: صوت th في الإنجليزية: كيف ننطق think وthis بدون s وz؟",
        "width": 1440,
        "height": 960
      }
    },
    "verb-preposition-combinations": {
      "hero": {
        "src": "/images/articles/voca/verb-preposition-combinations.jpg",
        "altEn": "A pair of headphones resting on an open book on a park bench under autumn trees",
        "altAr": "صورة توضيحية لمقال: الأفعال مع حروف الجر: listen to وwait for وdepend on بلا أخطاء",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/verb-preposition-combinations-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/verb-preposition-combinations-2.jpg",
        "altEn": "Someone seen from behind waiting on a quiet Alexandria seafront bench watching waves roll in",
        "altAr": "صورة توضيحية لمقال: الأفعال مع حروف الجر: listen to وwait for وdepend on بلا أخطاء",
        "width": 1440,
        "height": 960
      }
    },
    "wish-and-if-only-english": {
      "hero": {
        "src": "/images/articles/voca/wish-and-if-only-english.jpg",
        "altEn": "A wishing coin thrown mid-air above the water of a fountain in a sunny Budapest park",
        "altAr": "صورة توضيحية لمقال: wish وif only: كيف نعبر عن الأمنيات والندم في الإنجليزية؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/wish-and-if-only-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/wish-and-if-only-english-2.jpg",
        "altEn": "A person seen from behind gazing at a train departing from a station platform at dusk",
        "altAr": "صورة توضيحية لمقال: wish وif only: كيف نعبر عن الأمنيات والندم في الإنجليزية؟",
        "width": 1440,
        "height": 960
      }
    },
    "zero-article-no-article-english": {
      "hero": {
        "src": "/images/articles/voca/zero-article-no-article-english.jpg",
        "altEn": "A bare wooden table with water, bread and cheese laid out simply on a rustic picnic cloth",
        "altAr": "صورة توضيحية لمقال: متى لا نستخدم أي أداة تعريف؟ الـ zero article في الإنجليزية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/zero-article-no-article-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/zero-article-no-article-english-2.jpg",
        "altEn": "Empty felucca sailboats gliding on calm Nile water at sunset with no one aboard in view",
        "altAr": "صورة توضيحية لمقال: متى لا نستخدم أي أداة تعريف؟ الـ zero article في الإنجليزية",
        "width": 1440,
        "height": 960
      }
    },
    "learn-english-with-ai": {
      "hero": {
        "src": "/images/articles/voca/everyday-technology-vocabulary-english.jpg",
        "altEn": "A tangle of charging cables and a wireless router with blinking lights on a tidy home desk",
        "altAr": "صورة توضيحية لمقال: مفردات التقنية اليومية بالإنجليزية: من الهاتف إلى المشاكل التقنية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/voca/everyday-technology-vocabulary-english-sm.jpg",
      "inline": {
        "src": "/images/articles/voca/everyday-technology-vocabulary-english-2.jpg",
        "altEn": "A person seen from behind fixing a laptop at a sunny Amman cafe table with hills in the background",
        "altAr": "صورة توضيحية لمقال: مفردات التقنية اليومية بالإنجليزية: من الهاتف إلى المشاكل التقنية",
        "width": 1440,
        "height": 960
      }
    }
  },
  "buda": {
    "hungarian-from-zero-first-month": {
      "hero": {
        "src": "/images/articles/buda/hungarian-from-zero-first-month.jpg",
        "altEn": "A learner studying Hungarian by a window over Budapest rooftops",
        "altAr": "متعلّمة تذاكر المجرية بجانب نافذة تطل على أسطح بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-from-zero-first-month-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-from-zero-first-month-2.jpg",
        "altEn": "Ordering a coffee at a Budapest cafe counter",
        "altAr": "طلب قهوة عند كاونتر مقهى في بودابست",
        "width": 1440,
        "height": 960
      }
    },
    "why-hungarian-is-called-hard": {
      "hero": {
        "src": "/images/articles/buda/why-hungarian-is-called-hard.jpg",
        "altEn": "A learner with a notebook by the Danube, Parliament behind",
        "altAr": "متعلّمة بدفترها على ضفة الدانوب والبرلمان خلفها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/why-hungarian-is-called-hard-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/why-hungarian-is-called-hard-2.jpg",
        "altEn": "People walking up a green hill path in Budapest",
        "altAr": "أشخاص يصعدون طريقًا أخضر على تلّة في بودابست",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-alphabet-pronunciation": {
      "hero": {
        "src": "/images/articles/buda/hungarian-alphabet-pronunciation.jpg",
        "altEn": "Wooden letter tiles with a notebook and pencil",
        "altAr": "مكعبات حروف خشبية مع دفتر وقلم رصاص",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-alphabet-pronunciation-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-alphabet-pronunciation-2.jpg",
        "altEn": "A woman recording her pronunciation with a microphone",
        "altAr": "امرأة تسجّل نطقها بالميكروفون",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-for-stipendium-hungaricum": {
      "hero": {
        "src": "/images/articles/buda/hungarian-for-stipendium-hungaricum.jpg",
        "altEn": "International students outside a historic Budapest university",
        "altAr": "طلاب دوليون أمام جامعة تاريخية في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-for-stipendium-hungaricum-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-for-stipendium-hungaricum-2.jpg",
        "altEn": "A student preparing scholarship application papers",
        "altAr": "طالبة تجهّز أوراق التقديم على المنحة",
        "width": 1440,
        "height": 960
      }
    },
    "daily-life-hungary-how-much-hungarian": {
      "hero": {
        "src": "/images/articles/buda/daily-life-hungary-how-much-hungarian.jpg",
        "altEn": "A busy Budapest street with yellow trams",
        "altAr": "شارع مزدحم في بودابست مع ترام أصفر",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/daily-life-hungary-how-much-hungarian-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/daily-life-hungary-how-much-hungarian-2.jpg",
        "altEn": "A pharmacist helping a customer in Hungary",
        "altAr": "صيدلانية تساعد زبونًا في المجر",
        "width": 1440,
        "height": 960
      }
    },
    "first-phrases-greetings-te-on": {
      "hero": {
        "src": "/images/articles/buda/first-phrases-greetings-te-on.jpg",
        "altEn": "Neighbours greeting at a Budapest apartment building",
        "altAr": "جيران يتبادلون التحية عند مدخل عمارة في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/first-phrases-greetings-te-on-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/first-phrases-greetings-te-on-2.jpg",
        "altEn": "A visitor greeting a receptionist at an office",
        "altAr": "زائر يحيّي موظفة الاستقبال في مكتب",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-cases-made-simple": {
      "hero": {
        "src": "/images/articles/buda/hungarian-cases-made-simple.jpg",
        "altEn": "A notebook with a hand-drawn table and arrows",
        "altAr": "دفتر فيه جدول مرسوم باليد وأسهم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-cases-made-simple-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-cases-made-simple-2.jpg",
        "altEn": "A learner leaving a corner shop in Budapest",
        "altAr": "متعلّمة تخرج من متجر صغير في بودابست",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-word-order-focus": {
      "hero": {
        "src": "/images/articles/buda/hungarian-word-order-focus.jpg",
        "altEn": "Hands rearranging colourful word cards",
        "altAr": "يدان ترتّبان بطاقات كلمات ملوّنة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-word-order-focus-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-word-order-focus-2.jpg",
        "altEn": "Two friends chatting in a Budapest cafe",
        "altAr": "صديقان يتحدثان في مقهى ببودابست",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-numbers-time-appointments": {
      "hero": {
        "src": "/images/articles/buda/hungarian-numbers-time-appointments.jpg",
        "altEn": "The arched glass hall and clock of a Budapest railway station",
        "altAr": "القاعة الزجاجية المقوّسة وساعة محطة قطار في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-numbers-time-appointments-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-numbers-time-appointments-2.jpg",
        "altEn": "Booking an appointment by phone with a paper diary",
        "altAr": "حجز موعد بالهاتف مع مفكرة ورقية",
        "width": 1440,
        "height": 960
      }
    },
    "tutor-or-app-for-hungarian": {
      "hero": {
        "src": "/images/articles/buda/tutor-or-app-for-hungarian.jpg",
        "altEn": "A learner using a language app on a Budapest tram",
        "altAr": "متعلّم يستخدم تطبيق لغة في ترام بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/tutor-or-app-for-hungarian-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/tutor-or-app-for-hungarian-2.jpg",
        "altEn": "A live online Hungarian lesson on a laptop",
        "altAr": "حصة مجرية مباشرة أونلاين على اللابتوب",
        "width": 1440,
        "height": 960
      }
    },
    "how-long-to-learn-hungarian": {
      "hero": {
        "src": "/images/articles/buda/how-long-to-learn-hungarian.jpg",
        "altEn": "A calendar and a jar of progress notes on a desk by a window",
        "altAr": "تقويم وبرطمان ملاحظات تقدّم على مكتب بجانب النافذة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/how-long-to-learn-hungarian-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/how-long-to-learn-hungarian-2.jpg",
        "altEn": "The Chain Bridge in Budapest at sunrise",
        "altAr": "جسر السلاسل في بودابست عند الشروق",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-for-work-in-hungary": {
      "hero": {
        "src": "/images/articles/buda/hungarian-for-work-in-hungary.jpg",
        "altEn": "Colleagues chatting over coffee in a Budapest office",
        "altAr": "زملاء يتحدثون على القهوة في مكتب ببودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-for-work-in-hungary-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-for-work-in-hungary-2.jpg",
        "altEn": "A professional writing an email in a Budapest office",
        "altAr": "موظفة تكتب بريدًا إلكترونيًا في مكتب ببودابست",
        "width": 1440,
        "height": 960
      }
    },
    "budapest-transport-shopping-words": {
      "hero": {
        "src": "/images/articles/buda/budapest-transport-shopping-words.jpg",
        "altEn": "Passengers boarding a yellow tram by the Danube",
        "altAr": "ركاب يصعدون ترامًا أصفر بجانب الدانوب",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/budapest-transport-shopping-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/budapest-transport-shopping-words-2.jpg",
        "altEn": "A produce stall in the Budapest Great Market Hall",
        "altAr": "كشك خضار في السوق المركزي الكبير ببودابست",
        "width": 1440,
        "height": 960
      }
    },
    "common-mistakes-arabic-speakers-hungarian": {
      "hero": {
        "src": "/images/articles/buda/common-mistakes-arabic-speakers-hungarian.jpg",
        "altEn": "A learner and teacher laughing over a corrected notebook",
        "altAr": "متعلّم ومعلّمة يضحكان على دفتر مصحّح",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/common-mistakes-arabic-speakers-hungarian-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/common-mistakes-arabic-speakers-hungarian-2.jpg",
        "altEn": "A small notebook with corrections in two colours",
        "altAr": "دفتر صغير فيه تصحيحات بلونين",
        "width": 1440,
        "height": 960
      }
    },
    "first-week-in-hungary-arab-student": {
      "hero": {
        "src": "/images/articles/buda/first-week-in-hungary-arab-student.jpg",
        "altEn": "A new student arriving at a dormitory with a suitcase",
        "altAr": "طالب جديد يصل إلى السكن الجامعي بحقيبته",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/first-week-in-hungary-arab-student-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/first-week-in-hungary-arab-student-2.jpg",
        "altEn": "A student with a room key in a dormitory room",
        "altAr": "طالبة تمسك مفتاح غرفتها في السكن الجامعي",
        "width": 1440,
        "height": 960
      }
    },
    "learn-hungarian-songs-series": {
      "hero": {
        "src": "/images/articles/buda/learn-hungarian-songs-series.jpg",
        "altEn": "A learner listening to music with headphones on the sofa",
        "altAr": "متعلّم يستمع إلى الموسيقى بالسماعات على الكنبة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/learn-hungarian-songs-series-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/learn-hungarian-songs-series-2.jpg",
        "altEn": "A cooking video on a tablet beside paprika and vegetables",
        "altAr": "فيديو طبخ على التابلت بجانب البابريكا والخضار",
        "width": 1440,
        "height": 960
      }
    },
    "official-hungarian-language-exams": {
      "hero": {
        "src": "/images/articles/buda/official-hungarian-language-exams.jpg",
        "altEn": "A candidate in a speaking exam with an examiner",
        "altAr": "مرشّح في امتحان شفهي مع الممتحن",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/official-hungarian-language-exams-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/official-hungarian-language-exams-2.jpg",
        "altEn": "A student practising a timed writing task",
        "altAr": "طالب يتدرّب على كتابة بوقت محدد",
        "width": 1440,
        "height": 960
      }
    },
    "what-you-pay-for-online-hungarian": {
      "hero": {
        "src": "/images/articles/buda/what-you-pay-for-online-hungarian.jpg",
        "altEn": "A learner in a live online lesson with tea and notes",
        "altAr": "متعلّمة في حصة مباشرة أونلاين مع الشاي والملاحظات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/what-you-pay-for-online-hungarian-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/what-you-pay-for-online-hungarian-2.jpg",
        "altEn": "A teacher preparing lesson materials at a desk",
        "altAr": "معلّمة تجهّز مواد الدرس على مكتبها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-vowel-harmony": {
      "hero": {
        "src": "/images/articles/buda/hungarian-vowel-harmony.jpg",
        "altEn": "A student studying Hungarian by a café window in Budapest",
        "altAr": "طالبة تذاكر الهنغارية بجوار نافذة مقهى في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-vowel-harmony-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-vowel-harmony-2.jpg",
        "altEn": "Two friends talking on the steps by the Danube",
        "altAr": "صديقان يتحدثان على درجات بجوار نهر الدانوب",
        "width": 1440,
        "height": 960
      }
    },
    "definite-indefinite-conjugation": {
      "hero": {
        "src": "/images/articles/buda/definite-indefinite-conjugation.jpg",
        "altEn": "A young man reading in a grand old library in Budapest",
        "altAr": "شاب يقرأ في مكتبة قديمة فخمة في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/definite-indefinite-conjugation-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/definite-indefinite-conjugation-2.jpg",
        "altEn": "A woman pointing at an arriving yellow tram in Budapest",
        "altAr": "سيدة تشير إلى ترام أصفر يصل في بودابست",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-verb-prefixes": {
      "hero": {
        "src": "/images/articles/buda/hungarian-verb-prefixes.jpg",
        "altEn": "People going in and out of an old Budapest building door",
        "altAr": "أشخاص يدخلون ويخرجون من باب مبنى قديم في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-verb-prefixes-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-verb-prefixes-2.jpg",
        "altEn": "A set of small keys and a hand-written list on a desk, shallow depth of field",
        "altAr": "صورة توضيحية لمقال: السوابق الفعلية في الهنغارية: meg- وel- وki- وbe- وfel- ولماذا تتحرك",
        "width": 1440,
        "height": 960
      }
    },
    "renting-a-flat-in-hungary": {
      "hero": {
        "src": "/images/articles/buda/renting-a-flat-in-hungary.jpg",
        "altEn": "Keys on the windowsill of a new flat",
        "altAr": "مفاتيح على حافة نافذة شقة جديدة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/renting-a-flat-in-hungary-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/renting-a-flat-in-hungary-2.jpg",
        "altEn": "A person holding keys in front of a bright Budapest apartment door",
        "altAr": "صورة توضيحية لمقال: استئجار شقة في المجر: الهنغارية التي نحتاجها (albérlet وkaució وrezsi)",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-university-phrases": {
      "hero": {
        "src": "/images/articles/buda/hungarian-university-phrases.jpg",
        "altEn": "International students in a lecture hall in Debrecen",
        "altAr": "طلاب دوليون في قاعة محاضرات في ديبريسن",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-university-phrases-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-university-phrases-2.jpg",
        "altEn": "Two students chatting on a campus lawn in Pécs",
        "altAr": "طالبان يتحدثان على عشب الحرم الجامعي في بيتش",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-possessive-endings": {
      "hero": {
        "src": "/images/articles/buda/hungarian-possessive-endings.jpg",
        "altEn": "A young woman arranging her belongings on shelves",
        "altAr": "شابة ترتّب أغراضها على الرفوف",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-possessive-endings-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-possessive-endings-2.jpg",
        "altEn": "A family table set for a meal in Győr",
        "altAr": "مائدة عائلية معدّة لوجبة في جيور",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-past-tense": {
      "hero": {
        "src": "/images/articles/buda/hungarian-past-tense.jpg",
        "altEn": "Friends looking at holiday photos by Lake Balaton",
        "altAr": "أصدقاء يشاهدون صور العطلة بجوار بحيرة بالاتون",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-past-tense-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-past-tense-2.jpg",
        "altEn": "An old yellow tram on a quiet Budapest street at dusk",
        "altAr": "ترام أصفر قديم في شارع هادئ في بودابست عند الغروب",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-days-months-dates": {
      "hero": {
        "src": "/images/articles/buda/hungarian-days-months-dates.jpg",
        "altEn": "A planner and wall calendar on a desk",
        "altAr": "مفكرة وتقويم حائط على مكتب",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-days-months-dates-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-days-months-dates-2.jpg",
        "altEn": "Winter evening at a Christmas market in Budapest",
        "altAr": "مساء شتوي في سوق عيد الميلاد في بودابست",
        "width": 1440,
        "height": 960
      }
    },
    "small-talk-with-hungarians": {
      "hero": {
        "src": "/images/articles/buda/small-talk-with-hungarians.jpg",
        "altEn": "Neighbours greeting each other on a Budapest stairwell",
        "altAr": "جيران يتبادلون التحية على درج مبنى في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/small-talk-with-hungarians-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/small-talk-with-hungarians-2.jpg",
        "altEn": "Two cups of coffee on a Budapest cafe table, hands mid-conversation",
        "altAr": "صورة توضيحية لمقال: الحديث العابر مع الهنغاريين: الجيران والزملاء وما يتحدثون عنه",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-listening-practice": {
      "hero": {
        "src": "/images/articles/buda/hungarian-listening-practice.jpg",
        "altEn": "A young man listening to headphones on Margaret Island",
        "altAr": "شاب يستمع بسماعات الرأس في جزيرة مارغريت",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-listening-practice-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-listening-practice-2.jpg",
        "altEn": "An old radio on a kitchen shelf with morning coffee",
        "altAr": "راديو قديم على رف المطبخ مع قهوة الصباح",
        "width": 1440,
        "height": 960
      }
    },
    "remember-hungarian-words": {
      "hero": {
        "src": "/images/articles/buda/remember-hungarian-words.jpg",
        "altEn": "A student reviewing word cards on a Budapest bus",
        "altAr": "طالبة تراجع بطاقات كلمات في حافلة ببودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/remember-hungarian-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/remember-hungarian-words-2.jpg",
        "altEn": "Sticky notes stuck on things around a dorm desk",
        "altAr": "أوراق لاصقة على الأشياء حول مكتب في سكن طلابي",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-holidays-traditions": {
      "hero": {
        "src": "/images/articles/buda/hungarian-holidays-traditions.jpg",
        "altEn": "A Hungarian family table at Easter with painted eggs",
        "altAr": "مائدة عائلة هنغارية في عيد الفصح مع بيض ملوّن",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-holidays-traditions-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-holidays-traditions-2.jpg",
        "altEn": "Fireworks over the Danube on 20 August",
        "altAr": "ألعاب نارية فوق الدانوب في 20 أغسطس",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-at-government-offices": {
      "hero": {
        "src": "/images/articles/buda/hungarian-at-government-offices.jpg",
        "altEn": "A young man handing documents to a clerk at an office counter",
        "altAr": "شاب يسلّم مستنداته لموظفة عند شباك خدمة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-at-government-offices-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-at-government-offices-2.jpg",
        "altEn": "A customer talking with a bank advisor in Budapest",
        "altAr": "زبون يتحدث مع موظف بنك في بودابست",
        "width": 1440,
        "height": 960
      }
    },
    "emails-to-hungarian-professors": {
      "hero": {
        "src": "/images/articles/buda/emails-to-hungarian-professors.jpg",
        "altEn": "A student at a laptop in a Budapest university library writing an email, concentrating",
        "altAr": "صورة توضيحية لمقال: كيف نكتب إيميلًا لأستاذ جامعي أو مكتب جامعي بالهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/emails-to-hungarian-professors-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/emails-to-hungarian-professors-2.jpg",
        "altEn": "A neat desk with laptop, notebook and a coffee, university windows behind",
        "altAr": "صورة توضيحية لمقال: كيف نكتب إيميلًا لأستاذ جامعي أو مكتب جامعي بالهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-accusative-t-ending": {
      "hero": {
        "src": "/images/articles/buda/hungarian-accusative-t-ending.jpg",
        "altEn": "A shopper handing over fruit at a Budapest market stall, the vendor weighing apples",
        "altAr": "صورة توضيحية لمقال: حالة المفعول به في الهنغارية: لاحقة t وكيف نستعملها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-accusative-t-ending-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-accusative-t-ending-2.jpg",
        "altEn": "A market stall scale with apples and peppers, close-up, warm light",
        "altAr": "صورة توضيحية لمقال: حالة المفعول به في الهنغارية: لاحقة t وكيف نستعملها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-adjectives-colors": {
      "hero": {
        "src": "/images/articles/buda/hungarian-adjectives-colors.jpg",
        "altEn": "A colourful Budapest market hall stall with peppers and paprika, vendor smiling",
        "altAr": "صورة توضيحية لمقال: الصفات والألوان في الهنغارية: piros أم vörös؟ ومتى تأخذ الصفة الجمع؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-adjectives-colors-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-adjectives-colors-2.jpg",
        "altEn": "A palette of paint swatches and a brush on a table, bright colours",
        "altAr": "صورة توضيحية لمقال: الصفات والألوان في الهنغارية: piros أم vörös؟ ومتى تأخذ الصفة الجمع؟",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-articles-a-az": {
      "hero": {
        "src": "/images/articles/buda/hungarian-articles-a-az.jpg",
        "altEn": "Two friends at a Budapest cafe table pointing at a cake display, cheerful",
        "altAr": "صورة توضيحية لمقال: أداة التعريف a وaz وegy في الهنغارية: متى نستعملها ومتى نحذفها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-articles-a-az-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-articles-a-az-2.jpg",
        "altEn": "A glass display of cakes at a Budapest patisserie, close-up",
        "altAr": "صورة توضيحية لمقال: أداة التعريف a وaz وegy في الهنغارية: متى نستعملها ومتى نحذفها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-asking-directions": {
      "hero": {
        "src": "/images/articles/buda/hungarian-asking-directions.jpg",
        "altEn": "A person holding a paper map asking an older local for directions on a Budapest street",
        "altAr": "صورة توضيحية لمقال: السؤال عن الطريق بالهنغارية: balra وjobbra وegyenesen",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-asking-directions-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-asking-directions-2.jpg",
        "altEn": "A signpost at a Budapest crossing with arrows pointing different ways",
        "altAr": "صورة توضيحية لمقال: السؤال عن الطريق بالهنغارية: balra وjobbra وegyenesen",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-clothes-shopping-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-clothes-shopping-words.jpg",
        "altEn": "A shopper trying on a jacket in front of a mirror in a Budapest clothing shop",
        "altAr": "صورة توضيحية لمقال: شراء الملابس بالهنغارية: méret وpróba وkabát وakció",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-clothes-shopping-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-clothes-shopping-words-2.jpg",
        "altEn": "Folded sweaters and a scarf on a shop shelf, warm light",
        "altAr": "صورة توضيحية لمقال: شراء الملابس بالهنغارية: méret وpróba وkabát وakció",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-comparatives-superlatives": {
      "hero": {
        "src": "/images/articles/buda/hungarian-comparatives-superlatives.jpg",
        "altEn": "A view over Budapest rooftops with the Parliament building and the Danube bridges, golden hour",
        "altAr": "صورة توضيحية لمقال: المقارنة في الهنغارية: nagyobb وlegnagyobb وmint",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-comparatives-superlatives-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-comparatives-superlatives-2.jpg",
        "altEn": "The Hungarian Parliament building reflected in the Danube at dusk",
        "altAr": "صورة توضيحية لمقال: المقارنة في الهنغارية: nagyobb وlegnagyobb وmint",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-conditional-mood": {
      "hero": {
        "src": "/images/articles/buda/hungarian-conditional-mood.jpg",
        "altEn": "A friendly conversation at a Budapest cafe, one person politely ordering from a waiter, warm light",
        "altAr": "صورة توضيحية لمقال: صيغة الشرط في الهنغارية: -na و-ne وكلمة Szeretnék المهذبة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-conditional-mood-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-conditional-mood-2.jpg",
        "altEn": "Open notebook with handwritten verb endings beside a cup of coffee, top-down",
        "altAr": "صورة توضيحية لمقال: صيغة الشرط في الهنغارية: -na و-ne وكلمة Szeretnék المهذبة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-diminutives-nicknames": {
      "hero": {
        "src": "/images/articles/buda/hungarian-diminutives-nicknames.jpg",
        "altEn": "A grandmother and grandchild baking together in a warm Hungarian kitchen, laughing",
        "altAr": "صورة توضيحية لمقال: التصغير وأسماء الدلع في الهنغارية: من Zsuzsanna إلى Zsuzsi",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-diminutives-nicknames-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-diminutives-nicknames-2.jpg",
        "altEn": "A plate of small pastries on a cloth-covered table, soft window light",
        "altAr": "صورة توضيحية لمقال: التصغير وأسماء الدلع في الهنغارية: من Zsuzsanna إلى Zsuzsi",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-doctor-pharmacy": {
      "hero": {
        "src": "/images/articles/buda/hungarian-doctor-pharmacy.jpg",
        "altEn": "A friendly pharmacist helping a customer at a Budapest pharmacy counter, bright interior",
        "altAr": "صورة توضيحية لمقال: عند الطبيب وفي الصيدلية بالهنغارية: الكلمات التي نحتاجها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-doctor-pharmacy-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-doctor-pharmacy-2.jpg",
        "altEn": "A pharmacy shelf with neutral unlabeled boxes, soft light",
        "altAr": "صورة توضيحية لمقال: عند الطبيب وفي الصيدلية بالهنغارية: الكلمات التي نحتاجها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-dorm-roommates-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-dorm-roommates-words.jpg",
        "altEn": "Two university roommates studying together in a student dorm room in Budapest",
        "altAr": "صورة توضيحية لمقال: السكن الجامعي والزملاء بالهنغارية: kollégium وszobatárs",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-dorm-roommates-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-dorm-roommates-words-2.jpg",
        "altEn": "A tidy dorm desk with a lamp, books and a mug, evening light",
        "altAr": "صورة توضيحية لمقال: السكن الجامعي والزملاء بالهنغارية: kollégium وszobatárs",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-etiquette-customs-dos-donts": {
      "hero": {
        "src": "/images/articles/buda/hungarian-etiquette-customs-dos-donts.jpg",
        "altEn": "Guests arriving at a Hungarian home with flowers, the host greeting them at the door",
        "altAr": "صورة توضيحية لمقال: آداب التعامل مع الهنغاريين: عادات يومية ينبغي معرفتها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-etiquette-customs-dos-donts-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-etiquette-customs-dos-donts-2.jpg",
        "altEn": "A bouquet of flowers and a bottle of wine on a hallway table",
        "altAr": "صورة توضيحية لمقال: آداب التعامل مع الهنغاريين: عادات يومية ينبغي معرفتها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-family-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-family-words.jpg",
        "altEn": "A three-generation family having lunch around a table in a Hungarian home, warm mood",
        "altAr": "صورة توضيحية لمقال: كلمات العائلة بالهنغارية: anya وapa وbáty وöcs وnővér وhúg",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-family-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-family-words-2.jpg",
        "altEn": "A framed family photo on a shelf next to a plant, soft light",
        "altAr": "صورة توضيحية لمقال: كلمات العائلة بالهنغارية: anya وapa وbáty وöcs وnővér وhúg",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-feelings-emotions": {
      "hero": {
        "src": "/images/articles/buda/hungarian-feelings-emotions.jpg",
        "altEn": "Two friends talking seriously and warmly on a bench by the Danube, gentle sunset",
        "altAr": "صورة توضيحية لمقال: المشاعر بالهنغارية: كيف نقول إننا سعداء أو متعبون أو مشتاقون",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-feelings-emotions-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-feelings-emotions-2.jpg",
        "altEn": "Close-up of a hand holding a cup of tea by a window, reflective mood",
        "altAr": "صورة توضيحية لمقال: المشاعر بالهنغارية: كيف نقول إننا سعداء أو متعبون أو مشتاقون",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-future-tense-fog": {
      "hero": {
        "src": "/images/articles/buda/hungarian-future-tense-fog.jpg",
        "altEn": "A traveller looking at a Budapest tram timetable board planning the day, Danube bridge in the background",
        "altAr": "صورة توضيحية لمقال: المستقبل في الهنغارية: المضارع وfog والفعل lesz",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-future-tense-fog-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-future-tense-fog-2.jpg",
        "altEn": "A paper calendar and a pen on a cafe table in Budapest, morning light",
        "altAr": "صورة توضيحية لمقال: المستقبل في الهنغارية: المضارع وfog والفعل lesz",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-gy-ty-ny-ly-sounds": {
      "hero": {
        "src": "/images/articles/buda/hungarian-gy-ty-ny-ly-sounds.jpg",
        "altEn": "A close-up of a teacher and student facing each other practising sounds, bright classroom",
        "altAr": "صورة توضيحية لمقال: أصوات gy وty وny وly في الهنغارية: كيف تُنطق؟",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-gy-ty-ny-ly-sounds-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-gy-ty-ny-ly-sounds-2.jpg",
        "altEn": "A small hand mirror and a notebook on a desk, soft window light",
        "altAr": "صورة توضيحية لمقال: أصوات gy وty وny وly في الهنغارية: كيف تُنطق؟",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-ik-verbs": {
      "hero": {
        "src": "/images/articles/buda/hungarian-ik-verbs.jpg",
        "altEn": "A family eating breakfast together in a Hungarian kitchen, bread and jam, morning light",
        "altAr": "صورة توضيحية لمقال: أفعال ik في الهنغارية: lakik وdolgozik وeszik",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-ik-verbs-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-ik-verbs-2.jpg",
        "altEn": "Bread, butter and jam on a wooden breakfast table, morning light",
        "altAr": "صورة توضيحية لمقال: أفعال ik في الهنغارية: lakik وdolgozik وeszik",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-imperative-mood": {
      "hero": {
        "src": "/images/articles/buda/hungarian-imperative-mood.jpg",
        "altEn": "A teacher gesturing instructions to adult learners in a bright Budapest classroom",
        "altAr": "صورة توضيحية لمقال: الأمر في الهنغارية: Menj! وGyere! وجمل hogy",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-imperative-mood-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-imperative-mood-2.jpg",
        "altEn": "A hand pointing at items on a list pinned to a corkboard, shallow depth of field",
        "altAr": "صورة توضيحية لمقال: الأمر في الهنغارية: Menj! وGyere! وجمل hogy",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-job-interview-cv-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-job-interview-cv-words.jpg",
        "altEn": "A candidate shaking hands with an interviewer in a bright Budapest office",
        "altAr": "صورة توضيحية لمقال: المقابلة الوظيفية والسيرة الذاتية بالهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-job-interview-cv-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-job-interview-cv-words-2.jpg",
        "altEn": "A CV on a desk with a pen and a coffee cup, top-down",
        "altAr": "صورة توضيحية لمقال: المقابلة الوظيفية والسيرة الذاتية بالهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-location-cases-ban-ba-bol": {
      "hero": {
        "src": "/images/articles/buda/hungarian-location-cases-ban-ba-bol.jpg",
        "altEn": "A tram crossing a Budapest square with people getting on and off, golden light",
        "altAr": "صورة توضيحية لمقال: أين وإلى أين ومن أين: ban وba وból في الهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-location-cases-ban-ba-bol-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-location-cases-ban-ba-bol-2.jpg",
        "altEn": "A yellow Budapest tram seen from the pavement, shallow depth of field",
        "altAr": "صورة توضيحية لمقال: أين وإلى أين ومن أين: ban وba وból في الهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-long-short-vowels": {
      "hero": {
        "src": "/images/articles/buda/hungarian-long-short-vowels.jpg",
        "altEn": "A sound engineer style close-up of hands on a mixing desk with headphones nearby, soft light",
        "altAr": "صورة توضيحية لمقال: الحروف الطويلة والقصيرة في الهنغارية: a وá وe وé وo وó",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-long-short-vowels-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-long-short-vowels-2.jpg",
        "altEn": "A piano keyboard close-up with a short and a long key pressed, soft light",
        "altAr": "صورة توضيحية لمقال: الحروف الطويلة والقصيرة في الهنغارية: a وá وe وé وo وó",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-mobile-sim-internet-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-mobile-sim-internet-words.jpg",
        "altEn": "A phone shop in Budapest with a shop assistant helping a young customer choose a SIM card",
        "altAr": "صورة توضيحية لمقال: الهاتف وشريحة SIM والإنترنت بالهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-mobile-sim-internet-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-mobile-sim-internet-words-2.jpg",
        "altEn": "A phone with a SIM card tray open on a desk, close-up",
        "altAr": "صورة توضيحية لمقال: الهاتف وشريحة SIM والإنترنت بالهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-modal-verbs-akar-tud-kell": {
      "hero": {
        "src": "/images/articles/buda/hungarian-modal-verbs-akar-tud-kell.jpg",
        "altEn": "A young person at a desk with a to-do list and a laptop in a Budapest flat, determined",
        "altAr": "صورة توضيحية لمقال: akarok وtudok وkell: الأفعال المساعدة في الهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-modal-verbs-akar-tud-kell-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-modal-verbs-akar-tud-kell-2.jpg",
        "altEn": "A to-do list in a notebook beside a laptop in a Budapest flat, top-down view",
        "altAr": "صورة توضيحية لمقال: akarok وtudok وkell: الأفعال المساعدة في الهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-negation-nem-sem-semmi": {
      "hero": {
        "src": "/images/articles/buda/hungarian-negation-nem-sem-semmi.jpg",
        "altEn": "A person shaking their head politely at a market stall offering a sample, Budapest",
        "altAr": "صورة توضيحية لمقال: النفي في الهنغارية: nem وsem وsemmi والنفي المزدوج",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-negation-nem-sem-semmi-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-negation-nem-sem-semmi-2.jpg",
        "altEn": "An empty plate and a closed menu on a cafe table, soft light",
        "altAr": "صورة توضيحية لمقال: النفي في الهنغارية: nem وsem وsemmi والنفي المزدوج",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-paying-cash-card-receipts": {
      "hero": {
        "src": "/images/articles/buda/hungarian-paying-cash-card-receipts.jpg",
        "altEn": "A customer paying by contactless card at a Budapest bakery counter, smiling cashier",
        "altAr": "صورة توضيحية لمقال: الدفع في المجر: készpénz وkártya وnyugta وvisszajáró",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-paying-cash-card-receipts-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-paying-cash-card-receipts-2.jpg",
        "altEn": "Banknotes, a bank card and a receipt on a cafe table, shallow focus",
        "altAr": "صورة توضيحية لمقال: الدفع في المجر: készpénz وkártya وnyugta وvisszajáró",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-post-office-parcels-addresses": {
      "hero": {
        "src": "/images/articles/buda/hungarian-post-office-parcels-addresses.jpg",
        "altEn": "A person sending a parcel at a Hungarian post office counter, clerk helping",
        "altAr": "صورة توضيحية لمقال: البريد والطرود وكتابة العنوان بالهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-post-office-parcels-addresses-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-post-office-parcels-addresses-2.jpg",
        "altEn": "A brown parcel tied with string and a pen on a counter, soft light",
        "altAr": "صورة توضيحية لمقال: البريد والطرود وكتابة العنوان بالهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-postpositions": {
      "hero": {
        "src": "/images/articles/buda/hungarian-postpositions.jpg",
        "altEn": "A person walking across Margaret Bridge in Budapest with trams passing, golden afternoon",
        "altAr": "صورة توضيحية لمقال: الظروف اللاحقة في الهنغارية: alatt وmellett وelőtt وután وközött",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-postpositions-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-postpositions-2.jpg",
        "altEn": "A small model of a house with a toy cat beside, on a desk, playful shallow focus",
        "altAr": "صورة توضيحية لمقال: الظروف اللاحقة في الهنغارية: alatt وmellett وelőtt وután وközött",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-question-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-question-words.jpg",
        "altEn": "A tourist asking a local for directions on a Budapest street near the Chain Bridge, friendly",
        "altAr": "صورة توضيحية لمقال: أدوات السؤال في الهنغارية: ki وmi وhol وhova وhonnan وغيرها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-question-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-question-words-2.jpg",
        "altEn": "A notebook with hand-written question cards fanned out on a wooden table",
        "altAr": "صورة توضيحية لمقال: أدوات السؤال في الهنغارية: ki وmi وhol وhova وhonnan وغيرها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-reading-practice": {
      "hero": {
        "src": "/images/articles/buda/hungarian-reading-practice.jpg",
        "altEn": "A person reading a book in a Budapest cafe by the window, cup of coffee, quiet mood",
        "altAr": "صورة توضيحية لمقال: القراءة بالهنغارية حسب المستوى: من قصص الأطفال إلى الأخبار",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-reading-practice-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-reading-practice-2.jpg",
        "altEn": "A stack of Hungarian paperback books on a wooden desk with reading glasses",
        "altAr": "صورة توضيحية لمقال: القراءة بالهنغارية حسب المستوى: من قصص الأطفال إلى الأخبار",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-restaurant-food-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-restaurant-food-words.jpg",
        "altEn": "A traditional Hungarian restaurant table with goulash and langos, a waiter serving, warm light",
        "altAr": "صورة توضيحية لمقال: في المطعم بالهنغارية: الطلب وقراءة قائمة الطعام والدفع",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-restaurant-food-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-restaurant-food-words-2.jpg",
        "altEn": "A menu held open in a Budapest restaurant, hands visible",
        "altAr": "صورة توضيحية لمقال: في المطعم بالهنغارية: الطلب وقراءة قائمة الطعام والدفع",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-school-kindergarten": {
      "hero": {
        "src": "/images/articles/buda/hungarian-school-kindergarten.jpg",
        "altEn": "A parent dropping a child at a Hungarian school gate, morning, friendly teacher",
        "altAr": "صورة توضيحية لمقال: الهنغارية للآباء والأمهات: الروضة والمدرسة والحديث مع المعلمين",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-school-kindergarten-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-school-kindergarten-2.jpg",
        "altEn": "A child backpack hanging on a hook in a school corridor, soft light",
        "altAr": "صورة توضيحية لمقال: الهنغارية للآباء والأمهات: الروضة والمدرسة والحديث مع المعلمين",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-sentence-connectors-mert-de": {
      "hero": {
        "src": "/images/articles/buda/hungarian-sentence-connectors-mert-de.jpg",
        "altEn": "Two friends debating gently over coffee in a Budapest ruin bar courtyard",
        "altAr": "صورة توضيحية لمقال: أدوات الربط في الهنغارية: és وde وmert وhogy وha",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-sentence-connectors-mert-de-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-sentence-connectors-mert-de-2.jpg",
        "altEn": "Two paths diverging in a Budapest park in autumn, no people",
        "altAr": "صورة توضيحية لمقال: أدوات الربط في الهنغارية: és وde وmert وhogy وha",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-speaking-practice-alone": {
      "hero": {
        "src": "/images/articles/buda/hungarian-speaking-practice-alone.jpg",
        "altEn": "A young woman talking to herself softly while walking along Budapest riverside at dusk",
        "altAr": "صورة توضيحية لمقال: كيف نتدرب على التحدث بالهنغارية وحدنا: shadowing وتسجيل الصوت",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-speaking-practice-alone-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-speaking-practice-alone-2.jpg",
        "altEn": "Headphones and a notebook on a bench by the Danube at dusk",
        "altAr": "صورة توضيحية لمقال: كيف نتدرب على التحدث بالهنغارية وحدنا: shadowing وتسجيل الصوت",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-sports-gym-hobbies": {
      "hero": {
        "src": "/images/articles/buda/hungarian-sports-gym-hobbies.jpg",
        "altEn": "Friends jogging along the Danube embankment in Budapest at morning",
        "altAr": "صورة توضيحية لمقال: الرياضة والهوايات بالهنغارية: edzés وfoci وszabadidő",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-sports-gym-hobbies-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-sports-gym-hobbies-2.jpg",
        "altEn": "Running shoes and a water bottle on a bench by the Danube",
        "altAr": "صورة توضيحية لمقال: الرياضة والهوايات بالهنغارية: edzés وfoci وszabadidő",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-texting-slang": {
      "hero": {
        "src": "/images/articles/buda/hungarian-texting-slang.jpg",
        "altEn": "Two young friends laughing while looking at a phone on a Budapest ruin bar terrace",
        "altAr": "صورة توضيحية لمقال: رسائل الهنغاريين وكلماتهم العامية: szia وpuszi وköszi وnaon",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-texting-slang-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-texting-slang-2.jpg",
        "altEn": "A phone showing a messaging screen on a cafe table, shallow focus",
        "altAr": "صورة توضيحية لمقال: رسائل الهنغاريين وكلماتهم العامية: szia وpuszi وköszi وnaon",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-this-that-ez-az": {
      "hero": {
        "src": "/images/articles/buda/hungarian-this-that-ez-az.jpg",
        "altEn": "A tourist pointing at a building across the Danube, a local explaining, friendly",
        "altAr": "صورة توضيحية لمقال: ez وaz في الهنغارية: هذا وذاك ومتى يتغيران",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-this-that-ez-az-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-this-that-ez-az-2.jpg",
        "altEn": "A pair of binoculars on a bench by the Danube, soft light",
        "altAr": "صورة توضيحية لمقال: ez وaz في الهنغارية: هذا وذاك ومتى يتغيران",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-train-travel-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-train-travel-words.jpg",
        "altEn": "Passengers on a platform at Budapest Keleti station next to a train, bright morning",
        "altAr": "صورة توضيحية لمقال: السفر بالقطار في المجر: vonat وjegy وvágány وkésik",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-train-travel-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-train-travel-words-2.jpg",
        "altEn": "A train ticket and a window seat view of the Hungarian countryside",
        "altAr": "صورة توضيحية لمقال: السفر بالقطار في المجر: vonat وjegy وvágány وkésik",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-van-and-nincs": {
      "hero": {
        "src": "/images/articles/buda/hungarian-van-and-nincs.jpg",
        "altEn": "A person looking into an empty fridge and then a shopping list in a small Budapest kitchen, humorous mood",
        "altAr": "صورة توضيحية لمقال: van وnincs في الهنغارية: الوجود والمكان والتملك",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-van-and-nincs-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-van-and-nincs-2.jpg",
        "altEn": "A shopping basket with a few items on a table beside a hand-written list",
        "altAr": "صورة توضيحية لمقال: van وnincs في الهنغارية: الوجود والمكان والتملك",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-weather-seasons": {
      "hero": {
        "src": "/images/articles/buda/hungarian-weather-seasons.jpg",
        "altEn": "People walking in Margaret Island park in autumn leaves in Budapest, golden light",
        "altAr": "صورة توضيحية لمقال: الطقس والفصول بالهنغارية: أسهل بداية لحديث قصير",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-weather-seasons-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-weather-seasons-2.jpg",
        "altEn": "A rainy tram window with blurred Budapest street lights outside",
        "altAr": "صورة توضيحية لمقال: الطقس والفصول بالهنغارية: أسهل بداية لحديث قصير",
        "width": 1440,
        "height": 960
      }
    },
    "budapest-bkk-tickets-metro-announcements": {
      "hero": {
        "src": "/images/articles/buda/budapest-bkk-tickets-metro-announcements.jpg",
        "altEn": "Yellow M1 metro tunnel on Budapest's Földalatti with retro tiled station arches, train arriving",
        "altAr": "صورة توضيحية لمقال: المواصلات في بودابست: كلمات التذاكر والمترو والإعلانات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/budapest-bkk-tickets-metro-announcements-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/budapest-bkk-tickets-metro-announcements-2.jpg",
        "altEn": "Commuters on a crowded blue Budapest tram seen from behind holding handrails, city passing outside",
        "altAr": "صورة توضيحية لمقال: المواصلات في بودابست: كلمات التذاكر والمترو والإعلانات",
        "width": 1440,
        "height": 960
      }
    },
    "budapest-sights-vocabulary-hungarian-names": {
      "hero": {
        "src": "/images/articles/buda/budapest-sights-vocabulary-hungarian-names.jpg",
        "altEn": "Hungarian Parliament Building seen across the Danube at sunrise with calm water, empty embankment",
        "altAr": "صورة توضيحية لمقال: معالم بودابست بالهنغارية: أسماؤها ونطقها وكيف نسأل عنها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/budapest-sights-vocabulary-hungarian-names-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/budapest-sights-vocabulary-hungarian-names-2.jpg",
        "altEn": "Matthias Church tiled roof and Fisherman's Bastion turrets from a low angle in clear sky",
        "altAr": "صورة توضيحية لمقال: معالم بودابست بالهنغارية: أسماؤها ونطقها وكيف نسأل عنها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-adjective-endings-agreement": {
      "hero": {
        "src": "/images/articles/buda/hungarian-adjective-endings-agreement.jpg",
        "altEn": "Row of colourful Art Nouveau house facades on a Budapest street, varied colours, tram wires above",
        "altAr": "صورة توضيحية لمقال: الصفات في الهنغارية: متى تبقى ثابتة ومتى تأخذ -k",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-adjective-endings-agreement-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-adjective-endings-agreement-2.jpg",
        "altEn": "Painted ceramic Hungarian Herend-style cups in varied colours on a market stall shelf, no marks visible",
        "altAr": "صورة توضيحية لمقال: الصفات في الهنغارية: متى تبقى ثابتة ومتى تأخذ -k",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-banking-money-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-banking-money-words.jpg",
        "altEn": "Hand holding a bank card near a cafe card reader on a Budapest table, blurred background, no legible detail",
        "altAr": "صورة توضيحية لمقال: كلمات البنك والمال بالهنغارية: فتح حساب والتحويل والرسوم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-banking-money-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-banking-money-words-2.jpg",
        "altEn": "Neo-renaissance stone bank-style building facade on a Budapest square in morning light, empty plaza",
        "altAr": "صورة توضيحية لمقال: كلمات البنك والمال بالهنغارية: فتح حساب والتحويل والرسوم",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-cafes-pubs-ordering-drinks": {
      "hero": {
        "src": "/images/articles/buda/hungarian-cafes-pubs-ordering-drinks.jpg",
        "altEn": "Espresso and glass of water on marble table in a historic Budapest coffeehouse with chandeliers",
        "altAr": "صورة توضيحية لمقال: المقاهي والحانات بالهنغارية: كيف نطلب القهوة والمشروبات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-cafes-pubs-ordering-drinks-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-cafes-pubs-ordering-drinks-2.jpg",
        "altEn": "Ruin pub courtyard in the Jewish Quarter at dusk with mismatched furniture and string lights, patrons distant",
        "altAr": "صورة توضيحية لمقال: المقاهي والحانات بالهنغارية: كيف نطلب القهوة والمشروبات",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-consonants-p-v-c-for-arabic-speakers": {
      "hero": {
        "src": "/images/articles/buda/hungarian-consonants-p-v-c-for-arabic-speakers.jpg",
        "altEn": "Still life of peppers, paprika string and a pot of cream on a Hungarian kitchen table",
        "altAr": "صورة توضيحية لمقال: الأصوات الساكنة الهنغارية للمتعلم العربي: p وv وc وميزة الشدة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-consonants-p-v-c-for-arabic-speakers-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-consonants-p-v-c-for-arabic-speakers-2.jpg",
        "altEn": "Student seen from behind at a university lecture hall desk practising pronunciation with a mirror and notes",
        "altAr": "صورة توضيحية لمقال: الأصوات الساكنة الهنغارية للمتعلم العربي: p وv وc وميزة الشدة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-customer-service-complaints-returns": {
      "hero": {
        "src": "/images/articles/buda/hungarian-customer-service-complaints-returns.jpg",
        "altEn": "Shop counter with bagged purchase and a receipt-free tray in a Budapest boutique, no people",
        "altAr": "صورة توضيحية لمقال: خدمة العملاء والشكاوى والإرجاع بالهنغارية: كيف نطلب حقنا بلطف",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-customer-service-complaints-returns-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-customer-service-complaints-returns-2.jpg",
        "altEn": "Customer seen from behind at a service desk in a Budapest shopping mall atrium, distant",
        "altAr": "صورة توضيحية لمقال: خدمة العملاء والشكاوى والإرجاع بالهنغارية: كيف نطلب حقنا بلطف",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-dative-nak-nek": {
      "hero": {
        "src": "/images/articles/buda/hungarian-dative-nak-nek.jpg",
        "altEn": "Hands passing a small wrapped gift across a cafe table in Budapest, shallow focus, warm window light",
        "altAr": "صورة توضيحية لمقال: الهنغارية -nak/-nek: العطاء لشخص وقول عندي",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-dative-nak-nek-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-dative-nak-nek-2.jpg",
        "altEn": "Wooden key ring with a house key resting on a Budapest apartment entrance table beside a handwritten blank card",
        "altAr": "صورة توضيحية لمقال: الهنغارية -nak/-nek: العطاء لشخص وقول عندي",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-definite-ja-ssa-hozza-endings": {
      "hero": {
        "src": "/images/articles/buda/hungarian-definite-ja-ssa-hozza-endings.jpg",
        "altEn": "Waiter's hand setting a plate of chicken paprikash on a Budapest restaurant table, red checked cloth",
        "altAr": "صورة توضيحية لمقال: النهايات المعرّفة في الهنغارية: látja وolvassa وhozza ولماذا تختلف",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-definite-ja-ssa-hozza-endings-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-definite-ja-ssa-hozza-endings-2.jpg",
        "altEn": "Wooden reading desk with open newspaper stack beside a coffee at a Ruin pub in Budapest, no legible text",
        "altAr": "صورة توضيحية لمقال: النهايات المعرّفة في الهنغارية: látja وolvassa وhozza ولماذا تختلف",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-eszik-iszik-irregular-verbs": {
      "hero": {
        "src": "/images/articles/buda/hungarian-eszik-iszik-irregular-verbs.jpg",
        "altEn": "Bowl of goulash with bread on a rustic table in a Hungarian csárda, steam rising",
        "altAr": "صورة توضيحية لمقال: الهنغارية eszik وiszik: الفعلان الشاذان اللذان تستعملهما كل يوم",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-eszik-iszik-irregular-verbs-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-eszik-iszik-irregular-verbs-2.jpg",
        "altEn": "Glass of Tokaji wine and a plate of cheese on a terrace overlooking Tokaj vineyards at sunset",
        "altAr": "صورة توضيحية لمقال: الهنغارية eszik وiszik: الفعلان الشاذان اللذان تستعملهما كل يوم",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-festivals-markets-events-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-festivals-markets-events-words.jpg",
        "altEn": "Christmas market stalls on Vörösmarty tér glowing at dusk with visitors distant, no legible signs",
        "altAr": "صورة توضيحية لمقال: المهرجانات والأسواق والفعاليات في المجر: كلمات للخروج والمشاركة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-festivals-markets-events-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-festivals-markets-events-words-2.jpg",
        "altEn": "Strings of dried paprika and folk embroidered cloths at a summer street festival stall in Hungary",
        "altAr": "صورة توضيحية لمقال: المهرجانات والأسواق والفعاليات في المجر: كلمات للخروج والمشاركة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-flashcards-spaced-repetition": {
      "hero": {
        "src": "/images/articles/buda/hungarian-flashcards-spaced-repetition.jpg",
        "altEn": "Neat stack of blank paper flashcards with a pencil and coffee on a desk by a Budapest window",
        "altAr": "صورة توضيحية لمقال: بطاقات الكلمات والتكرار المتباعد: كيف نبني بطاقات هنغارية فعالة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-flashcards-spaced-repetition-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-flashcards-spaced-repetition-2.jpg",
        "altEn": "Student seen from behind reviewing cards at a long table in a bright Budapest cafe",
        "altAr": "صورة توضيحية لمقال: بطاقات الكلمات والتكرار المتباعد: كيف نبني بطاقات هنغارية فعالة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-front-rounded-vowels-oe-ue": {
      "hero": {
        "src": "/images/articles/buda/hungarian-front-rounded-vowels-oe-ue.jpg",
        "altEn": "Stone window with climbing roses of a Budapest apartment looking onto a green courtyard, autumn light",
        "altAr": "صورة توضيحية لمقال: أصوات ö وü وő وű في الهنغارية: حروف متحركة غير موجودة في العربية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-front-rounded-vowels-oe-ue-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-front-rounded-vowels-oe-ue-2.jpg",
        "altEn": "Lone walker seen from behind under tall plane trees on Andrássy út in autumn, fallen leaves",
        "altAr": "صورة توضيحية لمقال: أصوات ö وü وő وű في الهنغارية: حروف متحركة غير موجودة في العربية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-health-insurance-gp-appointments": {
      "hero": {
        "src": "/images/articles/buda/hungarian-health-insurance-gp-appointments.jpg",
        "altEn": "Quiet clinic waiting room with wooden chairs and a plant, a patient far away reading, Budapest district",
        "altAr": "صورة توضيحية لمقال: التأمين الصحي والطبيب العام بالهنغارية: المواعيد والإحالات والوصفات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-health-insurance-gp-appointments-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-health-insurance-gp-appointments-2.jpg",
        "altEn": "Stethoscope and folded blank forms on a doctor's desk by a window with Budapest rooftops",
        "altAr": "صورة توضيحية لمقال: التأمين الصحي والطبيب العام بالهنغارية: المواعيد والإحالات والوصفات",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-hoz-hez-hoz-endings": {
      "hero": {
        "src": "/images/articles/buda/hungarian-hoz-hez-hoz-endings.jpg",
        "altEn": "Person seen from behind walking up a stairwell of a Budapest courtyard apartment block toward a wooden door",
        "altAr": "صورة توضيحية لمقال: الهنغارية -hoz/-hez/-höz: الذهاب إلى شخص والاقتراب منه",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-hoz-hez-hoz-endings-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-hoz-hez-hoz-endings-2.jpg",
        "altEn": "Old tiled corridor with an open door and warm light at the end in a Budapest gangház, no people",
        "altAr": "صورة توضيحية لمقال: الهنغارية -hoz/-hez/-höz: الذهاب إلى شخص والاقتراب منه",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-ig-kent-ul-ert-endings": {
      "hero": {
        "src": "/images/articles/buda/hungarian-ig-kent-ul-ert-endings.jpg",
        "altEn": "Wall clock in a Budapest tram stop shelter with morning commuters waiting far away, long exposure feel",
        "altAr": "صورة توضيحية لمقال: الهنغارية -ig و-ként و-ul/-ül و-ért: حتى وبصفة وبلغة ومقابل",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-ig-kent-ul-ert-endings-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-ig-kent-ul-ert-endings-2.jpg",
        "altEn": "Notebook and pencil on a table at a Budapest university cafe with a coffee and window light",
        "altAr": "صورة توضيحية لمقال: الهنغارية -ig و-ként و-ul/-ül و-ért: حتى وبصفة وبلغة ومقابل",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-infinitive-uses": {
      "hero": {
        "src": "/images/articles/buda/hungarian-infinitive-uses.jpg",
        "altEn": "Hands holding a Hungarian phrase notebook open on a table in a sunny Pest cafe terrace, no legible text",
        "altAr": "صورة توضيحية لمقال: المصدر الهنغاري: -ni بعد أحب وأستطيع وأريد وجيد أن",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-infinitive-uses-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-infinitive-uses-2.jpg",
        "altEn": "Running shoes by a lakeside path on Margaret Island, jogging track empty in the early morning mist",
        "altAr": "صورة توضيحية لمقال: المصدر الهنغاري: -ni بعد أحب وأستطيع وأريد وجيد أن",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-instrumental-val-vel": {
      "hero": {
        "src": "/images/articles/buda/hungarian-instrumental-val-vel.jpg",
        "altEn": "Yellow tram carriage gliding along the Danube embankment in Budapest at golden hour, seen from the pavement",
        "altAr": "صورة توضيحية لمقال: الهنغارية -val/-vel: كيف نقول مع وبواسطة وبالحافلة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-instrumental-val-vel-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-instrumental-val-vel-2.jpg",
        "altEn": "Two friends seen from behind sharing a bench on a Budapest ferry deck, Danube and Parliament blurred in the distance",
        "altAr": "صورة توضيحية لمقال: الهنغارية -val/-vel: كيف نقول مع وبواسطة وبالحافلة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-lak-lek-i-see-you": {
      "hero": {
        "src": "/images/articles/buda/hungarian-lak-lek-i-see-you.jpg",
        "altEn": "Couple silhouettes on the Chain Bridge at dusk seen from behind, city lights glowing",
        "altAr": "صورة توضيحية لمقال: الهنغارية -lak/-lek: كيف نقول أحبك وأراك",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-lak-lek-i-see-you-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-lak-lek-i-see-you-2.jpg",
        "altEn": "Green iron railing of the Liberty Bridge at blue hour with Danube reflections, empty",
        "altAr": "صورة توضيحية لمقال: الهنغارية -lak/-lek: كيف نقول أحبك وأراك",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-library-campus-student-services-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-library-campus-student-services-words.jpg",
        "altEn": "Reading room of the Szabó Ervin library-style hall with long lamps and wooden tables, empty",
        "altAr": "صورة توضيحية لمقال: المكتبة والحرم الجامعي بالهنغارية: كلمات للاستعارة والقاعات والخدمات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-library-campus-student-services-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-library-campus-student-services-words-2.jpg",
        "altEn": "Student seen from behind walking among bookshelves in a Budapest university library",
        "altAr": "صورة توضيحية لمقال: المكتبة والحرم الجامعي بالهنغارية: كلمات للاستعارة والقاعات والخدمات",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-market-bakery-butcher-greengrocer-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-market-bakery-butcher-greengrocer-words.jpg",
        "altEn": "Interior of the Great Market Hall in Budapest with iron roof and stalls, shoppers distant",
        "altAr": "صورة توضيحية لمقال: السوق والمخبز والجزار وبائع الخضار بالهنغارية: كلمات الأسواق الصغيرة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-market-bakery-butcher-greengrocer-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-market-bakery-butcher-greengrocer-words-2.jpg",
        "altEn": "Bakery shelf with crusty kifli rolls and pogácsa in a Budapest bakery window, close-up",
        "altAr": "صورة توضيحية لمقال: السوق والمخبز والجزار وبائع الخضار بالهنغارية: كلمات الأسواق الصغيرة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-megy-jon-motion-verbs": {
      "hero": {
        "src": "/images/articles/buda/hungarian-megy-jon-motion-verbs.jpg",
        "altEn": "Metro escalator in Budapest M2 line with a few commuters descending, seen from above, motion blur",
        "altAr": "صورة توضيحية لمقال: الهنغارية megy وjön: يذهب ويأتي بكل صيغهما",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-megy-jon-motion-verbs-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-megy-jon-motion-verbs-2.jpg",
        "altEn": "Blue suburban HÉV train approaching a platform in the Budapest outskirts, afternoon light",
        "altAr": "صورة توضيحية لمقال: الهنغارية megy وjön: يذهب ويأتي بكل صيغهما",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-nal-nel-tol-tol-endings": {
      "hero": {
        "src": "/images/articles/buda/hungarian-nal-nel-tol-tol-endings.jpg",
        "altEn": "Cozy Budapest living room with armchair, tea tray and bookshelf in soft evening light, a home visit feel",
        "altAr": "صورة توضيحية لمقال: الهنغارية -nál/-nél و-tól/-től: عند شخص ومن شخص",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-nal-nel-tol-tol-endings-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-nal-nel-tol-tol-endings-2.jpg",
        "altEn": "Train platform at Budapest Keleti station with a departing regional train, travellers small and distant",
        "altAr": "صورة توضيحية لمقال: الهنغارية -nál/-nél و-tól/-től: عند شخص ومن شخص",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-nature-animals-countryside-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-nature-animals-countryside-words.jpg",
        "altEn": "Grey cattle herd grazing on the Hortobágy puszta with a draw well in the distance",
        "altAr": "صورة توضيحية لمقال: الطبيعة والحيوانات بالهنغارية: كلمات للريف والرحلات والحديقة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-nature-animals-countryside-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-nature-animals-countryside-words-2.jpg",
        "altEn": "Deer in autumn forest of the Bükk hills among mist and golden leaves",
        "altAr": "صورة توضيحية لمقال: الطبيعة والحيوانات بالهنغارية: كلمات للريف والرحلات والحديقة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-numbers-with-singular-nouns": {
      "hero": {
        "src": "/images/articles/buda/hungarian-numbers-with-singular-nouns.jpg",
        "altEn": "Three books stacked on a bench at the edge of Margaret Island lawn, trees behind, soft light",
        "altAr": "صورة توضيحية لمقال: الأرقام والأسماء في الهنغارية: لماذا نقول három könyv وليس könyvek",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-numbers-with-singular-nouns-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-numbers-with-singular-nouns-2.jpg",
        "altEn": "Five red tram stops posts in a row along a Budapest boulevard, symmetrical perspective, empty street",
        "altAr": "صورة توضيحية لمقال: الأرقام والأسماء في الهنغارية: لماذا نقول három könyv وليس könyvek",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-on-en-ra-re-rol-rol-endings": {
      "hero": {
        "src": "/images/articles/buda/hungarian-on-en-ra-re-rol-rol-endings.jpg",
        "altEn": "Books stacked on a wooden table beside a window overlooking Budapest rooftops, one book open",
        "altAr": "صورة توضيحية لمقال: الهنغارية -on/-en/-ön و-ra/-re و-ról/-ről: على وإلى وعن وحول",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-on-en-ra-re-rol-rol-endings-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-on-en-ra-re-rol-rol-endings-2.jpg",
        "altEn": "Hiker seen from behind stepping onto a ridge path in the Mátra hills, then valley below",
        "altAr": "صورة توضيحية لمقال: الهنغارية -on/-en/-ön و-ra/-re و-ról/-ről: على وإلى وعن وحول",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-oral-exam-preparation-speaking-tasks": {
      "hero": {
        "src": "/images/articles/buda/hungarian-oral-exam-preparation-speaking-tasks.jpg",
        "altEn": "Empty exam room with two chairs and a table at a Budapest language centre, soft daylight",
        "altAr": "صورة توضيحية لمقال: التحضير للامتحان الشفهي بالهنغارية: مهام الكلام وجمل تكسب الوقت",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-oral-exam-preparation-speaking-tasks-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-oral-exam-preparation-speaking-tasks-2.jpg",
        "altEn": "Student seen from behind pacing practising speech on Buda Castle terrace with skyline",
        "altAr": "صورة توضيحية لمقال: التحضير للامتحان الشفهي بالهنغارية: مهام الكلام وجمل تكسب الوقت",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-phone-calls-words-and-phrases": {
      "hero": {
        "src": "/images/articles/buda/hungarian-phone-calls-words-and-phrases.jpg",
        "altEn": "Smartphone lying on a cafe table in Buda with a cup and notebook, screen dark, blurred Danube view",
        "altAr": "صورة توضيحية لمقال: المكالمات الهاتفية بالهنغارية: جمل للرد والطلب والمتابعة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-phone-calls-words-and-phrases-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-phone-calls-words-and-phrases-2.jpg",
        "altEn": "Person on a call walking along the Danube promenade seen from behind, phone to ear, evening glow",
        "altAr": "صورة توضيحية لمقال: المكالمات الهاتفية بالهنغارية: جمل للرد والطلب والمتابعة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-plural-forms-k-ak-ek": {
      "hero": {
        "src": "/images/articles/buda/hungarian-plural-forms-k-ak-ek.jpg",
        "altEn": "Rows of colourful apples, peppers and pears in crates at a Budapest covered market stall, no signs",
        "altAr": "صورة توضيحية لمقال: الجمع في الهنغارية: -k و-ak و-ek و-ok و-ök ومتى نستعملها",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-plural-forms-k-ak-ek-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-plural-forms-k-ak-ek-2.jpg",
        "altEn": "Flock of pigeons on the cobbles of Szentháromság square in Buda Castle district, early morning",
        "altAr": "صورة توضيحية لمقال: الجمع في الهنغارية: -k و-ak و-ek و-ok و-ök ومتى نستعملها",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-possessive-owner-and-plural-things": {
      "hero": {
        "src": "/images/articles/buda/hungarian-possessive-owner-and-plural-things.jpg",
        "altEn": "Bicycle leaning against a Budapest courtyard wall with a basket of flowers, personal belongings feel",
        "altAr": "صورة توضيحية لمقال: الملكية في الهنغارية: Anna könyve وa könyveim وaz enyém",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-possessive-owner-and-plural-things-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-possessive-owner-and-plural-things-2.jpg",
        "altEn": "Open wardrobe door with a coat and scarf hanging in a Budapest student dorm room, no people",
        "altAr": "صورة توضيحية لمقال: الملكية في الهنغارية: Anna könyve وa könyveim وaz enyém",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-reading-rules-digraphs-double-letters": {
      "hero": {
        "src": "/images/articles/buda/hungarian-reading-rules-digraphs-double-letters.jpg",
        "altEn": "Open book of poems on a stone ledge in Budapest city park with dappled sunlight, no legible text",
        "altAr": "صورة توضيحية لمقال: قراءة الهنغارية بشكل صحيح: s وsz وzs وcs وdzs والحروف المضاعفة ssz وggy",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-reading-rules-digraphs-double-letters-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-reading-rules-digraphs-double-letters-2.jpg",
        "altEn": "Pastry cabinet with cream cakes and slices lined in rows at a Budapest confectionery, close-up",
        "altAr": "صورة توضيحية لمقال: قراءة الهنغارية بشكل صحيح: s وsz وzs وcs وdzs والحروف المضاعفة ssz وggy",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-spelling-and-writing-mistakes-beginners": {
      "hero": {
        "src": "/images/articles/buda/hungarian-spelling-and-writing-mistakes-beginners.jpg",
        "altEn": "Fountain pen and ink blot beside an unreadable handwritten page on a desk, warm lamp",
        "altAr": "صورة توضيحية لمقال: أخطاء الكتابة والإملاء الشائعة بالهنغارية للمبتدئين",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-spelling-and-writing-mistakes-beginners-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-spelling-and-writing-mistakes-beginners-2.jpg",
        "altEn": "Wooden desk with eraser shavings, pencil and a crossed-out blank notebook page in a Budapest library",
        "altAr": "صورة توضيحية لمقال: أخطاء الكتابة والإملاء الشائعة بالهنغارية للمبتدئين",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-stem-changing-nouns": {
      "hero": {
        "src": "/images/articles/buda/hungarian-stem-changing-nouns.jpg",
        "altEn": "Glass of water and a carafe on a zinc cafe table in Budapest, afternoon sun reflections",
        "altAr": "صورة توضيحية لمقال: أسماء تتغير في الهنغارية: víz تصبح vizet وlevél تصبح levelet",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-stem-changing-nouns-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-stem-changing-nouns-2.jpg",
        "altEn": "Wooden letterbox and stack of envelopes on a Budapest courtyard windowsill, blank paper only",
        "altAr": "صورة توضيحية لمقال: أسماء تتغير في الهنغارية: víz تصبح vizet وlevél تصبح levelet",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-stress-and-intonation": {
      "hero": {
        "src": "/images/articles/buda/hungarian-stress-and-intonation.jpg",
        "altEn": "Violinist silhouette from behind busking in a Budapest underpass, small crowd distant, warm light",
        "altAr": "صورة توضيحية لمقال: النبر والتنغيم في الهنغارية: المقطع الأول والبادئات والأسئلة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-stress-and-intonation-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-stress-and-intonation-2.jpg",
        "altEn": "Old brass tram bell and handle inside a vintage Budapest tram carriage, close-up",
        "altAr": "صورة توضيحية لمقال: النبر والتنغيم في الهنغارية: المقطع الأول والبادئات والأسئلة",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-supermarket-grocery-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-supermarket-grocery-words.jpg",
        "altEn": "Supermarket aisle in Budapest with shelves of jars, pasta and pickles, a shopper far away with a basket",
        "altAr": "صورة توضيحية لمقال: كلمات السوبرماركت والبقالة بالهنغارية: من الرف إلى الكاشير",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-supermarket-grocery-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-supermarket-grocery-words-2.jpg",
        "altEn": "Checkout conveyor belt with groceries: bread, milk, tomatoes and cheese, shallow focus, no packaging text",
        "altAr": "صورة توضيحية لمقال: كلمات السوبرماركت والبقالة بالهنغارية: من الرف إلى الكاشير",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-thermal-baths-spa-pool-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-thermal-baths-spa-pool-words.jpg",
        "altEn": "Steaming outdoor yellow thermal pool at Széchenyi Baths in winter, bathers tiny and distant",
        "altAr": "صورة توضيحية لمقال: الحمامات الحرارية والسباحة بالهنغارية: كلمات للحمام والمسبح",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-thermal-baths-spa-pool-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-thermal-baths-spa-pool-words-2.jpg",
        "altEn": "Empty neo-baroque colonnade of a Budapest thermal bath with turquoise water and morning steam",
        "altAr": "صورة توضيحية لمقال: الحمامات الحرارية والسباحة بالهنغارية: كلمات للحمام والمسبح",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-university-exams-grades-credits-vocabulary": {
      "hero": {
        "src": "/images/articles/buda/hungarian-university-exams-grades-credits-vocabulary.jpg",
        "altEn": "Grand university lecture hall with wooden benches at Eötvös Loránd University, empty, high windows",
        "altAr": "صورة توضيحية لمقال: كلمات الامتحانات والدرجات والساعات المعتمدة في الجامعة الهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-university-exams-grades-credits-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-university-exams-grades-credits-vocabulary-2.jpg",
        "altEn": "Students from behind on the steps of a Budapest university building in spring, distant",
        "altAr": "صورة توضيحية لمقال: كلمات الامتحانات والدرجات والساعات المعتمدة في الجامعة الهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-utilities-bills-repairs-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-utilities-bills-repairs-words.jpg",
        "altEn": "Old gas meter and pipes in a Budapest stairwell with peeling paint, atmospheric light",
        "altAr": "صورة توضيحية لمقال: كلمات الفواتير والخدمات في البيت: الكهرباء والتدفئة والأعطال بالهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-utilities-bills-repairs-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-utilities-bills-repairs-words-2.jpg",
        "altEn": "Plumber's toolbox and wrench beside a kitchen sink in a Hungarian flat, repair scene without people",
        "altAr": "صورة توضيحية لمقال: كلمات الفواتير والخدمات في البيت: الكهرباء والتدفئة والأعطال بالهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-vowel-harmony-neutral-vowels-exceptions": {
      "hero": {
        "src": "/images/articles/buda/hungarian-vowel-harmony-neutral-vowels-exceptions.jpg",
        "altEn": "Chain Bridge stone lion statue in close-up with the bridge arch behind, morning light",
        "altAr": "صورة توضيحية لمقال: استثناءات تناسق الحروف المتحركة: híd وpapír وférfi",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-vowel-harmony-neutral-vowels-exceptions-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-vowel-harmony-neutral-vowels-exceptions-2.jpg",
        "altEn": "Arched iron bridge of Szabadság híd girders seen from below with Danube water, dramatic angle",
        "altAr": "صورة توضيحية لمقال: استثناءات تناسق الحروف المتحركة: híd وpapír وférfi",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-weekend-plans-and-invitations": {
      "hero": {
        "src": "/images/articles/buda/hungarian-weekend-plans-and-invitations.jpg",
        "altEn": "Picnic blanket with bread, wine and fruit on Margaret Island lawn, friends distant, Sunday light",
        "altAr": "صورة توضيحية لمقال: خطط نهاية الأسبوع والدعوات بالهنغارية: كيف ندعو ونقبل ونعتذر",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-weekend-plans-and-invitations-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-weekend-plans-and-invitations-2.jpg",
        "altEn": "Bicycles parked on the Danube bank at Szentendre with colourful baroque houses behind",
        "altAr": "صورة توضيحية لمقال: خطط نهاية الأسبوع والدعوات بالهنغارية: كيف ندعو ونقبل ونعتذر",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-what-makes-an-object-definite": {
      "hero": {
        "src": "/images/articles/buda/hungarian-what-makes-an-object-definite.jpg",
        "altEn": "Window of a Budapest bakery with one specific loaf displayed on a wooden shelf, warm light",
        "altAr": "صورة توضيحية لمقال: látok أم látom؟ ما الذي يجعل المفعول معرفة في الهنغارية",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-what-makes-an-object-definite-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-what-makes-an-object-definite-2.jpg",
        "altEn": "Person seen from behind pointing across the Danube toward Parliament from Fisherman's Bastion terrace",
        "altAr": "صورة توضيحية لمقال: látok أم látom؟ ما الذي يجعل المفعول معرفة في الهنغارية",
        "width": 1440,
        "height": 960
      }
    },
    "hungarian-workplace-colleagues-meetings-words": {
      "hero": {
        "src": "/images/articles/buda/hungarian-workplace-colleagues-meetings-words.jpg",
        "altEn": "Modern open office on a high floor with Budapest skyline view, desks empty, morning light",
        "altAr": "صورة توضيحية لمقال: كلمات مكان العمل بالهنغارية: الزملاء والاجتماعات والمواعيد",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-workplace-colleagues-meetings-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-workplace-colleagues-meetings-words-2.jpg",
        "altEn": "Colleagues seen from behind around a meeting table with laptops and coffee, whiteboard blank",
        "altAr": "صورة توضيحية لمقال: كلمات مكان العمل بالهنغارية: الزملاء والاجتماعات والمواعيد",
        "width": 1440,
        "height": 960
      }
    },
    "lake-balaton-travel-words-hungarian": {
      "hero": {
        "src": "/images/articles/buda/lake-balaton-travel-words-hungarian.jpg",
        "altEn": "Wooden pier stretching into calm Lake Balaton at sunset near Balatonfüred, empty",
        "altAr": "صورة توضيحية لمقال: بحيرة بالاتون بالهنغارية: كلمات للسفر والسباحة والرحلات",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/lake-balaton-travel-words-hungarian-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/lake-balaton-travel-words-hungarian-2.jpg",
        "altEn": "Swimmer far out in shallow Balaton water seen from the shore with reed beds and sailboats",
        "altAr": "صورة توضيحية لمقال: بحيرة بالاتون بالهنغارية: كلمات للسفر والسباحة والرحلات",
        "width": 1440,
        "height": 960
      }
    },
    "learn-hungarian-from-tv-series-and-youtube": {
      "hero": {
        "src": "/images/articles/buda/learn-hungarian-from-tv-series-and-youtube.jpg",
        "altEn": "Laptop on a cozy sofa in a Budapest flat showing a blurred scene, evening lamp, tea beside it",
        "altAr": "صورة توضيحية لمقال: تعلم الهنغارية من التلفزيون والمسلسلات ويوتيوب: كيف نشاهد بذكاء",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/learn-hungarian-from-tv-series-and-youtube-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/learn-hungarian-from-tv-series-and-youtube-2.jpg",
        "altEn": "Old CRT television on a wooden shelf in a retro Hungarian living room, dark screen, doily",
        "altAr": "صورة توضيحية لمقال: تعلم الهنغارية من التلفزيون والمسلسلات ويوتيوب: كيف نشاهد بذكاء",
        "width": 1440,
        "height": 960
      }
    },
    "stipendium-hungaricum-first-semester-routine-and-words": {
      "hero": {
        "src": "/images/articles/buda/stipendium-hungaricum-first-semester-routine-and-words.jpg",
        "altEn": "Dormitory desk with laptop, thermos and notebooks beside a window overlooking a Hungarian campus",
        "altAr": "صورة توضيحية لمقال: روتين الفصل الأول في منحة Stipendium Hungaricum: كلمات وعادات تساعدك",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/stipendium-hungaricum-first-semester-routine-and-words-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/stipendium-hungaricum-first-semester-routine-and-words-2.jpg",
        "altEn": "Students walking with backpacks along a tree-lined Debrecen university avenue, seen from behind",
        "altAr": "صورة توضيحية لمقال: روتين الفصل الأول في منحة Stipendium Hungaricum: كلمات وعادات تساعدك",
        "width": 1440,
        "height": 960
      }
    },
    "stipendium-hungaricum-2027-2028-how-to-apply": {
      "hero": {
        "src": "/images/articles/buda/hungarian-for-stipendium-hungaricum.jpg",
        "altEn": "International students outside a historic Budapest university",
        "altAr": "طلاب دوليون أمام جامعة تاريخية في بودابست",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/hungarian-for-stipendium-hungaricum-sm.jpg",
      "inline": {
        "src": "/images/articles/buda/hungarian-for-stipendium-hungaricum-2.jpg",
        "altEn": "A student preparing scholarship application papers",
        "altAr": "طالبة تجهّز أوراق التقديم على المنحة",
        "width": 1440,
        "height": 960
      }
    }
  },
  "maktub": {
    "fusha-vs-egyptian-arabic": {
      "hero": {
        "src": "/images/articles/maktub/fusha-vs-egyptian-arabic.jpg",
        "altEn": "Two people talking over notebooks and tea on a Cairo balcony at golden hour",
        "altAr": "شخصان يتحدثان أمام دفاتر وشاي في شرفة بالقاهرة وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/fusha-vs-egyptian-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/fusha-vs-egyptian-arabic-2.jpg",
        "altEn": "A teacher and a student comparing notes over tea in a Cairo café",
        "altAr": "معلّم وطالب يقارنان ملاحظاتهما على الشاي في مقهى بالقاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "starting-arabic-from-zero": {
      "hero": {
        "src": "/images/articles/maktub/starting-arabic-from-zero.jpg",
        "altEn": "An open notebook, pen and tea on a quiet Cairo terrace at sunset, mosque skyline in the distance",
        "altAr": "دفتر مفتوح وقلم وشاي على سطح هادئ في القاهرة وقت الغروب ومآذن في الأفق",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/starting-arabic-from-zero-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/starting-arabic-from-zero-2.jpg",
        "altEn": "A beginner tracing Arabic letters in a workbook",
        "altAr": "مبتدئ يتتبع الحروف العربية في كراسة",
        "width": 1600,
        "height": 900
      }
    },
    "why-egyptian-arabic": {
      "hero": {
        "src": "/images/articles/maktub/why-egyptian-arabic.jpg",
        "altEn": "Friends on a Cairo rooftop at sunset with the Nile and pyramids on the skyline",
        "altAr": "أصدقاء على سطح في القاهرة وقت الغروب والنيل والأهرامات في الأفق",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/why-egyptian-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/why-egyptian-arabic-2.jpg",
        "altEn": "Friends laughing together outside a Cairo juice shop",
        "altAr": "أصدقاء يضحكون معًا أمام محل عصير في القاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "how-long-to-learn-arabic": {
      "hero": {
        "src": "/images/articles/maktub/how-long-to-learn-arabic.jpg",
        "altEn": "A group chatting and studying together on a Red Sea beach terrace at sunset",
        "altAr": "مجموعة تتحدث وتذاكر معًا على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/how-long-to-learn-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/how-long-to-learn-arabic-2.jpg",
        "altEn": "An hourglass and a notebook on a sunny Cairo terrace",
        "altAr": "ساعة رملية ودفتر على شرفة مشمسة في القاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-english-speakers-challenges": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-english-speakers-challenges.jpg",
        "altEn": "A man on a video call with a laptop on a Cairo terrace, mosque skyline at sunset",
        "altAr": "رجل في مكالمة فيديو على لابتوب في شرفة بالقاهرة ومآذن في الأفق وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-english-speakers-challenges-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-for-english-speakers-challenges-2.jpg",
        "altEn": "A student practising Arabic sounds with a teacher",
        "altAr": "طالبة تتدرب على الأصوات العربية مع معلّمتها",
        "width": 1600,
        "height": 900
      }
    },
    "best-way-to-learn-arabic-alphabet": {
      "hero": {
        "src": "/images/articles/maktub/best-way-to-learn-arabic-alphabet.jpg",
        "altEn": "An open notebook and pen on a Cairo terrace table at sunset, ready for writing practice",
        "altAr": "دفتر مفتوح وقلم على طاولة في شرفة بالقاهرة وقت الغروب جاهزان لتمرين الكتابة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/best-way-to-learn-arabic-alphabet-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/best-way-to-learn-arabic-alphabet-2.jpg",
        "altEn": "Wooden letter blocks beside a notebook",
        "altAr": "مكعبات حروف خشبية بجوار دفتر",
        "width": 1600,
        "height": 900
      }
    },
    "online-tutor-vs-language-app": {
      "hero": {
        "src": "/images/articles/maktub/online-tutor-vs-language-app.jpg",
        "altEn": "Two people in conversation over a laptop on a Marrakech rooftop at sunset",
        "altAr": "شخصان يتحدثان أمام لابتوب على سطح في مراكش وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/online-tutor-vs-language-app-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/online-tutor-vs-language-app-2.jpg",
        "altEn": "A learner in an online lesson with a phone beside the laptop",
        "altAr": "متعلّم في درس أونلاين وهاتفه بجوار اللابتوب",
        "width": 1600,
        "height": 900
      }
    },
    "business-arabic-what-you-actually-need": {
      "hero": {
        "src": "/images/articles/maktub/business-arabic-what-you-actually-need.jpg",
        "altEn": "Two people in conversation over a laptop with the Dubai skyline in the background",
        "altAr": "شخصان يتحدثان أمام لابتوب وأبراج دبي في الخلفية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/business-arabic-what-you-actually-need-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/business-arabic-what-you-actually-need-2.jpg",
        "altEn": "Colleagues shaking hands at a meeting in Cairo",
        "altAr": "زملاء يتصافحون في اجتماع بالقاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-greetings-and-etiquette": {
      "hero": {
        "src": "/images/articles/maktub/arabic-greetings-and-etiquette.jpg",
        "altEn": "Two people greeting each other warmly on an Amman terrace at sunset",
        "altAr": "شخصان يتبادلان التحية بحرارة على شرفة في عمّان وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-greetings-and-etiquette-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-greetings-and-etiquette-2.jpg",
        "altEn": "A host welcoming a guest at the door",
        "altAr": "مضيف يرحب بضيف عند الباب",
        "width": 1600,
        "height": 900
      }
    },
    "egyptian-vs-levantine-vs-gulf-arabic": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-vs-levantine-vs-gulf-arabic.jpg",
        "altEn": "A mixed group in Egyptian, Levantine and Gulf dress chatting together on a Cairo rooftop at sunset",
        "altAr": "مجموعة بأزياء مصرية وشامية وخليجية تتحدث معًا على سطح في القاهرة وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-vs-levantine-vs-gulf-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/egyptian-vs-levantine-vs-gulf-arabic-2.jpg",
        "altEn": "Traders chatting at a busy market stall",
        "altAr": "تجار يتحدثون عند كشك في سوق مزدحم",
        "width": 1600,
        "height": 900
      }
    },
    "traveling-to-egypt-how-much-arabic": {
      "hero": {
        "src": "/images/articles/maktub/traveling-to-egypt-how-much-arabic.jpg",
        "altEn": "Friends laughing together closely on a Cairo terrace at sunset",
        "altAr": "أصدقاء يضحكون معًا على شرفة في القاهرة وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/traveling-to-egypt-how-much-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/traveling-to-egypt-how-much-arabic-2.jpg",
        "altEn": "A tourist talking with a local guide near the pyramids",
        "altAr": "سائحة تتحدث مع مرشد محلي قرب الأهرامات",
        "width": 1600,
        "height": 900
      }
    },
    "fusha-quranic-arabic-religious-study": {
      "hero": {
        "src": "/images/articles/maktub/fusha-quranic-arabic-religious-study.jpg",
        "altEn": "A group talking together on a terrace overlooking Petra's ancient Treasury at sunset",
        "altAr": "مجموعة تتحدث على شرفة تطل على الخزنة في البتراء وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/fusha-quranic-arabic-religious-study-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/fusha-quranic-arabic-religious-study-2.jpg",
        "altEn": "Students studying with a teacher in a mosque courtyard",
        "altAr": "طلاب يدرسون مع معلّمهم في صحن مسجد",
        "width": 1600,
        "height": 900
      }
    },
    "one-on-one-tutoring-vs-classroom-arabic": {
      "hero": {
        "src": "/images/articles/maktub/one-on-one-tutoring-vs-classroom-arabic.jpg",
        "altEn": "A group of five talking together on an Amman rooftop overlooking the old city at sunset",
        "altAr": "خمسة أشخاص يتحدثون على سطح في عمّان يطل على المدينة القديمة وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/one-on-one-tutoring-vs-classroom-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/one-on-one-tutoring-vs-classroom-arabic-2.jpg",
        "altEn": "A small group class of Arabic learners",
        "altAr": "فصل صغير لمتعلّمي العربية",
        "width": 1600,
        "height": 900
      }
    },
    "egyptian-arabic-phrases-for-beginners": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-arabic-phrases-for-beginners.jpg",
        "altEn": "Three friends with open notebooks and tea on a Red Sea beach terrace at sunset",
        "altAr": "ثلاثة أصدقاء مع دفاتر مفتوحة وشاي على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-arabic-phrases-for-beginners-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/egyptian-arabic-phrases-for-beginners-2.jpg",
        "altEn": "A visitor ordering falafel from a Cairo street vendor",
        "altAr": "زائر يطلب طعمية من بائع في شارع بالقاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-korean-speakers": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-korean-speakers.jpg",
        "altEn": "Two men talking over a laptop and tea on a Red Sea beach terrace at sunset",
        "altAr": "رجلان يتحدثان أمام لابتوب وشاي على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-korean-speakers-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-for-korean-speakers-2.jpg",
        "altEn": "A Korean student practising Arabic with an Egyptian friend",
        "altAr": "طالبة كورية تتدرب على العربية مع صديقة مصرية",
        "width": 1600,
        "height": 900
      }
    },
    "how-much-does-learning-arabic-cost": {
      "hero": {
        "src": "/images/articles/maktub/how-much-does-learning-arabic-cost.jpg",
        "altEn": "A group chatting and studying together on a Red Sea beach terrace at sunset",
        "altAr": "مجموعة تتحدث وتذاكر معًا على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/how-much-does-learning-arabic-cost-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/how-much-does-learning-arabic-cost-2.jpg",
        "altEn": "A planner and a textbook on a study desk",
        "altAr": "مفكرة وكتاب دراسي على مكتب",
        "width": 1600,
        "height": 900
      }
    },
    "learning-arabic-from-egyptian-movies-and-tv": {
      "hero": {
        "src": "/images/articles/maktub/learning-arabic-from-egyptian-movies-and-tv.jpg",
        "altEn": "Two women talking over tea on a Red Sea beach terrace at sunset",
        "altAr": "امرأتان تتحدثان مع الشاي على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/learning-arabic-from-egyptian-movies-and-tv-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/learning-arabic-from-egyptian-movies-and-tv-2.jpg",
        "altEn": "Friends watching an Egyptian film together at night",
        "altAr": "أصدقاء يشاهدون فيلمًا مصريًا معًا ليلًا",
        "width": 1600,
        "height": 900
      }
    },
    "common-beginner-mistakes-learning-arabic": {
      "hero": {
        "src": "/images/articles/maktub/common-beginner-mistakes-learning-arabic.jpg",
        "altEn": "A group talking together on a Marrakech rooftop at sunset",
        "altAr": "مجموعة تتحدث معًا على سطح في مراكش وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/common-beginner-mistakes-learning-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/common-beginner-mistakes-learning-arabic-2.jpg",
        "altEn": "A teacher gently correcting a notebook",
        "altAr": "معلّمة تصحح دفتر طالب بلطف",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-root-system-explained": {
      "hero": {
        "src": "/images/articles/maktub/arabic-root-system-explained.jpg",
        "altEn": "A student browsing Arabic books in an old Cairo bookshop",
        "altAr": "طالب يتصفح كتبًا عربية في مكتبة قديمة بالقاهرة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-root-system-explained-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-root-system-explained-2.jpg",
        "altEn": "Hands writing Arabic letters in a notebook",
        "altAr": "يدان تكتبان حروفًا عربية في دفتر",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-numbers-and-counting": {
      "hero": {
        "src": "/images/articles/maktub/arabic-numbers-and-counting.jpg",
        "altEn": "A seller weighing tomatoes at a Cairo market",
        "altAr": "بائع يزن الطماطم في سوق بالقاهرة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-numbers-and-counting-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-numbers-and-counting-2.jpg",
        "altEn": "A hand counting Egyptian money",
        "altAr": "يد تعدّ نقودًا مصرية",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-verb-patterns-awzan": {
      "hero": {
        "src": "/images/articles/maktub/arabic-verb-patterns-awzan.jpg",
        "altEn": "An Arabic teacher explaining to two adult students",
        "altAr": "معلّمة عربية تشرح لطالبين بالغين",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-verb-patterns-awzan-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-verb-patterns-awzan-2.jpg",
        "altEn": "A learner studying on a Cairo rooftop at sunset",
        "altAr": "متعلّم يذاكر على سطح في القاهرة وقت الغروب",
        "width": 1600,
        "height": 900
      }
    },
    "sun-and-moon-letters": {
      "hero": {
        "src": "/images/articles/maktub/sun-and-moon-letters.jpg",
        "altEn": "Sunrise over the Nile with feluccas",
        "altAr": "شروق الشمس فوق النيل مع المراكب الشراعية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/sun-and-moon-letters-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/sun-and-moon-letters-2.jpg",
        "altEn": "A full moon over the desert near Siwa",
        "altAr": "بدر فوق صحراء سيوة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-pronouns-and-gender": {
      "hero": {
        "src": "/images/articles/maktub/arabic-pronouns-and-gender.jpg",
        "altEn": "Learners practising an Arabic dialogue in a Cairo café",
        "altAr": "متعلّمون يتدربون على حوار عربي في مقهى بالقاهرة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-pronouns-and-gender-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-pronouns-and-gender-2.jpg",
        "altEn": "An Egyptian grandmother talking with her grandchildren",
        "altAr": "جدة مصرية تتحدث مع أحفادها",
        "width": 1600,
        "height": 900
      }
    },
    "egyptian-arabic-restaurant-phrases": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-arabic-restaurant-phrases.jpg",
        "altEn": "A waiter serving koshary in a downtown Cairo restaurant",
        "altAr": "نادل يقدّم الكشري في مطعم بوسط القاهرة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-arabic-restaurant-phrases-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/egyptian-arabic-restaurant-phrases-2.jpg",
        "altEn": "Ordering tea at a traditional Cairo coffeehouse",
        "altAr": "طلب شاي في مقهى بلدي بالقاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-heritage-learners": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-heritage-learners.jpg",
        "altEn": "A grandfather teaching his granddaughter Arabic letters",
        "altAr": "جد يعلّم حفيدته الحروف العربية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-heritage-learners-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-for-heritage-learners-2.jpg",
        "altEn": "A family greeting relatives at Cairo airport",
        "altAr": "عائلة تستقبل أقاربها في مطار القاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-diacritics-harakat": {
      "hero": {
        "src": "/images/articles/maktub/arabic-diacritics-harakat.jpg",
        "altEn": "An open Arabic book under a reading lamp",
        "altAr": "كتاب عربي مفتوح تحت ضوء مصباح قراءة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-diacritics-harakat-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-diacritics-harakat-2.jpg",
        "altEn": "A calligrapher's hand with a reed pen and ink",
        "altAr": "يد خطاط تمسك قلم القصب والحبر",
        "width": 1600,
        "height": 900
      }
    },
    "how-to-use-an-arabic-dictionary": {
      "hero": {
        "src": "/images/articles/maktub/how-to-use-an-arabic-dictionary.jpg",
        "altEn": "A learner looking up a word in a thick dictionary",
        "altAr": "متعلّم يبحث عن كلمة في قاموس كبير",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/how-to-use-an-arabic-dictionary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/how-to-use-an-arabic-dictionary-2.jpg",
        "altEn": "Old books at the Azbakeya book market",
        "altAr": "كتب قديمة في سوق الأزبكية",
        "width": 1600,
        "height": 900
      }
    },
    "ramadan-arabic-phrases": {
      "hero": {
        "src": "/images/articles/maktub/ramadan-arabic-phrases.jpg",
        "altEn": "Ramadan lanterns across a Cairo street at night",
        "altAr": "فوانيس رمضان في شارع بالقاهرة ليلًا",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/ramadan-arabic-phrases-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/ramadan-arabic-phrases-2.jpg",
        "altEn": "A family around the iftar table",
        "altAr": "عائلة حول مائدة الإفطار",
        "width": 1600,
        "height": 900
      }
    },
    "remember-arabic-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/remember-arabic-vocabulary.jpg",
        "altEn": "A learner reviewing Arabic word cards with tea",
        "altAr": "متعلّمة تراجع بطاقات كلمات عربية مع الشاي",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/remember-arabic-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/remember-arabic-vocabulary-2.jpg",
        "altEn": "Friends chatting on a felucca at sunset",
        "altAr": "أصدقاء يتحدثون على مركب شراعي وقت الغروب",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-broken-plurals": {
      "hero": {
        "src": "/images/articles/maktub/arabic-broken-plurals.jpg",
        "altEn": "Rows of clay pots in a Fustat workshop",
        "altAr": "صفوف من الأواني الفخارية في ورشة بالفسطاط",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-broken-plurals-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-broken-plurals-2.jpg",
        "altEn": "Seagulls over the sea in Alexandria",
        "altAr": "طيور النورس فوق البحر في الإسكندرية",
        "width": 1600,
        "height": 900
      }
    },
    "shopping-and-bargaining-in-egyptian-arabic": {
      "hero": {
        "src": "/images/articles/maktub/shopping-and-bargaining-in-egyptian-arabic.jpg",
        "altEn": "Bargaining for a lantern in Khan el-Khalili",
        "altAr": "مساومة على فانوس في خان الخليلي",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/shopping-and-bargaining-in-egyptian-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/shopping-and-bargaining-in-egyptian-arabic-2.jpg",
        "altEn": "A spice shop with colourful sacks in Cairo",
        "altAr": "محل توابل بأجولة ملونة في القاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "learn-arabic-with-news": {
      "hero": {
        "src": "/images/articles/maktub/learn-arabic-with-news.jpg",
        "altEn": "A learner taking notes while watching the news",
        "altAr": "متعلّم يدوّن ملاحظات أثناء مشاهدة الأخبار",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/learn-arabic-with-news-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/learn-arabic-with-news-2.jpg",
        "altEn": "Newspapers on a Cairo kiosk in the morning",
        "altAr": "جرائد على كشك في القاهرة صباحًا",
        "width": 1600,
        "height": 900
      }
    },
    "directions-and-taxis-in-cairo": {
      "hero": {
        "src": "/images/articles/maktub/directions-and-taxis-in-cairo.jpg",
        "altEn": "A Cairo taxi stopping for a passenger",
        "altAr": "تاكسي قاهري يتوقف لراكب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/directions-and-taxis-in-cairo-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/directions-and-taxis-in-cairo-2.jpg",
        "altEn": "A visitor asking for directions in downtown Cairo",
        "altAr": "زائرة تسأل عن الطريق في وسط القاهرة",
        "width": 1600,
        "height": 900
      }
    },
    "al-kitaab-textbook-guide": {
      "hero": {
        "src": "/images/articles/maktub/al-kitaab-textbook-guide.jpg",
        "altEn": "An open textbook with notes and a highlighter on a cafe table in Cairo",
        "altAr": "صورة توضيحية لمقال: الكتاب: كيف تستفيد من أشهر سلسلة كتب لتعليم العربية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/al-kitaab-textbook-guide-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/al-kitaab-textbook-guide-2.jpg",
        "altEn": "An open textbook and a notebook with a highlighter on a table, top-down",
        "altAr": "صورة توضيحية لمقال: الكتاب: كيف تستفيد من أشهر سلسلة كتب لتعليم العربية",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-adjective-agreement": {
      "hero": {
        "src": "/images/articles/maktub/arabic-adjective-agreement.jpg",
        "altEn": "A vendor displaying colourful scarves of different sizes at a Cairo market",
        "altAr": "صورة توضيحية لمقال: الصفات في العربية: الموضع والمطابقة بكل بساطة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-adjective-agreement-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-adjective-agreement-2.jpg",
        "altEn": "A row of colourful scarves hanging in a Cairo market, shallow focus",
        "altAr": "صورة توضيحية لمقال: الصفات في العربية: الموضع والمطابقة بكل بساطة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-at-the-doctor-in-egypt": {
      "hero": {
        "src": "/images/articles/maktub/arabic-at-the-doctor-in-egypt.jpg",
        "altEn": "A friendly doctor talking with a patient in a bright clinic in Cairo",
        "altAr": "صورة توضيحية لمقال: العربية عند الطبيب وفي الصيدلية في مصر: عبارات تساعدك حين تمرض",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-at-the-doctor-in-egypt-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-at-the-doctor-in-egypt-2.jpg",
        "altEn": "A stethoscope and a clipboard on a clean desk, soft light",
        "altAr": "صورة توضيحية لمقال: العربية عند الطبيب وفي الصيدلية في مصر: عبارات تساعدك حين تمرض",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-calligraphy-styles": {
      "hero": {
        "src": "/images/articles/maktub/arabic-calligraphy-styles.jpg",
        "altEn": "A calligrapher at work with a reed pen in a quiet Cairo studio, concentrated",
        "altAr": "صورة توضيحية لمقال: أنواع الخط العربي للمتعلمين: النسخ والرقعة والثلث والديواني والكوفي",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-calligraphy-styles-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-calligraphy-styles-2.jpg",
        "altEn": "Close-up of ink, a reed pen and handmade paper on a wooden table",
        "altAr": "صورة توضيحية لمقال: أنواع الخط العربي للمتعلمين: النسخ والرقعة والثلث والديواني والكوفي",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-colors-and-adjectives": {
      "hero": {
        "src": "/images/articles/maktub/arabic-colors-and-adjectives.jpg",
        "altEn": "A vivid spice and colour stall in Khan el-Khalili, Cairo, vendor arranging goods",
        "altAr": "صورة توضيحية لمقال: الألوان والصفات في العربية: ترتيب الكلمات والتذكير والتأنيث ونمط أحمر وحمراء",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-colors-and-adjectives-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-colors-and-adjectives-2.jpg",
        "altEn": "A fan of colourful fabric swatches on a wooden table, daylight",
        "altAr": "صورة توضيحية لمقال: الألوان والصفات في العربية: ترتيب الكلمات والتذكير والتأنيث ونمط أحمر وحمراء",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-days-months-hijri-calendar": {
      "hero": {
        "src": "/images/articles/maktub/arabic-days-months-hijri-calendar.jpg",
        "altEn": "Cairo skyline at dusk with a thin crescent moon above minarets",
        "altAr": "صورة توضيحية لمقال: أيام الأسبوع والشهور والتقويم الهجري في العربية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-days-months-hijri-calendar-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-days-months-hijri-calendar-2.jpg",
        "altEn": "A wall calendar and a small lantern on a desk, warm light",
        "altAr": "صورة توضيحية لمقال: أيام الأسبوع والشهور والتقويم الهجري في العربية",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-dual-form": {
      "hero": {
        "src": "/images/articles/maktub/arabic-dual-form.jpg",
        "altEn": "Two friends sharing tea glasses at a Cairo street cafe, warm evening light",
        "altAr": "صورة توضيحية لمقال: المثنى في العربية: كيف تقول اثنين من أي شيء",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-dual-form-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-dual-form-2.jpg",
        "altEn": "Two glasses of tea side by side on a brass tray in Cairo, warm light",
        "altAr": "صورة توضيحية لمقال: المثنى في العربية: كيف تقول اثنين من أي شيء",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-family-words": {
      "hero": {
        "src": "/images/articles/maktub/arabic-family-words.jpg",
        "altEn": "An Egyptian family sharing a meal around a low table, warm and joyful",
        "altAr": "صورة توضيحية لمقال: كلمات العائلة في العربية: العم والخال والعمة والخالة وكل الباقين",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-family-words-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-family-words-2.jpg",
        "altEn": "A framed family photo on a sideboard beside a vase of flowers",
        "altAr": "صورة توضيحية لمقال: كلمات العائلة في العربية: العم والخال والعمة والخالة وكل الباقين",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-travel-in-jordan": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-travel-in-jordan.jpg",
        "altEn": "A traveller in front of the Treasury at Petra in the morning light",
        "altAr": "صورة توضيحية لمقال: العربية للسفر في الأردن: عمّان وبترا ووادي رم",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-travel-in-jordan-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-for-travel-in-jordan-2.jpg",
        "altEn": "The rose-red rock facade of Petra at sunrise, no people in front",
        "altAr": "صورة توضيحية لمقال: العربية للسفر في الأردن: عمّان وبترا ووادي رم",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-travel-in-morocco": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-travel-in-morocco.jpg",
        "altEn": "A traveller walking through the blue streets of Chefchaouen",
        "altAr": "صورة توضيحية لمقال: العربية للسفر في المغرب: الأسواق والرياضات وشاي النعناع",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-travel-in-morocco-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-for-travel-in-morocco-2.jpg",
        "altEn": "A blue painted doorway in Chefchaouen, close-up, warm light",
        "altAr": "صورة توضيحية لمقال: العربية للسفر في المغرب: الأسواق والرياضات وشاي النعناع",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-hamza-spelling-basics": {
      "hero": {
        "src": "/images/articles/maktub/arabic-hamza-spelling-basics.jpg",
        "altEn": "A teacher and student bent over a desk checking a notebook, soft window light, Cairo",
        "altAr": "صورة توضيحية لمقال: الهمزة في الإملاء العربي: أين تُكتب ولماذا",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-hamza-spelling-basics-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-hamza-spelling-basics-2.jpg",
        "altEn": "A notebook with a pencil and an eraser on a school desk, soft light",
        "altAr": "صورة توضيحية لمقال: الهمزة في الإملاء العربي: أين تُكتب ولماذا",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-idafa-possession": {
      "hero": {
        "src": "/images/articles/maktub/arabic-idafa-possession.jpg",
        "altEn": "A neat row of shopfronts in an old Cairo street, warm light",
        "altAr": "صورة توضيحية لمقال: الإضافة وضمائر الملكية: كيف تقول كتابي وكتابك وكتاب الطالب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-idafa-possession-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-idafa-possession-2.jpg",
        "altEn": "A set of keys and a notebook on a table, shallow focus",
        "altAr": "صورة توضيحية لمقال: الإضافة وضمائر الملكية: كيف تقول كتابي وكتابك وكتاب الطالب",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-letters-that-do-not-connect": {
      "hero": {
        "src": "/images/articles/maktub/arabic-letters-that-do-not-connect.jpg",
        "altEn": "A close-up of a calligraphy pen tracing a stroke on handmade paper, no readable writing",
        "altAr": "صورة توضيحية لمقال: الحروف الستة التي لا تتصل بما بعدها في العربية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-letters-that-do-not-connect-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-letters-that-do-not-connect-2.jpg",
        "altEn": "A reed pen and ink pot on handmade paper, close-up, no readable writing",
        "altAr": "صورة توضيحية لمقال: الحروف الستة التي لا تتصل بما بعدها في العربية",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-negation": {
      "hero": {
        "src": "/images/articles/maktub/arabic-negation.jpg",
        "altEn": "A traveller shaking his head politely at a market vendor offering goods in Cairo",
        "altAr": "صورة توضيحية لمقال: النفي في العربية: لا وما ولم ولن وليس، و«مش» المصرية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-negation-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-negation-2.jpg",
        "altEn": "A hand holding up a stop-style palm gesture, neutral background, soft light",
        "altAr": "صورة توضيحية لمقال: النفي في العربية: لا وما ولم ولن وليس، و«مش» المصرية",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-past-tense-verbs": {
      "hero": {
        "src": "/images/articles/maktub/arabic-past-tense-verbs.jpg",
        "altEn": "An older man telling a story to young listeners on a Cairo rooftop at sunset",
        "altAr": "صورة توضيحية لمقال: الفعل الماضي في العربية: كيف تخبرك نهاية الفعل بمن قام به",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-past-tense-verbs-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-past-tense-verbs-2.jpg",
        "altEn": "An open old book and a fountain pen on a wooden desk, soft light",
        "altAr": "صورة توضيحية لمقال: الفعل الماضي في العربية: كيف تخبرك نهاية الفعل بمن قام به",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-prepositions-basics": {
      "hero": {
        "src": "/images/articles/maktub/arabic-prepositions-basics.jpg",
        "altEn": "A cat sitting on a wooden bench beside a Cairo cafe, in front of the door, golden light",
        "altAr": "صورة توضيحية لمقال: حروف الجر في العربية: الكلمات الصغيرة التي تحتاجها في كل جملة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-prepositions-basics-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-prepositions-basics-2.jpg",
        "altEn": "A cat sitting under a table at a Cairo cafe, warm evening light",
        "altAr": "صورة توضيحية لمقال: حروف الجر في العربية: الكلمات الصغيرة التي تحتاجها في كل جملة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-proficiency-tests-and-levels": {
      "hero": {
        "src": "/images/articles/maktub/arabic-proficiency-tests-and-levels.jpg",
        "altEn": "A student sitting an exam in a quiet university hall in Cairo, focus",
        "altAr": "صورة توضيحية لمقال: اختبارات الكفاءة في اللغة العربية ومستوياتها: كيف تقيس مستواك",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-proficiency-tests-and-levels-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-proficiency-tests-and-levels-2.jpg",
        "altEn": "An exam answer sheet and a pencil on a desk in a quiet hall, soft light",
        "altAr": "صورة توضيحية لمقال: اختبارات الكفاءة في اللغة العربية ومستوياتها: كيف تقيس مستواك",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-question-words": {
      "hero": {
        "src": "/images/articles/maktub/arabic-question-words.jpg",
        "altEn": "A tourist asking a friendly shopkeeper a question in a Cairo bazaar, helpful smiles",
        "altAr": "صورة توضيحية لمقال: أدوات الاستفهام بالفصحى والعامية المصرية: ماذا وأين ومتى ولماذا وكيف",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-question-words-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-question-words-2.jpg",
        "altEn": "A stack of question cards fanned out on a table, shallow depth of field",
        "altAr": "صورة توضيحية لمقال: أدوات الاستفهام بالفصحى والعامية المصرية: ماذا وأين ومتى ولماذا وكيف",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-sound-plurals": {
      "hero": {
        "src": "/images/articles/maktub/arabic-sound-plurals.jpg",
        "altEn": "A group of students walking together through an old Cairo gate, friendly",
        "altAr": "صورة توضيحية لمقال: جمع المذكر السالم وجمع المؤنث السالم: الجموع السهلة التي تبنيها بنفسك",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-sound-plurals-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-sound-plurals-2.jpg",
        "altEn": "A line of students walking through an old Cairo gate seen from behind, golden light",
        "altAr": "صورة توضيحية لمقال: جمع المذكر السالم وجمع المؤنث السالم: الجموع السهلة التي تبنيها بنفسك",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-to-be-and-to-have": {
      "hero": {
        "src": "/images/articles/maktub/arabic-to-be-and-to-have.jpg",
        "altEn": "A man and woman talking at a bakery counter in Cairo, bread on shelves, friendly",
        "altAr": "صورة توضيحية لمقال: الكينونة والملكية في العربية: لا فعل لـ «يكون» في الحاضر وكيف تقول «عندي»",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-to-be-and-to-have-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-to-be-and-to-have-2.jpg",
        "altEn": "A set of keys and a notebook on a bakery counter in Cairo, warm light",
        "altAr": "صورة توضيحية لمقال: الكينونة والملكية في العربية: لا فعل لـ «يكون» في الحاضر وكيف تقول «عندي»",
        "width": 1600,
        "height": 900
      }
    },
    "arabizi-texting-in-arabic": {
      "hero": {
        "src": "/images/articles/maktub/arabizi-texting-in-arabic.jpg",
        "altEn": "Two young Egyptians laughing at a phone screen at a Cairo cafe",
        "altAr": "صورة توضيحية لمقال: الأرابيزي: كيف يكتب العرب بالحروف اللاتينية في الدردشة وماذا تفعل حياله",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabizi-texting-in-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabizi-texting-in-arabic-2.jpg",
        "altEn": "A phone on a Cairo cafe table next to a glass of tea, shallow focus",
        "altAr": "صورة توضيحية لمقال: الأرابيزي: كيف يكتب العرب بالحروف اللاتينية في الدردشة وماذا تفعل حياله",
        "width": 1600,
        "height": 900
      }
    },
    "egyptian-arabic-future-tense": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-arabic-future-tense.jpg",
        "altEn": "A traveller looking at a planner and a map planning the next day in a Cairo cafe",
        "altAr": "صورة توضيحية لمقال: المستقبل في العامية المصرية: كيف تقول ما ستفعله",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-arabic-future-tense-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/egyptian-arabic-future-tense-2.jpg",
        "altEn": "A planner and a cup of tea on a cafe table in Cairo, morning light",
        "altAr": "صورة توضيحية لمقال: المستقبل في العامية المصرية: كيف تقول ما ستفعله",
        "width": 1600,
        "height": 900
      }
    },
    "egyptian-arabic-on-the-phone": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-arabic-on-the-phone.jpg",
        "altEn": "A man taking a phone call on a Cairo balcony, gesturing, evening light",
        "altAr": "صورة توضيحية لمقال: المكالمات الهاتفية بالعامية المصرية: عبارات الرد والسؤال وإنهاء المكالمة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-arabic-on-the-phone-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/egyptian-arabic-on-the-phone-2.jpg",
        "altEn": "An old landline style phone on a wooden table beside tea, warm light",
        "altAr": "صورة توضيحية لمقال: المكالمات الهاتفية بالعامية المصرية: عبارات الرد والسؤال وإنهاء المكالمة",
        "width": 1600,
        "height": 900
      }
    },
    "egyptian-arabic-present-tense": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-arabic-present-tense.jpg",
        "altEn": "A busy morning street in Cairo with people walking and a vendor selling bread, lively",
        "altAr": "صورة توضيحية لمقال: المضارع في العامية المصرية: باء الاستمرار وهاء المستقبل",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-arabic-present-tense-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/egyptian-arabic-present-tense-2.jpg",
        "altEn": "A glass of tea and a notebook on a cafe table in Cairo, morning light",
        "altAr": "صورة توضيحية لمقال: المضارع في العامية المصرية: باء الاستمرار وهاء المستقبل",
        "width": 1600,
        "height": 900
      }
    },
    "egyptian-arabic-slang-expressions": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-arabic-slang-expressions.jpg",
        "altEn": "Young Egyptians laughing together at a street cafe in Cairo with shisha-free tea glasses",
        "altAr": "صورة توضيحية لمقال: تعبيرات مصرية يومية: ماشي وخلاص ويلا ومعلش وأيوه وكيف تستخدمها",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-arabic-slang-expressions-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/egyptian-arabic-slang-expressions-2.jpg",
        "altEn": "Colourful street graffiti wall without legible text in Cairo, afternoon light",
        "altAr": "صورة توضيحية لمقال: تعبيرات مصرية يومية: ماشي وخلاص ويلا ومعلش وأيوه وكيف تستخدمها",
        "width": 1600,
        "height": 900
      }
    },
    "from-reciting-the-quran-to-understanding-arabic": {
      "hero": {
        "src": "/images/articles/maktub/from-reciting-the-quran-to-understanding-arabic.jpg",
        "altEn": "A person reading a book on a prayer mat in a quiet mosque courtyard, soft light",
        "altAr": "صورة توضيحية لمقال: من تلاوة القرآن إلى فهم العربية: طريق للمتعلمين",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/from-reciting-the-quran-to-understanding-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/from-reciting-the-quran-to-understanding-arabic-2.jpg",
        "altEn": "A wooden Quran stand with an open book and prayer beads in soft light",
        "altAr": "صورة توضيحية لمقال: من تلاوة القرآن إلى فهم العربية: طريق للمتعلمين",
        "width": 1600,
        "height": 900
      }
    },
    "gulf-arabic-basics": {
      "hero": {
        "src": "/images/articles/maktub/gulf-arabic-basics.jpg",
        "altEn": "A majlis style room with men and women having coffee and dates, hospitality, Dubai",
        "altAr": "صورة توضيحية لمقال: أساسيات اللهجة الخليجية: قبل السفر إلى الإمارات أو قطر أو السعودية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/gulf-arabic-basics-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/gulf-arabic-basics-2.jpg",
        "altEn": "A dallah coffee pot and small cups on a tray, warm light",
        "altAr": "صورة توضيحية لمقال: أساسيات اللهجة الخليجية: قبل السفر إلى الإمارات أو قطر أو السعودية",
        "width": 1600,
        "height": 900
      }
    },
    "hotel-and-apartment-arabic-egypt": {
      "hero": {
        "src": "/images/articles/maktub/hotel-and-apartment-arabic-egypt.jpg",
        "altEn": "A hotel receptionist helping a guest at a lobby desk in Cairo, warm light",
        "altAr": "صورة توضيحية لمقال: الفنادق والشقق بالعامية المصرية: الحجز والمشاكل والإيجار",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/hotel-and-apartment-arabic-egypt-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/hotel-and-apartment-arabic-egypt-2.jpg",
        "altEn": "A set of apartment keys on a tiled floor in a bright Cairo flat",
        "altAr": "صورة توضيحية لمقال: الفنادق والشقق بالعامية المصرية: الحجز والمشاكل والإيجار",
        "width": 1600,
        "height": 900
      }
    },
    "inshallah-mashallah-everyday-expressions": {
      "hero": {
        "src": "/images/articles/maktub/inshallah-mashallah-everyday-expressions.jpg",
        "altEn": "Neighbours greeting each other warmly outside a building in an old Cairo street",
        "altAr": "صورة توضيحية لمقال: إن شاء الله، ما شاء الله، الحمد لله، بسم الله: معناها وكيف يستخدمها الناس كل يوم",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/inshallah-mashallah-everyday-expressions-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/inshallah-mashallah-everyday-expressions-2.jpg",
        "altEn": "A string of prayer beads resting on a wooden table in warm light",
        "altAr": "صورة توضيحية لمقال: إن شاء الله، ما شاء الله، الحمد لله، بسم الله: معناها وكيف يستخدمها الناس كل يوم",
        "width": 1600,
        "height": 900
      }
    },
    "learn-arabic-with-songs": {
      "hero": {
        "src": "/images/articles/maktub/learn-arabic-with-songs.jpg",
        "altEn": "A musician playing an oud in a warm Cairo living room, people listening",
        "altAr": "صورة توضيحية لمقال: تعلّم العربية بالأغاني: فيروز وأم كلثوم وعمرو دياب وكيف تستفيد منها",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/learn-arabic-with-songs-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/learn-arabic-with-songs-2.jpg",
        "altEn": "Headphones and a phone on a table beside a small oud, soft light",
        "altAr": "صورة توضيحية لمقال: تعلّم العربية بالأغاني: فيروز وأم كلثوم وعمرو دياب وكيف تستفيد منها",
        "width": 1600,
        "height": 900
      }
    },
    "learning-arabic-in-the-gulf": {
      "hero": {
        "src": "/images/articles/maktub/learning-arabic-in-the-gulf.jpg",
        "altEn": "A Dubai skyline at dusk seen from a creek abra boat, warm light, people on board",
        "altAr": "صورة توضيحية لمقال: تعلّم العربية وأنت مقيم في دبي أو أبوظبي أو الرياض: أي عربية تفيدك فعلًا",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/learning-arabic-in-the-gulf-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/learning-arabic-in-the-gulf-2.jpg",
        "altEn": "A cup of cardamom coffee and dates on a tray, close-up, soft light",
        "altAr": "صورة توضيحية لمقال: تعلّم العربية وأنت مقيم في دبي أو أبوظبي أو الرياض: أي عربية تفيدك فعلًا",
        "width": 1600,
        "height": 900
      }
    },
    "levantine-arabic-basics": {
      "hero": {
        "src": "/images/articles/maktub/levantine-arabic-basics.jpg",
        "altEn": "A lively street in old Amman with shops and people, afternoon light",
        "altAr": "صورة توضيحية لمقال: أساسيات اللهجة الشامية: لهجة لبنان وسوريا والأردن وفلسطين",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/levantine-arabic-basics-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/levantine-arabic-basics-2.jpg",
        "altEn": "A pot of mint tea and small glasses on a table in Amman, warm light",
        "altAr": "صورة توضيحية لمقال: أساسيات اللهجة الشامية: لهجة لبنان وسوريا والأردن وفلسطين",
        "width": 1600,
        "height": 900
      }
    },
    "moroccan-darija-for-beginners": {
      "hero": {
        "src": "/images/articles/maktub/moroccan-darija-for-beginners.jpg",
        "altEn": "A colourful souk alley in Marrakech with lanterns and a vendor greeting a visitor",
        "altAr": "صورة توضيحية لمقال: الدارجة المغربية للمبتدئين: ما الذي يجعلها مختلفة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/moroccan-darija-for-beginners-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/moroccan-darija-for-beginners-2.jpg",
        "altEn": "A tagine and a pot of mint tea on a table in a riad courtyard",
        "altAr": "صورة توضيحية لمقال: الدارجة المغربية للمبتدئين: ما الذي يجعلها مختلفة",
        "width": 1600,
        "height": 900
      }
    },
    "nominal-and-verbal-sentences": {
      "hero": {
        "src": "/images/articles/maktub/nominal-and-verbal-sentences.jpg",
        "altEn": "A teacher writing on a whiteboard in a bright classroom, adult learners watching",
        "altAr": "صورة توضيحية لمقال: الجملة الاسمية والجملة الفعلية: نوعا الجملة الأساسيان في الفصحى",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/nominal-and-verbal-sentences-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/nominal-and-verbal-sentences-2.jpg",
        "altEn": "Two wooden blocks placed in a line on a desk, shallow focus, soft light",
        "altAr": "صورة توضيحية لمقال: الجملة الاسمية والجملة الفعلية: نوعا الجملة الأساسيان في الفصحى",
        "width": 1600,
        "height": 900
      }
    },
    "study-arabic-abroad-programs": {
      "hero": {
        "src": "/images/articles/maktub/study-arabic-abroad-programs.jpg",
        "altEn": "International students walking in a historic Cairo street with backpacks, curious",
        "altAr": "صورة توضيحية لمقال: الدراسة في الخارج لتعلم العربية: مصر والأردن والمغرب والإمارات",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/study-arabic-abroad-programs-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/study-arabic-abroad-programs-2.jpg",
        "altEn": "A suitcase and a backpack at the door of a student flat in Cairo",
        "altAr": "صورة توضيحية لمقال: الدراسة في الخارج لتعلم العربية: مصر والأردن والمغرب والإمارات",
        "width": 1600,
        "height": 900
      }
    },
    "teaching-children-arabic-at-home": {
      "hero": {
        "src": "/images/articles/maktub/teaching-children-arabic-at-home.jpg",
        "altEn": "A mother and a child reading a picture book together on a living room rug, Cairo",
        "altAr": "صورة توضيحية لمقال: تعليم الأطفال العربية في البيت: نهج هادئ وعملي",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/teaching-children-arabic-at-home-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/teaching-children-arabic-at-home-2.jpg",
        "altEn": "A child picture book and colourful wooden letter blocks on a rug",
        "altAr": "صورة توضيحية لمقال: تعليم الأطفال العربية في البيت: نهج هادئ وعملي",
        "width": 1600,
        "height": 900
      }
    },
    "visiting-an-arab-home-etiquette": {
      "hero": {
        "src": "/images/articles/maktub/visiting-an-arab-home-etiquette.jpg",
        "altEn": "A host serving tea to guests in a Cairo living room, warm welcome",
        "altAr": "صورة توضيحية لمقال: زيارة بيت عربي: الآداب والعبارات المهمة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/visiting-an-arab-home-etiquette-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/visiting-an-arab-home-etiquette-2.jpg",
        "altEn": "A tray of tea, dates and sweets on a living room table in Cairo",
        "altAr": "صورة توضيحية لمقال: زيارة بيت عربي: الآداب والعبارات المهمة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-airport-train-and-transport-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-airport-train-and-transport-vocabulary.jpg",
        "altEn": "Departure hall at Dubai International with a long row of empty seats and a rolling suitcase, no readable signs",
        "altAr": "صورة توضيحية لمقال: مفردات السفر بالعربية: المطار والقطار والحافلة والتذاكر",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-airport-train-and-transport-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-airport-train-and-transport-vocabulary-2.jpg",
        "altEn": "Steam train carriage platform at Cairo's Ramses station, empty tracks stretching into morning haze",
        "altAr": "صورة توضيحية لمقال: مفردات السفر بالعربية: المطار والقطار والحافلة والتذاكر",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-animals-and-nature-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-animals-and-nature-vocabulary.jpg",
        "altEn": "Camel resting near a rocky ridge in Wadi Rum at sunset, one animal in warm light",
        "altAr": "صورة توضيحية لمقال: الحيوانات والطبيعة بالعربية: كلمات وأصوات وأقوال",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-animals-and-nature-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-animals-and-nature-vocabulary-2.jpg",
        "altEn": "Cedar forest in the Middle Atlas with a Barbary macaque on a mossy branch, soft green light",
        "altAr": "صورة توضيحية لمقال: الحيوانات والطبيعة بالعربية: كلمات وأصوات وأقوال",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-banks-and-money-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-banks-and-money-vocabulary.jpg",
        "altEn": "Old coins and a leather purse on a Cairo market table, low contrast, no readable markings",
        "altAr": "صورة توضيحية لمقال: المال والبنوك بالعربية: كلمات النقد والبطاقات والأسعار والأوراق",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-banks-and-money-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-banks-and-money-vocabulary-2.jpg",
        "altEn": "Glass lobby of a modern Abu Dhabi bank with an empty counter and polished marble floors, no logos",
        "altAr": "صورة توضيحية لمقال: المال والبنوك بالعربية: كلمات النقد والبطاقات والأسعار والأوراق",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-body-parts-and-health-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-body-parts-and-health-vocabulary.jpg",
        "altEn": "Stethoscope and a glass of water on a clinic desk in Amman, soft light, no people",
        "altAr": "صورة توضيحية لمقال: أعضاء الجسم وكلمات الصحة بالعربية: تعلمها قبل أن تحتاجها",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-body-parts-and-health-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-body-parts-and-health-vocabulary-2.jpg",
        "altEn": "Pharmacy shelves in Cairo with neat rows of plain unlabelled boxes, a mortar and pestle on the counter",
        "altAr": "صورة توضيحية لمقال: أعضاء الجسم وكلمات الصحة بالعربية: تعلمها قبل أن تحتاجها",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-business-meetings-and-emails": {
      "hero": {
        "src": "/images/articles/maktub/arabic-business-meetings-and-emails.jpg",
        "altEn": "Boardroom table in Dubai with notebooks, pens and glasses of water, skyline view behind, nobody seated",
        "altAr": "صورة توضيحية لمقال: العربية للاجتماعات والمراسلات التجارية: النبرة والمجاملة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-business-meetings-and-emails-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-business-meetings-and-emails-2.jpg",
        "altEn": "Laptop and a cup of tea on a desk by a Cairo office window overlooking busy traffic, no screens facing camera",
        "altAr": "صورة توضيحية لمقال: العربية للاجتماعات والمراسلات التجارية: النبرة والمجاملة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-case-endings-irab-basics": {
      "hero": {
        "src": "/images/articles/maktub/arabic-case-endings-irab-basics.jpg",
        "altEn": "Hand drawing a plain pencil line across blank paper beside carved cedar wood tools in a Fes workshop",
        "altAr": "صورة توضيحية لمقال: الإعراب للمبتدئين: ماذا تعني الضمة والفتحة والكسرة في آخر الكلمة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-case-endings-irab-basics-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-case-endings-irab-basics-2.jpg",
        "altEn": "Stone arches of the Roman Citadel in Amman with three large columns at golden hour, empty ruins",
        "altAr": "صورة توضيحية لمقال: الإعراب للمبتدئين: ماذا تعني الضمة والفتحة والكسرة في آخر الكلمة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-clothes-and-shopping-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-clothes-and-shopping-vocabulary.jpg",
        "altEn": "Hanging rows of embroidered kaftans on rails in a Fes boutique, warm tungsten light, no shopper visible",
        "altAr": "صورة توضيحية لمقال: الملابس بالعربية: مفردات الخزانة والسوق والخياط",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-clothes-and-shopping-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-clothes-and-shopping-vocabulary-2.jpg",
        "altEn": "Tailor's workbench in Cairo with measuring tape, scissors and bolts of cotton fabric, afternoon light",
        "altAr": "صورة توضيحية لمقال: الملابس بالعربية: مفردات الخزانة والسوق والخياط",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-comparatives-and-superlatives": {
      "hero": {
        "src": "/images/articles/maktub/arabic-comparatives-and-superlatives.jpg",
        "altEn": "Great Pyramid and the smaller pyramid beside it in Giza at dawn, long shadows, empty sand foreground",
        "altAr": "صورة توضيحية لمقال: أفعل التفضيل في العربية: أكبر وأجمل وأحسن من",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-comparatives-and-superlatives-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-comparatives-and-superlatives-2.jpg",
        "altEn": "Burj Khalifa rising above low morning cloud, shot from a distant desert viewpoint with dunes in the foreground",
        "altAr": "صورة توضيحية لمقال: أفعل التفضيل في العربية: أكبر وأجمل وأحسن من",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-conditional-sentences-idha-in-law": {
      "hero": {
        "src": "/images/articles/maktub/arabic-conditional-sentences-idha-in-law.jpg",
        "altEn": "Fork in a mountain path in the Atlas foothills with two trails separating through olive trees, morning mist",
        "altAr": "صورة توضيحية لمقال: الجملة الشرطية في العربية: إِذا وإِنْ ولَوْ ومتى تستعمل كلًّا منها",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-conditional-sentences-idha-in-law-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-conditional-sentences-idha-in-law-2.jpg",
        "altEn": "Chessboard mid-game on a Cairo coffeehouse table beside a tea glass, a man's hand hovering over a piece, face hidden",
        "altAr": "صورة توضيحية لمقال: الجملة الشرطية في العربية: إِذا وإِنْ ولَوْ ومتى تستعمل كلًّا منها",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-definite-article-and-nunation": {
      "hero": {
        "src": "/images/articles/maktub/arabic-definite-article-and-nunation.jpg",
        "altEn": "Row of ceramic cups, one full and one empty, on a Cairo cafe table with morning light",
        "altAr": "صورة توضيحية لمقال: أل التعريف والتنوين: لماذا لا يجتمعان",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-definite-article-and-nunation-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-definite-article-and-nunation-2.jpg",
        "altEn": "Looking up at the geometric patterned dome ceiling inside Sheikh Zayed Grand Mosque, no worshippers, soft gold light",
        "altAr": "صورة توضيحية لمقال: أل التعريف والتنوين: لماذا لا يجتمعان",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-demonstratives-this-and-that": {
      "hero": {
        "src": "/images/articles/maktub/arabic-demonstratives-this-and-that.jpg",
        "altEn": "Row of colourful pottery vases at a Fustat pottery workshop in Cairo, the nearest vase sharply in focus",
        "altAr": "صورة توضيحية لمقال: هذا وذلك وهؤلاء وأولئك: أسماء الإشارة في الفصحى والمصرية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-demonstratives-this-and-that-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-demonstratives-this-and-that-2.jpg",
        "altEn": "Woman seen from behind pointing toward a distant minaret skyline from a Rabat rooftop terrace at sunset",
        "altAr": "صورة توضيحية لمقال: هذا وذلك وهؤلاء وأولئك: أسماء الإشارة في الفصحى والمصرية",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-flashcards-and-spaced-repetition-apps": {
      "hero": {
        "src": "/images/articles/maktub/arabic-flashcards-and-spaced-repetition-apps.jpg",
        "altEn": "Neatly arranged paper cards and a small alarm clock on a desk in a Dubai apartment, soft morning light",
        "altAr": "صورة توضيحية لمقال: البطاقات التعليمية وتطبيقات التكرار المتباعد للعربية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-flashcards-and-spaced-repetition-apps-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-flashcards-and-spaced-repetition-apps-2.jpg",
        "altEn": "Phone resting beside a mint tea glass on a Casablanca cafe table, screen dark, sea view behind",
        "altAr": "صورة توضيحية لمقال: البطاقات التعليمية وتطبيقات التكرار المتباعد للعربية",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-food-and-cooking-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-food-and-cooking-vocabulary.jpg",
        "altEn": "Wooden table at a Cairo market with ful medames bowls, flatbread and tomatoes, steam rising, shot from above",
        "altAr": "صورة توضيحية لمقال: مفردات الطعام والطبخ بالعربية: من السوق إلى المائدة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-food-and-cooking-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-food-and-cooking-vocabulary-2.jpg",
        "altEn": "Tagine pot with a conical lid on a charcoal stove in a Marrakech courtyard kitchen, spices on a nearby board",
        "altAr": "صورة توضيحية لمقال: مفردات الطعام والطبخ بالعربية: من السوق إلى المائدة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-medical-staff-and-patients": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-medical-staff-and-patients.jpg",
        "altEn": "Empty hospital corridor in Abu Dhabi with bright clean floors and a wheelchair parked by a wall",
        "altAr": "صورة توضيحية لمقال: العربية للعاملين في المجال الطبي: السؤال والشرح والاحترام",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-medical-staff-and-patients-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-for-medical-staff-and-patients-2.jpg",
        "altEn": "Doctor's white coat hanging on a hook beside a stethoscope in a Jordanian clinic, afternoon light",
        "altAr": "صورة توضيحية لمقال: العربية للعاملين في المجال الطبي: السؤال والشرح والاحترام",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-ngo-and-humanitarian-work": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-ngo-and-humanitarian-work.jpg",
        "altEn": "Aid delivery trucks parked in a line on a Jordanian desert road at morning, no drivers visible",
        "altAr": "صورة توضيحية لمقال: العربية للعمل الإنساني والتنموي: الإنصات أولًا والكلام بكرامة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-ngo-and-humanitarian-work-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-for-ngo-and-humanitarian-work-2.jpg",
        "altEn": "Hands carrying a crate of fresh vegetables at a Cairo community distribution point, cropped below faces",
        "altAr": "صورة توضيحية لمقال: العربية للعمل الإنساني والتنموي: الإنصات أولًا والكلام بكرامة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-form-iv-verbs-af3ala": {
      "hero": {
        "src": "/images/articles/maktub/arabic-form-iv-verbs-af3ala.jpg",
        "altEn": "Cargo containers being lifted onto a ship at Jebel Ali port at golden hour, seen from a distant quay",
        "altAr": "صورة توضيحية لمقال: الوزن الرابع في العربية (أَفْعَلَ): الإرسال والإخراج وجعل الشيء يحدث",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-form-iv-verbs-af3ala-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-form-iv-verbs-af3ala-2.jpg",
        "altEn": "Aerial view of a felucca sailing out from the Nile bank near Aswan toward open water at sunrise",
        "altAr": "صورة توضيحية لمقال: الوزن الرابع في العربية (أَفْعَلَ): الإرسال والإخراج وجعل الشيء يحدث",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-form-one-verbs-vowel-patterns": {
      "hero": {
        "src": "/images/articles/maktub/arabic-form-one-verbs-vowel-patterns.jpg",
        "altEn": "Quiet desk by a sunlit window in Cairo with an open verb grammar workbook, a glass of tea and a pencil, seen from above",
        "altAr": "صورة توضيحية لمقال: أفعال الوزن الأول: حركات العين التي لا يخبرك بها أحد",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-form-one-verbs-vowel-patterns-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-form-one-verbs-vowel-patterns-2.jpg",
        "altEn": "Wide view of an Amman university library reading room with rows of empty wooden desks and tall shelves in soft daylight",
        "altAr": "صورة توضيحية لمقال: أفعال الوزن الأول: حركات العين التي لا يخبرك بها أحد",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-handwriting-naskh-and-ruqah-practice": {
      "hero": {
        "src": "/images/articles/maktub/arabic-handwriting-naskh-and-ruqah-practice.jpg",
        "altEn": "Bronze ink bottle and reed pen on a plain wooden desk in a Cairo studio, soft window light, blank paper",
        "altAr": "صورة توضيحية لمقال: الكتابة اليدوية بالعربية: دليل عملي للنسخ والرقعة للمتعلمين",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-handwriting-naskh-and-ruqah-practice-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-handwriting-naskh-and-ruqah-practice-2.jpg",
        "altEn": "Hand holding a fine brush above blank paper next to ink pots in a Marrakech craft studio, face out of frame",
        "altAr": "صورة توضيحية لمقال: الكتابة اليدوية بالعربية: دليل عملي للنسخ والرقعة للمتعلمين",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-house-and-furniture-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-house-and-furniture-vocabulary.jpg",
        "altEn": "Modern living room in a Dubai apartment with sofa, bookshelf and floor-to-ceiling windows overlooking the city",
        "altAr": "صورة توضيحية لمقال: مفردات البيت بالعربية: الغرف والأثاث واستئجار شقة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-house-and-furniture-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-house-and-furniture-vocabulary-2.jpg",
        "altEn": "Terraced stone houses on an Amman hillside with balconies and potted plants, late afternoon light",
        "altAr": "صورة توضيحية لمقال: مفردات البيت بالعربية: الغرف والأثاث واستئجار شقة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-imperative-giving-commands": {
      "hero": {
        "src": "/images/articles/maktub/arabic-imperative-giving-commands.jpg",
        "altEn": "Traffic policeman's white-gloved hand raised toward a busy Cairo intersection at dusk, shot from far behind, anonymous silhouette",
        "altAr": "صورة توضيحية لمقال: فعل الأمر في العربية: كيف تعطي الأوامر بأدب وصواب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-imperative-giving-commands-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-imperative-giving-commands-2.jpg",
        "altEn": "Empty wooden conductor's podium and music stand in an Amman theatre hall, stage lights glowing softly",
        "altAr": "صورة توضيحية لمقال: فعل الأمر في العربية: كيف تعطي الأوامر بأدب وصواب",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-names-and-their-meanings": {
      "hero": {
        "src": "/images/articles/maktub/arabic-names-and-their-meanings.jpg",
        "altEn": "Hall of the Egyptian Museum in Cairo with a large stone statue, shot at a distance with no visitors",
        "altAr": "صورة توضيحية لمقال: الأسماء العربية ومعانيها: دليل المتعلم لفهم من هو من",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-names-and-their-meanings-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-names-and-their-meanings-2.jpg",
        "altEn": "Stone steps of the Treasury at Petra at dawn, no visitors, soft pink light on the rock face",
        "altAr": "صورة توضيحية لمقال: الأسماء العربية ومعانيها: دليل المتعلم لفهم من هو من",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-numbers-11-to-100-and-ordinals": {
      "hero": {
        "src": "/images/articles/maktub/arabic-numbers-11-to-100-and-ordinals.jpg",
        "altEn": "Stack of old brass weights and a scale on a Madaba market table, numbered only by shape, warm light",
        "altAr": "صورة توضيحية لمقال: الأعداد من 11 إلى 100 والأعداد الترتيبية: الأول والثاني وما بعدهما",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-numbers-11-to-100-and-ordinals-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-numbers-11-to-100-and-ordinals-2.jpg",
        "altEn": "Aerial view of Cairo's Khan el-Khalili alleys at twilight, lanterns glowing in orderly rows",
        "altAr": "صورة توضيحية لمقال: الأعداد من 11 إلى 100 والأعداد الترتيبية: الأول والثاني وما بعدهما",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-passive-voice-explained": {
      "hero": {
        "src": "/images/articles/maktub/arabic-passive-voice-explained.jpg",
        "altEn": "Old leather-bound ledgers and a dusty brass inkwell on a shelf in a Cairo antique shop, warm side light",
        "altAr": "صورة توضيحية لمقال: المبني للمجهول في العربية: كُتِبَ ويُكْتَبُ وكيف يقوله المصريون",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-passive-voice-explained-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-passive-voice-explained-2.jpg",
        "altEn": "Roman amphitheatre in Amman at midday, empty stone seats curving upward under a clear sky",
        "altAr": "صورة توضيحية لمقال: المبني للمجهول في العربية: كُتِبَ ويُكْتَبُ وكيف يقوله المصريون",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-proverbs-for-learners": {
      "hero": {
        "src": "/images/articles/maktub/arabic-proverbs-for-learners.jpg",
        "altEn": "Mosaic zellige fountain in a Fes courtyard with a single bird perched on the rim, quiet morning",
        "altAr": "صورة توضيحية لمقال: أمثال عربية للمتعلمين: أقوال قصيرة تعلّم النحو والثقافة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-proverbs-for-learners-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-proverbs-for-learners-2.jpg",
        "altEn": "Wall of old painted shutters in Alexandria, peeling blue and green, a lone cat sitting on the step",
        "altAr": "صورة توضيحية لمقال: أمثال عربية للمتعلمين: أقوال قصيرة تعلّم النحو والثقافة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-relative-pronouns-alladhi": {
      "hero": {
        "src": "/images/articles/maktub/arabic-relative-pronouns-alladhi.jpg",
        "altEn": "Brass teapot and small glass cups on a tray in a Wadi Rum desert camp tent, firelight glow, nobody present",
        "altAr": "صورة توضيحية لمقال: الأسماء الموصولة في العربية: الَّذي والَّتي وقاعدة المعرفة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-relative-pronouns-alladhi-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-relative-pronouns-alladhi-2.jpg",
        "altEn": "Traditional wooden dhow moored in Dubai Creek with Al Fahidi district rooftops behind, evening light",
        "altAr": "صورة توضيحية لمقال: الأسماء الموصولة في العربية: الَّذي والَّتي وقاعدة المعرفة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-school-and-university-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-school-and-university-vocabulary.jpg",
        "altEn": "Empty university lecture hall in Amman with tiered wooden seats, light from tall side windows",
        "altAr": "صورة توضيحية لمقال: مفردات المدرسة والجامعة بالعربية للطلاب وأولياء الأمور",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-school-and-university-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-school-and-university-vocabulary-2.jpg",
        "altEn": "Backpacks hanging on hooks outside a classroom in a Rabat school corridor, no pupils present",
        "altAr": "صورة توضيحية لمقال: مفردات المدرسة والجامعة بالعربية للطلاب وأولياء الأمور",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-subjunctive-and-jussive-moods": {
      "hero": {
        "src": "/images/articles/maktub/arabic-subjunctive-and-jussive-moods.jpg",
        "altEn": "Looping stone staircase inside an old Fes riad, light spilling from above onto worn zellige tiles",
        "altAr": "صورة توضيحية لمقال: النصب والجزم في المضارع: لماذا يتغير آخر الفعل؟",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-subjunctive-and-jussive-moods-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-subjunctive-and-jussive-moods-2.jpg",
        "altEn": "Long exposure of cars streaming along Sheikh Zayed Road at blue hour, light trails bending into the distance",
        "altAr": "صورة توضيحية لمقال: النصب والجزم في المضارع: لماذا يتغير آخر الفعل؟",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-verb-agreement-dual-and-plural-subjects": {
      "hero": {
        "src": "/images/articles/maktub/arabic-verb-agreement-dual-and-plural-subjects.jpg",
        "altEn": "Group of Jordanian houses on an Amman hillside at dusk, windows glowing, shot from a distant ridge",
        "altAr": "صورة توضيحية لمقال: مطابقة الفعل للفاعل في العربية: لماذا يبقى الفعل مفردًا قبل الفاعل الجمع",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-verb-agreement-dual-and-plural-subjects-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-verb-agreement-dual-and-plural-subjects-2.jpg",
        "altEn": "Cluster of wooden doors in a Moroccan kasbah, each painted a different shade, no one around",
        "altAr": "صورة توضيحية لمقال: مطابقة الفعل للفاعل في العربية: لماذا يبقى الفعل مفردًا قبل الفاعل الجمع",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-verb-forms-ii-and-iii": {
      "hero": {
        "src": "/images/articles/maktub/arabic-verb-forms-ii-and-iii.jpg",
        "altEn": "Close view of a Fes artisan's hands doubling a thread on a wooden loom, warm workshop light, face out of frame",
        "altAr": "صورة توضيحية لمقال: الوزنان الثاني والثالث في العربية: تضعيف العين وإضافة ألف المدّ",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-verb-forms-ii-and-iii-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-verb-forms-ii-and-iii-2.jpg",
        "altEn": "Two brass cups of coffee stretched side by side on a Cairo cafe table, long afternoon shadows across the marble top",
        "altAr": "صورة توضيحية لمقال: الوزنان الثاني والثالث في العربية: تضعيف العين وإضافة ألف المدّ",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-verb-forms-ix-and-x": {
      "hero": {
        "src": "/images/articles/maktub/arabic-verb-forms-ix-and-x.jpg",
        "altEn": "Spice merchant's stall in a Marrakech souk with a mound of red paprika and cinnamon sticks, no vendor visible",
        "altAr": "صورة توضيحية لمقال: الوزنان التاسع والعاشر: أن تحمرّ وأن تطلب شيئًا",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-verb-forms-ix-and-x-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-verb-forms-ix-and-x-2.jpg",
        "altEn": "Dubai Marina towers at dawn reflected in still water, a small boat idling in the foreground",
        "altAr": "صورة توضيحية لمقال: الوزنان التاسع والعاشر: أن تحمرّ وأن تطلب شيئًا",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-verb-forms-v-and-vi": {
      "hero": {
        "src": "/images/articles/maktub/arabic-verb-forms-v-and-vi.jpg",
        "altEn": "Student seen from behind studying alone at a long table in an Amman cafe, laptop and notebook slightly out of focus",
        "altAr": "صورة توضيحية لمقال: الوزنان الخامس والسادس: التعلّم بنفسك والفعل المشترك",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-verb-forms-v-and-vi-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-verb-forms-v-and-vi-2.jpg",
        "altEn": "Two friends seen from behind walking together through a Chefchaouen blue alley, carrying a shared tote bag",
        "altAr": "صورة توضيحية لمقال: الوزنان الخامس والسادس: التعلّم بنفسك والفعل المشترك",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-verb-forms-vii-and-viii": {
      "hero": {
        "src": "/images/articles/maktub/arabic-verb-forms-vii-and-viii.jpg",
        "altEn": "Wide shot of a sunset over the Nile in Luxor with a single sailboat, sky shading from orange to deep red",
        "altAr": "صورة توضيحية لمقال: الوزنان السابع والثامن: ما يحدث من تلقاء نفسه والتاء في وسط الفعل",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-verb-forms-vii-and-viii-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-verb-forms-vii-and-viii-2.jpg",
        "altEn": "Weathered red sandstone cliff face in Petra lit by low sun, deep reds and warm layered textures, no visitors",
        "altAr": "صورة توضيحية لمقال: الوزنان السابع والثامن: ما يحدث من تلقاء نفسه والتاء في وسط الفعل",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-weather-and-seasons-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-weather-and-seasons-vocabulary.jpg",
        "altEn": "Rain-darkened pavement and palm trees in a rare Dubai storm, grey clouds over the skyline",
        "altAr": "صورة توضيحية لمقال: الطقس والفصول بالعربية: الحديث عن السماء والحر وفصول السنة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-weather-and-seasons-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-weather-and-seasons-vocabulary-2.jpg",
        "altEn": "Heat haze above the Sahara dunes near Siwa at midday, distant palm oasis shimmering",
        "altAr": "صورة توضيحية لمقال: الطقس والفصول بالعربية: الحديث عن السماء والحر وفصول السنة",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-wedding-and-family-occasions-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-wedding-and-family-occasions-vocabulary.jpg",
        "altEn": "White flower garland and string lights arching over an empty wedding venue terrace in Dubai at dusk",
        "altAr": "صورة توضيحية لمقال: الأعراس والمناسبات العائلية بالعربية: التهاني والتعازي والعادات",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-wedding-and-family-occasions-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-wedding-and-family-occasions-vocabulary-2.jpg",
        "altEn": "Embroidered henna cushions and brass trays prepared in a Moroccan riad, nobody present, warm light",
        "altAr": "صورة توضيحية لمقال: الأعراس والمناسبات العائلية بالعربية: التهاني والتعازي والعادات",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-workplace-and-office-vocabulary": {
      "hero": {
        "src": "/images/articles/maktub/arabic-workplace-and-office-vocabulary.jpg",
        "altEn": "Glass office meeting room in Dubai Internet City, empty chairs around a long table with laptops closed, skyline view",
        "altAr": "صورة توضيحية لمقال: مفردات المكتب وأماكن العمل بالعربية: الوظائف والاجتماعات والمهام اليومية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-workplace-and-office-vocabulary-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/arabic-workplace-and-office-vocabulary-2.jpg",
        "altEn": "Colleagues seen from behind at a shared desk in a Cairo co-working space, screens turned away from camera",
        "altAr": "صورة توضيحية لمقال: مفردات المكتب وأماكن العمل بالعربية: الوظائف والاجتماعات والمهام اليومية",
        "width": 1600,
        "height": 900
      }
    },
    "building-a-weekly-arabic-study-routine": {
      "hero": {
        "src": "/images/articles/maktub/building-a-weekly-arabic-study-routine.jpg",
        "altEn": "Weekly planner pages laid beside a mint tea pot on a Marrakech rooftop table, early morning light, handwriting unreadable",
        "altAr": "صورة توضيحية لمقال: ابنِ روتينًا أسبوعيًا لدراسة العربية تستطيع الالتزام به",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/building-a-weekly-arabic-study-routine-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/building-a-weekly-arabic-study-routine-2.jpg",
        "altEn": "Calm morning walk along the Cairo Corniche seen from behind, runner far in the distance beside the river",
        "altAr": "صورة توضيحية لمقال: ابنِ روتينًا أسبوعيًا لدراسة العربية تستطيع الالتزام به",
        "width": 1600,
        "height": 900
      }
    },
    "common-arabic-spelling-mistakes": {
      "hero": {
        "src": "/images/articles/maktub/common-arabic-spelling-mistakes.jpg",
        "altEn": "Colourful street in Cairo's Zamalek lined with shop awnings, no readable lettering, a bicycle leaning on a wall",
        "altAr": "صورة توضيحية لمقال: أشيع الأخطاء الإملائية عند متعلمي العربية وكيف تصححها",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/common-arabic-spelling-mistakes-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/common-arabic-spelling-mistakes-2.jpg",
        "altEn": "Hand holding a magnifying glass over a patterned Berber carpet in a Marrakech shop, detail of the weave",
        "altAr": "صورة توضيحية لمقال: أشيع الأخطاء الإملائية عند متعلمي العربية وكيف تصححها",
        "width": 1600,
        "height": 900
      }
    },
    "eid-celebrations-and-traditions-in-arabic": {
      "hero": {
        "src": "/images/articles/maktub/eid-celebrations-and-traditions-in-arabic.jpg",
        "altEn": "Lanterns and sweets laid out on a table in a Cairo home, golden light, no people, festive but quiet",
        "altAr": "صورة توضيحية لمقال: العيد في العالم العربي: التهاني والعادات والكلمات المحيطة به",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/eid-celebrations-and-traditions-in-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/eid-celebrations-and-traditions-in-arabic-2.jpg",
        "altEn": "Plate of honey pastries and dates on a low table in a Marrakech riad courtyard, morning sun",
        "altAr": "صورة توضيحية لمقال: العيد في العالم العربي: التهاني والعادات والكلمات المحيطة به",
        "width": 1600,
        "height": 900
      }
    },
    "finding-an-arabic-language-partner": {
      "hero": {
        "src": "/images/articles/maktub/finding-an-arabic-language-partner.jpg",
        "altEn": "Two people from behind at a table in an Amman cafe sharing coffee, a notebook open between them, shallow focus",
        "altAr": "صورة توضيحية لمقال: إيجاد شريك لغوي للعربية: أين تبحث وماذا تقول وكيف تستمر",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/finding-an-arabic-language-partner-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/finding-an-arabic-language-partner-2.jpg",
        "altEn": "Two chairs facing each other on a quiet Cairo rooftop terrace at sunset, tea glasses on a small table",
        "altAr": "صورة توضيحية لمقال: إيجاد شريك لغوي للعربية: أين تبحث وماذا تقول وكيف تستمر",
        "width": 1600,
        "height": 900
      }
    },
    "inna-and-her-sisters-arabic": {
      "hero": {
        "src": "/images/articles/maktub/inna-and-her-sisters-arabic.jpg",
        "altEn": "Row of glass skyscrapers in Abu Dhabi against a clear sky, shot from a low angle to emphasise height",
        "altAr": "صورة توضيحية لمقال: إِنَّ وأخواتها: إِنَّ وأَنَّ ولَكِنَّ ولَيْتَ ولَعَلَّ",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/inna-and-her-sisters-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/inna-and-her-sisters-arabic-2.jpg",
        "altEn": "Two felucca masts crossing against a pale Nile sky, intersecting shapes in calm morning light",
        "altAr": "صورة توضيحية لمقال: إِنَّ وأخواتها: إِنَّ وأَنَّ ولَكِنَّ ولَيْتَ ولَعَلَّ",
        "width": 1600,
        "height": 900
      }
    },
    "kaana-and-her-sisters-arabic": {
      "hero": {
        "src": "/images/articles/maktub/kaana-and-her-sisters-arabic.jpg",
        "altEn": "Old man's hands resting on a cane while seated in a Tangier cafe, view cropped below the face, tea beside him",
        "altAr": "صورة توضيحية لمقال: كانَ وأخواتها: كيف تغيّر الجملة الاسمية بعد كانَ ولَيْسَ وأَصْبَحَ",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/kaana-and-her-sisters-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/kaana-and-her-sisters-arabic-2.jpg",
        "altEn": "Sunrise over a still Dead Sea shoreline with crusted salt formations in the foreground, no people",
        "altAr": "صورة توضيحية لمقال: كانَ وأخواتها: كيف تغيّر الجملة الاسمية بعد كانَ ولَيْسَ وأَصْبَحَ",
        "width": 1600,
        "height": 900
      }
    },
    "mosque-and-religious-vocabulary-for-learners": {
      "hero": {
        "src": "/images/articles/maktub/mosque-and-religious-vocabulary-for-learners.jpg",
        "altEn": "Domed minaret of a historic Fes mosque against a pale morning sky, shot from a distant rooftop",
        "altAr": "صورة توضيحية لمقال: مفردات المسجد والحياة الدينية: كلمات محترمة يعرفها كل متعلم",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/mosque-and-religious-vocabulary-for-learners-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/mosque-and-religious-vocabulary-for-learners-2.jpg",
        "altEn": "Prayer beads and a wooden Quran stand resting on a rug in a quiet Amman room, soft light, no people",
        "altAr": "صورة توضيحية لمقال: مفردات المسجد والحياة الدينية: كلمات محترمة يعرفها كل متعلم",
        "width": 1600,
        "height": 900
      }
    },
    "podcasts-and-youtube-for-learning-arabic": {
      "hero": {
        "src": "/images/articles/maktub/podcasts-and-youtube-for-learning-arabic.jpg",
        "altEn": "Headphones resting on a wooden desk in an Amman cafe with a coffee, soft window light, phone face down",
        "altAr": "صورة توضيحية لمقال: البودكاست ويوتيوب لتعلم العربية: كيف تستمع ليفيدك الاستماع فعلًا",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/podcasts-and-youtube-for-learning-arabic-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/podcasts-and-youtube-for-learning-arabic-2.jpg",
        "altEn": "Pair of earphones and a small speaker on a Nile-side balcony at dusk, a distant felucca on the water",
        "altAr": "صورة توضيحية لمقال: البودكاست ويوتيوب لتعلم العربية: كيف تستمع ليفيدك الاستماع فعلًا",
        "width": 1600,
        "height": 900
      }
    },
    "ramadan-traditions-and-daily-life": {
      "hero": {
        "src": "/images/articles/maktub/ramadan-traditions-and-daily-life.jpg",
        "altEn": "Row of lit fanous lanterns hanging across a narrow Cairo street at night, warm glow, empty alley",
        "altAr": "صورة توضيحية لمقال: تقاليد رمضان والحياة اليومية: كيف يبدو الشهر وما حوله من كلمات",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/ramadan-traditions-and-daily-life-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/ramadan-traditions-and-daily-life-2.jpg",
        "altEn": "Table set with dates and a pitcher of water at sunset in a Jordanian garden, no diners visible",
        "altAr": "صورة توضيحية لمقال: تقاليد رمضان والحياة اليومية: كيف يبدو الشهر وما حوله من كلمات",
        "width": 1600,
        "height": 900
      }
    },
    "reading-arabic-without-diacritics-strategies": {
      "hero": {
        "src": "/images/articles/maktub/reading-arabic-without-diacritics-strategies.jpg",
        "altEn": "Pile of old stone carved fragments in the Jerash ruins, weathered surfaces without legible marks, midday light",
        "altAr": "صورة توضيحية لمقال: قراءة العربية بلا تشكيل: ست استراتيجيات تنفع",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/reading-arabic-without-diacritics-strategies-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/reading-arabic-without-diacritics-strategies-2.jpg",
        "altEn": "Reader seen from behind in a Sharjah library aisle, partly obscured by a shelf, soft blue light",
        "altAr": "صورة توضيحية لمقال: قراءة العربية بلا تشكيل: ست استراتيجيات تنفع",
        "width": 1600,
        "height": 900
      }
    },
    "arabic-for-umrah-and-hajj": {
      "hero": {
        "src": "/images/articles/maktub/mosque-and-religious-vocabulary-for-learners.jpg",
        "altEn": "Domed minaret of a historic Fes mosque against a pale morning sky, shot from a distant rooftop",
        "altAr": "صورة توضيحية لمقال: مفردات المسجد والحياة الدينية: كلمات محترمة يعرفها كل متعلم",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/mosque-and-religious-vocabulary-for-learners-sm.jpg",
      "inline": {
        "src": "/images/articles/maktub/mosque-and-religious-vocabulary-for-learners-2.jpg",
        "altEn": "Prayer beads and a wooden Quran stand resting on a rug in a quiet Amman room, soft light, no people",
        "altAr": "صورة توضيحية لمقال: مفردات المسجد والحياة الدينية: كلمات محترمة يعرفها كل متعلم",
        "width": 1600,
        "height": 900
      }
    }
  }
};
