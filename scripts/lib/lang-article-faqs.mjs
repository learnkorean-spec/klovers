/**
 * lang-article-faqs.mjs: short questions and answers under the Voca, Buda and
 * maktub articles (25 Dec 2026, SEO/GEO round). One source for three places:
 * the page (src/pages/LangArticlesPages.tsx), the crawler HTML and the FAQPage
 * JSON-LD (scripts/lib/lang-article-pages.mjs), so they can never disagree.
 *
 * Every answer restates what its article already says. Keep it that way: no
 * price, date or promise that is not in the article. An article without an
 * entry simply has no FAQ block.
 *
 * Row: [English question, English answer, Arabic question, Arabic answer].
 */
const ROWS = {
  voca: {
    "english-for-work-emails-meetings": [
      ["How do I start a work email in English?", "Greet the person, then give your reason in the first line: Hi Sara, I'm writing about the meeting on Monday.", "كيف أبدأ إيميل عمل بالإنجليزية؟", "بالتحية ثم سبب الكتابة في السطر الأول: Hi Sara, I'm writing about the meeting on Monday."],
      ["How do I ask for something politely in an email?", "Use could or would: Could you send me the file, please? It sounds better than Send me the file.", "كيف أطلب شيئًا بأدب في الإيميل؟", "استخدم could أو would مثل: Could you send me the file, please? فهي ألطف من Send me the file."],
      ["What can I say in a meeting if I didn't understand?", "Say: Could you repeat that, please? Or: Sorry, do you mean...?", "ماذا أقول في الاجتماع إذا لم أفهم؟", "قل: Could you repeat that, please? أو: Sorry, do you mean...?"],
    ],
    "confusing-english-words": [
      ["What does actually mean?", "It means in fact, not currently. For the time meaning, say currently or at the moment.", "ما معنى actually؟", "تعني «في الواقع» وليس «حاليًا». وللمعنى الزمني قل currently أو at the moment."],
      ["What is the difference between fun and funny?", "Fun means enjoyable: The party was fun. Funny means it makes you laugh: The joke was funny.", "ما الفرق بين fun و funny؟", "fun تعني ممتع: The party was fun. و funny تعني مضحك: The joke was funny."],
      ["Is it \"he said me\" or \"he told me\"?", "He told me. Tell takes the person directly, while say takes the words: He said something.", "هل نقول he said me أم he told me؟", "الصحيح He told me، لأن tell يأتي بعدها الشخص مباشرة، أما say فيأتي بعدها الكلام."],
    ],
    "reported-speech-english": [
      ["How does the tense change in reported speech?", "It usually moves one step back: I work becomes he said he worked, will becomes would, and can becomes could.", "كيف يتغير الزمن في الكلام المنقول؟", "يرجع خطوة إلى الماضي غالبًا: I work تصبح he said he worked، و will تصبح would، و can تصبح could."],
      ["How do I report a question in English?", "Use ask and normal sentence order: She asked where I lived. For yes and no questions add if: He asked if I was ready.", "كيف أنقل سؤالًا بالإنجليزية؟", "استخدم ask مع ترتيب الجملة العادي: She asked where I lived. ومع أسئلة نعم ولا أضف if: He asked if I was ready."],
      ["Do I always change the tense?", "No. It can stay the same if the fact is still true or the reporting verb is in the present: He says he is busy.", "هل أغيّر الزمن دائمًا؟", "لا، يمكن أن يبقى كما هو إذا كانت الحقيقة قائمة أو كان فعل النقل في المضارع: He says he is busy."],
    ],
    "english-from-zero-first-month": [
      ["What can I learn in one month of English?", "You can introduce yourself in short sentences, understand simple questions like Where are you from?, and read a very short text with a dictionary.", "ماذا أتعلم في أول شهر من الإنجليزية؟", "أن تعرّف بنفسك بجمل قصيرة، وتفهم أسئلة بسيطة مثل Where are you from?، وتقرأ نصًا قصيرًا جدًا بمساعدة القاموس."],
      ["How many new words should a beginner learn each day?", "About ten, with a review of yesterday's words. Write each one in a short sentence.", "كم كلمة جديدة يحفظ المبتدئ يوميًا؟", "نحو عشر كلمات مع مراجعة كلمات الأمس، واكتب كل كلمة داخل جملة قصيرة."],
      ["Why is \"I happy\" wrong?", "English needs a verb in every sentence, so say I am happy. Arabic doesn't use a verb there, which causes the mistake.", "لماذا I happy خطأ؟", "لأن الجملة الإنجليزية تحتاج إلى فعل، فنقول I am happy. والعربية لا تستخدم فعلًا هنا، ومن هنا يأتي الخطأ."],
    ],
    "ielts-or-toefl": [
      ["Should I take IELTS or TOEFL?", "Check first which one your university, employer or immigration office asks for. If both are accepted, try the official practice material and pick the format you find easier.", "هل أختار IELTS أم TOEFL؟", "راجع أولًا ما تطلبه الجامعة أو جهة العمل أو الهجرة. وإذا كان الاثنان مقبولين فجرّب المواد الرسمية واختر الشكل الأسهل لك."],
      ["How is the speaking test different in IELTS and TOEFL?", "IELTS speaking is usually an interview with an examiner. In TOEFL you speak to a computer that records you.", "ما الفرق في اختبار التحدث بين IELTS و TOEFL؟", "في IELTS مقابلة مع ممتحن عادة، وفي TOEFL تتحدث إلى كمبيوتر يسجل كلامك."],
      ["What is the difference between IELTS Academic and General Training?", "Academic is for study. General Training is for other purposes, such as some work and immigration applications.", "ما الفرق بين IELTS Academic و General Training؟", "Academic للدراسة، و General Training لأغراض أخرى مثل بعض طلبات العمل والهجرة."],
    ],
    "writing-sentence-to-paragraph": [
      ["How do I write a good paragraph in English?", "Start with a sentence that gives the main idea, add sentences that explain it or give examples, then close with a final sentence.", "كيف أكتب فقرة جيدة بالإنجليزية؟", "ابدأ بجملة تعرض الفكرة الأساسية، ثم جمل تشرحها أو تعطي أمثلة، ثم جملة ختامية."],
      ["How long should an English sentence be?", "Keep it to one idea. If you have joined several ideas with and, split them into shorter sentences.", "ما الطول المناسب للجملة الإنجليزية؟", "فكرة واحدة في كل جملة. وإذا ربطت عدة أفكار بـ and فقسّمها إلى جمل أقصر."],
      ["Can a sentence start with Because?", "Yes, if the main part follows. Because I was tired. is incomplete on its own.", "هل يمكن بدء الجملة بـ Because؟", "نعم إذا جاءت بعدها الجملة الأساسية. أما Because I was tired. وحدها فناقصة."],
    ],
    "twenty-minutes-a-day-routine": [
      ["Is 20 minutes a day enough to learn English?", "It builds a solid foundation if you keep going for months. It won't make you fluent quickly.", "هل تكفي 20 دقيقة يوميًا لتعلّم الإنجليزية؟", "تبني أساسًا قويًا إذا استمررت شهورًا، لكنها لا توصلك إلى الطلاقة بسرعة."],
      ["How should I split 20 minutes of English practice?", "Five minutes each for review, listening, something new, and speaking or writing.", "كيف أقسم 20 دقيقة من دراسة الإنجليزية؟", "خمس دقائق لكل من المراجعة، والاستماع، وشيء جديد، والتحدث أو الكتابة."],
      ["What do I do if I miss a day?", "Go back to your normal twenty minutes the next day. Don't try to make up the time, and try not to miss two days in a row.", "ماذا أفعل إذا فاتني يوم؟", "ارجع إلى العشرين دقيقة المعتادة في اليوم التالي دون تعويض، وحاول ألا يفوتك يومان متتاليان."],
    ],
    "pronunciation-mistakes-arabic-speakers": [
      ["How do I pronounce p correctly?", "Let a small puff of air leave your lips. Hold a thin paper in front of your mouth and say pen: the paper should move.", "كيف أنطق حرف p صحيحًا؟", "أخرج دفعة هواء صغيرة من الشفتين. ضع ورقة رقيقة أمام فمك وقل pen، ويجب أن تتحرك الورقة."],
      ["What is the difference between v and f?", "Both use the upper teeth on the lower lip. With v your throat vibrates, and with f there is only air.", "ما الفرق بين v و f؟", "كلاهما بوضع الأسنان العليا على الشفة السفلى، لكن الحلق يهتز مع v، أما f فهواء فقط."],
      ["Why do Arabic speakers say estreet for street?", "Arabic words don't start with two consonants, so a vowel slips in. Stretch the first sound, sssss-treet, then shorten it slowly.", "لماذا ينطق بعض العرب street على أنها estreet؟", "لأن الكلمة العربية لا تبدأ بحرفين ساكنين. مدّ الصوت الأول sssss-treet ثم قصّره تدريجيًا."],
    ],
    "one-to-one-or-group-lessons": [
      ["Are one-to-one English lessons better than group lessons?", "They suit you if you want to speak most of the time, have a specific goal or feel shy in front of others. A group suits you if classmates keep you going.", "هل الدروس الفردية أفضل من الجماعية؟", "تناسبك إذا أردت التحدث معظم الوقت أو كان لديك هدف محدد أو تخجل أمام الآخرين. والمجموعة تناسبك إذا كان الزملاء يشجعونك."],
      ["What are the disadvantages of a group lesson?", "You get less speaking time, the pace follows the average, and levels drift apart after a few weeks.", "ما عيوب الدروس الجماعية؟", "وقت كلام أقل، وسرعة تناسب المتوسط، ومستويات تتباعد بعد أسابيع قليلة."],
      ["Can I switch between private and group lessons?", "Yes. Some learners build a foundation one-to-one and then join a group, and others do the opposite.", "هل يمكن الانتقال بين الدروس الفردية والجماعية؟", "نعم، بعض المتعلمين يبنون الأساس في دروس فردية ثم ينضمون إلى مجموعة، وغيرهم يفعل العكس."],
    ],
    "learning-from-films-and-series": [
      ["Can I learn English by watching series?", "Yes, if you watch actively. Watching with subtitles in your own language is fun but teaches little.", "هل يمكن تعلّم الإنجليزية من المسلسلات؟", "نعم إذا شاهدت بانتباه. أما المشاهدة بترجمة لغتك فممتعة لكنها تعلّم القليل."],
      ["How do I study with a film scene?", "Take two to three minutes. Watch with English subtitles, watch again without them, then copy three sentences aloud.", "كيف أدرس بمشهد من فيلم؟", "اختر دقيقتين إلى ثلاث، شاهدها بترجمة إنجليزية، ثم من دونها، ثم قلّد ثلاث جمل بصوت عالٍ."],
      ["What should beginners watch in English?", "Content made for learners first, then everyday comedies and family shows. Crime and science fiction use many special words.", "ماذا يشاهد المبتدئ بالإنجليزية؟", "محتوى مخصص للمتعلمين أولًا، ثم المسلسلات الكوميدية والعائلية. أما الجريمة والخيال العلمي ففيهما كلمات متخصصة كثيرة."],
    ],
    "english-for-it-and-programmers": [
      ["What English does a programmer need?", "Enough to read documentation and error messages, write short clear messages and pull requests, and speak in daily meetings.", "ما الإنجليزية التي يحتاجها المبرمج؟", "ما يكفي لقراءة التوثيق ورسائل الخطأ، وكتابة رسائل و pull requests قصيرة وواضحة، والتحدث في الاجتماعات اليومية."],
      ["What do I say in a daily stand-up?", "Three things: Yesterday I finished the login page. Today I'm working on the tests. I'm blocked by the API.", "ماذا أقول في اجتماع stand-up اليومي؟", "ثلاثة أشياء: Yesterday I finished the login page. ثم Today I'm working on the tests. ثم I'm blocked by the API."],
      ["How do I report a bug in English?", "Give the steps, the result you expected and the result you got.", "كيف أبلغ عن خطأ برمجي بالإنجليزية؟", "اذكر الخطوات، ثم النتيجة المتوقعة، ثم النتيجة الفعلية."],
    ],
    "english-weather-vocabulary": [
      ["How do you ask about the weather in English?", "Say: What's the weather like today? A simple answer is: It's sunny and warm. To talk about the future, say: It's going to rain this afternoon.", "كيف أسأل عن الطقس بالإنجليزية؟", "نقول: What's the weather like today? والجواب البسيط: It's sunny and warm. وللحديث عن المستقبل: It's going to rain this afternoon."],
      ["Is it \"the weather is raining\" or \"it's raining\"?", "It's raining is correct. English uses the subject it for the weather, so The weather is raining is a mistake.", "هل نقول The weather is raining أم It's raining؟", "الصحيح It's raining، لأن الإنجليزية تستخدم الفاعل it مع الطقس. أما The weather is raining فخطأ."],
      ["What is the difference between I'm cold and It's cold?", "I'm cold describes how you feel. It's cold describes the air or the weather.", "ما الفرق بين I'm cold و It's cold؟", "I'm cold تصف شعورك أنت بالبرد، أما It's cold فتصف الجو."],
    ],
    "adverbs-in-english-position-and-use": [
      ["Where do always and usually go in a sentence?", "Before the main verb and after be: I always drink tea. She is usually late. With an auxiliary verb they go after it: I have never been to Japan.", "أين نضع always و usually في الجملة؟", "قبل الفعل الأساسي وبعد فعل be، مثل: I always drink tea و She is usually late. ومع الفعل المساعد تأتي بعده: I have never been to Japan."],
      ["What is the difference between hard and hardly?", "He worked hard means he made a big effort. He hardly worked means he did almost no work.", "ما الفرق بين hard و hardly؟", "He worked hard تعني أنه بذل جهدًا كبيرًا، أما He hardly worked فتعني أنه لم يعمل تقريبًا."],
      ["Is it \"I like very much pizza\" or \"I like pizza very much\"?", "I like pizza very much. English keeps the object next to the verb, so the adverb goes after the object.", "هل نقول I like very much pizza أم I like pizza very much؟", "الصحيح I like pizza very much، لأن المفعول به يبقى بجوار الفعل ويأتي الظرف بعده."],
    ],
    "job-interview-in-english": [
      ["How do I answer \"Tell me about yourself\"?", "Use three parts: what you do now, your most important past experience, and why this job interests you. One to two minutes is enough.", "كيف أجيب عن سؤال Tell me about yourself؟", "بثلاثة أجزاء: عملك الحالي، ثم أهم خبرة سابقة، ثم سبب اهتمامك بهذه الوظيفة. تكفي دقيقة إلى دقيقتين."],
      ["What can I say if I don't understand the question?", "Say calmly: Sorry, could you rephrase the question? It is much better than answering a different question.", "ماذا أقول إذا لم أفهم السؤال؟", "قل بهدوء: Sorry, could you rephrase the question? وهذا أفضل بكثير من الإجابة عن سؤال آخر."],
      ["Should I memorise my interview answers?", "Not word for word. Memorise the ideas and key words, then practise saying them aloud in different ways.", "هل أحفظ إجابات المقابلة؟", "لا تحفظها حرفيًا. احفظ الأفكار والكلمات الأساسية، ثم تدرّب على قولها بصوت عالٍ بأكثر من طريقة."],
    ],
    "skimming-and-scanning-english-reading": [
      ["What is the difference between skimming and scanning?", "Skimming is reading quickly to understand the topic. Scanning is searching the text for one piece of information, such as a name, a number or a date.", "ما الفرق بين skimming و scanning؟", "الأولى قراءة سريعة لفهم موضوع النص، والثانية بحث في النص عن معلومة محددة مثل اسم أو رقم أو تاريخ."],
      ["How do I skim a text?", "Read the title, the first paragraph, the first sentence of each paragraph and the last paragraph. Do not stop at difficult words.", "كيف أقرأ نصًا قراءة سريعة؟", "اقرأ العنوان والفقرة الأولى وأول جملة من كل فقرة والفقرة الأخيرة، ولا تتوقف عند الكلمات الصعبة."],
      ["Should I read the questions before the text?", "Yes. When you read the questions first, you know what to look for in the text.", "هل أقرأ الأسئلة قبل النص؟", "نعم، لأن قراءة الأسئلة أولًا تجعلك تعرف ما الذي تبحث عنه في النص."],
    ],
    "pte-academic-guide": [
      ["What is PTE Academic?", "It is a computer-based English test run by Pearson. It covers speaking, writing, reading and listening, and usually lasts around two hours.", "ما هو اختبار PTE Academic؟", "اختبار إنجليزية على الكمبيوتر تنظمه شركة Pearson، يشمل التحدث والكتابة والقراءة والاستماع، ويستغرق عادة نحو ساعتين."],
      ["How is PTE Academic scored?", "Results are given on a scale from 10 to 90. Check the score you need with the university or organisation before you book.", "كيف تُحسب درجة PTE Academic؟", "النتيجة على مقياس من 10 إلى 90. راجع الدرجة المطلوبة مع الجامعة أو الجهة قبل أن تحجز."],
      ["Do I speak to a person in PTE Academic?", "No. You speak to a computer that records your answers, and an automated system scores them.", "هل أتحدث مع شخص في PTE Academic؟", "لا، تتحدث إلى كمبيوتر يسجل إجاباتك، ثم يقيّمها نظام آلي."],
    ],
    "passive-voice-english": [
      ["How do you form the passive in English?", "Use the verb be in the tense you need, then the past participle: The car was repaired last week.", "كيف نكوّن المبني للمجهول في الإنجليزية؟", "نستخدم فعل be في الزمن المطلوب ثم التصريف الثالث للفعل، مثل: The car was repaired last week."],
      ["When should I use the passive voice?", "When the person who did the action is unknown, unimportant or obvious: My phone was stolen.", "متى أستخدم المبني للمجهول؟", "عندما يكون الفاعل مجهولًا أو غير مهم أو واضحًا من السياق، مثل: My phone was stolen."],
      ["Is the passive good for emails?", "Usually the active is clearer and shorter. We sent the invoice is better than The invoice was sent by us.", "هل يناسب المبني للمجهول رسائل العمل؟", "المبني للمعلوم أوضح وأقصر غالبًا. جملة We sent the invoice أفضل من The invoice was sent by us."],
    ],
    "british-or-american-english": [
      ["What is the main difference between British and American English?", "There are three: pronunciation, some vocabulary (flat and apartment) and spelling (colour and color). The grammar is almost the same.", "ما أهم الفروق بين الإنجليزية البريطانية والأمريكية؟", "ثلاثة: النطق، وبعض الكلمات مثل flat و apartment، والإملاء مثل colour و color. أما القواعد فتكاد تكون واحدة."],
      ["Should I learn British or American English?", "Choose by your goal: American for the United States or an American company, British for the UK. For travel and general work, either is fine.", "أتعلم البريطانية أم الأمريكية؟", "حسب هدفك: الأمريكية لأمريكا أو لشركة أمريكية، والبريطانية لبريطانيا. وللسفر والعمل العام تناسبك أي منهما."],
      ["Is it wrong to mix British and American English?", "Not in speech. In formal writing, keep one spelling in the same document.", "هل الخلط بين البريطانية والأمريكية خطأ؟", "ليس خطأ في الكلام. أما في الكتابة الرسمية فالتزم بإملاء واحد في المستند نفسه."],
    ],
    "how-to-study-essential-grammar-in-use": [
      ["What level is Essential Grammar in Use for?", "It is for beginners and pre-intermediate learners. The same author has another book for intermediate learners.", "لأي مستوى كتاب Essential Grammar in Use؟", "للمبتدئين وما قبل المتوسط، وللمؤلف نفسه كتاب آخر للمستوى المتوسط."],
      ["Do I have to start at unit 1?", "No. Use the self-study section at the back to find the units you need, then start with those.", "هل يجب أن أبدأ من الوحدة الأولى؟", "لا. استخدم قسم الدراسة الذاتية في آخر الكتاب لتعرف الوحدات التي تحتاجها، وابدأ بها."],
      ["How many units should I study each week?", "One or two units a week is better than many in one day. Repeat the exercises you got wrong a few days later.", "كم وحدة أدرس في الأسبوع؟", "وحدة أو وحدتان في الأسبوع أفضل من وحدات كثيرة في يوم واحد، مع إعادة التمارين التي أخطأت فيها بعد أيام."],
    ],
    "what-you-pay-for-online-english": [
      ["What do you pay for in an online English lesson?", "For more than the hour: the teacher's skill, lesson preparation, follow-up, materials, flexible times and sometimes support between lessons.", "ما الذي أدفع ثمنه في حصة إنجليزية أونلاين؟", "أكثر من وقت الحصة: مهارة المعلم والتحضير والمتابعة والمواد ومرونة المواعيد، وأحيانًا الدعم بين الحصص."],
      ["What should I ask before I choose a course?", "Ask about the plan, the curriculum, correction and homework, the language of explanation, and how cancellations are handled.", "ماذا أسأل قبل اختيار الكورس؟", "اسأل عن الخطة والمنهج وتصحيح الأخطاء والواجب ولغة الشرح وطريقة التعامل مع إلغاء الحصص."],
      ["Is the cheapest course the best choice?", "Not always. Lessons that don't fit your level waste time and money. Choose what fits your goal, your level and your time.", "هل الأرخص هو الأفضل؟", "ليس دائمًا، فالحصص التي لا تناسب مستواك تضيّع الوقت والمال. اختر ما يناسب هدفك ومستواك ووقتك."],
    ],
    "how-long-to-learn-english": [
      ["How long does it take to learn English?", "There is no single number. It depends on your starting level, your goal and your weekly time. It takes months and years, not days.", "كم يستغرق تعلم الإنجليزية؟", "لا يوجد رقم واحد. يعتمد الأمر على مستواك وهدفك ووقتك كل أسبوع، ويحتاج إلى شهور وسنوات لا أيام."],
      ["What helps me learn English faster?", "Consistency, listening and reading a little every day, and real speaking. Two hours spread over the week beat five hours in one day.", "ما الذي يسرّع تعلم الإنجليزية؟", "الاستمرار، والاستماع والقراءة قليلًا كل يوم، والتحدث فعلًا. ساعتان موزعتان على الأسبوع أفضل من خمس ساعات في يوم واحد."],
      ["How can I see my progress?", "Record yourself speaking for one minute about your day. Record the same topic six weeks later and compare.", "كيف أعرف أنني أتقدم؟", "سجّل دقيقة تتحدث فيها عن يومك، ثم سجّل الموضوع نفسه بعد ستة أسابيع وقارن."],
    ],
    "english-for-medical-students": [
      ["How can I learn medical terms faster?", "Learn the Greek and Latin parts: cardio is heart, hepat is liver, -itis is inflammation and -ectomy is removal. Then you can understand many terms.", "كيف أحفظ المصطلحات الطبية أسرع؟", "تعلّم الأجزاء اليونانية واللاتينية: cardio للقلب و hepat للكبد و itis- للالتهاب و ectomy- للاستئصال، فتفهم مصطلحات كثيرة."],
      ["What is the order of a case presentation in English?", "Basic details and the complaint, history of the present illness, past history and medications, examination and findings, then the likely diagnosis and plan.", "ما ترتيب عرض الحالة بالإنجليزية؟", "البيانات والشكوى، ثم تاريخ المرض الحالي، ثم التاريخ المرضي والأدوية، ثم الفحص والنتائج، ثم التشخيص المرجح والخطة."],
      ["Should I use medical terms with patients?", "Use simple words: heart attack, not myocardial infarction, and high blood pressure, not hypertension.", "هل أستخدم المصطلحات الطبية مع المريض؟", "استخدم كلمات بسيطة: heart attack بدلًا من myocardial infarction، و high blood pressure بدلًا من hypertension."],
    ],
    "understand-but-cannot-reply": [
      ["Why do I understand English but can't speak?", "Understanding and speaking are two different skills. Most learners practised listening and reading for years, but hardly practised speaking.", "لماذا أفهم الإنجليزية ولا أستطيع التحدث؟", "لأن الفهم والتحدث مهارتان مختلفتان، وأغلب المتعلمين تدربوا سنوات على الاستماع والقراءة وقليلًا جدًا على الكلام."],
      ["How do I stop translating in my head?", "Learn whole phrases such as In my opinion or Let me think, and repeat them aloud until they come out without thinking.", "كيف أتوقف عن الترجمة في رأسي؟", "تعلّم عبارات كاملة مثل In my opinion و Let me think، وكررها بصوت عالٍ حتى تخرج دون تفكير."],
      ["What do I do when I forget a word?", "Describe it: It's the thing you use to open a bottle. The listener will understand and may give you the word.", "ماذا أفعل إذا نسيت كلمة؟", "صِفها: It's the thing you use to open a bottle. سيفهمك المستمع وقد يعطيك الكلمة."],
    ],
  },
  buda: {
    "budapest-transport-shopping-words": [
      ["How do I ask where the stop is in Hungarian?", "Say: Elnézést, hol van a megálló? It means: Excuse me, where is the stop?", "كيف أسأل عن المحطة بالمجرية؟", "قل: Elnézést, hol van a megálló? أي: عفوًا، أين المحطة؟"],
      ["How do I ask the price in Hungarian?", "Say: Mennyibe kerül? For one kilo at the market say: Egy kilót kérek.", "كيف أسأل عن السعر بالمجرية؟", "قل: Mennyibe kerül? ولطلب كيلو في السوق قل: Egy kilót kérek."],
      ["What do Bejárat and Kijárat mean?", "Bejárat is the entrance and Kijárat is the exit.", "ما معنى Bejárat و Kijárat؟", "Bejárat تعني المدخل، و Kijárat تعني المخرج."],
    ],
    "hungarian-possessive-owner-and-plural-things": [
      ["How do I say Anna's book in Hungarian?", "Anna könyve. The owner comes first with no ending, and the thing owned takes the ending.", "كيف أقول كتاب آنا بالمجرية؟", "Anna könyve. يأتي المالك أولًا دون لاحقة، ويأخذ الشيء المملوك اللاحقة."],
      ["What is the difference between könyvem and könyveim?", "Könyvem is my book. Könyveim is my books. The letter i shows that there are several.", "ما الفرق بين könyvem و könyveim؟", "könyvem تعني كتابي، و könyveim تعني كتبي. وحرف i هو علامة الجمع."],
      ["How do I say mine and yours in Hungarian?", "Az enyém is mine and a tiéd is yours: Ez a könyv az enyém means This book is mine.", "كيف أقول «لي» و«لك» بالمجرية؟", "az enyém تعني «لي» و a tiéd تعني «لك»: Ez a könyv az enyém أي هذا الكتاب لي."],
    ],
    "hungarian-utilities-bills-repairs-words": [
      ["What does rezsi mean in Hungarian?", "It is the everyday word for the monthly running costs of a home, such as electricity, gas, water and heating.", "ما معنى rezsi بالمجرية؟", "كلمة يومية تعني مصاريف البيت الشهرية مثل الكهرباء والغاز والماء والتدفئة."],
      ["How do I say the heating isn't working in Hungarian?", "Nem működik a fűtés. For no hot water, say: Nincs meleg víz.", "كيف أقول إن التدفئة لا تعمل بالمجرية؟", "Nem működik a fűtés. وإذا لم يوجد ماء ساخن قل: Nincs meleg víz."],
      ["How do I ask if utilities are included in the rent?", "Ask: Benne van a rezsi a bérleti díjban? Then check the contract.", "كيف أسأل إن كانت المصاريف ضمن الإيجار؟", "اسأل: Benne van a rezsi a bérleti díjban? ثم راجع العقد."],
    ],
    "daily-life-hungary-how-much-hungarian": [
      ["Is English enough to live in Hungary?", "In central Budapest and at universities you can often manage. In smaller towns, offices and clinics you will need some Hungarian.", "هل تكفي الإنجليزية للعيش في المجر؟", "في وسط بودابست والجامعات تكفي في مواقف كثيرة. أما في المدن الصغيرة والمكاتب والعيادات فتحتاج إلى بعض المجرية."],
      ["What Hungarian should I learn before moving?", "Greetings, thanks, numbers, prices and asking where things are. Start with: Mennyibe kerül? and Hol van a megálló?", "ماذا أتعلم من المجرية قبل الانتقال؟", "التحيات والشكر والأرقام والأسعار والسؤال عن الأماكن. ابدأ بـ Mennyibe kerül? و Hol van a megálló?"],
      ["How do I ask if someone speaks English in Hungarian?", "Say: Beszél angolul? It is the polite form.", "كيف أسأل شخصًا إن كان يتحدث الإنجليزية؟", "قل: Beszél angolul? وهي الصيغة المهذبة."],
    ],
    "hungarian-cases-made-simple": [
      ["What are Hungarian cases?", "They are endings that do the job of English prepositions: boltban is in the shop, and boltból is from the shop.", "ما هي الحالات في المجرية؟", "لواحق تؤدي عمل حروف الجر: boltban تعني في المتجر، و boltból تعني من المتجر."],
      ["Why is it Budapesten and not Budapestben?", "Most Hungarian cities take the surface endings -ra, -on and -ról. Foreign cities usually take the inside group: Kairóban.", "لماذا نقول Budapesten وليس Budapestben؟", "لأن معظم المدن المجرية تأخذ لواحق السطح ‎-ra و ‎-on و ‎-ról، أما المدن الأجنبية فتأخذ لواحق الداخل غالبًا: Kairóban."],
      ["What does the ending -t mean in Hungarian?", "It marks the object of the verb: kávé becomes kávét and alma becomes almát.", "ما معنى اللاحقة ‎-t في المجرية؟", "علامة المفعول به: kávé تصبح kávét، و alma تصبح almát."],
    ],
    "hungarian-for-work-in-hungary": [
      ["Can I work in Hungary without Hungarian?", "In some international companies the working language is English. Jobs with customers, in healthcare or in shops often need Hungarian, so check with the employer.", "هل يمكن العمل في المجر دون المجرية؟", "في بعض الشركات الدولية لغة العمل هي الإنجليزية. أما العمل مع العملاء أو في الصحة أو المتاجر فيحتاج إلى المجرية غالبًا، فاسأل جهة العمل."],
      ["How do I start a formal email in Hungarian?", "Write Tisztelt before the name and finish with Üdvözlettel.", "كيف أبدأ إيميلًا رسميًا بالمجرية؟", "اكتب Tisztelt قبل الاسم، واختم بـ Üdvözlettel."],
      ["Should I use te or ön at work?", "Start formally with your manager and with customers, then follow what your colleagues do.", "هل أستخدم te أم ön في العمل؟", "ابدأ بالصيغة الرسمية مع المدير والعملاء، ثم اتبع ما يفعله زملاؤك."],
    ],
    "common-mistakes-arabic-speakers-hungarian": [
      ["How do I pronounce s and sz in Hungarian?", "The letter s sounds like sh, and sz sounds like s.", "كيف أنطق s و sz بالمجرية؟", "حرف s يُنطق «ش»، و sz يُنطق «س»."],
      ["Is the noun plural after a number in Hungarian?", "No. Say öt könyv (five books), not öt könyvek.", "هل يُجمع الاسم بعد العدد في المجرية؟", "لا، نقول öt könyv (خمسة كتب) وليس öt könyvek."],
      ["Where is the stress in Hungarian words?", "Always on the first syllable.", "أين يقع النبر في الكلمات المجرية؟", "على المقطع الأول دائمًا."],
    ],
    "official-hungarian-language-exams": [
      ["Which exams test Hungarian as a foreign language?", "ECL and Origó are two accredited systems. Their levels usually follow the European framework from A1 to C2.", "ما اختبارات اللغة المجرية للأجانب؟", "من الأنظمة المعتمدة ECL و Origó، وتعتمد مستوياتها عادة على الإطار الأوروبي من A1 إلى C2."],
      ["What does a Hungarian language exam include?", "Usually reading, writing, listening and speaking. Some exams add a mediation or translation part.", "ماذا يشمل اختبار اللغة المجرية؟", "القراءة والكتابة والاستماع والتحدث عادة، وتضيف بعض الاختبارات جزءًا للترجمة أو الوساطة اللغوية."],
      ["How do I know which Hungarian certificate I need?", "Ask the university, employer or office that wants the certificate, then confirm dates and fees with the exam centre.", "كيف أعرف الشهادة المطلوبة مني؟", "اسأل الجامعة أو جهة العمل التي تطلبها، ثم تأكد من المواعيد والرسوم من مركز الاختبار."],
    ],
    "hungarian-holidays-traditions": [
      ["How do you say Merry Christmas in Hungarian?", "Boldog karácsonyt! For a greeting that suits everyone, say Kellemes ünnepeket!, which means happy holidays.", "كيف نقول عيد ميلاد مجيد بالمجرية؟", "Boldog karácsonyt! وللتهنئة التي تناسب الجميع نقول Kellemes ünnepeket! أي أعيادًا سعيدة."],
      ["What does BÚÉK mean?", "It is short for Boldog új évet kívánok, a New Year greeting. People often write it in messages.", "ما معنى BÚÉK؟", "اختصار لعبارة Boldog új évet kívánok، وهي تهنئة بالعام الجديد تُكتب كثيرًا في الرسائل."],
      ["What is a névnap?", "A name day. Every Hungarian name has a day in the calendar, and people say Boldog névnapot! to the person.", "ما هو névnap؟", "يوم الاسم. لكل اسم مجري يوم في التقويم، ويقول الناس لصاحبه Boldog névnapot!"],
    ],
    "hungarian-from-zero-first-month": [
      ["What can I learn in one month of Hungarian?", "With regular study, most beginners can read words with nearly correct pronunciation, introduce themselves, order something simple and understand numbers and days.", "ماذا أتعلم في أول شهر من المجرية؟", "مع الدراسة المنتظمة يستطيع أغلب المبتدئين قراءة الكلمات بنطق شبه صحيح، والتعريف بأنفسهم، وطلب شيء بسيط، وفهم الأرقام والأيام."],
      ["How much should I study each week?", "Half an hour a day and two live lessons a week usually work better than five hours in one day.", "كم أدرس في الأسبوع؟", "نصف ساعة يوميًا مع حصتين مباشرتين في الأسبوع أفضل عادة من خمس ساعات في يوم واحد."],
      ["What should I learn first in Hungarian?", "Start with the sounds and the alphabet, then greetings and numbers from one to ten, then short useful sentences such as Kérek egy kávét.", "بماذا أبدأ في المجرية؟", "بالأصوات والأبجدية، ثم التحيات والأرقام من واحد إلى عشرة، ثم جمل قصيرة مفيدة مثل Kérek egy kávét."],
    ],
    "why-hungarian-is-called-hard": [
      ["Is Hungarian hard to learn?", "Some parts are: new vocabulary, many endings and vowel harmony. Other parts are easy: phonetic spelling, fixed stress, no gender and few tenses.", "هل المجرية صعبة؟", "بعض أجزائها صعب، مثل المفردات الجديدة واللواحق الكثيرة وتوافق الحركات. وبعضها سهل: الكتابة كما تُنطق، والنبر ثابت، ولا مذكر ومؤنث، والأزمنة قليلة."],
      ["Which language family is Hungarian from?", "Hungarian is a Finno-Ugric language. That is why its words don't look like English, French or German words.", "إلى أي عائلة لغوية تنتمي المجرية؟", "إلى اللغات الفنلندية الأوغرية، ولذلك لا تشبه كلماتها الإنجليزية أو الفرنسية أو الألمانية."],
      ["Is Hungarian easier for Arabic speakers?", "One idea is familiar. Both languages add endings to words: kitabi in Arabic and könyvem in Hungarian both mean my book.", "هل المجرية أسهل لمن يتكلم العربية؟", "فيها فكرة مألوفة لنا: إضافة اللواحق إلى الكلمة، فكلمة «كتابي» تقابلها könyvem بالمجرية."],
    ],
    "hungarian-for-stipendium-hungaricum": [
      ["Do I need Hungarian for Stipendium Hungaricum?", "It depends on the programme. Many are taught in English and some in Hungarian. Check the official website and your university for the exact rules.", "هل أحتاج المجرية لمنحة Stipendium Hungaricum؟", "حسب البرنامج، فكثير من البرامج بالإنجليزية وبعضها بالمجرية. راجع الموقع الرسمي للمنحة وجامعتك لمعرفة الشروط."],
      ["Is Hungarian useful if I study in English?", "Yes. You will need it for housing, shopping, transport and getting along with Hungarian classmates.", "هل تفيدني المجرية إذا كنت أدرس بالإنجليزية؟", "نعم، ستحتاجها في السكن والتسوق والمواصلات والتعامل مع زملائك المجريين."],
      ["What should I learn before I travel to Hungary?", "Reading and pronunciation, everyday sentences such as Diák vagyok, and university words like kollégium (dorm) and órarend (timetable).", "ماذا أتعلم قبل السفر إلى المجر؟", "القراءة والنطق، وجملًا يومية مثل Diák vagyok، وكلمات الجامعة مثل kollégium (السكن) و órarend (الجدول)."],
    ],
    "first-phrases-greetings-te-on": [
      ["How do you say hello in Hungarian?", "Szia to one friend and Sziasztok to a group. In formal situations say Jó napot kívánok.", "كيف أقول مرحبًا بالمجرية؟", "Szia لصديق واحد و Sziasztok لمجموعة. وفي المواقف الرسمية نقول Jó napot kívánok."],
      ["What is the difference between te and ön?", "te is for friends, family and children. ön is for strangers, older people and officials, and its verb is in the third person.", "ما الفرق بين te و ön؟", "te للأصدقاء والعائلة والأطفال، و ön للغرباء والأكبر سنًا والموظفين، ويُصرَّف الفعل معها مثل الغائب."],
      ["How do you say thank you in Hungarian?", "Köszönöm, or Köszönöm szépen for thank you very much. The reply is Szívesen.", "كيف أقول شكرًا بالمجرية؟", "Köszönöm، أو Köszönöm szépen للشكر الجزيل، والرد هو Szívesen."],
    ],
    "hungarian-alphabet-pronunciation": [
      ["How do you pronounce s and sz in Hungarian?", "s sounds like sh in English, and sz sounds like s. So sör starts with sh, and Szia starts with s.", "كيف يُنطق s و sz في المجرية؟", "حرف s يُنطق شينًا، و sz يُنطق سينًا. لذلك تبدأ sör بصوت الشين وتبدأ Szia بصوت السين."],
      ["Where is the stress in Hungarian words?", "Always on the first syllable, so you don't need to memorise it for each word.", "أين يقع النبر في الكلمات المجرية؟", "دائمًا على المقطع الأول، فلا تحتاج إلى حفظه لكل كلمة."],
      ["Do the accent marks matter in Hungarian?", "Yes. They show long vowels, and length changes the meaning: kor means age, but kór means disease.", "هل العلامات فوق الحروف مهمة في المجرية؟", "نعم، فهي تدل على الحركة الطويلة، والطول يغيّر المعنى: kor تعني العمر و kór تعني المرض."],
    ],
    "how-long-to-learn-hungarian": [
      ["How long does it take to learn Hungarian?", "The basics take a few weeks of regular study. Simple conversation takes months. Following a lecture or natural speech usually takes years.", "كم يستغرق تعلم المجرية؟", "الأساسيات تحتاج إلى أسابيع قليلة من الدراسة المنتظمة، والمحادثة البسيطة إلى شهور، وفهم محاضرة أو كلام سريع إلى سنوات غالبًا."],
      ["Can I learn Hungarian in 30 days?", "No. You can build a foundation in a month, but fluency in thirty days is not realistic.", "هل يمكن تعلم المجرية في 30 يومًا؟", "لا. يمكنك أن تبني أساسًا في شهر، أما الطلاقة في ثلاثين يومًا فليست واقعية."],
      ["What makes learning Hungarian faster?", "Regular short study, speaking from the first week, reviewing before you forget, and hearing a little Hungarian every day.", "ما الذي يسرّع تعلم المجرية؟", "الدراسة القصيرة المنتظمة، والتحدث من الأسبوع الأول، والمراجعة قبل النسيان، وسماع القليل من المجرية كل يوم."],
    ],
    "hungarian-job-interview-cv-words": [
      ["What is a CV called in Hungarian?", "Önéletrajz. A cover letter is motivációs levél, and a job interview is állásinterjú.", "ما اسم السيرة الذاتية بالمجرية؟", "önéletrajz، وخطاب التقديم motivációs levél، ومقابلة العمل állásinterjú."],
      ["How do I write my language level in Hungarian?", "Use alapfok for basic, középfok for intermediate and felsőfok for advanced. A mother tongue is anyanyelv.", "كيف أكتب مستواي اللغوي بالمجرية؟", "alapfok للأساسي و középfok للمتوسط و felsőfok للمتقدم، واللغة الأم anyanyelv."],
      ["Should I use te or ön in a job interview?", "Use ön during the whole interview, and send a short formal thank you message afterwards.", "هل أستخدم te أم ön في مقابلة العمل؟", "استخدم ön طوال المقابلة، ثم أرسل بعدها رسالة شكر قصيرة بصيغة رسمية."],
    ],
    "hungarian-numbers-time-appointments": [
      ["What does fél három mean in Hungarian?", "Half past two, not half past three. Hungarian counts the half towards the next hour.", "ما معنى fél három بالمجرية؟", "الثانية والنصف وليس الثالثة والنصف، لأن المجرية تحسب النصف باتجاه الساعة القادمة."],
      ["Is the noun plural after a number in Hungarian?", "No, it stays singular: három könyv means three books.", "هل يُجمع الاسم بعد العدد في المجرية؟", "لا، يبقى مفردًا: három könyv تعني ثلاثة كتب."],
      ["When do I use két and kettő?", "Both mean two. Use két before a noun, as in két kávé, and kettő when you count.", "متى أستخدم két ومتى kettő؟", "كلتاهما تعني اثنين. نستخدم két قبل الاسم مثل két kávé، و kettő عند العدّ."],
    ],
    "tutor-or-app-for-hungarian": [
      ["Can I learn Hungarian with an app only?", "An app is good for vocabulary and daily review. It rarely explains the grammar and it doesn't give you real conversation.", "هل يمكن تعلم المجرية بتطبيق فقط؟", "التطبيق جيد للمفردات والمراجعة اليومية، لكنه نادرًا ما يشرح القواعد ولا يعطيك محادثة حقيقية."],
      ["What does a Hungarian teacher add?", "A teacher explains the rule when you need it, corrects your pronunciation at once and builds lessons around your goal.", "ماذا يضيف معلم المجرية؟", "يشرح القاعدة وقت حاجتك إليها، ويصحح نطقك فورًا، ويبني الحصص حول هدفك."],
      ["Should I use a teacher and an app together?", "Yes, that works well: live lessons for new material and speaking, and an app or flashcards for words between lessons.", "هل أجمع بين المعلم والتطبيق؟", "نعم، وهذا ينجح جيدًا: حصص مباشرة للجديد والتحدث، وتطبيق أو بطاقات للكلمات بين الحصص."],
    ],
    "hungarian-doctor-pharmacy": [
      ["How do I say \"my head hurts\" in Hungarian?", "Fáj a fejem. Use fáj with the body part: Fáj a torkom (my throat hurts), Fáj a hasam (my stomach hurts).", "كيف أقول «رأسي يؤلمني» بالمجرية؟", "Fáj a fejem. ونستخدم fáj مع عضو الجسم: Fáj a torkom (حلقي يؤلمني) و Fáj a hasam (بطني يؤلمني)."],
      ["What is a pharmacy called in Hungarian?", "Gyógyszertár, and many people also say patika. The sign is usually a green cross.", "ما اسم الصيدلية بالمجرية؟", "gyógyszertár، ويقول كثيرون أيضًا patika. وعلامتها عادة صليب أخضر."],
      ["What is the emergency number in Hungary?", "The European emergency number 112 works in Hungary. To ask for help, say: Segítség! Rosszul vagyok.", "ما رقم الطوارئ في المجر؟", "رقم الطوارئ الأوروبي 112 يعمل في المجر. ولطلب المساعدة نقول: Segítség! Rosszul vagyok."],
    ],
    "hungarian-word-order-focus": [
      ["Is Hungarian word order free?", "It is flexible, but it carries meaning. The order shows what you want to emphasise.", "هل ترتيب الجملة في المجرية حر؟", "هو مرن لكنه يحمل معنى، فالترتيب يبيّن ما تريد التركيز عليه."],
      ["Where does the important word go in Hungarian?", "Right before the verb. Péter megy ma moziba means that it is Péter who is going to the cinema today.", "أين توضع الكلمة المهمة في الجملة المجرية؟", "قبل الفعل مباشرة. جملة Péter megy ma moziba تعني أن Péter هو من سيذهب إلى السينما اليوم."],
      ["Why does meg move after the verb?", "With negation or focus, the prefix separates and follows the verb: Megérkeztem becomes Nem érkeztem meg.", "لماذا تنتقل meg إلى ما بعد الفعل؟", "عند النفي أو التركيز تنفصل البادئة وتأتي بعد الفعل: Megérkeztem تصبح Nem érkeztem meg."],
    ],
  },
  maktub: {
    "fusha-quranic-arabic-religious-study": [
      ["Is Quranic Arabic the same as Modern Standard Arabic?", "No, but they are close. Modern Standard Arabic comes from Classical Arabic, the language of the Quran, and shares most of its grammar and core vocabulary. The style and some of the words differ.", "هل عربية القرآن هي نفسها الفصحى الحديثة؟", "لا، لكنهما متقاربتان. الفصحى الحديثة امتداد للعربية الكلاسيكية، لغة القرآن، وتشترك معها في معظم القواعد والمفردات الأساسية، ويختلف الأسلوب وبعض الكلمات."],
      ["What should I learn first to read the Quran in Arabic?", "Start with the grammar of Modern Standard Arabic: verbs, sentence structure and case endings. Then add the vocabulary and style of religious texts.", "بماذا أبدأ لقراءة القرآن بالعربية؟", "ابدأ بقواعد الفصحى: الأفعال وتركيب الجملة والإعراب، ثم أضف مفردات النصوص الدينية وأسلوبها."],
      ["Should I tell my teacher that my goal is religious study?", "Yes, from the first lesson. It changes which vocabulary and texts the teacher puts first.", "هل أخبر معلمي أن هدفي دراسة دينية؟", "نعم، من الدرس الأول، لأن ذلك يغيّر المفردات والنصوص التي يبدأ بها المعلم."],
    ],
    "inna-and-her-sisters-arabic": [
      ["What does inna do in an Arabic sentence?", "It puts the subject in the accusative and leaves the predicate in the nominative: إِنَّ الطالِبَ مُجْتَهِدٌ.", "ماذا تفعل إنّ في الجملة؟", "تنصب المبتدأ ويسمى اسمها، ويبقى الخبر مرفوعًا ويسمى خبرها: إِنَّ الطالِبَ مُجْتَهِدٌ."],
      ["When do I use إِنَّ and when أَنَّ?", "Use إِنَّ at the start of a sentence and after قالَ. Use أَنَّ in the middle of a sentence after verbs such as سَمِعَ and عَلِمَ.", "متى نستخدم إِنَّ ومتى أَنَّ؟", "إِنَّ في أول الجملة وبعد قالَ، و أَنَّ في وسط الجملة بعد أفعال مثل سَمِعَ و عَلِمَ."],
      ["What are the sisters of inna?", "أَنَّ (that), لَكِنَّ (but), كَأَنَّ (as if), لَيْتَ (if only) and لَعَلَّ (perhaps).", "ما أخوات إنّ؟", "أَنَّ و لَكِنَّ و كَأَنَّ و لَيْتَ و لَعَلَّ."],
    ],
    "traveling-to-egypt-how-much-arabic": [
      ["Can I visit Egypt without speaking Arabic?", "Yes. Large hotels, airports and tour operators in the main tourist areas usually work in English.", "هل يمكن زيارة مصر دون معرفة العربية؟", "نعم، فالفنادق الكبيرة والمطارات وشركات السياحة في المناطق السياحية تتعامل عادة بالإنجليزية."],
      ["Which Arabic phrases should I learn before a trip to Egypt?", "Greetings, shukran (thank you), the basic numbers for the market, and a polite way to say you don't understand and ask someone to repeat.", "ما العبارات العربية المفيدة قبل السفر إلى مصر؟", "التحيات، وكلمة شكرًا، والأرقام الأساسية للسوق، وعبارة مهذبة لقول إنك لم تفهم وطلب الإعادة."],
      ["Do I need to read Arabic for a short trip?", "Not really. Most signs in tourist areas are also in English. Reading is worth learning for a long stay or a move.", "هل أحتاج إلى قراءة العربية في رحلة قصيرة؟", "ليس ضروريًا، فمعظم لافتات المناطق السياحية مكتوبة بالإنجليزية أيضًا. أما الإقامة الطويلة فتستحق تعلّم القراءة."],
    ],
    "arabic-calligraphy-styles": [
      ["What are the main styles of Arabic calligraphy?", "Five are most useful to a learner: Naskh, Ruq'a, Thuluth, Diwani and Kufi.", "ما أشهر أنواع الخط العربي؟", "خمسة أنواع تهم المتعلم: النسخ والرقعة والثلث والديواني والكوفي."],
      ["Which Arabic script is used in books?", "Naskh. It is clear and rounded, and most printed books, newspapers and screen fonts are based on it.", "ما الخط المستخدم في الكتب العربية؟", "خط النسخ، فهو واضح ومستدير، وعليه تعتمد معظم الكتب والصحف وخطوط الشاشات."],
      ["What does everyday Arabic handwriting look like?", "In Egypt and the Levant it is usually close to Ruq'a: fast and compact, with two dots often written as one short dash.", "ما خط الكتابة اليومية باليد؟", "قريب من الرقعة غالبًا في مصر وبلاد الشام: خط سريع ومختصر تُكتب فيه النقطتان شرطة قصيرة."],
    ],
    "common-beginner-mistakes-learning-arabic": [
      ["Should I learn Fusha and a dialect at the same time?", "Not without a clear reason. Pick one main goal first, reading and writing or conversation, and add the other when the first feels solid.", "هل أتعلم الفصحى والعامية معًا؟", "ليس دون سبب واضح. اختر هدفًا أساسيًا أولًا، القراءة والكتابة أو المحادثة، ثم أضف الآخر عندما يثبت الأول."],
      ["Is it a good idea to learn Arabic with Latin letters?", "No. Several Arabic sounds don't exist in English, so Latin letters teach you the wrong sound. Listen to a native speaker and imitate.", "هل تعلّم العربية بالحروف اللاتينية مفيد؟", "لا، فبعض الأصوات العربية لا يوجد لها مقابل في الإنجليزية. استمع إلى متحدث أصلي وقلّده."],
      ["When should I start speaking Arabic?", "Early, even with mistakes. Learners who try full sentences with a teacher's correction usually become comfortable sooner.", "متى أبدأ التحدث بالعربية؟", "مبكرًا، حتى مع الأخطاء. من يحاول تكوين جمل كاملة مع تصحيح المعلم يرتاح في الكلام أسرع عادة."],
    ],
    "starting-arabic-from-zero": [
      ["How long does it take to learn the Arabic alphabet?", "Most learners who practise steadily for two weeks stop finding the script mysterious. It has 28 letters, and most change shape with their place in the word.", "كم يستغرق تعلّم الحروف العربية؟", "معظم من يتدرب بانتظام أسبوعين يعتاد الكتابة. عدد الحروف 28، ومعظمها يتغير شكله حسب موقعه في الكلمة."],
      ["What are the hardest Arabic sounds for beginners?", "Sounds made further back in the throat, such as ع and ح and ق. Listening and imitating helps more than reading about them.", "ما أصعب الأصوات العربية على المبتدئين؟", "الأصوات التي تخرج من عمق الحلق مثل ع و ح و ق. والاستماع والتقليد أفيد من القراءة عنها."],
      ["What is the most common mistake in the first month of Arabic?", "Studying Fusha grammar and spoken conversation together with no clear goal. Choose the goal first.", "ما أكثر خطأ شائع في الشهر الأول؟", "دراسة قواعد الفصحى والمحادثة معًا دون هدف واضح. حدد الهدف أولًا."],
    ],
    "arabic-for-english-speakers-challenges": [
      ["What is hard about Arabic for English speakers?", "Three things last longer than the alphabet: words built from roots and patterns, the gap between Fusha and the dialects, and a different sentence structure.", "ما الصعب في العربية على الناطقين بالإنجليزية؟", "ثلاثة أمور تستمر بعد الحروف: بناء الكلمات من الجذر والوزن، والفرق بين الفصحى واللهجات، واختلاف تركيب الجملة."],
      ["Is the Arabic alphabet hard to learn?", "It looks hard, but it is a mechanical skill. The 28 letters join in a regular way and become automatic with practice.", "هل الحروف العربية صعبة؟", "تبدو صعبة، لكنها مهارة آلية. تتصل الحروف الـ28 بطريقة منتظمة وتصبح تلقائية مع التدريب."],
      ["Does Arabic have a verb for is and are?", "Usually not in the present tense. Arabic says \"the house big\" for \"the house is big\".", "هل في العربية فعل يقابل is و are؟", "لا يظهر عادة في المضارع، فنقول «البيت كبير» مباشرة."],
    ],
    "one-on-one-tutoring-vs-classroom-arabic": [
      ["Is it better to learn Arabic one-on-one or in a class?", "For a beginner with a specific goal, one-on-one usually works better, because pronunciation needs direct correction and goals differ a lot.", "هل تعلّم العربية في درس فردي أفضل من الصف؟", "للمبتدئ صاحب الهدف المحدد يكون الدرس الفردي أنسب غالبًا، لأن النطق يحتاج إلى تصحيح مباشر والأهداف تختلف كثيرًا."],
      ["When is a group Arabic class a good choice?", "For conversation practice once you have a foundation, or if classmates keep you motivated. It also costs less.", "متى يكون الصف الجماعي مناسبًا؟", "للتدرب على المحادثة بعد بناء الأساس، أو إذا كان وجود الزملاء يشجعك. وهو أقل تكلفة أيضًا."],
      ["Why does Arabic pronunciation need a teacher?", "Sounds such as ع and ح and ق don't exist in English. A teacher hears your attempt and corrects it on the spot.", "لماذا يحتاج النطق العربي إلى معلم؟", "لأن أصواتًا مثل ع و ح و ق غير موجودة في الإنجليزية، والمعلم يسمع محاولتك ويصححها فورًا."],
    ],
    "how-much-does-learning-arabic-cost": [
      ["Why do online Arabic lesson prices vary so much?", "Mainly because of three things: private or group lessons, the teacher's background, and the commission a marketplace platform adds.", "لماذا تختلف أسعار دروس العربية كثيرًا؟", "لثلاثة أسباب أساسية: هل الدرس فردي أم جماعي، وخبرة المعلم، والعمولة التي تضيفها منصات الدروس."],
      ["Is a private Arabic lesson worth the higher price?", "It depends on your goal. It costs more per hour, but the whole hour is spent on what you need.", "هل يستحق الدرس الفردي سعره الأعلى؟", "حسب هدفك. سعر الساعة أعلى، لكن الساعة كلها مخصصة لما تحتاجه."],
      ["What should I ask for before paying for Arabic lessons?", "A short free first call that checks your level and goal before anyone sells you a package.", "ماذا أطلب قبل دفع ثمن دروس العربية؟", "مكالمة أولى قصيرة ومجانية تحدد مستواك وهدفك قبل عرض أي باقة."],
    ],
    "arabic-greetings-and-etiquette": [
      ["What is the most common Arabic greeting?", "As-salamu alaykum (السلام عليكم), and the reply is wa alaykum as-salam. People use it every day, not only in religious settings.", "ما أشهر تحية في العربية؟", "«السلام عليكم»، والرد «وعليكم السلام». يستخدمها الناس كل يوم وليس في المواقف الدينية فقط."],
      ["Can I just say marhaba?", "Yes. Marhaba (مرحبا) means hello, and it is understood everywhere, so it is a safe choice when you are not sure.", "هل يكفي أن أقول «مرحبا»؟", "نعم، فهي مفهومة في كل مكان، ولذلك هي اختيار آمن عندما لا تكون متأكدًا."],
      ["Why use the right hand for greetings?", "In much of the Arab world the right hand is used for handshakes, for giving things and for eating. The left hand is considered less polite.", "لماذا نستخدم اليد اليمنى في التحية؟", "في كثير من البلاد العربية تُستخدم اليمنى للمصافحة وتقديم الأشياء والأكل، وتُعد اليسرى أقل تهذيبًا."],
    ],
    "egyptian-arabic-phrases-for-beginners": [
      ["How do you say \"how are you\" in Egyptian Arabic?", "Izzayak (إزيك) to a man and izzayik to a woman. A simple answer is kwayyes for a man or kwayyesa for a woman.", "كيف أسأل عن الحال بالعامية المصرية؟", "«إزيَّك» للرجل و«إزيِّك» للمرأة، والجواب البسيط «كويس» أو «كويسة»."],
      ["How do you say \"I don't understand\" in Egyptian Arabic?", "A man says mesh fahem and a woman says mesh fahma. Then ask for a repeat: tani, law samaht.", "كيف أقول إنني لا أفهم بالعامية المصرية؟", "يقول الرجل «مش فاهم» وتقول المرأة «مش فاهمة»، ثم نطلب الإعادة: «تاني، لو سمحت»."],
      ["Which Egyptian phrases should I learn first?", "Seven are enough to start: ahlan, izzayak, kwayyes, shukran, min fadlak, mesh fahem and tani, law samaht.", "ما أول عبارات مصرية أتعلمها؟", "سبع تكفي للبداية: أهلًا، إزيك، كويس، شكرًا، من فضلك، مش فاهم، وتاني لو سمحت."],
    ],
    "egyptian-vs-levantine-vs-gulf-arabic": [
      ["Can Egyptians and Lebanese people understand each other?", "Generally yes, with some adjustment. Egyptian and Levantine Arabic are different dialects, and idioms don't always transfer.", "هل يفهم المصريون واللبنانيون بعضهم؟", "نعم غالبًا مع بعض التكيف، لكنهما لهجتان مختلفتان، وبعض التعابير لا تنتقل من واحدة إلى أخرى."],
      ["Which Arabic dialect is the most widely understood?", "Egyptian Arabic, because Egyptian films, series and music have been popular across the Arab world for decades.", "ما أكثر لهجة عربية مفهومة؟", "المصرية، لأن الأفلام والمسلسلات والأغاني المصرية منتشرة في العالم العربي منذ عقود."],
      ["Which dialect should I learn?", "The one spoken by the people you will talk to. If you have no specific place in mind, Egyptian Arabic is a reasonable start.", "أي لهجة أتعلم؟", "لهجة الناس الذين ستتحدث معهم. وإذا لم يكن لديك مكان محدد فالمصرية بداية مناسبة."],
    ],
    "how-long-to-learn-arabic": [
      ["How long does it take to speak basic Arabic?", "A few months of weekly lessons and regular practice can bring a motivated beginner to basic conversation in a spoken dialect.", "كم أحتاج للتحدث بالعربية بشكل بسيط؟", "يمكن لمبتدئ متحمس أن يصل إلى محادثة بسيطة بلهجة محكية خلال بضعة شهور من الحصص الأسبوعية والتدريب المنتظم."],
      ["How long does it take to read and write Fusha?", "About one to two years of steady study for comfortable reading and writing. It depends on your hours and your experience with languages.", "كم أحتاج لقراءة الفصحى وكتابتها؟", "نحو سنة إلى سنتين من الدراسة المنتظمة للقراءة والكتابة براحة، ويعتمد ذلك على ساعاتك وخبرتك باللغات."],
      ["Is Arabic hard for English speakers?", "Yes, it takes more time than most languages. Government training programmes place it in their hardest group, with Mandarin, Japanese and Korean.", "هل العربية صعبة على من يتكلم الإنجليزية؟", "تحتاج إلى وقت أطول من معظم اللغات، فبرامج التدريب الحكومية تضعها في أصعب فئة مع الصينية واليابانية والكورية."],
    ],
    "arabic-numbers-and-counting": [
      ["What are the Arabic digits from 0 to 9?", "٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩. The zero is a small dot, and the five looks like a European zero.", "ما الأرقام العربية من صفر إلى تسعة؟", "٠ ١ ٢ ٣ ٤ ٥ ٦ ٧ ٨ ٩. الصفر نقطة صغيرة، والخمسة تشبه الصفر الأوروبي."],
      ["Are Arabic numbers read from right to left?", "No. Arabic text runs from right to left, but numbers are read from left to right, as in English: ٢٠٢٦ is 2026.", "هل تُقرأ الأرقام العربية من اليمين إلى اليسار؟", "لا. النص العربي من اليمين إلى اليسار، أما الأرقام فتُكتب من اليسار إلى اليمين: ٢٠٢٦ هي 2026."],
      ["How do you say 25 in Arabic?", "The units come first: khamsa w 'ishriin (خمسة وعشرين), which is literally five and twenty.", "كيف نقول 25 بالعربية؟", "نبدأ بالآحاد: «خمسة وعشرين»، أي خمسة ثم عشرين."],
    ],
    "arabic-numbers-11-to-100-and-ordinals": [
      ["Is the noun singular or plural after 11 in Arabic?", "Singular. From 11 to 100 the noun stays singular: أحد عشر كتابًا means eleven books.", "هل يأتي الاسم بعد 11 مفردًا أم جمعًا؟", "مفردًا. من 11 إلى 100 يبقى الاسم مفردًا، مثل: أحد عشر كتابًا."],
      ["How do you say first, second and third in Arabic?", "أول (awwal), ثانٍ (thaanin) and ثالث (thaalith) in the masculine; الأولى, الثانية and الثالثة in the feminine.", "كيف نقول الأول والثاني والثالث؟", "للمذكر: أول، ثانٍ، ثالث. وللمؤنث: الأولى، الثانية، الثالثة."],
      ["Where do ordinal numbers go in Arabic?", "After the noun, with الـ on both words: اليوم الأول means the first day.", "أين يوضع العدد الترتيبي في العربية؟", "بعد الاسم مع «الـ» في الكلمتين، مثل: اليوم الأول."],
    ],
    "fusha-vs-egyptian-arabic": [
      ["What is the difference between Fusha and Egyptian Arabic?", "Fusha is the formal written Arabic of news, books and documents. Egyptian Arabic is what people in Egypt speak every day.", "ما الفرق بين الفصحى والعامية المصرية؟", "الفصحى هي العربية الرسمية المكتوبة في الأخبار والكتب والوثائق، والعامية المصرية هي ما يتحدث به الناس في مصر كل يوم."],
      ["Should I learn Fusha or Egyptian Arabic first?", "Choose Fusha for reading, writing, religious study or exams. Choose Egyptian Arabic for conversation, travel and family.", "أبدأ بالفصحى أم بالعامية المصرية؟", "الفصحى للقراءة والكتابة والدراسة الدينية والاختبارات، والعامية المصرية للمحادثة والسفر والعائلة."],
      ["Do people speak Fusha in daily life?", "Almost nobody uses it to chat with friends or order food. It sounds stiff in casual conversation.", "هل يتحدث الناس بالفصحى في حياتهم اليومية؟", "لا يكاد أحد يستخدمها في الحديث مع الأصدقاء أو طلب الطعام، فهي تبدو رسمية جدًا في الكلام العادي."],
    ],
    "business-arabic-what-you-actually-need": [
      ["Do I need Fusha or a dialect for work?", "Contracts, reports and official letters use Fusha. Meetings, calls and small talk use the dialect of your colleagues or clients.", "هل أحتاج الفصحى أم اللهجة في العمل؟", "العقود والتقارير والخطابات الرسمية بالفصحى، أما الاجتماعات والمكالمات والحديث اليومي فبلهجة الزملاء أو العملاء."],
      ["Should I start with business vocabulary?", "No. Build basic conversation or reading first. Industry words are easy to add later.", "هل أبدأ بمفردات العمل؟", "لا. ابنِ أساس المحادثة أو القراءة أولًا، فكلمات المجال سهلة الإضافة بعد ذلك."],
      ["How do I choose a business Arabic course?", "Choose one that asks what your work involves, then plans the lessons around that, not one general course for everyone.", "كيف أختار كورس عربية للأعمال؟", "اختر كورسًا يسألك عن طبيعة عملك ثم يبني الحصص عليها، لا برنامجًا عامًا واحدًا للجميع."],
    ],
    "best-way-to-learn-arabic-alphabet": [
      ["How long does it take to learn the Arabic alphabet?", "Most consistent learners can recognise and sound out all the letters in two to three weeks of regular practice.", "كم يستغرق تعلم الحروف العربية؟", "أغلب المتعلمين المنتظمين يتعرفون على كل الحروف وينطقونها خلال أسبوعين إلى ثلاثة من التدريب."],
      ["What is the best order to learn Arabic letters?", "Learn the sounds first, then groups of letters with the same shape, such as ب ت ث, then their forms inside real words.", "ما أفضل ترتيب لتعلم الحروف العربية؟", "الأصوات أولًا، ثم مجموعات الحروف المتشابهة مثل ب ت ث، ثم أشكالها داخل كلمات حقيقية."],
      ["How many letters does Arabic have?", "Arabic has 28 letters. Their shape changes a little at the start, in the middle or at the end of a word, or alone.", "كم عدد الحروف العربية؟", "28 حرفًا، ويتغير شكلها قليلًا في أول الكلمة أو وسطها أو آخرها أو وحدها."],
    ],
    "why-egyptian-arabic": [
      ["Why do many people learn Egyptian Arabic first?", "Because it is widely understood. Egypt has been the centre of Arabic film, television and music for most of the last century.", "لماذا يبدأ كثيرون بالعامية المصرية؟", "لأنها مفهومة على نطاق واسع، فمصر كانت مركز السينما والتلفزيون والموسيقى العربية معظم القرن الماضي."],
      ["Is Egyptian Arabic easier than other dialects?", "Not really. Its advantage is exposure: people across the Arab world have heard it for decades.", "هل المصرية أسهل من اللهجات الأخرى؟", "ليس بالضرورة. ميزتها أن الناس في العالم العربي يسمعونها منذ عقود."],
      ["When should I choose another dialect?", "When you are going to a Levantine or Gulf country, or your family, partner or colleagues speak that dialect.", "متى أختار لهجة أخرى؟", "إذا كنت ستسافر إلى الشام أو الخليج، أو كانت عائلتك أو شريكك أو زملاؤك يتحدثون تلك اللهجة."],
    ],
    "arabic-for-korean-speakers": [
      ["Is Arabic hard for Korean speakers?", "The two languages are very different, but the differences are clear: word order, joined letters and a few throat sounds.", "هل العربية صعبة على المتحدثين بالكورية؟", "اللغتان مختلفتان جدًا، لكن الفروق واضحة: ترتيب الجملة، واتصال الحروف، وبعض أصوات الحلق."],
      ["How is Arabic word order different from Korean?", "Korean puts the verb last. Arabic often starts with the verb, then the subject, then the object, and it is more flexible.", "ما الفرق بين ترتيب الجملة في العربية والكورية؟", "الكورية تضع الفعل في آخر الجملة، أما العربية فكثيرًا ما تبدأ بالفعل ثم الفاعل ثم المفعول به، وترتيبها أكثر مرونة."],
      ["Do Korean speakers have any advantage in Arabic?", "Yes. They know that a new script can be learned, and their ear is trained to hear small differences between consonants.", "هل لدى المتحدث بالكورية ميزة في تعلم العربية؟", "نعم، فقد جرّب كتابة غير لاتينية، وأذنه مدربة على الفروق الدقيقة بين الأصوات الساكنة."],
    ],
    "learning-arabic-from-egyptian-movies-and-tv": [
      ["Can I learn Arabic by watching Egyptian films?", "Films train your ear to the rhythm and the sounds. Without active study, they do little for your speaking.", "هل يمكن تعلم العربية من الأفلام المصرية؟", "الأفلام تدرّب أذنك على الإيقاع والأصوات، لكنها دون دراسة فعلية لا تحسّن كلامك كثيرًا."],
      ["Should I use English or Arabic subtitles?", "Arabic subtitles. With English subtitles you read the English and stop paying attention to the Arabic.", "أستخدم ترجمة إنجليزية أم عربية؟", "الترجمة العربية، لأنك مع الترجمة الإنجليزية تقرأ الإنجليزية ولا تنتبه إلى العربية."],
      ["How do I use a film to learn Arabic?", "Pause on phrases that repeat, write down a few lines, and ask your teacher to explain the meaning and whether they are slang or formal.", "كيف أستفيد من الفيلم في التعلم؟", "توقف عند العبارات المتكررة، واكتب بعض الجمل، واسأل معلمك عن معناها وهل هي عامية أم رسمية."],
    ],
  },
};

/** [{ q, a }] in `lang` for an article, or null when it has no FAQ yet. */
export function langArticleFaq(brandKey, slug, lang) {
  const rows = ROWS[brandKey]?.[slug];
  if (!rows) return null;
  return rows.map(([qEn, aEn, qAr, aAr]) => (lang === "ar" ? { q: qAr, a: aAr } : { q: qEn, a: aEn }));
}

/** Slugs that have an FAQ, per brand (for the tests). */
export const LANG_ARTICLE_FAQ_SLUGS = Object.fromEntries(Object.entries(ROWS).map(([b, m]) => [b, Object.keys(m)]));

export const FAQ_HEADING = { en: "Frequently asked questions", ar: "أسئلة شائعة" };
