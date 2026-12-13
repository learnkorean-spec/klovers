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
    }
  }
};
