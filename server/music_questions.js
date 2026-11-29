// Music challenges that need no recordings: emoji songs, artist clues, music trivia, and the
// host-led DJ الشلة cards. Only song titles and artist names (facts) are stored; ARDI never hosts,
// streams or plays the songs themselves. In DJ mode the host hums or plays the song from a source
// they're allowed to use.

const Q = (qen, qar, aen, aar, extra = {}) => ({ q: [qen, qar], a: [aen, aar], ...extra });
const C = (id, icon, type, en, ar, questions) => ({ id, icon, type, name: [en, ar], region: null, questions });

// [title en, title ar, artist en, artist ar, emoji, alt spellings]
const SONGS = [
  ['Enta Omri', 'انت عمري', 'Umm Kulthum', 'أم كلثوم', '🫵 = 🎂⏳❤️', ['inta omri', 'enta omry', 'انتا عمري']],
  ['Alf Leila wa Leila', 'ألف ليلة وليلة', 'Umm Kulthum', 'أم كلثوم', '1️⃣0️⃣0️⃣0️⃣ 🌙 ➕ 🌙', ['alf leila', 'الف ليله وليله', '1001']],
  ['Zahrat al-Madaen', 'زهرة المدائن', 'Fairuz', 'فيروز', '🌸 🏙️🏙️🏙️', ['zahret el madaen', 'زهره المداين']],
  ['Nassam Alayna El Hawa', 'نسم علينا الهوى', 'Fairuz', 'فيروز', '🌬️ ➡️ 👥 💨', ['nassam alayna', 'نسم علينا']],
  ['Sawah', 'سوّاح', 'Abdel Halim Hafez', 'عبد الحليم حافظ', '🚶 🌍 🧭', ['sawwah', 'سواح']],
  ['Ahwak', 'أهواك', 'Abdel Halim Hafez', 'عبد الحليم حافظ', '😍 🫵', ['ahwaak', 'اهواك']],
  ['Tamally Maak', 'تملّي معاك', 'Amr Diab', 'عمرو دياب', '♾️ 🤝 🫵', ['tamally maak', 'tamally ma3ak', 'تملي معاك']],
  ['Nour El Ain', 'نور العين', 'Amr Diab', 'عمرو دياب', '💡 👁️', ['nour el ein', 'habibi ya nour el ain', 'نور العين']],
  ['Al Amaken', 'الأماكن', 'Mohammed Abdu', 'محمد عبده', '📍📍📍 💭', ['el amaken', 'الاماكن']],
  ['Zidini Ishqan', 'زيديني عشقاً', 'Kadim Al Sahir', 'كاظم الساهر', '➕ ❤️‍🔥', ['zedini eshqan', 'زيديني عشقا']],
  ['Akhasmak Ah', 'أخاصمك آه', 'Nancy Ajram', 'نانسي عجرم', '😤 ↔️ 🫵 … 😏', ['akhasmak aah', 'اخاصمك اه']],
  ['Ah W Noss', 'آه ونص', 'Nancy Ajram', 'نانسي عجرم', '😩 ➕ ½', ['ah w nos', 'ah wa nos', 'اه ونص']],
  ['Aa Bali Habibi', 'ع بالي حبيبي', 'Elissa', 'إليسا', '💭 ❤️ 🧑', ['3a bali habibi', 'ابالي حبيبي', 'عبالي حبيبي']],
  ['Boshret Kheir', 'بشرة خير', 'Hussain Al Jassmi', 'حسين الجسمي', '🗞️ 😊 🗳️', ['boshret khair', 'bushrat khair', 'بشره خير']],
  ['Al Musafer', 'المسافر', 'Rashed Al Majed', 'راشد الماجد', '🧳 ✈️ 👋', ['el mosafer', 'al mosafer', 'المسافر']],
  ['Ali Sotak', 'علّي صوتك', 'Mohamed Mounir', 'محمد منير', '⬆️ 🔊 🎶', ['ally sotak', 'علي صوتك']],
  ['Hashemi Hashemi', 'هاشمي هاشمي', 'Omar Al Abdallat', 'عمر العبداللات', '🇯🇴 👑 🎉', ['hashimi', 'هاشمي']],
  ['El Tannoura', 'التنورة', 'Fares Karam', 'فارس كرم', '👗 💃', ['tannoura', 'tanoura', 'تنوره']],
  ['Ragab', 'رجب', 'Haifa Wehbe', 'هيفاء وهبي', '7️⃣ 🌙 📅', ['rajab', 'رجب']],
];
const CLASSIC_ARTISTS = new Set(['Umm Kulthum', 'Fairuz', 'Abdel Halim Hafez']);

const emojiSongs = SONGS.map(([te, ta, ae, aa, emo, alt]) =>
  Q(`Which song is this? ${emo}`, `ما هي الأغنية؟ ${emo}`, te, ta, { emoji: emo, alt, clue: [ae, aa] }));

const ARTIST_Q = ['Which artist is this?', 'من هو الفنان؟'];
const artistClues = [
  ['Lebanese legend called "Our Ambassador to the Stars"; her songs fill morning radio across the Arab world.', 'أسطورة لبنانية لُقّبت بـ"سفيرتنا إلى النجوم"، أغانيها تملأ إذاعات الصباح.', 'Fairuz', 'فيروز', ['fairouz', 'feiruz', 'فيروز']],
  ['Egypt\'s "Star of the East"; a single concert song could last over an hour.', '"كوكب الشرق" المصرية؛ الأغنية الواحدة في حفلاتها قد تتجاوز الساعة.', 'Umm Kulthum', 'أم كلثوم', ['om kalthoum', 'umm kalthum', 'ام كلثوم']],
  ['"The Dark-Skinned Nightingale" of Egyptian romance songs.', '"العندليب الأسمر" وصوت الرومانسية المصرية.', 'Abdel Halim Hafez', 'عبد الحليم حافظ', ['abdel halim', 'عبدالحليم', 'عبد الحليم']],
  ['Saudi singer known as "The Artist of the Arabs".', 'مطرب سعودي يُلقّب بـ"فنان العرب".', 'Mohammed Abdu', 'محمد عبده', ['mohamed abdo', 'محمد عبده']],
  ['Iraqi "Caesar of Arabic Song", famous for singing Nizar Qabbani\'s poems.', '"قيصر الأغنية العربية" العراقي، اشتهر بغناء قصائد نزار قباني.', 'Kadim Al Sahir', 'كاظم الساهر', ['kazem el saher', 'kathem', 'كاظم']],
  ['Egyptian pop star nicknamed "The Plateau" (El Hadaba).', 'نجم البوب المصري الملقّب بـ"الهضبة".', 'Amr Diab', 'عمرو دياب', ['amr diab', 'عمرو دياب', 'عمرو']],
  ['"The Voice of Lebanon", master of the mawwal and mountain songs.', '"صوت لبنان"، سيّد الموال وأغاني الجبل.', 'Wadih El Safi', 'وديع الصافي', ['wadih', 'وديع']],
  ['Composer called "Musician of the Generations"; he wrote the music of "Enta Omri".', '"موسيقار الأجيال"، لحّن أغنية "انت عمري".', 'Mohammed Abdel Wahab', 'محمد عبد الوهاب', ['abdel wahab', 'عبد الوهاب', 'عبدالوهاب']],
  ['Syrian master of Aleppo\'s qudud and muwashshahat.', 'سيّد القدود الحلبية والموشحات من سوريا.', 'Sabah Fakhri', 'صباح فخري', ['sabah fakhri', 'صباح']],
  ['Lebanese soprano whose hit "Kalimat" set a Nizar Qabbani poem to music.', 'سوبرانو لبنانية غنّت "كلمات" من شعر نزار قباني.', 'Majida El Roumi', 'ماجدة الرومي', ['majida', 'ماجده الرومي']],
  ['Emirati singer behind "Boshret Kheir".', 'مطرب إماراتي صاحب أغنية "بشرة خير".', 'Hussain Al Jassmi', 'حسين الجسمي', ['al jasmi', 'الجسمي', 'حسين الجسمي']],
  ['Jordanian singer of national favourites like "Hashemi Hashemi".', 'مطرب أردني صاحب أغانٍ وطنية مثل "هاشمي هاشمي".', 'Omar Al Abdallat', 'عمر العبداللات', ['abdallat', 'العبداللات']],
].map(([ce, ca, ae, aa, alt]) => Q(ce, ca, ae, aa, { alt }));

const trivia = [
  Q('Who composed the music of Umm Kulthum\'s "Enta Omri"?', 'من لحّن أغنية "انت عمري" لأم كلثوم؟', 'Mohammed Abdel Wahab', 'محمد عبد الوهاب', { w: [['Baligh Hamdi', 'بليغ حمدي'], ['Riad Al Sunbati', 'رياض السنباطي'], ['Sayed Darwish', 'سيد درويش']] }),
  Q('In which decade did Umm Kulthum first sing "Enta Omri"?', 'في أي عقد غنّت أم كلثوم "انت عمري" لأول مرة؟', '1960s', 'الستينات', { w: [['1940s', 'الأربعينات'], ['1950s', 'الخمسينات'], ['1970s', 'السبعينات']] }),
  Q('Amr Diab\'s "Tamally Maak" came out in which year?', 'في أي سنة صدرت "تملّي معاك" لعمرو دياب؟', '2000', '2000', { w: [['1994', '1994'], ['2005', '2005'], ['2010', '2010']] }),
  Q('"Nour El Ain" by Amr Diab is a hit from which decade?', '"نور العين" لعمرو دياب من أغاني أي عقد؟', '1990s', 'التسعينات', { w: [['1980s', 'الثمانينات'], ['2000s', 'الألفينات'], ['2010s', 'العقد الثاني من الألفية']] }),
  Q('The Rahbani Brothers wrote and composed for which singer?', 'لأي مطربة كتب ولحّن الأخوان رحباني؟', 'Fairuz', 'فيروز', { w: [['Sabah', 'صباح'], ['Warda', 'وردة'], ['Umm Kulthum', 'أم كلثوم']] }),
  Q('What is Fairuz\'s real name?', 'ما الاسم الحقيقي لفيروز؟', 'Nouhad Haddad', 'نهاد حداد', { w: [['Jeanette Feghali', 'جانيت فغالي'], ['Fatima Ibrahim', 'فاطمة إبراهيم'], ['Majida Roumi', 'ماجدة الرومي']] }),
  Q('Which composer is known in Egypt as "The People\'s Artist"?', 'أي ملحن يُلقّب في مصر بـ"فنان الشعب"؟', 'Sayed Darwish', 'سيد درويش', { w: [['Baligh Hamdi', 'بليغ حمدي'], ['Mohammed Abdel Wahab', 'محمد عبد الوهاب'], ['Farid Al Atrash', 'فريد الأطرش']] }),
  Q('Which maqam is called "the father of the maqamat"?', 'أي مقام يُلقّب بـ"أبو المقامات"؟', 'Rast', 'راست', { w: [['Hijaz', 'حجاز'], ['Saba', 'صبا'], ['Kurd', 'كرد']] }),
  Q('Which instrument is a trapezoid zither played flat on the lap?', 'أي آلة على شكل شبه منحرف تُعزف وهي على الحضن؟', 'Qanun', 'قانون', { w: [['Oud', 'عود'], ['Ney', 'ناي'], ['Buzuq', 'بزق']] }),
  Q('The ney flute is traditionally made from…', 'يُصنع الناي تقليدياً من…', 'Reed', 'القصب', { w: [['Metal', 'المعدن'], ['Olive wood', 'خشب الزيتون'], ['Bone', 'العظم']] }),
  Q('Which is a small frame drum with brass jingles?', 'أي آلة هي دف صغير بصنوج نحاسية؟', 'Riq', 'رق', { w: [['Tabl', 'طبل'], ['Darbuka', 'دربكة'], ['Ney', 'ناي']] }),
  Q('How many courses (string pairs and singles) does a standard Arabic oud usually have?', 'كم مجموعة أوتار للعود العربي عادةً؟', '6', '6', { w: [['4', '4'], ['8', '8'], ['12', '12']] }),
  Q('The muwashshah song form was born in…', 'نشأ فن الموشحات في…', 'Al-Andalus', 'الأندلس', { w: [['Baghdad', 'بغداد'], ['Cairo', 'القاهرة'], ['Damascus', 'دمشق']] }),
  Q('In Arabic music, "tarab" means…', 'في الموسيقى العربية، "الطرب" يعني…', 'Musical rapture', 'النشوة الموسيقية', { w: [['A fast rhythm', 'إيقاع سريع'], ['A wedding song', 'أغنية زفاف'], ['A drum solo', 'عزف منفرد على الطبل']] }),
  Q('Dabke is a folk line dance from…', 'الدبكة رقصة شعبية من…', 'The Levant', 'بلاد الشام', { w: [['North Africa', 'شمال أفريقيا'], ['Yemen', 'اليمن'], ['Sudan', 'السودان']] }),
];

// DJ الشلة: the host privately sees the card and hums it (or plays it from a source they're allowed
// to use). Players race to name it.
const HUM_Q = ['The DJ is humming. Name the song!', 'الـDJ يدندن. احزر الأغنية!'];
const djCards = (songs) => songs.map(([te, ta, ae, aa, , alt]) => Q(...HUM_Q, te, ta, { alt, clue: [ae, aa], dj: true }));
const fiveArtists = [...new Map(SONGS.map((s) => [s[2], s])).values()].map(([, , ae, aa]) =>
  Q(`Name five songs by ${ae}`, `سمّ خمس أغاني لـ${aa}`, ae, aa, { dj: true, judge: true, clue: [ae, aa] }));

const musicCategories = [
  C('m_emoji', '😎', 'music', 'Song from Emojis', 'الأغنية بالإيموجي', emojiSongs),
  C('m_artist', '🎙️', 'music', 'Guess the Artist', 'احزر الفنان', artistClues),
  C('m_trivia', '📻', 'music', 'Music History & Trivia', 'معلومات موسيقية', trivia),
  C('dj_classics', '🎼', 'dj', 'DJ: Golden Classics', 'DJ: الزمن الجميل', djCards(SONGS.filter((s) => CLASSIC_ARTISTS.has(s[2])))),
  C('dj_hits', '🎧', 'dj', 'DJ: Arabic Hits', 'DJ: أغاني عربية', djCards(SONGS.filter((s) => !CLASSIC_ARTISTS.has(s[2])))),
  C('dj_five', '🖐️', 'dj', 'DJ: Name Five Songs', 'DJ: خمس أغاني', fiveArtists),
];

module.exports = { musicCategories, SONGS };
