/**
 * lang-article-images.mjs: the pictures of the Voca, Buda and maktub articles
 * (10 Dec 2026). Voca and Buda were made in the admin AI Room Lab ("Real places"
 * photo tool); maktub's hero photos came over from mkatub.kloversegy.com (no inline picture).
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
      "thumb": "/images/articles/maktub/fusha-vs-egyptian-arabic-sm.jpg"
    },
    "starting-arabic-from-zero": {
      "hero": {
        "src": "/images/articles/maktub/starting-arabic-from-zero.jpg",
        "altEn": "An open notebook, pen and tea on a quiet Cairo terrace at sunset, mosque skyline in the distance",
        "altAr": "دفتر مفتوح وقلم وشاي على سطح هادئ في القاهرة وقت الغروب ومآذن في الأفق",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/starting-arabic-from-zero-sm.jpg"
    },
    "why-egyptian-arabic": {
      "hero": {
        "src": "/images/articles/maktub/why-egyptian-arabic.jpg",
        "altEn": "Friends on a Cairo rooftop at sunset with the Nile and pyramids on the skyline",
        "altAr": "أصدقاء على سطح في القاهرة وقت الغروب والنيل والأهرامات في الأفق",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/why-egyptian-arabic-sm.jpg"
    },
    "how-long-to-learn-arabic": {
      "hero": {
        "src": "/images/articles/maktub/how-long-to-learn-arabic.jpg",
        "altEn": "A group chatting and studying together on a Red Sea beach terrace at sunset",
        "altAr": "مجموعة تتحدث وتذاكر معًا على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/how-long-to-learn-arabic-sm.jpg"
    },
    "arabic-for-english-speakers-challenges": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-english-speakers-challenges.jpg",
        "altEn": "A man on a video call with a laptop on a Cairo terrace, mosque skyline at sunset",
        "altAr": "رجل في مكالمة فيديو على لابتوب في شرفة بالقاهرة ومآذن في الأفق وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-english-speakers-challenges-sm.jpg"
    },
    "best-way-to-learn-arabic-alphabet": {
      "hero": {
        "src": "/images/articles/maktub/best-way-to-learn-arabic-alphabet.jpg",
        "altEn": "An open notebook and pen on a Cairo terrace table at sunset, ready for writing practice",
        "altAr": "دفتر مفتوح وقلم على طاولة في شرفة بالقاهرة وقت الغروب جاهزان لتمرين الكتابة",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/best-way-to-learn-arabic-alphabet-sm.jpg"
    },
    "online-tutor-vs-language-app": {
      "hero": {
        "src": "/images/articles/maktub/online-tutor-vs-language-app.jpg",
        "altEn": "Two people in conversation over a laptop on a Marrakech rooftop at sunset",
        "altAr": "شخصان يتحدثان أمام لابتوب على سطح في مراكش وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/online-tutor-vs-language-app-sm.jpg"
    },
    "business-arabic-what-you-actually-need": {
      "hero": {
        "src": "/images/articles/maktub/business-arabic-what-you-actually-need.jpg",
        "altEn": "Two people in conversation over a laptop with the Dubai skyline in the background",
        "altAr": "شخصان يتحدثان أمام لابتوب وأبراج دبي في الخلفية",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/business-arabic-what-you-actually-need-sm.jpg"
    },
    "arabic-greetings-and-etiquette": {
      "hero": {
        "src": "/images/articles/maktub/arabic-greetings-and-etiquette.jpg",
        "altEn": "Two people greeting each other warmly on an Amman terrace at sunset",
        "altAr": "شخصان يتبادلان التحية بحرارة على شرفة في عمّان وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-greetings-and-etiquette-sm.jpg"
    },
    "egyptian-vs-levantine-vs-gulf-arabic": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-vs-levantine-vs-gulf-arabic.jpg",
        "altEn": "A mixed group in Egyptian, Levantine and Gulf dress chatting together on a Cairo rooftop at sunset",
        "altAr": "مجموعة بأزياء مصرية وشامية وخليجية تتحدث معًا على سطح في القاهرة وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-vs-levantine-vs-gulf-arabic-sm.jpg"
    },
    "traveling-to-egypt-how-much-arabic": {
      "hero": {
        "src": "/images/articles/maktub/traveling-to-egypt-how-much-arabic.jpg",
        "altEn": "Friends laughing together closely on a Cairo terrace at sunset",
        "altAr": "أصدقاء يضحكون معًا على شرفة في القاهرة وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/traveling-to-egypt-how-much-arabic-sm.jpg"
    },
    "fusha-quranic-arabic-religious-study": {
      "hero": {
        "src": "/images/articles/maktub/fusha-quranic-arabic-religious-study.jpg",
        "altEn": "A group talking together on a terrace overlooking Petra's ancient Treasury at sunset",
        "altAr": "مجموعة تتحدث على شرفة تطل على الخزنة في البتراء وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/fusha-quranic-arabic-religious-study-sm.jpg"
    },
    "one-on-one-tutoring-vs-classroom-arabic": {
      "hero": {
        "src": "/images/articles/maktub/one-on-one-tutoring-vs-classroom-arabic.jpg",
        "altEn": "A group of five talking together on an Amman rooftop overlooking the old city at sunset",
        "altAr": "خمسة أشخاص يتحدثون على سطح في عمّان يطل على المدينة القديمة وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/one-on-one-tutoring-vs-classroom-arabic-sm.jpg"
    },
    "egyptian-arabic-phrases-for-beginners": {
      "hero": {
        "src": "/images/articles/maktub/egyptian-arabic-phrases-for-beginners.jpg",
        "altEn": "Three friends with open notebooks and tea on a Red Sea beach terrace at sunset",
        "altAr": "ثلاثة أصدقاء مع دفاتر مفتوحة وشاي على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/egyptian-arabic-phrases-for-beginners-sm.jpg"
    },
    "arabic-for-korean-speakers": {
      "hero": {
        "src": "/images/articles/maktub/arabic-for-korean-speakers.jpg",
        "altEn": "Two men talking over a laptop and tea on a Red Sea beach terrace at sunset",
        "altAr": "رجلان يتحدثان أمام لابتوب وشاي على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/arabic-for-korean-speakers-sm.jpg"
    },
    "how-much-does-learning-arabic-cost": {
      "hero": {
        "src": "/images/articles/maktub/how-much-does-learning-arabic-cost.jpg",
        "altEn": "A group chatting and studying together on a Red Sea beach terrace at sunset",
        "altAr": "مجموعة تتحدث وتذاكر معًا على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/how-much-does-learning-arabic-cost-sm.jpg"
    },
    "learning-arabic-from-egyptian-movies-and-tv": {
      "hero": {
        "src": "/images/articles/maktub/learning-arabic-from-egyptian-movies-and-tv.jpg",
        "altEn": "Two women talking over tea on a Red Sea beach terrace at sunset",
        "altAr": "امرأتان تتحدثان مع الشاي على شرفة على شاطئ البحر الأحمر وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/learning-arabic-from-egyptian-movies-and-tv-sm.jpg"
    },
    "common-beginner-mistakes-learning-arabic": {
      "hero": {
        "src": "/images/articles/maktub/common-beginner-mistakes-learning-arabic.jpg",
        "altEn": "A group talking together on a Marrakech rooftop at sunset",
        "altAr": "مجموعة تتحدث معًا على سطح في مراكش وقت الغروب",
        "width": 1600,
        "height": 900
      },
      "thumb": "/images/articles/maktub/common-beginner-mistakes-learning-arabic-sm.jpg"
    }
  }
};
