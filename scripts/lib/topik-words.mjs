/**
 * topik-words.mjs: the word list behind "TOPIK 1 Vocabulary: 800 words"
 * (English and Arabic posts). Until 26 Dec 2026 the title promised 800 words
 * and the post held about 100.
 *
 * One list, two languages, two readers: the crawler HTML
 * (scripts/prerender-meta.mjs) and the page (src/pages/BlogPostPage.tsx) both
 * call `withTopikWords`, so they always show the same words. The post body in
 * the database keeps its own introduction, plan and questions; only the part
 * between its category heading and the study plan is replaced.
 *
 * Row: Korean|English|Arabic. A bracket after the Korean word is a label, not
 * part of the word. This is our own study list built around TOPIK I topics,
 * not an official list.
 */

const RAW = [
  ["People and family", "الناس والعائلة", "이름|name|اسم;나이|age|عمر;나라|country|بلد;고향|hometown|مسقط الرأس;국적|nationality|جنسية;외국인|foreigner|أجنبي;한국 사람|Korean person|شخص كوري;주소|address|عنوان;전화번호|phone number|رقم الهاتف;이메일|email|بريد إلكتروني;생일|birthday|عيد ميلاد;사람|person|شخص;남자|man|رجل;여자|woman|امرأة;아이|child|طفل;어른|adult|شخص بالغ;아기|baby|رضيع;친구|friend|صديق;남자 친구|boyfriend|حبيب;여자 친구|girlfriend|حبيبة;이웃|neighbour|جار;손님|guest, customer|ضيف، زبون;주인|owner|صاحب المكان;아저씨|mister (middle-aged man)|عمو (رجل في منتصف العمر);아주머니|ma'am (middle-aged woman)|سيدة في منتصف العمر;가족|family|عائلة;부모님|parents|الوالدان;아버지|father|أب;어머니|mother|أم;아빠|dad|بابا;엄마|mum|ماما;할아버지|grandfather|جد;할머니|grandmother|جدة;형|older brother (of a man)|الأخ الأكبر للرجل;오빠|older brother (of a woman)|الأخ الأكبر للمرأة;누나|older sister (of a man)|الأخت الكبرى للرجل;언니|older sister (of a woman)|الأخت الكبرى للمرأة;동생|younger sibling|الأخ أو الأخت الأصغر;형제|siblings|إخوة;아들|son|ابن;딸|daughter|ابنة;남편|husband|زوج;아내|wife|زوجة;삼촌|uncle|عم أو خال;이모|aunt (mother's sister)|خالة"],
  ["Jobs and work", "المهن والعمل", "직업|job|مهنة;학생|student|طالب;대학생|university student|طالب جامعي;유학생|student studying abroad|طالب يدرس في الخارج;선생님|teacher|معلم;교수|professor|أستاذ جامعي;회사원|office worker|موظف شركة;의사|doctor|طبيب;간호사|nurse|ممرض;경찰|police officer|شرطي;요리사|cook, chef|طباخ;가수|singer|مغنٍّ;배우|actor|ممثل;운동선수|athlete|رياضي;기자|reporter|صحفي;주부|homemaker|ربة منزل;사장님|boss, shop owner|صاحب العمل;직원|employee|موظف;점원|shop assistant|بائع;회사|company|شركة;사무실|office|مكتب;회의|meeting|اجتماع;일|work|عمل;아르바이트|part-time job|عمل بدوام جزئي;월급|monthly pay|راتب شهري;출근|going to work|الذهاب إلى العمل;퇴근|leaving work|الانصراف من العمل"],
  ["Time and dates", "الوقت والتواريخ", "오늘|today|اليوم;내일|tomorrow|غداً;어제|yesterday|أمس;모레|the day after tomorrow|بعد غد;그저께|the day before yesterday|أول أمس;지금|now|الآن;아침|morning, breakfast|صباح، فطور;점심|noon, lunch|ظهر، غداء;저녁|evening, dinner|مساء، عشاء;낮|daytime|نهار;밤|night|ليل;새벽|dawn|فجر;오전|a.m.|قبل الظهر;오후|p.m., afternoon|بعد الظهر;시간|time, hour|وقت، ساعة;시|o'clock|الساعة (للوقت);분|minute|دقيقة;반|half|نصف;날짜|date|تاريخ;요일|day of the week|يوم من الأسبوع;월요일|Monday|الاثنين;화요일|Tuesday|الثلاثاء;수요일|Wednesday|الأربعاء;목요일|Thursday|الخميس;금요일|Friday|الجمعة;토요일|Saturday|السبت;일요일|Sunday|الأحد;주말|weekend|عطلة نهاية الأسبوع;평일|weekday|يوم عمل;일주일|one week|أسبوع واحد;이번 주|this week|هذا الأسبوع;다음 주|next week|الأسبوع القادم;지난주|last week|الأسبوع الماضي;이번 달|this month|هذا الشهر;다음 달|next month|الشهر القادم;지난달|last month|الشهر الماضي;올해|this year|هذا العام;내년|next year|العام القادم;작년|last year|العام الماضي;매일|every day|كل يوم;매주|every week|كل أسبوع;하루|one day|يوم واحد;휴일|day off|يوم عطلة;방학|school holiday|عطلة مدرسية;휴가|holiday from work|إجازة;전|before, ago|قبل;후|after|بعد;요즘|these days|هذه الأيام;나중|later|لاحقاً;처음|the first time|أول مرة;마지막|the last|الأخير;동안|for, during|خلال"],
  ["Numbers and counters", "الأرقام والعدّادات", "하나|one|واحد;둘|two|اثنان;셋|three|ثلاثة;넷|four|أربعة;다섯|five|خمسة;여섯|six|ستة;일곱|seven|سبعة;여덟|eight|ثمانية;아홉|nine|تسعة;열|ten|عشرة;스물|twenty|عشرون;서른|thirty|ثلاثون;마흔|forty|أربعون;쉰|fifty|خمسون;일 (1)|one, Sino-Korean|واحد، صيني كوري;이 (2)|two, Sino-Korean|اثنان، صيني كوري;삼|three, Sino-Korean|ثلاثة، صيني كوري;사|four, Sino-Korean|أربعة، صيني كوري;오|five, Sino-Korean|خمسة، صيني كوري;육|six, Sino-Korean|ستة، صيني كوري;칠|seven, Sino-Korean|سبعة، صيني كوري;팔|eight, Sino-Korean|ثمانية، صيني كوري;구|nine, Sino-Korean|تسعة، صيني كوري;십|ten, Sino-Korean|عشرة، صيني كوري;백|hundred|مئة;천|thousand|ألف;만|ten thousand|عشرة آلاف;영|zero|صفر;번호|number|رقم;개 (물건)|counter for things|عدّاد الأشياء;명|counter for people|عدّاد الأشخاص;마리|counter for animals|عدّاد الحيوانات;권|counter for books|عدّاد الكتب;장|counter for flat things|عدّاد الأشياء المسطحة;잔|counter for cups|عدّاد الأكواب;병 (개수)|counter for bottles|عدّاد الزجاجات;살|years old|سنة (للعمر);번|times|مرة;원|won (money)|وون"],
  ["Places", "الأماكن", "집|house, home|بيت;학교|school|مدرسة;대학교|university|جامعة;교실|classroom|فصل دراسي;도서관|library|مكتبة عامة;병원|hospital|مستشفى;약국|pharmacy|صيدلية;은행|bank|بنك;우체국|post office|مكتب بريد;경찰서|police station|قسم شرطة;시장|market|سوق;가게|shop|متجر;마트|supermarket|سوبرماركت;백화점|department store|متجر كبير متعدد الأقسام;편의점|convenience store|متجر صغير;식당|restaurant|مطعم;카페|cafe|مقهى;빵집|bakery|مخبز;서점|bookshop|محل كتب;꽃집|flower shop|محل زهور;미용실|hair salon|صالون شعر;극장|theatre, cinema|مسرح، سينما;영화관|cinema|سينما;박물관|museum|متحف;미술관|art gallery|معرض فني;공원|park|حديقة;놀이터|playground|ملعب أطفال;수영장|swimming pool|مسبح;운동장|sports field|ملعب;호텔|hotel|فندق;공항|airport|مطار;역|station|محطة;정류장|bus stop|موقف حافلات;주차장|car park|موقف سيارات;화장실|toilet|حمام;엘리베이터|lift|مصعد;계단|stairs|درج;층|floor|طابق;건물|building|مبنى;아파트|flat, apartment building|شقة، عمارة سكنية;동네|neighbourhood|حي;도시|city|مدينة;시골|countryside|ريف;장소|place|مكان;곳|place, spot|مكان;한국|Korea|كوريا;서울|Seoul|سيول;이집트|Egypt|مصر"],
  ["Position and directions", "الموقع والاتجاهات", "위|on, above|فوق;아래|below|أسفل;밑|under|تحت;앞|in front|أمام;뒤|behind|خلف;옆|beside|بجانب;안|inside|داخل;밖|outside|خارج;사이|between|بين;가운데|middle|وسط;오른쪽|right|اليمين;왼쪽|left|اليسار;쪽|side, direction|جهة;건너편|across the street|الجهة المقابلة;근처|nearby|بالقرب;여기|here|هنا;거기|there|هناك;저기|over there|هناك (بعيداً);길|road, way|طريق;사거리|crossroads|تقاطع;신호등|traffic light|إشارة مرور;횡단보도|pedestrian crossing|ممر مشاة;지도|map|خريطة"],
  ["Food and drink", "الطعام والشراب", "음식|food|طعام;밥|cooked rice, meal|أرز مطبوخ، وجبة;국|soup|حساء;김치|kimchi|كيمتشي;반찬|side dish|طبق جانبي;불고기|bulgogi (marinated beef)|بولغوغي (لحم بقري متبل);비빔밥|bibimbap|بيبيمباب;김밥|gimbap|كيمباب;냉면|cold noodles|نودلز باردة;라면|instant noodles|نودلز سريعة;떡볶이|spicy rice cakes|كعك أرز حار;떡|rice cake|كعك الأرز;삼계탕|ginseng chicken soup|حساء دجاج بالجينسنغ;빵|bread|خبز;고기|meat|لحم;소고기|beef|لحم بقري;돼지고기|pork|لحم خنزير;닭고기|chicken (meat)|لحم دجاج;생선|fish (as food)|سمك للأكل;계란|egg|بيضة;두부|tofu|توفو;채소|vegetables|خضار;과일|fruit|فاكهة;사과|apple|تفاح;배 (과일)|pear|كمثرى;포도|grapes|عنب;딸기|strawberry|فراولة;수박|watermelon|بطيخ;바나나|banana|موز;귤|mandarin|يوسفي;물|water|ماء;우유|milk|حليب;주스|juice|عصير;커피|coffee|قهوة;차 (음료)|tea|شاي;녹차|green tea|شاي أخضر;콜라|cola|كولا;음료수|soft drink|مشروب;술|alcohol|كحول;과자|snack, biscuits|بسكويت، مقرمشات;아이스크림|ice cream|آيس كريم;초콜릿|chocolate|شوكولاتة;케이크|cake|كعكة;설탕|sugar|سكر;소금|salt|ملح;맛|taste|طعم;메뉴|menu|قائمة الطعام;숟가락|spoon|ملعقة;젓가락|chopsticks|عيدان الأكل;그릇|bowl|وعاء;접시|plate|طبق;컵|cup|كوب;배달|delivery|توصيل;요리|cooking, dish|طبخ;인분|portion|حصة طعام"],
  ["Transport and travel", "المواصلات والسفر", "교통|traffic, transport|مواصلات;버스|bus|حافلة;지하철|subway|مترو;택시|taxi|سيارة أجرة;기차|train|قطار;비행기|aeroplane|طائرة;자동차|car|سيارة;자전거|bicycle|دراجة;배 (교통)|ship, boat|سفينة;표|ticket|تذكرة;교통 카드|transport card|بطاقة مواصلات;출구|exit|مخرج;입구|entrance|مدخل;호선|subway line|خط مترو;여행|trip, travel|سفر;여권|passport|جواز سفر;비자|visa|تأشيرة;가방|bag|حقيبة;짐|luggage|أمتعة;예약|reservation|حجز;출발|departure|انطلاق;도착|arrival|وصول;관광|sightseeing|سياحة;사진|photo|صورة;바다|sea|بحر;산|mountain|جبل;강|river|نهر;섬|island|جزيرة;제주도|Jeju Island|جزيرة جيجو;외국|foreign country|بلد أجنبي;운전|driving|قيادة السيارة;사고|accident|حادث"],
  ["Shopping, clothes and colours", "التسوق والملابس والألوان", "돈|money|مال;값|price|ثمن;가격|price (formal)|سعر;카드|card|بطاقة;현금|cash|نقد;지갑|wallet|محفظة;영수증|receipt|إيصال;선물|present|هدية;물건|thing, goods|شيء، بضاعة;쇼핑|shopping|تسوق;할인|discount|خصم;사이즈|size|مقاس;옷|clothes|ملابس;바지|trousers|بنطلون;치마|skirt|تنورة;셔츠|shirt|قميص;티셔츠|T-shirt|تيشيرت;코트|coat|معطف;원피스|dress|فستان;양복|suit|بدلة;한복|hanbok|هانبوك;신발|shoes|حذاء;구두|dress shoes|حذاء رسمي;운동화|trainers|حذاء رياضي;양말|socks|جوارب;모자|hat|قبعة;안경|glasses|نظارة;시계|watch, clock|ساعة;장갑|gloves|قفازات;우산|umbrella|مظلة;반지|ring|خاتم;색|colour|لون;빨간색|red|أحمر;파란색|blue|أزرق;노란색|yellow|أصفر;초록색|green|أخضر;하얀색|white|أبيض;까만색|black|أسود;분홍색|pink|وردي;회색|grey|رمادي;갈색|brown|بني;교환|exchange|استبدال;환불|refund|استرداد المبلغ;봉투|bag, envelope|كيس، ظرف"],
  ["Body and health", "الجسم والصحة", "몸|body|جسم;머리|head, hair|رأس، شعر;얼굴|face|وجه;눈 (몸)|eye|عين;코|nose|أنف;입|mouth|فم;귀|ear|أذن;이 (몸)|tooth|سن;목|neck, throat|رقبة، حلق;어깨|shoulder|كتف;팔 (몸)|arm|ذراع;손|hand|يد;손가락|finger|إصبع;배 (몸)|stomach, belly|بطن;허리|waist, lower back|خصر، أسفل الظهر;다리|leg|ساق;무릎|knee|ركبة;발|foot|قدم;키|height|طول القامة;건강|health|صحة;감기|a cold|زكام;열 (몸)|fever|حمى;기침|cough|سعال;콧물|runny nose|سيلان الأنف;두통|headache|صداع;병 (건강)|illness|مرض;약|medicine|دواء;주사|injection|حقنة;치과|dentist's|عيادة أسنان;환자|patient|مريض;운동|exercise|رياضة;잠|sleep|نوم;스트레스|stress|ضغط نفسي"],
  ["Weather, nature and animals", "الطقس والطبيعة والحيوانات", "날씨|weather|طقس;계절|season|فصل;봄|spring|ربيع;여름|summer|صيف;가을|autumn|خريف;겨울|winter|شتاء;비|rain|مطر;눈 (날씨)|snow|ثلج;바람|wind|ريح;구름|cloud|سحابة;하늘|sky|سماء;해|sun|شمس;달|moon|قمر;별|star|نجمة;기온|temperature|درجة الحرارة;태풍|typhoon|إعصار;나무|tree|شجرة;꽃|flower|زهرة;땅|ground|أرض;공기|air|هواء;자연|nature|طبيعة;동물|animal|حيوان;개 (동물)|dog|كلب;강아지|puppy|جرو;고양이|cat|قطة;새|bird|طائر;물고기|fish (alive)|سمكة;소|cow|بقرة;돼지|pig|خنزير;닭|chicken|دجاجة;말 (동물)|horse|حصان;호랑이|tiger|نمر;토끼|rabbit|أرنب"],
  ["Home and everyday things", "البيت والأشياء اليومية", "방|room|غرفة;거실|living room|غرفة معيشة;부엌|kitchen|مطبخ;침실|bedroom|غرفة نوم;문|door|باب;창문|window|نافذة;벽|wall|حائط;책상|desk|مكتب;의자|chair|كرسي;침대|bed|سرير;소파|sofa|أريكة;식탁|dining table|مائدة طعام;옷장|wardrobe|خزانة ملابس;냉장고|fridge|ثلاجة;세탁기|washing machine|غسالة;에어컨|air conditioner|مكيف;텔레비전|television|تلفزيون;컴퓨터|computer|كمبيوتر;노트북|laptop|لابتوب;휴대폰|mobile phone|هاتف محمول;전화|phone, call|هاتف، مكالمة;카메라|camera|كاميرا;거울|mirror|مرآة;그림|picture, drawing|رسم;불|light, fire|ضوء، نار;비누|soap|صابون;수건|towel|منشفة;칫솔|toothbrush|فرشاة أسنان;치약|toothpaste|معجون أسنان;휴지|tissue|مناديل;쓰레기|rubbish|قمامة;열쇠|key|مفتاح;상자|box|صندوق;칼|knife|سكين;청소|cleaning|تنظيف;빨래|laundry|غسيل;설거지|washing the dishes|غسل الأطباق;이사|moving house|الانتقال إلى بيت آخر;편지|letter|رسالة;우표|stamp|طابع بريد;신문|newspaper|جريدة;잡지|magazine|مجلة"],
  ["School and study", "المدرسة والدراسة", "공부|study|دراسة;수업|class, lesson|حصة;숙제|homework|واجب منزلي;시험|exam|امتحان;문제|question, problem|سؤال، مشكلة;질문|question|سؤال;대답|answer|إجابة;책|book|كتاب;공책|notebook|دفتر;사전|dictionary|قاموس;교과서|textbook|كتاب مدرسي;연필|pencil|قلم رصاص;볼펜|ballpoint pen|قلم جاف;지우개|eraser|ممحاة;종이|paper|ورق;칠판|blackboard|سبورة;한국어|Korean language|اللغة الكورية;영어|English|اللغة الإنجليزية;외국어|foreign language|لغة أجنبية;한글|Hangul|الهانغول;단어|word|كلمة;문법|grammar|قواعد;문장|sentence|جملة;발음|pronunciation|نطق;글|writing, text|نص;말 (언어)|speech, words|كلام;이야기|story, talk|حكاية، حديث;읽기|reading|قراءة;듣기|listening|استماع;쓰기|writing (skill)|كتابة;말하기|speaking|تحدث;학년|school year|سنة دراسية;졸업|graduation|تخرج;입학|starting school|الالتحاق بالمدرسة;전공|major|تخصص;역사|history|تاريخ;수학|maths|رياضيات;점수|score|درجة;연습|practice|تدريب;계획|plan|خطة"],
  ["Hobbies, feelings and events", "الهوايات والمشاعر والمناسبات", "취미|hobby|هواية;음악|music|موسيقى;노래|song|أغنية;춤|dance|رقص;영화|film|فيلم;드라마|drama series|دراما;게임|game|لعبة;독서|reading books|مطالعة;산책|walk|نزهة;등산|hiking|تسلق الجبال;수영|swimming|سباحة;축구|football|كرة القدم;야구|baseball|بيسبول;농구|basketball|كرة السلة;테니스|tennis|تنس;태권도|taekwondo|تايكوندو;피아노|piano|بيانو;기타|guitar|غيتار;콘서트|concert|حفل موسيقي;공연|performance|عرض;경기|match|مباراة;파티|party|حفلة;약속|appointment, promise|موعد، وعد;모임|gathering|لقاء;결혼|marriage|زواج;결혼식|wedding|حفل زفاف;축하|congratulations|تهنئة;초대|invitation|دعوة;명절|traditional holiday|عيد تقليدي;설날|Lunar New Year|رأس السنة القمرية;추석|Chuseok|تشوسوك;문화|culture|ثقافة;인기|popularity|شعبية;인터넷|internet|إنترنت;소식|news|خبر;꿈|dream|حلم;생각|thought|فكرة;마음|heart, mind|قلب، نفس;기분|mood|مزاج;사랑|love|حب;걱정|worry|قلق;이유|reason|سبب;방법|way, method|طريقة;도움|help|مساعدة;준비|preparation|تحضير"],
  ["Pronouns, question words and connectors", "الضمائر وأدوات الاستفهام والربط", "나|I (casual)|أنا;저|I (polite)|أنا (مهذبة);너|you (casual)|أنت;우리|we, our|نحن;저희|we (polite)|نحن (مهذبة);이것|this thing|هذا الشيء;그것|that thing|ذلك الشيء;저것|that thing over there|ذاك الشيء;누구|who|من;무엇|what|ماذا;뭐|what (in speech)|ماذا (في الكلام);언제|when|متى;어디|where|أين;왜|why|لماذا;어떻게|how|كيف;얼마|how much (price)|كم الثمن;얼마나|how long, how much|كم المدة أو المقدار;몇|how many|كم العدد;어느|which|أي;무슨|what kind of|أي نوع من;어떤|what sort of|أي، ما نوع;그리고|and|و;그런데|but, by the way|لكن، بالمناسبة;하지만|however|لكن;그래서|so|لذلك;그러면|then, in that case|إذن;그러니까|so, that's why|لهذا السبب;그래도|even so|ومع ذلك;또는|or|أو;네|yes|نعم;아니요|no|لا"],
  ["Adverbs", "الظروف", "아주|very|جداً;너무|too, so|جداً، أكثر من اللازم;정말|really|حقاً;진짜|really (casual)|فعلاً;많이|a lot|كثيراً;조금|a little|قليلاً;더|more|أكثر;덜|less|أقل;가장|most|الأكثر;제일|most, number one|الأكثر، الأول;잘|well|جيداً;못|cannot|لا يستطيع;안 (부정)|not|لا (للنفي);빨리|quickly|بسرعة;천천히|slowly|ببطء;일찍|early|مبكراً;늦게|late|متأخراً;자주|often|كثيراً ما;가끔|sometimes|أحياناً;보통|usually|عادة;항상|always|دائماً;언제나|always, at any time|في كل وقت;별로|not really (with a negative)|ليس كثيراً (مع النفي);전혀|not at all (with a negative)|إطلاقاً (مع النفي);다시|again|مرة أخرى;또|again, also|مجدداً، أيضاً;이미|already|بالفعل;벌써|already (sooner than expected)|بهذه السرعة;아직|still, yet|لا يزال، بعد;곧|soon|قريباً;방금|just now|قبل لحظة;먼저|first|أولاً;같이|together|معاً;함께|together (a little formal)|معاً (أكثر رسمية);혼자|alone|وحده;모두|all|الجميع;다|all, everything|كل شيء;거의|almost|تقريباً;아마|perhaps|ربما;꼭|surely, without fail|بالتأكيد;갑자기|suddenly|فجأة;열심히|hard, diligently|بجد;특히|especially|خاصة;참|truly|حقاً;오래|for a long time|لمدة طويلة;서로|each other|بعضنا بعضاً;바로|right away, exactly|فوراً، بالضبط;쭉|straight ahead|إلى الأمام مباشرة"],
  ["Verbs", "الأفعال", "가다|to go|يذهب;오다|to come|يأتي;먹다|to eat|يأكل;마시다|to drink|يشرب;자다|to sleep|ينام;일어나다|to get up|يستيقظ;보다|to see, to watch|يرى، يشاهد;듣다|to hear, to listen|يسمع;말하다|to speak|يتكلم;읽다|to read|يقرأ;쓰다 (글)|to write|يكتب;쓰다 (물건)|to use|يستخدم;하다|to do|يفعل;공부하다|to study|يدرس;일하다|to work|يعمل;쉬다|to rest|يستريح;놀다|to play, to hang out|يلعب، يمرح;만나다|to meet|يقابل;기다리다|to wait|ينتظر;사다|to buy|يشتري;팔다|to sell|يبيع;주다|to give|يعطي;받다|to receive|يستلم;보내다|to send|يرسل;가져오다|to bring|يحضر شيئاً;가지다|to have, to hold|يملك;있다|to exist, to have|يوجد، لديه;없다|not to exist, not to have|لا يوجد، ليس لديه;이다|to be|يكون;아니다|not to be|ليس;알다|to know|يعرف;모르다|not to know|لا يعرف;이해하다|to understand|يفهم;배우다|to learn|يتعلم;가르치다|to teach|يعلّم;묻다|to ask|يسأل;대답하다|to answer|يجيب;생각하다|to think|يفكر;기억하다|to remember|يتذكر;잊다|to forget|ينسى;좋아하다|to like|يحب (يفضّل);싫어하다|to dislike|يكره;사랑하다|to love|يحب;원하다|to want|يريد;시작하다|to start|يبدأ;끝나다|to end|ينتهي;끝내다|to finish something|يُنهي;열다|to open|يفتح;닫다|to close|يغلق;켜다|to turn on|يشغّل;끄다|to turn off|يطفئ;앉다|to sit|يجلس;서다|to stand|يقف;걷다|to walk|يمشي;뛰다|to run, to jump|يركض، يقفز;달리다|to run|يجري;타다|to ride, to take|يركب;내리다|to get off|ينزل;갈아타다|to transfer|يبدّل وسيلة المواصلات;운전하다|to drive|يقود;도착하다|to arrive|يصل;출발하다|to depart|ينطلق;들어가다|to go in|يدخل;들어오다|to come in|يدخل (نحو المتكلم);나가다|to go out|يخرج;나오다|to come out|يخرج (نحو المتكلم);올라가다|to go up|يصعد;내려가다|to go down|ينزل إلى أسفل;돌아가다|to go back|يعود;돌아오다|to come back|يرجع;지나다|to pass|يمر;건너다|to cross|يعبر;살다|to live|يعيش;입다|to wear (clothes)|يلبس;신다|to wear (shoes)|يلبس (الحذاء);벗다|to take off|يخلع;씻다|to wash|يغسل;닦다|to wipe, to brush|يمسح، ينظف;청소하다|to clean|ينظف المكان;빨래하다|to do laundry|يغسل الملابس;요리하다|to cook|يطبخ;만들다|to make|يصنع;끓이다|to boil|يغلي;굽다|to grill, to bake|يشوي;주문하다|to order|يطلب (طعاماً);계산하다|to pay, to calculate|يدفع الحساب;예약하다|to reserve|يحجز;전화하다|to phone|يتصل;이야기하다|to talk|يتحدث;인사하다|to greet|يحيّي;소개하다|to introduce|يعرّف بشخص;초대하다|to invite|يدعو;축하하다|to congratulate|يهنئ;도와주다|to help|يساعد;부탁하다|to ask a favour|يطلب معروفاً;빌리다|to borrow|يستعير;돌려주다|to give back|يعيد شيئاً;찾다|to look for, to find|يبحث، يجد;잃어버리다|to lose (a thing)|يفقد;바꾸다|to change|يغيّر;고르다|to choose|يختار;보이다|to be seen|يُرى;들리다|to be heard|يُسمع;웃다|to laugh, to smile|يضحك، يبتسم;울다|to cry|يبكي;노래하다|to sing|يغني;춤추다|to dance|يرقص;그리다|to draw|يرسم;찍다|to take (a photo)|يلتقط صورة;운동하다|to exercise|يتمرن;수영하다|to swim|يسبح;여행하다|to travel|يسافر;구경하다|to look around|يتفرج;산책하다|to take a walk|يتنزه;준비하다|to prepare|يحضّر;연습하다|to practise|يتدرب;졸업하다|to graduate|يتخرج;결혼하다|to marry|يتزوج;태어나다|to be born|يولد;죽다|to die|يموت;다니다|to attend, to go regularly|يذهب بانتظام;사귀다|to make friends, to date|يصادق، يواعد;헤어지다|to part, to break up|يفترق;걸리다|to take (time)|يستغرق;나다|to come out, to occur|يظهر، يحدث;놓다|to put down|يضع;넣다|to put in|يضع في الداخل;들다|to lift, to carry|يحمل;버리다|to throw away|يرمي;자르다|to cut|يقطع;넘어지다|to trip and fall|يتعثر ويقع;떠나다|to leave|يغادر;이기다|to win|يفوز;지다|to lose (a game)|يخسر;필요하다|to be needed|يلزم، يحتاج إليه"],
  ["Adjectives", "الصفات", "좋다|good|جيد;나쁘다|bad|سيئ;크다|big|كبير;작다|small|صغير;많다|many, much|كثير;적다|few, little|قليل;길다|long|طويل;짧다|short|قصير;높다|high|عالٍ;낮다|low|منخفض;넓다|wide, spacious|واسع;좁다|narrow|ضيق;멀다|far|بعيد;가깝다|near|قريب;빠르다|fast|سريع;느리다|slow|بطيء;쉽다|easy|سهل;어렵다|difficult|صعب;비싸다|expensive|غالٍ;싸다|cheap|رخيص;덥다|hot (weather)|حار (الطقس);춥다|cold (weather)|بارد (الطقس);따뜻하다|warm|دافئ;시원하다|cool, refreshing|منعش;뜨겁다|hot (to touch)|ساخن;차갑다|cold (to touch)|بارد عند اللمس;맛있다|delicious|لذيذ;맛없다|not tasty|غير لذيذ;맵다|spicy|حار المذاق;짜다|salty|مالح;달다|sweet|حلو;시다|sour|حامض;쓰다 (맛)|bitter|مر;배고프다|hungry|جائع;배부르다|full|شبعان;아프다|sick, painful|مريض، يتألم;피곤하다|tired|متعب;건강하다|healthy|بصحة جيدة;바쁘다|busy|مشغول;한가하다|free, not busy|متفرغ;재미있다|fun, interesting|ممتع;재미없다|boring|غير ممتع;기쁘다|glad|مسرور;슬프다|sad|حزين;행복하다|happy|سعيد;무섭다|scary, scared|مخيف، خائف;외롭다|lonely|يشعر بالوحدة;심심하다|bored|يشعر بالملل;예쁘다|pretty|جميل;아름답다|beautiful|رائع الجمال;귀엽다|cute|ظريف;멋있다|cool, stylish|أنيق، رائع;친절하다|kind|لطيف;착하다|good-natured|طيب;조용하다|quiet|هادئ;시끄럽다|noisy|صاخب;깨끗하다|clean|نظيف;더럽다|dirty|متسخ;밝다|bright|مضيء;어둡다|dark|مظلم;맑다|clear (sky)|صافٍ;흐리다|cloudy|غائم;무겁다|heavy|ثقيل;가볍다|light|خفيف;새롭다|new|جديد;오래되다|old (things)|قديم;젊다|young|شاب;편하다|comfortable|مريح;불편하다|uncomfortable|غير مريح;중요하다|important|مهم;유명하다|famous|مشهور;같다|same|متماثل;다르다|different|مختلف;괜찮다|okay, fine|لا بأس;복잡하다|crowded, complicated|مزدحم، معقد;위험하다|dangerous|خطير;안전하다|safe|آمن;반갑다|glad to meet|مسرور باللقاء;고맙다|thankful|شاكر;미안하다|sorry|آسف"],
];

const LEAD = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
const VOWEL = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
const TAIL = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
/** Closed (before a consonant or a pause) and linked (before a vowel). */
const CLOSED = { "": "", ㄱ: "k", ㄲ: "k", ㄳ: "k", ㅋ: "k", ㄺ: "k", ㄴ: "n", ㄵ: "n", ㄶ: "n", ㄷ: "t", ㅅ: "t", ㅆ: "t", ㅈ: "t", ㅊ: "t", ㅌ: "t", ㅎ: "t", ㄹ: "l", ㄼ: "l", ㄽ: "l", ㄾ: "l", ㅀ: "l", ㄻ: "m", ㅁ: "m", ㅂ: "p", ㅄ: "p", ㅍ: "p", ㄿ: "p", ㅇ: "ng" };
const LINKED = { "": "", ㄱ: "g", ㄲ: "kk", ㄳ: "ks", ㅋ: "k", ㄺ: "lg", ㄴ: "n", ㄵ: "nj", ㄶ: "n", ㄷ: "d", ㅅ: "s", ㅆ: "ss", ㅈ: "j", ㅊ: "ch", ㅌ: "t", ㅎ: "", ㄹ: "r", ㄼ: "lb", ㄽ: "ls", ㄾ: "lt", ㅀ: "r", ㄻ: "lm", ㅁ: "m", ㅂ: "b", ㅄ: "ps", ㅍ: "p", ㄿ: "lp", ㅇ: "ng" };

/** Revised Romanization with the common sound changes. */
export function romanize(text) {
  return text.split(" ").map((word) => {
    const s = [...word].map((ch) => {
      const n = ch.charCodeAt(0) - 0xac00;
      return n < 0 || n > 11171 ? null : { l: Math.floor(n / 588), v: Math.floor((n % 588) / 28), t: TAIL[n % 28] };
    });
    if (s.some((x) => !x)) return word;
    let out = "";
    let lead = LEAD[s[0].l];
    for (let i = 0; i < s.length; i++) {
      out += lead + VOWEL[s[i].v];
      const t = s[i].t;
      const next = s[i + 1];
      if (!next) { out += CLOSED[t]; break; }
      const nl = LEAD[next.l];
      let tail = CLOSED[t];
      lead = nl;
      if (nl === "") {
        if (next.v === 20 && (t === "ㄷ" || t === "ㅌ")) { tail = t === "ㄷ" ? "j" : "ch"; }
        else tail = LINKED[t];
      } else if (["ㅎ", "ㄶ", "ㅀ"].includes(t) && ["g", "d", "j"].includes(nl)) {
        tail = t === "ㅎ" ? "" : t === "ㄶ" ? "n" : "l";
        lead = { g: "k", d: "t", j: "ch" }[nl];
      } else if (nl === "n" || nl === "m") {
        tail = { k: "ng", t: "n", p: "m", l: "l" }[tail] ?? tail;
        if (tail === "l" && nl === "n") lead = "l";
      } else if (nl === "r") {
        if (tail === "l" || tail === "n") { tail = "l"; lead = "l"; }
        else if (tail) { tail = { k: "ng", t: "n", p: "m" }[tail] ?? tail; lead = "n"; }
      }
      out += tail;
    }
    return out;
  }).join(" ");
}

export const TOPIK_CATEGORIES = RAW.map(([en, ar, list]) => ({
  en,
  ar,
  words: list.split(";").map((row) => {
    const [ko, meaningEn, meaningAr] = row.split("|").map((x) => x.trim());
    return { ko, en: meaningEn, ar: meaningAr, rom: romanize(ko.replace(/\s*\([^)]*\)/g, "")) };
  }),
}));

export const TOPIK_WORD_COUNT = TOPIK_CATEGORIES.reduce((n, c) => n + c.words.length, 0);

const SLUGS = { "topik-1-vocabulary-list-800-words": "en", "topik-1-vocabulary-list-800-words-ar": "ar" };
export const hasTopikWords = (slug) => Object.hasOwn(SLUGS, slug ?? "");

export function topikWordsMarkdown(lang) {
  const ar = lang === "ar";
  const intro = ar
    ? `## القائمة الكاملة: ${TOPIK_WORD_COUNT} كلمة في ${TOPIK_CATEGORIES.length} موضوعًا\n\nهذه قائمة دراسة أعددناها في كلوفرز حول موضوعات TOPIK I، وليست قائمة رسمية. الكلمة بين القوسين بجانب الكورية توضح المعنى المقصود عندما يكون للكلمة أكثر من معنى.`
    : `## The full list: ${TOPIK_WORD_COUNT} words in ${TOPIK_CATEGORIES.length} topics\n\nThis is a study list made at Klovers around TOPIK I topics. It is not an official list. A Korean word in brackets shows which meaning is intended when a word has more than one.`;
  const head = ar ? "| الكورية | النطق | المعنى |" : "| Korean | Romanization | Meaning |";
  return [
    intro,
    ...TOPIK_CATEGORIES.map((c, i) =>
      [`### ${i + 1}. ${ar ? c.ar : c.en} (${c.words.length})`, "", head, "|---|---|---|", ...c.words.map((w) => `| ${w.ko} | ${w.rom} | ${ar ? w.ar : w.en} |`)].join("\n"),
    ),
  ].join("\n\n");
}

/** The post's three-month plan, matched to the 18 topics above. */
const PLAN = {
  en: `## A 90-Day Plan for the Full List

At about 10 new words a day, the whole list takes 85 days, which leaves a few days to review.

| Month | Topics | What else to do |
|---|---|---|
| 1 | 1 to 5 | Learn Hangul first, then read each word aloud |
| 2 | 6 to 14 | Basic grammar, and one short sentence for each new word |
| 3 | 15 to 18 | Past TOPIK I papers under exam time, and daily review |

Use spaced repetition, for example Anki, for the words you keep forgetting. Past papers are free on the official TOPIK website. How fast you move depends on your time, so change the numbers to suit you.`,
  ar: `## خطة مدتها 90 يومًا للقائمة كلها

بمعدل 10 كلمات جديدة يوميًا تنتهي القائمة في 85 يومًا، وتبقى أيام قليلة للمراجعة.

| الشهر | الموضوعات | ماذا تفعل أيضًا |
|---|---|---|
| الأول | من 1 إلى 5 | تعلّم الهانغول أولًا، ثم اقرأ كل كلمة بصوت مسموع |
| الثاني | من 6 إلى 14 | القواعد الأساسية، وجملة قصيرة لكل كلمة جديدة |
| الثالث | من 15 إلى 18 | نماذج TOPIK I السابقة بوقت الاختبار، ومراجعة يومية |

استخدم المراجعة المتباعدة، مثل تطبيق Anki، للكلمات التي تنساها. والنماذج السابقة مجانية على موقع TOPIK الرسمي. وتختلف السرعة حسب وقتك، فعدّل الأرقام بما يناسبك.`,
};

/**
 * The post body with its short sample tables replaced by the full list. The
 * tables run from the first category heading to the next `##` that has none.
 * Returns the body untouched for any other post, or if the shape is unexpected.
 */
export function withTopikWords(slug, content) {
  if (!hasTopikWords(slug) || !content) return content;
  const parts = content.split(/\n(?=## )/);
  const at = parts.findIndex((p) => (p.match(/^### /gm) ?? []).length >= 8 && /^\|.*[가-힣]/m.test(p));
  if (at < 0) return content;
  parts[at] = `${topikWordsMarkdown(SLUGS[slug])}\n`;
  return parts
    .map((p) => {
      if (/^## .*90-Day/.test(p)) return `${PLAN.en}\n`;
      if (/^## خطة مفردات/.test(p)) return `${PLAN.ar}\n`;
      return p.replace("النطق مكتوب بحروف عربية تقريبية", "النطق مكتوب بالحروف اللاتينية على الطريقة الكورية الرسمية");
    })
    .join("\n");
}
