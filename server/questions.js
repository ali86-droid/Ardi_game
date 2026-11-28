// Seed question bank. Every string is bilingual: [english, arabic].
// A question: { q:[en,ar], a:[en,ar], w?:[[en,ar],...], alt?:[...], img?, emoji? }
// When `w` (wrong choices) is missing, distractors are drawn from the other
// answers in the same category, so keep answers in such categories homogeneous.

const Q = (qen, qar, aen, aar, w, extra = {}) => ({ q: [qen, qar], a: [aen, aar], w, ...extra });
const W = (...pairs) => pairs; // readability helper

// ---------- General: capitals (auto distractors) ----------
const capitals = [
  ['France', 'فرنسا', 'Paris', 'باريس'], ['Japan', 'اليابان', 'Tokyo', 'طوكيو'],
  ['Egypt', 'مصر', 'Cairo', 'القاهرة'], ['Morocco', 'المغرب', 'Rabat', 'الرباط'],
  ['Turkey', 'تركيا', 'Ankara', 'أنقرة'], ['Australia', 'أستراليا', 'Canberra', 'كانبرا'],
  ['Canada', 'كندا', 'Ottawa', 'أوتاوا'], ['Brazil', 'البرازيل', 'Brasília', 'برازيليا'],
  ['Germany', 'ألمانيا', 'Berlin', 'برلين'], ['Italy', 'إيطاليا', 'Rome', 'روما'],
  ['Spain', 'إسبانيا', 'Madrid', 'مدريد'], ['India', 'الهند', 'New Delhi', 'نيودلهي'],
  ['China', 'الصين', 'Beijing', 'بكين'], ['Russia', 'روسيا', 'Moscow', 'موسكو'],
  ['Lebanon', 'لبنان', 'Beirut', 'بيروت'], ['Iraq', 'العراق', 'Baghdad', 'بغداد'],
  ['Syria', 'سوريا', 'Damascus', 'دمشق'], ['Tunisia', 'تونس', 'Tunis', 'تونس'],
  ['Algeria', 'الجزائر', 'Algiers', 'الجزائر'], ['Sudan', 'السودان', 'Khartoum', 'الخرطوم'],
  ['Yemen', 'اليمن', "Sana'a", 'صنعاء'], ['Libya', 'ليبيا', 'Tripoli', 'طرابلس'],
  ['Argentina', 'الأرجنتين', 'Buenos Aires', 'بوينس آيرس'], ['Mexico', 'المكسيك', 'Mexico City', 'مكسيكو سيتي'],
  ['South Korea', 'كوريا الجنوبية', 'Seoul', 'سيول'], ['Indonesia', 'إندونيسيا', 'Jakarta', 'جاكرتا'],
  ['Pakistan', 'باكستان', 'Islamabad', 'إسلام آباد'], ['Kenya', 'كينيا', 'Nairobi', 'نيروبي'],
  ['Greece', 'اليونان', 'Athens', 'أثينا'], ['Portugal', 'البرتغال', 'Lisbon', 'لشبونة'],
].map(([cen, car, en, ar]) => Q(`What is the capital of ${cen}?`, `ما هي عاصمة ${car}؟`, en, ar));

// ---------- General: flags (image, auto distractors) ----------
const flags = [
  ['jo', 'Jordan', 'الأردن'], ['sa', 'Saudi Arabia', 'السعودية'], ['ae', 'UAE', 'الإمارات'],
  ['kw', 'Kuwait', 'الكويت'], ['qa', 'Qatar', 'قطر'], ['bh', 'Bahrain', 'البحرين'],
  ['om', 'Oman', 'عُمان'], ['eg', 'Egypt', 'مصر'], ['lb', 'Lebanon', 'لبنان'],
  ['ma', 'Morocco', 'المغرب'], ['tn', 'Tunisia', 'تونس'], ['dz', 'Algeria', 'الجزائر'],
  ['iq', 'Iraq', 'العراق'], ['ps', 'Palestine', 'فلسطين'], ['ye', 'Yemen', 'اليمن'],
  ['fr', 'France', 'فرنسا'], ['jp', 'Japan', 'اليابان'], ['br', 'Brazil', 'البرازيل'],
  ['de', 'Germany', 'ألمانيا'], ['it', 'Italy', 'إيطاليا'], ['es', 'Spain', 'إسبانيا'],
  ['tr', 'Turkey', 'تركيا'], ['ca', 'Canada', 'كندا'], ['us', 'United States', 'الولايات المتحدة'],
  ['gb', 'United Kingdom', 'المملكة المتحدة'], ['kr', 'South Korea', 'كوريا الجنوبية'],
  ['in', 'India', 'الهند'], ['ar', 'Argentina', 'الأرجنتين'], ['sd', 'Sudan', 'السودان'],
  ['ly', 'Libya', 'ليبيا'],
].map(([code, en, ar]) => Q('Which country does this flag belong to?', 'لأي دولة هذا العلم؟', en, ar, undefined,
  { img: `https://flagcdn.com/w320/${code}.png` }));

// ---------- General: animals (emoji, auto distractors) ----------
const animals = [
  ['🐪', 'Camel', 'جمل'], ['🦁', 'Lion', 'أسد'], ['🐘', 'Elephant', 'فيل'], ['🦒', 'Giraffe', 'زرافة'],
  ['🐬', 'Dolphin', 'دلفين'], ['🦅', 'Eagle', 'نسر'], ['🐢', 'Turtle', 'سلحفاة'], ['🦓', 'Zebra', 'حمار وحشي'],
  ['🐧', 'Penguin', 'بطريق'], ['🦘', 'Kangaroo', 'كنغر'], ['🐊', 'Crocodile', 'تمساح'], ['🦩', 'Flamingo', 'نحام'],
  ['🐼', 'Panda', 'باندا'], ['🦉', 'Owl', 'بومة'], ['🐙', 'Octopus', 'أخطبوط'], ['🦈', 'Shark', 'قرش'],
  ['🐆', 'Leopard', 'فهد'], ['🦔', 'Hedgehog', 'قنفذ'], ['🦜', 'Parrot', 'ببغاء'], ['🐺', 'Wolf', 'ذئب'],
  ['🦊', 'Fox', 'ثعلب'], ['🐳', 'Whale', 'حوت'], ['🦋', 'Butterfly', 'فراشة'], ['🐝', 'Bee', 'نحلة'],
].map(([emoji, en, ar]) => Q('Name this animal', 'ما اسم هذا الحيوان؟', en, ar, undefined, { emoji }));

const science = [
  Q('What is the chemical symbol for gold?', 'ما هو الرمز الكيميائي للذهب؟', 'Au', 'Au', W(['Ag', 'Ag'], ['Go', 'Go'], ['Gd', 'Gd'])),
  Q('Which planet is known as the Red Planet?', 'أي كوكب يُعرف بالكوكب الأحمر؟', 'Mars', 'المريخ', W(['Venus', 'الزهرة'], ['Jupiter', 'المشتري'], ['Mercury', 'عطارد'])),
  Q('Which gas do plants absorb from the air?', 'ما الغاز الذي تمتصه النباتات من الهواء؟', 'Carbon dioxide', 'ثاني أكسيد الكربون', W(['Oxygen', 'الأكسجين'], ['Nitrogen', 'النيتروجين'], ['Helium', 'الهيليوم'])),
  Q('What is the hardest natural substance?', 'ما هي أصلب مادة طبيعية؟', 'Diamond', 'الألماس', W(['Gold', 'الذهب'], ['Iron', 'الحديد'], ['Quartz', 'الكوارتز'])),
  Q('How many bones are in the adult human body?', 'كم عدد العظام في جسم الإنسان البالغ؟', '206', '206', W(['196', '196'], ['216', '216'], ['186', '186'])),
  Q('What is the largest planet in our solar system?', 'ما هو أكبر كوكب في مجموعتنا الشمسية؟', 'Jupiter', 'المشتري', W(['Saturn', 'زحل'], ['Neptune', 'نبتون'], ['Earth', 'الأرض'])),
  Q('At what temperature (°C) does water boil at sea level?', 'عند أي درجة حرارة مئوية يغلي الماء عند مستوى سطح البحر؟', '100', '100', W(['90', '90'], ['80', '80'], ['120', '120'])),
  Q('Which organ pumps blood around the body?', 'أي عضو يضخ الدم في الجسم؟', 'Heart', 'القلب', W(['Liver', 'الكبد'], ['Lungs', 'الرئتان'], ['Kidney', 'الكلية'])),
  Q('What is the closest star to Earth?', 'ما هو أقرب نجم إلى الأرض؟', 'The Sun', 'الشمس', W(['Sirius', 'الشعرى اليمانية'], ['Polaris', 'النجم القطبي'], ['Alpha Centauri', 'ألفا قنطورس']), { alt: ['sun'] }),
  Q('What is H₂O?', 'ما هو H₂O؟', 'Water', 'الماء', W(['Salt', 'الملح'], ['Ammonia', 'الأمونيا'], ['Hydrogen peroxide', 'بيروكسيد الهيدروجين'])),
  Q('Who developed the theory of relativity?', 'من وضع النظرية النسبية؟', 'Albert Einstein', 'ألبرت أينشتاين', W(['Isaac Newton', 'إسحاق نيوتن'], ['Charles Darwin', 'تشارلز داروين'], ['Galileo Galilei', 'غاليليو غاليلي']), { alt: ['einstein', 'اينشتاين'] }),
  Q('Which scholar is called the father of algebra?', 'من العالِم الملقب بأبي الجبر؟', 'Al-Khwarizmi', 'الخوارزمي', W(['Ibn Sina', 'ابن سينا'], ['Ibn Rushd', 'ابن رشد'], ['Al-Farabi', 'الفارابي'])),
  Q('Ibn al-Haytham is famous as a pioneer of which science?', 'اشتهر ابن الهيثم بريادته في أي علم؟', 'Optics', 'البصريات', W(['Medicine', 'الطب'], ['Chemistry', 'الكيمياء'], ['Botany', 'علم النبات'])),
  Q('How many continents are there?', 'كم عدد القارات؟', '7', '7', W(['5', '5'], ['6', '6'], ['8', '8'])),
];

const football = [
  Q('Which country won the 2022 FIFA World Cup?', 'أي منتخب فاز بكأس العالم 2022؟', 'Argentina', 'الأرجنتين', W(['France', 'فرنسا'], ['Brazil', 'البرازيل'], ['Croatia', 'كرواتيا'])),
  Q('How many players does each team have on the field?', 'كم عدد لاعبي كل فريق داخل الملعب؟', '11', '11', W(['10', '10'], ['9', '9'], ['12', '12'])),
  Q('In which World Cup did Morocco reach the semi-final?', 'في أي كأس عالم وصل المغرب إلى نصف النهائي؟', '2022', '2022', W(['2018', '2018'], ['2014', '2014'], ['1986', '1986'])),
  Q('Saudi Arabia famously beat which team at the 2022 World Cup?', 'أي منتخب هزمته السعودية في كأس العالم 2022؟', 'Argentina', 'الأرجنتين', W(['Brazil', 'البرازيل'], ['Germany', 'ألمانيا'], ['France', 'فرنسا'])),
  Q('Which club is nicknamed "Blaugrana"?', 'أي نادٍ يُلقب بـ"البلوغرانا"؟', 'Barcelona', 'برشلونة', W(['Real Madrid', 'ريال مدريد'], ['Atlético Madrid', 'أتلتيكو مدريد'], ['Valencia', 'فالنسيا'])),
  Q('Which player is known as "The Egyptian King" at Liverpool?', 'من اللاعب الملقب بـ"الملك المصري" في ليفربول؟', 'Mohamed Salah', 'محمد صلاح', W(['Riyad Mahrez', 'رياض محرز'], ['Hakim Ziyech', 'حكيم زياش'], ['Achraf Hakimi', 'أشرف حكيمي']), { alt: ['salah', 'صلاح'] }),
  Q('Which country has won the most World Cups?', 'أي دولة فازت بأكبر عدد من كؤوس العالم؟', 'Brazil', 'البرازيل', W(['Germany', 'ألمانيا'], ['Italy', 'إيطاليا'], ['Argentina', 'الأرجنتين'])),
  Q('How many minutes is a regular football match?', 'كم دقيقة مدة مباراة كرة القدم العادية؟', '90', '90', W(['80', '80'], ['100', '100'], ['120', '120'])),
  Q('Which was the first Arab country to host the World Cup?', 'ما أول دولة عربية تستضيف كأس العالم؟', 'Qatar', 'قطر', W(['Morocco', 'المغرب'], ['Saudi Arabia', 'السعودية'], ['Egypt', 'مصر'])),
  Q('Which country co-hosts the 2030 World Cup with Spain and Portugal?', 'أي دولة تشارك إسبانيا والبرتغال استضافة كأس العالم 2030؟', 'Morocco', 'المغرب', W(['Egypt', 'مصر'], ['Tunisia', 'تونس'], ['Algeria', 'الجزائر'])),
  Q("Which award goes to the year's best player, given by France Football?", 'ما الجائزة التي تمنحها مجلة فرانس فوتبول لأفضل لاعب؟', "Ballon d'Or", 'الكرة الذهبية', W(['Golden Boot', 'الحذاء الذهبي'], ['Golden Glove', 'القفاز الذهبي'], ['Puskás Award', 'جائزة بوشكاش'])),
  Q('Jordan qualified for its first ever World Cup. Which edition?', 'تأهل الأردن لأول كأس عالم في تاريخه. أي نسخة؟', '2026', '2026', W(['2022', '2022'], ['2018', '2018'], ['2030', '2030'])),
];

const arabWorld = [
  Q('What is the longest river in the Arab world?', 'ما أطول نهر في الوطن العربي؟', 'Nile', 'النيل', W(['Euphrates', 'الفرات'], ['Tigris', 'دجلة'], ['Jordan River', 'نهر الأردن'])),
  Q('What is the largest Arab country by area?', 'ما أكبر دولة عربية مساحةً؟', 'Algeria', 'الجزائر', W(['Saudi Arabia', 'السعودية'], ['Sudan', 'السودان'], ['Libya', 'ليبيا'])),
  Q('What is the most populous Arab country?', 'ما أكثر دولة عربية سكاناً؟', 'Egypt', 'مصر', W(['Saudi Arabia', 'السعودية'], ['Iraq', 'العراق'], ['Algeria', 'الجزائر'])),
  Q('How many members does the Arab League have?', 'كم عدد أعضاء جامعة الدول العربية؟', '22', '22', W(['20', '20'], ['18', '18'], ['25', '25'])),
  Q('Where is the Arab League headquartered?', 'أين يقع مقر جامعة الدول العربية؟', 'Cairo', 'القاهرة', W(['Riyadh', 'الرياض'], ['Amman', 'عمّان'], ['Beirut', 'بيروت'])),
  Q('The ancient city of Carthage is in which modern country?', 'تقع مدينة قرطاج القديمة في أي دولة حالياً؟', 'Tunisia', 'تونس', W(['Libya', 'ليبيا'], ['Morocco', 'المغرب'], ['Lebanon', 'لبنان'])),
  Q("Which tree appears on Lebanon's flag?", 'أي شجرة تظهر على علم لبنان؟', 'Cedar', 'الأرز', W(['Palm', 'النخيل'], ['Olive', 'الزيتون'], ['Oak', 'البلوط'])),
  Q('Which mountain range runs through Morocco?', 'أي سلسلة جبال تمر عبر المغرب؟', 'Atlas', 'الأطلس', W(['Alps', 'الألب'], ['Zagros', 'زاغروس'], ['Taurus', 'طوروس'])),
  Q('How many letters are in the Arabic alphabet?', 'كم عدد حروف الأبجدية العربية؟', '28', '28', W(['26', '26'], ['29', '29'], ['30', '30'])),
  Q('Who tells the stories in "One Thousand and One Nights"?', 'من تروي حكايات "ألف ليلة وليلة"؟', 'Scheherazade', 'شهرزاد', W(['Aladdin', 'علاء الدين'], ['Sinbad', 'سندباد'], ['Zubaida', 'زبيدة'])),
  Q('The ancient city of Babylon is in which modern country?', 'تقع مدينة بابل القديمة في أي دولة حالياً؟', 'Iraq', 'العراق', W(['Syria', 'سوريا'], ['Iran', 'إيران'], ['Jordan', 'الأردن'])),
  Q('Which ancient wonder stood in Alexandria?', 'أي من عجائب الدنيا القديمة كان في الإسكندرية؟', 'The Lighthouse', 'المنارة', W(['Hanging Gardens', 'الحدائق المعلقة'], ['Colossus', 'العملاق'], ['Great Pyramid', 'الهرم الأكبر']), { alt: ['lighthouse', 'pharos', 'منارة الإسكندرية'] }),
];

// ---------- Region packs ----------
const jordanPlaces = [
  Q('Which rose-red city carved into rock is one of the New 7 Wonders?', 'أي مدينة وردية منحوتة في الصخر هي من عجائب الدنيا السبع الجديدة؟', 'Petra', 'البتراء'),
  Q('Which body of water is the lowest point on land on Earth?', 'ما هو أخفض نقطة على اليابسة في العالم؟', 'Dead Sea', 'البحر الميت'),
  Q("What is Jordan's only seaport city?", 'ما هي المدينة الساحلية الوحيدة في الأردن؟', 'Aqaba', 'العقبة'),
  Q('Which desert valley is known as the "Valley of the Moon"?', 'أي وادٍ صحراوي يُعرف بـ"وادي القمر"؟', 'Wadi Rum', 'وادي رم'),
  Q('Which city was the ancient Roman city of Gerasa?', 'أي مدينة كانت تُعرف قديماً باسم جراسا الرومانية؟', 'Jerash', 'جرش'),
  Q('What is the capital of Jordan?', 'ما هي عاصمة الأردن؟', 'Amman', 'عمّان'),
  Q('From which mountain is Moses said to have seen the Promised Land?', 'من أي جبل يُقال إن موسى عليه السلام رأى الأرض الموعودة؟', 'Mount Nebo', 'جبل نيبو', undefined, { alt: ['nebo', 'نيبو'] }),
  Q('Which southern city is famous for its huge Crusader castle?', 'أي مدينة جنوبية تشتهر بقلعتها الصليبية الضخمة؟', 'Karak', 'الكرك'),
  Q('Which northern city is home to Yarmouk University?', 'أي مدينة شمالية تضم جامعة اليرموك؟', 'Irbid', 'إربد'),
  Q('Which city is known as the "City of Mosaics"?', 'أي مدينة تُعرف بـ"مدينة الفسيفساء"؟', 'Madaba', 'مادبا'),
];
const jordanCulture = [
  Q("What is Jordan's national dish of lamb cooked in jameed?", 'ما هو الطبق الوطني الأردني من لحم الضأن المطبوخ باللبن الجميد؟', 'Mansaf', 'المنسف', W(['Maqluba', 'المقلوبة'], ['Kabsa', 'الكبسة'], ['Musakhan', 'المسخن'])),
  Q('What dried fermented yogurt is used to make mansaf?', 'ما اللبن المجفف المستخدم في طبخ المنسف؟', 'Jameed', 'الجميد', W(['Labneh', 'اللبنة'], ['Zaatar', 'الزعتر'], ['Tahini', 'الطحينة'])),
  Q('What is the red-and-white checkered headdress worn in Jordan?', 'ما اسم غطاء الرأس الأحمر والأبيض المرقط في الأردن؟', 'Shemagh', 'الشماغ', W(['Bisht', 'البشت'], ['Tarboush', 'الطربوش'], ['Kandura', 'الكندورة'])),
  Q("What is Jordan's currency?", 'ما هي عملة الأردن؟', 'Jordanian Dinar', 'الدينار الأردني', W(['Riyal', 'الريال'], ['Dirham', 'الدرهم'], ['Pound', 'الجنيه']), { alt: ['dinar', 'دينار'] }),
  Q('Which Amman club, known for its green colors, was founded in Al-Wehdat camp?', 'أي نادٍ من عمّان بلونه الأخضر تأسس في مخيم الوحدات؟', 'Al-Wehdat', 'الوحدات', W(['Al-Faisaly', 'الفيصلي'], ['Al-Ramtha', 'الرمثا'], ['Shabab Al-Ordon', 'شباب الأردن'])),
  Q("In which month is Jordan's Independence Day?", 'في أي شهر يوافق عيد استقلال الأردن؟', 'May', 'أيار (مايو)', W(['April', 'نيسان (أبريل)'], ['June', 'حزيران (يونيو)'], ['September', 'أيلول (سبتمبر)']), { alt: ['ايار', 'مايو'] }),
  Q('Which river forms part of Jordan\'s western border?', 'أي نهر يشكل جزءاً من حدود الأردن الغربية؟', 'Jordan River', 'نهر الأردن', W(['Euphrates', 'الفرات'], ['Nile', 'النيل'], ['Litani', 'الليطاني'])),
  Q('Which sweet cheese pastry soaked in syrup is a Jordanian favorite?', 'أي حلوى بالجبنة والقطر يحبها الأردنيون؟', 'Knafeh', 'الكنافة', W(['Baklava', 'البقلاوة'], ['Basbousa', 'البسبوسة'], ['Luqaimat', 'اللقيمات']), { alt: ['kunafa', 'kanafeh'] }),
  Q("What is Jordan's national flower?", 'ما هي الزهرة الوطنية للأردن؟', 'Black Iris', 'السوسنة السوداء', W(['Jasmine', 'الياسمين'], ['Rose', 'الورد'], ['Tulip', 'التوليب'])),
  Q('Which traditional line dance is performed at Jordanian weddings?', 'ما الرقصة الشعبية الجماعية التي تُؤدى في الأعراس الأردنية؟', 'Dabke', 'الدبكة', W(['Ardah', 'العرضة'], ['Tanoura', 'التنورة'], ['Ayyala', 'العيالة'])),
];

const saudiPlaces = [
  Q('What is the capital of Saudi Arabia?', 'ما هي عاصمة المملكة العربية السعودية؟', 'Riyadh', 'الرياض'),
  Q('Which city is home to the Kaaba?', 'في أي مدينة تقع الكعبة المشرفة؟', 'Makkah', 'مكة المكرمة', undefined, { alt: ['mecca', 'مكة'] }),
  Q('Which Red Sea city is called the "Bride of the Red Sea"?', 'أي مدينة تُلقب بـ"عروس البحر الأحمر"؟', 'Jeddah', 'جدة'),
  Q('Where is Hegra, the first UNESCO World Heritage site in Saudi Arabia?', 'أين تقع الحِجر، أول موقع سعودي في قائمة التراث العالمي؟', 'AlUla', 'العلا', undefined, { alt: ['al ula'] }),
  Q('Where is the historic At-Turaif district, birthplace of the first Saudi state?', 'أين يقع حي الطريف التاريخي مهد الدولة السعودية الأولى؟', 'Diriyah', 'الدرعية'),
  Q("Which city is home to the Prophet's Mosque?", 'في أي مدينة يقع المسجد النبوي؟', 'Madinah', 'المدينة المنورة', undefined, { alt: ['medina', 'المدينة'] }),
  Q('Which mountain city is known as the "City of Roses"?', 'أي مدينة جبلية تُعرف بـ"مدينة الورد"؟', 'Taif', 'الطائف'),
  Q('Which Eastern Province oasis is one of the largest in the world?', 'أي واحة في المنطقة الشرقية تُعد من أكبر الواحات في العالم؟', 'Al-Ahsa', 'الأحساء', undefined, { alt: ['ahsa', 'hofuf'] }),
  Q('What is the name of the futuristic megaproject in the Tabuk region?', 'ما اسم المشروع المستقبلي العملاق في منطقة تبوك؟', 'NEOM', 'نيوم'),
  Q("What is the world's largest continuous sand desert called?", 'ما اسم أكبر صحراء رملية متصلة في العالم؟', "Rub' al Khali", 'الربع الخالي', undefined, { alt: ['empty quarter'] }),
];
const saudiCulture = [
  Q('Which spiced rice and meat dish is the Saudi national dish?', 'ما الطبق الوطني السعودي من الأرز المتبل واللحم؟', 'Kabsa', 'الكبسة', W(['Mansaf', 'المنسف'], ['Maqluba', 'المقلوبة'], ['Koshari', 'الكشري'])),
  Q('When is Saudi National Day?', 'متى يوافق اليوم الوطني السعودي؟', '23 September', '23 سبتمبر', W(['2 December', '2 ديسمبر'], ['25 May', '25 مايو'], ['18 December', '18 ديسمبر'])),
  Q('What is the traditional Saudi sword dance called?', 'ما اسم رقصة السيوف التقليدية السعودية؟', 'Ardah', 'العرضة', W(['Dabke', 'الدبكة'], ['Tanoura', 'التنورة'], ['Ayyala', 'العيالة'])),
  Q("What is Saudi Arabia's currency?", 'ما هي عملة السعودية؟', 'Saudi Riyal', 'الريال السعودي', W(['Dinar', 'الدينار'], ['Dirham', 'الدرهم'], ['Pound', 'الجنيه']), { alt: ['riyal', 'ريال'] }),
  Q('Which Riyadh club is nicknamed "Al-Za\'eem" (The Leader)?', 'أي نادٍ في الرياض يُلقب بـ"الزعيم"؟', 'Al-Hilal', 'الهلال', W(['Al-Nassr', 'النصر'], ['Al-Ittihad', 'الاتحاد'], ['Al-Ahli', 'الأهلي'])),
  Q('Which Saudi club did Cristiano Ronaldo join in 2023?', 'أي نادٍ سعودي انضم إليه كريستيانو رونالدو عام 2023؟', 'Al-Nassr', 'النصر', W(['Al-Hilal', 'الهلال'], ['Al-Ittihad', 'الاتحاد'], ['Al-Shabab', 'الشباب'])),
  Q('Saudi coffee is traditionally served with which fruit?', 'تُقدم القهوة السعودية تقليدياً مع أي فاكهة؟', 'Dates', 'التمر', W(['Figs', 'التين'], ['Grapes', 'العنب'], ['Apricots', 'المشمش'])),
  Q('What is the cloak worn over the thobe on formal occasions?', 'ما اسم العباءة التي تُلبس فوق الثوب في المناسبات الرسمية؟', 'Bisht', 'البشت', W(['Shemagh', 'الشماغ'], ['Kandura', 'الكندورة'], ['Agal', 'العقال'])),
  Q('Who founded the modern Kingdom of Saudi Arabia in 1932?', 'من أسس المملكة العربية السعودية الحديثة عام 1932؟', 'King Abdulaziz', 'الملك عبدالعزيز', W(['King Faisal', 'الملك فيصل'], ['King Fahd', 'الملك فهد'], ['King Khalid', 'الملك خالد']), { alt: ['abdulaziz', 'ibn saud', 'عبدالعزيز'] }),
  Q('Saudi Arabia will host the FIFA World Cup in which year?', 'في أي عام تستضيف السعودية كأس العالم؟', '2034', '2034', W(['2030', '2030'], ['2026', '2026'], ['2038', '2038'])),
];

const uaePlaces = [
  Q('What is the capital of the UAE?', 'ما هي عاصمة الإمارات؟', 'Abu Dhabi', 'أبوظبي'),
  Q("What is the name of the world's tallest building, in Dubai?", 'ما اسم أطول مبنى في العالم في دبي؟', 'Burj Khalifa', 'برج خليفة'),
  Q("What is Abu Dhabi's famous white marble mosque called?", 'ما اسم المسجد الأبيض الشهير في أبوظبي؟', 'Sheikh Zayed Grand Mosque', 'جامع الشيخ زايد الكبير', undefined, { alt: ['sheikh zayed mosque', 'جامع الشيخ زايد'] }),
  Q('Which emirate was named Cultural Capital of the Arab World by UNESCO in 1998?', 'أي إمارة اختارتها اليونسكو عاصمة للثقافة العربية عام 1998؟', 'Sharjah', 'الشارقة'),
  Q("What is Dubai's palm-shaped artificial island?", 'ما اسم الجزيرة الاصطناعية على شكل نخلة في دبي؟', 'Palm Jumeirah', 'نخلة جميرا'),
  Q('Which oasis city is known as the "Garden City" of the UAE?', 'أي مدينة واحية تُعرف بـ"مدينة الحدائق" في الإمارات؟', 'Al Ain', 'العين'),
  Q('What is the highest mountain in the UAE, in Ras Al Khaimah?', 'ما أعلى قمة جبلية في الإمارات في رأس الخيمة؟', 'Jebel Jais', 'جبل جيس'),
  Q('Which emirate lies entirely on the Gulf of Oman coast?', 'أي إمارة تقع بالكامل على ساحل خليج عُمان؟', 'Fujairah', 'الفجيرة'),
  Q('Which is the smallest emirate by area?', 'ما أصغر إمارة من حيث المساحة؟', 'Ajman', 'عجمان'),
  Q('Which museum on Saadiyat Island has a dome that creates a "rain of light"?', 'أي متحف في جزيرة السعديات تصنع قبته "مطر الضوء"؟', 'Louvre Abu Dhabi', 'اللوفر أبوظبي', undefined, { alt: ['louvre', 'اللوفر'] }),
];
const uaeCulture = [
  Q('Who was the founding father and first president of the UAE?', 'من هو مؤسس دولة الإمارات وأول رئيس لها؟', 'Sheikh Zayed', 'الشيخ زايد', W(['Sheikh Rashid', 'الشيخ راشد'], ['Sheikh Khalifa', 'الشيخ خليفة'], ['Sheikh Maktoum', 'الشيخ مكتوم']), { alt: ['zayed', 'زايد'] }),
  Q('When is UAE National Day?', 'متى يوافق اليوم الوطني الإماراتي؟', '2 December', '2 ديسمبر', W(['23 September', '23 سبتمبر'], ['18 December', '18 ديسمبر'], ['25 February', '25 فبراير'])),
  Q("What is the UAE's currency?", 'ما هي عملة الإمارات؟', 'UAE Dirham', 'الدرهم الإماراتي', W(['Riyal', 'الريال'], ['Dinar', 'الدينار'], ['Pound', 'الجنيه']), { alt: ['dirham', 'درهم'] }),
  Q('What are the fried dough balls drizzled with date syrup called?', 'ما اسم كرات العجين المقلية المغطاة بدبس التمر؟', 'Luqaimat', 'اللقيمات', W(['Knafeh', 'الكنافة'], ['Baklava', 'البقلاوة'], ['Maamoul', 'المعمول'])),
  Q('What is the long white robe worn by Emirati men called?', 'ما اسم الثوب الأبيض الطويل الذي يرتديه الرجال الإماراتيون؟', 'Kandura', 'الكندورة', W(['Bisht', 'البشت'], ['Ghutra', 'الغترة'], ['Agal', 'العقال'])),
  Q('What is the national bird of the UAE?', 'ما هو الطائر الوطني للإمارات؟', 'Falcon', 'الصقر', W(['Eagle', 'النسر'], ['Hoopoe', 'الهدهد'], ['Flamingo', 'النحام'])),
  Q('How many emirates make up the UAE?', 'كم عدد الإمارات في دولة الإمارات؟', '7', '7', W(['5', '5'], ['6', '6'], ['9', '9'])),
  Q('In which year was the UAE founded?', 'في أي عام تأسست دولة الإمارات؟', '1971', '1971', W(['1961', '1961'], ['1968', '1968'], ['1981', '1981'])),
  Q("What is the name of the UAE's Mars probe?", 'ما اسم المسبار الإماراتي إلى المريخ؟', 'Hope', 'الأمل', W(['Rashid', 'راشد'], ['Zayed', 'زايد'], ['Falcon', 'الصقر']), { alt: ['al amal', 'مسبار الأمل'] }),
  Q('Which traditional dance features rows of men with bamboo canes and drums?', 'أي رقصة شعبية تؤدى بصفوف من الرجال يحملون العصي مع الطبول؟', 'Al-Ayyala', 'العيالة', W(['Dabke', 'الدبكة'], ['Tanoura', 'التنورة'], ['Zaffa', 'الزفة'])),
];

const kuwaitPlaces = [
  Q('What is the capital of Kuwait?', 'ما هي عاصمة الكويت؟', 'Kuwait City', 'مدينة الكويت'),
  Q("What are Kuwait's three iconic towers on the coast called?", 'ما اسم الأبراج الثلاثة الشهيرة على ساحل الكويت؟', 'Kuwait Towers', 'أبراج الكويت'),
  Q("What is Kuwait's largest island?", 'ما أكبر جزيرة في الكويت؟', 'Bubiyan', 'بوبيان'),
  Q('Which Kuwaiti island has ancient Greek ruins?', 'أي جزيرة كويتية تضم آثاراً إغريقية قديمة؟', 'Failaka', 'فيلكا'),
  Q('What is the famous traditional market in Kuwait City?', 'ما اسم السوق التقليدي الشهير في مدينة الكويت؟', 'Souq Al-Mubarakiya', 'سوق المباركية', undefined, { alt: ['mubarakiya', 'المباركية'] }),
  Q('What is the tallest building in Kuwait?', 'ما أطول مبنى في الكويت؟', 'Al Hamra Tower', 'برج الحمراء', undefined, { alt: ['hamra', 'الحمراء'] }),
  Q("What is the name of Kuwait's giant oil field, one of the largest in the world?", 'ما اسم حقل النفط الكويتي العملاق، من أكبر الحقول في العالم؟', 'Burgan', 'برقان'),
  Q('Which long causeway links Kuwait City to Subiya?', 'أي جسر طويل يربط مدينة الكويت بالصبية؟', 'Sheikh Jaber Causeway', 'جسر الشيخ جابر', undefined, { alt: ['jaber bridge', 'جسر جابر'] }),
  Q('Which telecom tower was named after the country was freed in 1991?', 'أي برج اتصالات سُمي بعد تحرير الكويت عام 1991؟', 'Liberation Tower', 'برج التحرير'),
];
const kuwaitCulture = [
  Q('Which Kuwaiti currency is the highest-valued currency unit in the world?', 'أي عملة هي الأعلى قيمة في العالم؟', 'Kuwaiti Dinar', 'الدينار الكويتي', W(['Riyal', 'الريال'], ['Dirham', 'الدرهم'], ['Pound', 'الجنيه']), { alt: ['dinar', 'دينار'] }),
  Q('When is Kuwait National Day?', 'متى يوافق العيد الوطني الكويتي؟', '25 February', '25 فبراير', W(['2 December', '2 ديسمبر'], ['23 September', '23 سبتمبر'], ['18 December', '18 ديسمبر'])),
  Q("What was Kuwait's main traditional profession before oil?", 'ما المهنة التقليدية الرئيسية في الكويت قبل النفط؟', 'Pearl diving', 'الغوص على اللؤلؤ', W(['Silk weaving', 'نسج الحرير'], ['Coffee farming', 'زراعة البن'], ['Gold mining', 'تعدين الذهب'])),
  Q('Which spiced rice and meat dish is considered Kuwait\'s national dish?', 'أي طبق من الأرز المتبل واللحم يُعد الطبق الوطني الكويتي؟', 'Machboos', 'المجبوس', W(['Mansaf', 'المنسف'], ['Koshari', 'الكشري'], ['Maqluba', 'المقلوبة']), { alt: ['machbous', 'مچبوس', 'مكبوس'] }),
  Q('In which year did Kuwait play at the FIFA World Cup?', 'في أي عام شاركت الكويت في كأس العالم؟', '1982', '1982', W(['1978', '1978'], ['1990', '1990'], ['1994', '1994'])),
  Q('What is the traditional reception room where men gather to socialize?', 'ما اسم المجلس التقليدي الذي يجتمع فيه الرجال؟', 'Diwaniya', 'الديوانية', W(['Souq', 'السوق'], ['Hammam', 'الحمّام'], ['Khan', 'الخان'])),
  Q('In which year did Kuwait gain independence?', 'في أي عام نالت الكويت استقلالها؟', '1961', '1961', W(['1971', '1971'], ['1932', '1932'], ['1958', '1958'])),
  Q("In which year was Kuwait's first National Assembly elected?", 'في أي عام انتُخب أول مجلس أمة كويتي؟', '1963', '1963', W(['1975', '1975'], ['1952', '1952'], ['1990', '1990'])),
  Q('Which saffron and cardamom cake is a Kuwaiti classic?', 'أي كيكة بالزعفران والهيل من الحلويات الكويتية الشهيرة؟', 'Gers Ogaily', 'قرص عقيلي', W(['Basbousa', 'البسبوسة'], ['Maamoul', 'المعمول'], ['Knafeh', 'الكنافة'])),
];

const qatarPlaces = [
  Q('What is the capital of Qatar?', 'ما هي عاصمة قطر؟', 'Doha', 'الدوحة'),
  Q('Which stadium hosted the 2022 World Cup final?', 'أي ملعب استضاف نهائي كأس العالم 2022؟', 'Lusail Stadium', 'استاد لوسيل', undefined, { alt: ['lusail', 'لوسيل'] }),
  Q("Which museum on Doha's Corniche was designed by I. M. Pei?", 'أي متحف على كورنيش الدوحة صممه المعماري آي إم باي؟', 'Museum of Islamic Art', 'متحف الفن الإسلامي'),
  Q("What is Doha's famous traditional market?", 'ما اسم السوق التقليدي الشهير في الدوحة؟', 'Souq Waqif', 'سوق واقف'),
  Q('Which artificial island in Doha is known for luxury living?', 'أي جزيرة اصطناعية في الدوحة تشتهر بالسكن الفاخر؟', 'The Pearl', 'اللؤلؤة', undefined, { alt: ['pearl qatar', 'pearl'] }),
  Q("What is the name of Qatar's 'Inland Sea' in the south?", 'ما اسم "البحر الداخلي" في جنوب قطر؟', 'Khor Al Adaid', 'خور العديد'),
  Q('Which abandoned pearling town in the north is a UNESCO site?', 'أي بلدة لؤلؤ مهجورة في الشمال مدرجة في اليونسكو؟', 'Al Zubarah', 'الزبارة', undefined, { alt: ['zubarah'] }),
  Q('Which museum is shaped like a desert rose?', 'أي متحف صُمم على شكل وردة الصحراء؟', 'National Museum of Qatar', 'متحف قطر الوطني'),
  Q('What is the name of the cultural village in Doha?', 'ما اسم الحي الثقافي في الدوحة؟', 'Katara', 'كتارا'),
];
const qatarCulture = [
  Q('In which year did Qatar host the FIFA World Cup?', 'في أي عام استضافت قطر كأس العالم؟', '2022', '2022', W(['2018', '2018'], ['2020', '2020'], ['2026', '2026'])),
  Q('When is Qatar National Day?', 'متى يوافق اليوم الوطني القطري؟', '18 December', '18 ديسمبر', W(['2 December', '2 ديسمبر'], ['23 September', '23 سبتمبر'], ['25 February', '25 فبراير'])),
  Q("What is Qatar's currency?", 'ما هي عملة قطر؟', 'Qatari Riyal', 'الريال القطري', W(['Dinar', 'الدينار'], ['Dirham', 'الدرهم'], ['Pound', 'الجنيه']), { alt: ['riyal', 'ريال'] }),
  Q("What is Qatar's national airline?", 'ما هي شركة الطيران الوطنية القطرية؟', 'Qatar Airways', 'الخطوط الجوية القطرية', W(['Emirates', 'طيران الإمارات'], ['Etihad', 'الاتحاد للطيران'], ['Gulf Air', 'طيران الخليج'])),
  Q('Qatar won the AFC Asian Cup in 2019 and again in which edition?', 'فازت قطر بكأس آسيا عام 2019 ومرة أخرى في أي نسخة؟', '2023', '2023', W(['2015', '2015'], ['2011', '2011'], ['2007', '2007'])),
  Q('Which news network was founded in Doha in 1996?', 'أي شبكة إخبارية تأسست في الدوحة عام 1996؟', 'Al Jazeera', 'الجزيرة', W(['Al Arabiya', 'العربية'], ['MBC', 'إم بي سي'], ['Rotana', 'روتانا'])),
  Q('Which dish of slow-cooked wheat and meat is a Ramadan favorite in Qatar?', 'أي طبق من القمح واللحم المطبوخ ببطء يحبه القطريون في رمضان؟', 'Harees', 'الهريس', W(['Mansaf', 'المنسف'], ['Koshari', 'الكشري'], ['Falafel', 'الفلافل'])),
  Q('Robot jockeys are used in which traditional Qatari race?', 'في أي سباق تقليدي قطري يُستخدم الراكب الآلي (الروبوت)؟', 'Camel racing', 'سباق الهجن', W(['Horse racing', 'سباق الخيل'], ['Dhow sailing', 'سباق المحامل'], ['Falcon racing', 'سباق الصقور'])),
  Q("Besides white, what color is Qatar's flag?", 'ما لون علم قطر إلى جانب الأبيض؟', 'Maroon', 'العنابي', W(['Red', 'الأحمر'], ['Green', 'الأخضر'], ['Black', 'الأسود'])),
];

const bahrainPlaces = [
  Q('What is the capital of Bahrain?', 'ما هي عاصمة البحرين؟', 'Manama', 'المنامة'),
  Q('What is the famous lone tree growing in the Bahraini desert called?', 'ما اسم الشجرة الوحيدة الشهيرة في صحراء البحرين؟', 'Tree of Life', 'شجرة الحياة'),
  Q('Which UNESCO fort was once the capital of the Dilmun civilization?', 'أي قلعة مدرجة في اليونسكو كانت عاصمة حضارة دلمون؟', "Qal'at al-Bahrain", 'قلعة البحرين', undefined, { alt: ['bahrain fort'] }),
  Q('Where is the Bahrain International Circuit for Formula 1?', 'أين تقع حلبة البحرين الدولية للفورمولا 1؟', 'Sakhir', 'الصخير'),
  Q('Which causeway connects Bahrain to Saudi Arabia?', 'أي جسر يربط البحرين بالسعودية؟', 'King Fahd Causeway', 'جسر الملك فهد'),
  Q('Which twin-tower skyscraper has wind turbines between its towers?', 'أي برجين توأمين توجد بينهما توربينات رياح؟', 'Bahrain World Trade Center', 'مركز البحرين التجاري العالمي', undefined, { alt: ['world trade center', 'bwtc'] }),
  Q('Which island city is the historic heart of Bahrain\'s pearling trade?', 'أي مدينة جزيرة هي القلب التاريخي لتجارة اللؤلؤ في البحرين؟', 'Muharraq', 'المحرق'),
  Q('What is the name of Bahrain\'s largest mosque?', 'ما اسم أكبر مسجد في البحرين؟', 'Al Fateh Grand Mosque', 'جامع الفاتح', undefined, { alt: ['al fateh', 'الفاتح'] }),
];
const bahrainCulture = [
  Q('Which ancient civilization was centered on Bahrain?', 'أي حضارة قديمة تمركزت في البحرين؟', 'Dilmun', 'دلمون', W(['Sumer', 'سومر'], ['Nabataeans', 'الأنباط'], ['Phoenicia', 'فينيقيا'])),
  Q("What is Bahrain's currency?", 'ما هي عملة البحرين؟', 'Bahraini Dinar', 'الدينار البحريني', W(['Riyal', 'الريال'], ['Dirham', 'الدرهم'], ['Pound', 'الجنيه']), { alt: ['dinar', 'دينار'] }),
  Q('When is Bahrain National Day?', 'متى يوافق العيد الوطني البحريني؟', '16 December', '16 ديسمبر', W(['2 December', '2 ديسمبر'], ['18 December', '18 ديسمبر'], ['23 September', '23 سبتمبر'])),
  Q('The UNESCO "Pearling Path" in Bahrain celebrates which historic industry?', 'يحتفي "طريق اللؤلؤ" المدرج في اليونسكو بأي صناعة تاريخية؟', 'Pearling', 'صيد اللؤلؤ', W(['Spice trade', 'تجارة التوابل'], ['Shipbuilding', 'بناء السفن'], ['Pottery', 'صناعة الفخار']), { alt: ['pearl diving', 'الغوص'] }),
  Q("What is Bahrain's national airline?", 'ما هي شركة الطيران الوطنية البحرينية؟', 'Gulf Air', 'طيران الخليج', W(['Emirates', 'طيران الإمارات'], ['Qatar Airways', 'القطرية'], ['Saudia', 'السعودية'])),
  Q('In which year did Bahrain first win the Arabian Gulf Cup?', 'في أي عام فازت البحرين بكأس الخليج لأول مرة؟', '2019', '2019', W(['2013', '2013'], ['2007', '2007'], ['2023', '2023'])),
  Q('What does the name "Bahrain" mean?', 'ماذا يعني اسم "البحرين"؟', 'Two seas', 'بحران', W(['Pearl island', 'جزيرة اللؤلؤ'], ['Blue water', 'الماء الأزرق'], ['Palm land', 'أرض النخيل'])),
  Q('Which sticky saffron and rosewater sweet is Bahrain famous for?', 'بأي حلوى لزجة بالزعفران وماء الورد تشتهر البحرين؟', 'Bahraini Halwa', 'الحلوى البحرينية', W(['Baklava', 'البقلاوة'], ['Basbousa', 'البسبوسة'], ['Maamoul', 'المعمول']), { alt: ['halwa', 'حلوى'] }),
];

const omanPlaces = [
  Q('What is the capital of Oman?', 'ما هي عاصمة عُمان؟', 'Muscat', 'مسقط'),
  Q('Which southern city is famous for the khareef monsoon season?', 'أي مدينة جنوبية تشتهر بموسم الخريف؟', 'Salalah', 'صلالة'),
  Q('Which historic inland city is famous for its round fort and souq?', 'أي مدينة داخلية تاريخية تشتهر بقلعتها الدائرية وسوقها؟', 'Nizwa', 'نزوى'),
  Q('Which Omani exclave overlooks the Strait of Hormuz?', 'أي محافظة عُمانية منفصلة تطل على مضيق هرمز؟', 'Musandam', 'مسندم'),
  Q("What is Muscat's grand mosque called?", 'ما اسم الجامع الكبير في مسقط؟', 'Sultan Qaboos Grand Mosque', 'جامع السلطان قابوس الأكبر', undefined, { alt: ['sultan qaboos mosque', 'جامع السلطان قابوس'] }),
  Q('What is the highest mountain in Oman?', 'ما أعلى جبل في عُمان؟', 'Jebel Shams', 'جبل شمس'),
  Q('Which desert was formerly known as the Wahiba Sands?', 'أي صحراء كانت تُعرف سابقاً برمال وهيبة؟', 'Sharqiya Sands', 'رمال الشرقية', undefined, { alt: ['wahiba', 'رمال وهيبة'] }),
  Q('The Ras al Jinz turtle reserve is near which coastal city?', 'تقع محمية رأس الجنز للسلاحف بالقرب من أي مدينة ساحلية؟', 'Sur', 'صور'),
  Q('Which UNESCO-listed fort is one of the oldest in Oman?', 'أي قلعة مدرجة في اليونسكو هي من أقدم قلاع عُمان؟', 'Bahla Fort', 'قلعة بهلا', undefined, { alt: ['bahla', 'بهلا'] }),
  Q('Which turquoise sinkhole lake is a famous swimming spot?', 'أي حفرة مائية فيروزية تُعد مكاناً شهيراً للسباحة؟', 'Bimmah Sinkhole', 'حفرة بمة', undefined, { alt: ['bimmah', 'بمة'] }),
];
const omanCulture = [
  Q("What is Oman's currency?", 'ما هي عملة عُمان؟', 'Omani Rial', 'الريال العُماني', W(['Dinar', 'الدينار'], ['Dirham', 'الدرهم'], ['Pound', 'الجنيه']), { alt: ['rial', 'ريال'] }),
  Q('What curved dagger is a national symbol of Oman?', 'ما الخنجر المعقوف الذي يُعد رمزاً وطنياً لعُمان؟', 'Khanjar', 'الخنجر', W(['Sword', 'السيف'], ['Spear', 'الرمح'], ['Bow', 'القوس'])),
  Q('Which aromatic resin from Dhofar trees made Oman famous in ancient trade?', 'أي راتنج عطري من أشجار ظفار اشتهرت به عُمان في التجارة القديمة؟', 'Frankincense', 'اللبان', W(['Saffron', 'الزعفران'], ['Cardamom', 'الهيل'], ['Cinnamon', 'القرفة'])),
  Q('Which Eid dish is meat slow-cooked in an underground pit?', 'أي طبق للعيد يُطهى فيه اللحم ببطء في حفرة تحت الأرض؟', 'Shuwa', 'الشواء', W(['Kabsa', 'الكبسة'], ['Harees', 'الهريس'], ['Mansaf', 'المنسف'])),
  Q('What are the ancient UNESCO-listed irrigation channels of Oman called?', 'ما اسم قنوات الري القديمة في عُمان المدرجة في اليونسكو؟', 'Aflaj', 'الأفلاج', W(['Qanats', 'القنوات'], ['Wadis', 'الأودية'], ['Birkas', 'البرك']), { alt: ['falaj', 'فلج'] }),
  Q('Which sultan ruled Oman from 1970 to 2020?', 'أي سلطان حكم عُمان من 1970 إلى 2020؟', 'Sultan Qaboos', 'السلطان قابوس', W(['Sultan Haitham', 'السلطان هيثم'], ['Sultan Said', 'السلطان سعيد'], ['Sultan Taimur', 'السلطان تيمور']), { alt: ['qaboos', 'قابوس'] }),
  Q('What is the embroidered cap worn by Omani men called?', 'ما اسم القبعة المطرزة التي يرتديها الرجال العُمانيون؟', 'Kumma', 'الكمة', W(['Shemagh', 'الشماغ'], ['Tarboush', 'الطربوش'], ['Ghutra', 'الغترة'])),
  Q('Which gelatinous sweet is served with Omani coffee?', 'أي حلوى هلامية تُقدم مع القهوة العُمانية؟', 'Omani Halwa', 'الحلوى العُمانية', W(['Knafeh', 'الكنافة'], ['Baklava', 'البقلاوة'], ['Basbousa', 'البسبوسة']), { alt: ['halwa', 'حلوى'] }),
  Q('Which month hosts Oman\'s National Day since 2020?', 'في أي شهر يوافق العيد الوطني العُماني منذ 2020؟', 'November', 'نوفمبر', W(['December', 'ديسمبر'], ['September', 'سبتمبر'], ['February', 'فبراير'])),
];

// ---------- Category catalog ----------
// type: the GDD's category type (text | image). Audio is planned for a later release.
const C = (id, icon, type, en, ar, region, questions) => ({ id, icon, type, name: [en, ar], region, questions });

const categories = [
  C('capitals', '🏛️', 'text', 'World Capitals', 'عواصم العالم', null, capitals),
  C('flags', '🚩', 'image', 'Flags', 'الأعلام', null, flags),
  C('animals', '🐾', 'image', 'Animals', 'الحيوانات', null, animals),
  C('science', '🔬', 'text', 'Science', 'العلوم', null, science),
  C('football', '⚽', 'text', 'Football', 'كرة القدم', null, football),
  C('arab', '🌙', 'text', 'Arab World', 'الوطن العربي', null, arabWorld),
  C('math', '➗', 'text', 'Quick Math', 'حساب سريع', null, 'generated'),

  C('jo_places', '🏜️', 'text', 'Jordan: Places', 'الأردن: أماكن', 'jo', jordanPlaces),
  C('jo_culture', '🍲', 'text', 'Jordan: Culture & Food', 'الأردن: ثقافة وأكل', 'jo', jordanCulture),
  C('sa_places', '🕌', 'text', 'Saudi: Places', 'السعودية: أماكن', 'sa', saudiPlaces),
  C('sa_culture', '☕', 'text', 'Saudi: Culture & Sport', 'السعودية: ثقافة ورياضة', 'sa', saudiCulture),
  C('ae_places', '🏙️', 'text', 'UAE: Places', 'الإمارات: أماكن', 'ae', uaePlaces),
  C('ae_culture', '🦅', 'text', 'UAE: Culture & History', 'الإمارات: ثقافة وتاريخ', 'ae', uaeCulture),
  C('kw_places', '🗼', 'text', 'Kuwait: Places', 'الكويت: أماكن', 'kw', kuwaitPlaces),
  C('kw_culture', '⛵', 'text', 'Kuwait: Culture & History', 'الكويت: ثقافة وتاريخ', 'kw', kuwaitCulture),
  C('qa_places', '🏟️', 'text', 'Qatar: Places', 'قطر: أماكن', 'qa', qatarPlaces),
  C('qa_culture', '🐪', 'text', 'Qatar: Culture & Sport', 'قطر: ثقافة ورياضة', 'qa', qatarCulture),
  C('bh_places', '🌳', 'text', 'Bahrain: Places', 'البحرين: أماكن', 'bh', bahrainPlaces),
  C('bh_culture', '🦪', 'text', 'Bahrain: Culture & History', 'البحرين: ثقافة وتاريخ', 'bh', bahrainCulture),
  C('om_places', '⛰️', 'text', 'Oman: Places', 'عُمان: أماكن', 'om', omanPlaces),
  C('om_culture', '🗡️', 'text', 'Oman: Culture & Food', 'عُمان: ثقافة وأكل', 'om', omanCulture),
];

const regions = [
  { id: 'jo', name: ['Jordan', 'الأردن'], flag: '🇯🇴' },
  { id: 'sa', name: ['Saudi Arabia', 'السعودية'], flag: '🇸🇦' },
  { id: 'ae', name: ['UAE', 'الإمارات'], flag: '🇦🇪' },
  { id: 'kw', name: ['Kuwait', 'الكويت'], flag: '🇰🇼' },
  { id: 'qa', name: ['Qatar', 'قطر'], flag: '🇶🇦' },
  { id: 'bh', name: ['Bahrain', 'البحرين'], flag: '🇧🇭' },
  { id: 'om', name: ['Oman', 'عُمان'], flag: '🇴🇲' },
];

module.exports = { categories, regions };
