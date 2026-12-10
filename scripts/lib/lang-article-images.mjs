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
      "thumb": "/images/articles/buda/hungarian-verb-prefixes-sm.jpg"
    },
    "renting-a-flat-in-hungary": {
      "hero": {
        "src": "/images/articles/buda/renting-a-flat-in-hungary.jpg",
        "altEn": "Keys on the windowsill of a new flat",
        "altAr": "مفاتيح على حافة نافذة شقة جديدة",
        "width": 1440,
        "height": 960
      },
      "thumb": "/images/articles/buda/renting-a-flat-in-hungary-sm.jpg"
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
      "thumb": "/images/articles/buda/small-talk-with-hungarians-sm.jpg"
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
    }
  }
};
