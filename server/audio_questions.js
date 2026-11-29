// Audio question packs. Every clip in public/audio is original (synthesized by tools/gen_audio.py);
// melodies are public-domain compositions played by our own synth.
// Each question has a `clue`: a text-only version of the same challenge for players who can't
// hear the audio (accessibility setting), so the pack stays playable without sound.

const A = (file, qen, qar, aen, aar, clueEn, clueAr, extra = {}) =>
  ({ q: [qen, qar], a: [aen, aar], audio: `/audio/${file}.mp3`, clue: [clueEn, clueAr], license: 'original', ...extra });

const INST_Q = ['Which instrument is this?', 'ما هذه الآلة الموسيقية؟'];
const instruments = [
  A('inst_piano', ...INST_Q, 'Piano', 'بيانو', 'Keys and hammers striking strings, black and white keys.', 'مفاتيح بيضاء وسوداء تضرب أوتاراً بمطارق.'),
  A('inst_guitar', ...INST_Q, 'Guitar', 'غيتار', 'Six strings plucked with fingers or a pick.', 'ستة أوتار تُعزف بالأصابع أو الريشة.'),
  A('inst_violin', ...INST_Q, 'Violin', 'كمان', 'Small string instrument held under the chin and played with a bow.', 'آلة وترية صغيرة توضع تحت الذقن وتُعزف بالقوس.'),
  A('inst_flute', ...INST_Q, 'Flute', 'فلوت (ناي)', 'A wind instrument you blow across, like a ney.', 'آلة نفخ تُنفخ من جانبها، تشبه الناي.', { alt: ['ney', 'ناي', 'فلوت'] }),
  A('inst_trumpet', ...INST_Q, 'Trumpet', 'ترومبيت', 'Shiny brass instrument with three valves.', 'آلة نحاسية لامعة بثلاثة مكابس.'),
  A('inst_drums', ...INST_Q, 'Drum kit', 'درامز', 'Kick, snare and cymbals played with sticks.', 'طبول وصنج تُضرب بالعصي.', { alt: ['drums', 'طبول', 'درامز'] }),
  A('inst_xylophone', ...INST_Q, 'Xylophone', 'إكسيليفون', 'Wooden or metal bars hit with small mallets.', 'قضبان خشبية أو معدنية تُضرب بمطارق صغيرة.'),
  A('inst_bells', ...INST_Q, 'Bells', 'أجراس', 'Big metal cups that ring when struck.', 'أكواب معدنية كبيرة ترن عند ضربها.', { alt: ['bell', 'جرس'] }),
  A('inst_harp', ...INST_Q, 'Harp', 'قيثارة (هارب)', 'A tall frame with many strings plucked by both hands.', 'إطار طويل بأوتار كثيرة تُعزف باليدين.', { alt: ['هارب', 'قيثارة'] }),
  A('inst_darbuka', ...INST_Q, 'Darbuka', 'دربكة', 'Goblet-shaped hand drum: doum and tak.', 'طبلة يدوية على شكل كأس: دُم وتَك.', { alt: ['tabla', 'طبلة', 'دربكه'] }),
];

const TUNE_Q = ['Name this melody', 'ما اسم هذا اللحن؟'];
const REV_Q = ['This melody is playing backwards. Which one is it?', 'هذا اللحن يُعزف بالعكس. ما هو؟'];
const tunes = [
  ['ode_to_joy', 'Ode to Joy (Beethoven)', 'نشيد الفرح (بيتهوفن)', 'Beethoven\'s 9th Symphony, now the anthem of Europe.', 'من السيمفونية التاسعة لبيتهوفن، ونشيد أوروبا اليوم.', ['ode to joy', 'نشيد الفرح']],
  ['twinkle', 'Twinkle Twinkle Little Star', 'تلألأ يا نجم الصغير', 'A children\'s song about a little star, same tune as the ABC song.', 'أغنية أطفال عن نجمة صغيرة، بنفس لحن أغنية الحروف الإنجليزية.', ['twinkle twinkle', 'twinkle']],
  ['happy_birthday', 'Happy Birthday', 'هابي بيرثداي', 'Sung around a cake with candles.', 'تُغنى حول كعكة عليها شموع.', ['عيد ميلاد سعيد', 'happy birthday to you']],
  ['fur_elise', 'Für Elise (Beethoven)', 'إلى إليزا (بيتهوفن)', 'Beethoven piano piece, also a famous ringtone.', 'مقطوعة بيانو لبيتهوفن، واستُخدمت كرنة هاتف شهيرة.', ['fur elise', 'für elise', 'الى اليزا']],
  ['jingle_bells', 'Jingle Bells', 'جينغل بيلز', 'Winter song about a sleigh with bells.', 'أغنية شتوية عن زلاجة بأجراس.', []],
  ['brahms_lullaby', 'Brahms\' Lullaby', 'تهويدة برامز', 'A classic lullaby to put babies to sleep.', 'تهويدة كلاسيكية لتنويم الأطفال.', ['lullaby', 'تهويدة', 'brahms']],
  ['bridal_chorus', 'Here Comes the Bride (Wagner)', 'مارش الزفاف (فاغنر)', 'Played as the bride walks down the aisle.', 'يُعزف أثناء دخول العروس.', ['bridal chorus', 'wedding march', 'here comes the bride', 'زفاف']],
  ['frere_jacques', 'Frère Jacques', 'الأخ جاك', 'French round about a sleeping brother and morning bells.', 'أغنية فرنسية عن أخ نائم وأجراس الصباح.', ['brother john', 'frere jacques']],
  ['london_bridge', 'London Bridge Is Falling Down', 'جسر لندن', 'Nursery rhyme about a famous bridge falling down.', 'أغنية أطفال عن جسر شهير يسقط.', ['london bridge']],
  ['mary_lamb', 'Mary Had a Little Lamb', 'ماري عندها خروف صغير', 'Nursery rhyme about a girl followed by her lamb.', 'أغنية أطفال عن فتاة يتبعها خروفها.', ['mary had a little lamb', 'mary lamb']],
];
const melodies = tunes.map(([f, en, ar, ce, ca, alt]) => A('tune_' + f, ...TUNE_Q, en, ar, ce, ca, { alt }));
const reversed = tunes.map(([f, en, ar, ce, ca, alt]) => A('rev_tune_' + f, ...REV_Q, en, ar, ce, ca, { alt }));

const RETRO_Q = ['What just happened in this video game?', 'ماذا حدث في هذه اللعبة؟'];
const retro = [
  A('retro_coin', ...RETRO_Q, 'Collected a coin', 'جمع عملة', 'A bright two-note "ding" when you grab money.', 'رنة "دِنغ" سريعة عند جمع النقود.', { alt: ['coin', 'عملة'] }),
  A('retro_jump', ...RETRO_Q, 'Jumped', 'قفز', 'A rising "boing" as the hero leaves the ground.', 'صوت "بوينغ" صاعد عندما يرتفع البطل عن الأرض.', { alt: ['jump', 'قفزة'] }),
  A('retro_laser', ...RETRO_Q, 'Fired a laser', 'أطلق ليزر', 'A falling "pew" from a spaceship.', 'صوت "بيو" هابط من سفينة فضائية.', { alt: ['laser', 'shot', 'ليزر'] }),
  A('retro_explosion', ...RETRO_Q, 'Explosion', 'انفجار', 'A loud crackling burst that fades away.', 'دوي عالٍ يتلاشى.', { alt: ['boom', 'انفجار'] }),
  A('retro_power_up', ...RETRO_Q, 'Got a power-up', 'حصل على قوة إضافية', 'A fast climbing scale when you get stronger.', 'سلم موسيقي سريع صاعد عندما تصبح أقوى.', { alt: ['power up', 'powerup'] }),
  A('retro_game_over', ...RETRO_Q, 'Game over', 'انتهت اللعبة', 'Sad falling notes when you run out of lives.', 'نغمات حزينة هابطة عند انتهاء المحاولات.', { alt: ['game over', 'خسر'] }),
  A('retro_one_up', ...RETRO_Q, 'Extra life', 'حياة إضافية', 'A happy jingle when you earn one more try.', 'لحن مفرح عند كسب محاولة إضافية.', { alt: ['1up', '1-up', 'extra life'] }),
  A('retro_hit', ...RETRO_Q, 'Got hit', 'تعرّض لضربة', 'A short crunch when an enemy touches you.', 'صوت قصير عندما يلمسك عدو.', { alt: ['hit', 'damage', 'ضربة'] }),
];

const PHONE_Q = ['What is this sound?', 'ما هذا الصوت؟'];
const phone = [
  A('phone_dial_tone', ...PHONE_Q, 'Dial tone', 'نغمة الخط', 'The steady hum you hear when you pick up a landline.', 'الطنين المتواصل عند رفع سماعة الهاتف الأرضي.', { alt: ['dial tone'] }),
  A('phone_busy', ...PHONE_Q, 'Busy signal', 'الخط مشغول', 'Fast beeping when the other line is engaged.', 'تزمير سريع عندما يكون الطرف الآخر مشغولاً.', { alt: ['busy', 'مشغول'] }),
  A('phone_ringback', ...PHONE_Q, 'Ringing, waiting for an answer', 'رنين بانتظار الرد', 'Long tones while you wait for someone to pick up.', 'نغمات طويلة أثناء انتظار الرد.', { alt: ['ringback', 'ringing', 'رنين'] }),
  A('phone_dtmf', ...PHONE_Q, 'Dialing a number', 'طلب رقم', 'Each key on the keypad makes its own beep.', 'لكل زر في لوحة الأرقام نغمة خاصة.', { alt: ['dialing', 'keypad', 'طلب'] }),
  A('phone_old_phone_ring', ...PHONE_Q, 'Old telephone ringing', 'رنين هاتف قديم', 'A rattling metal bell from a rotary phone.', 'جرس معدني مهتز من هاتف قرص قديم.', { alt: ['old phone', 'telephone', 'هاتف قديم'] }),
  A('phone_modem', ...PHONE_Q, 'Dial-up internet modem', 'مودم إنترنت قديم', 'Screeching and hissing while connecting to the internet in the 90s.', 'صفير وخشخشة أثناء الاتصال بالإنترنت في التسعينات.', { alt: ['modem', 'dial up', 'مودم'] }),
  A('phone_message_beep', ...PHONE_Q, 'New message alert', 'تنبيه رسالة جديدة', 'Two short beeps when a text arrives.', 'نغمتان قصيرتان عند وصول رسالة.', { alt: ['sms', 'message', 'رسالة'] }),
  A('phone_alarm_clock', ...PHONE_Q, 'Alarm clock', 'منبه', 'Rapid beeping that wakes you up.', 'تزمير سريع يوقظك من النوم.', { alt: ['alarm', 'منبه'] }),
];

const LIFE_Q = ['What is this sound?', 'ما هذا الصوت؟'];
const everyday = [
  A('life_doorbell', ...LIFE_Q, 'Doorbell', 'جرس الباب', 'Ding-dong: someone is at the door.', 'دينغ دونغ: أحدهم عند الباب.', { alt: ['door bell', 'جرس'] }),
  A('life_siren', ...LIFE_Q, 'Ambulance siren', 'صفارة إسعاف', 'A rising and falling wail on the road.', 'صوت يعلو وينخفض في الشارع.', { alt: ['siren', 'ambulance', 'صفارة', 'اسعاف'] }),
  A('life_clock', ...LIFE_Q, 'Clock ticking', 'دقات ساعة', 'Tick… tick… once every second.', 'تك… تك… كل ثانية.', { alt: ['clock', 'ساعة'] }),
  A('life_microwave', ...LIFE_Q, 'Microwave finished', 'انتهى الميكروويف', 'A humming box, then three beeps: your food is ready.', 'طنين ثم ثلاث نغمات: أكلك جاهز.', { alt: ['microwave', 'ميكروويف'] }),
  A('life_car_horn', ...LIFE_Q, 'Car horn', 'زامور سيارة', 'Honk honk in traffic.', 'زمور في زحمة السير.', { alt: ['horn', 'زامور', 'زمور'] }),
  A('life_rain', ...LIFE_Q, 'Rain', 'مطر', 'Drops pattering on the ground.', 'قطرات تتساقط على الأرض.', { alt: ['rain', 'شتا', 'شتاء'] }),
  A('life_heartbeat', ...LIFE_Q, 'Heartbeat', 'نبضات القلب', 'Lub-dub, lub-dub inside your chest.', 'دُق-دُق داخل صدرك.', { alt: ['heart', 'قلب', 'نبض'] }),
  A('life_applause', ...LIFE_Q, 'Applause', 'تصفيق', 'A crowd clapping after a show.', 'جمهور يصفق بعد العرض.', { alt: ['clapping', 'تصفيق'] }),
  A('life_kettle', ...LIFE_Q, 'Kettle whistling', 'صفارة الإبريق', 'Water boils and the spout starts whistling.', 'الماء يغلي والإبريق يبدأ بالصفير.', { alt: ['kettle', 'ابريق', 'غلاية'] }),
  A('life_typing', ...LIFE_Q, 'Typing on a keyboard', 'كتابة على لوحة المفاتيح', 'Fast clicking of keys.', 'نقرات سريعة على الأزرار.', { alt: ['typing', 'keyboard', 'كيبورد'] }),
];


const WHAT_Q = ['What is this sound?', 'ما هذا الصوت؟'];
const vehicles = [
  A('veh_car_engine', ...WHAT_Q, 'Car engine revving', 'محرك سيارة', 'Someone presses the gas pedal: vroom, vroom.', 'أحدهم يدوس على البنزين: فروم فروم.', { alt: ['car', 'engine', 'سيارة', 'محرك', 'موتور'] }),
  A('veh_motorcycle', ...WHAT_Q, 'Motorcycle', 'دراجة نارية', 'Two wheels, a helmet and a buzzing engine.', 'عجلتان وخوذة ومحرك يطنّ.', { alt: ['motorbike', 'bike', 'موتور', 'موتوسيكل', 'دراجه ناريه'] }),
  A('veh_train', ...WHAT_Q, 'Train', 'قطار', 'Chugging faster and faster, then a big horn at the crossing.', 'صوت يتسارع على السكة ثم زمور كبير.', { alt: ['train', 'قطار', 'ترين'] }),
  A('veh_airplane', ...WHAT_Q, 'Airplane flying over', 'طائرة', 'A roaring jet passing high overhead.', 'محرك نفاث يمر عالياً فوق رأسك.', { alt: ['plane', 'jet', 'airplane', 'طياره', 'طائرة'] }),
  A('veh_helicopter', ...WHAT_Q, 'Helicopter', 'طائرة هليكوبتر', 'Fast thumping blades: chop chop chop.', 'مراوح تدور بسرعة: تشك تشك تشك.', { alt: ['helicopter', 'هليكوبتر', 'هيلوكوبتر', 'مروحية'] }),
  A('veh_bicycle_bell', ...WHAT_Q, 'Bicycle bell', 'جرس دراجة', 'Ring ring: get out of the way!', 'رن رن: افتح الطريق!', { alt: ['bike bell', 'bicycle', 'جرس بسكليت', 'بسكليت', 'دراجة'] }),
  A('veh_ship_horn', ...WHAT_Q, 'Ship horn', 'بوق سفينة', 'A deep, long blast at the harbour.', 'صوت عميق وطويل في الميناء.', { alt: ['ship', 'boat', 'سفينة', 'باخرة', 'مركب'] }),
  A('veh_reversing_truck', ...WHAT_Q, 'Truck reversing', 'شاحنة ترجع للخلف', 'Beep… beep… a big vehicle backing up.', 'بيب… بيب… مركبة كبيرة ترجع للخلف.', { alt: ['reversing', 'truck', 'شاحنه', 'تريلا', 'ريفيرس'] }),
];
const tech = [
  A('tech_camera_shutter', ...WHAT_Q, 'Camera taking a photo', 'كاميرا تلتقط صورة', 'Click-clack: say cheese!', 'كليك: ابتسم للصورة!', { alt: ['camera', 'shutter', 'photo', 'كاميرا', 'تصوير'] }),
  A('tech_printer', ...WHAT_Q, 'Printer', 'طابعة', 'The head buzzes across the page, then the paper moves.', 'رأس يتحرك على الورقة ثم يتقدم الورق.', { alt: ['printer', 'طابعه', 'برنتر'] }),
  A('tech_notification', ...WHAT_Q, 'Phone notification', 'إشعار على الهاتف', 'A soft two-note chime on your screen.', 'رنة ناعمة من نغمتين على شاشتك.', { alt: ['notification', 'اشعار', 'تنبيه'] }),
  A('tech_low_battery', ...WHAT_Q, 'Low battery warning', 'البطارية ضعيفة', 'Three falling beeps: plug in your charger.', 'ثلاث نغمات هابطة: اشحن جهازك.', { alt: ['low battery', 'battery', 'بطارية', 'شحن'] }),
  A('tech_mouse_click', ...WHAT_Q, 'Mouse double-click', 'نقرة فأرة مزدوجة', 'Click-click to open a file.', 'كليك كليك لفتح ملف.', { alt: ['mouse', 'click', 'ماوس', 'فارة', 'دبل كليك'] }),
  A('tech_scanner', ...WHAT_Q, 'Document scanner', 'ماسح ضوئي', 'A slow whirr as a light passes under the glass.', 'طنين بطيء بينما يمر ضوء تحت الزجاج.', { alt: ['scanner', 'سكانر', 'ماسح'] }),
  A('tech_cash_register', ...WHAT_Q, 'Cash register', 'آلة صندوق المحاسبة', 'The drawer slides out with a cheerful ka-ching.', 'الدرج ينفتح مع رنة كا-تشينغ.', { alt: ['till', 'cash', 'كاشير', 'صندوق', 'كاش'] }),
  A('tech_barcode_beep', ...WHAT_Q, 'Barcode scanner at checkout', 'قارئ الباركود', 'One beep per item at the supermarket.', 'نغمة لكل منتج في السوبرماركت.', { alt: ['barcode', 'checkout', 'باركود', 'كاشير'] }),
];
const MYS_Q = ['Mystery sound: what is it?', 'صوت غامض: شو هو؟'];
const mystery = [
  A('mys_balloon_pop', ...MYS_Q, 'Balloon popping', 'بالون ينفجر', 'Party decoration, one pin, one bang.', 'زينة حفلة، دبوس واحد، وطاخ.', { alt: ['balloon', 'بالون', 'بلون'] }),
  A('mys_ping_pong', ...MYS_Q, 'Table tennis', 'تنس الطاولة', 'A small white ball goes back and forth over a net.', 'كرة بيضاء صغيرة تذهب وتعود فوق شبكة.', { alt: ['ping pong', 'table tennis', 'بينغ بونغ', 'تنس طاولة'] }),
  A('mys_footsteps', ...MYS_Q, 'Footsteps', 'خطوات أقدام', 'Someone walking slowly down the corridor.', 'أحدهم يمشي ببطء في الممر.', { alt: ['walking', 'steps', 'خطوات', 'مشي'] }),
  A('mys_popcorn', ...MYS_Q, 'Popcorn popping', 'فشار يفرقع', 'Movie-night snack popping in the pot.', 'سناك ليلة الفيلم يفرقع في القدر.', { alt: ['popcorn', 'فشار', 'بوشار'] }),
  A('mys_zipper', ...MYS_Q, 'Zipper', 'سحّاب', 'Closing a jacket or a bag in one quick pull.', 'إغلاق جاكيت أو شنطة بسحبة سريعة.', { alt: ['zip', 'سحاب', 'سوستة', 'زمام'] }),
  A('mys_coin_spin', ...MYS_Q, 'Coin spinning on a table', 'قطعة نقود تدور على الطاولة', 'It wobbles faster and faster until it falls flat.', 'تتمايل أسرع فأسرع حتى تستقر.', { alt: ['coin', 'عملة', 'شلن', 'قرش'] }),
  A('mys_paper_tear', ...MYS_Q, 'Paper tearing', 'تمزيق ورقة', 'Ripping a sheet in half.', 'شق ورقة إلى نصفين.', { alt: ['paper', 'tearing', 'ورق', 'تمزيق'] }),
  A('mys_bouncing_ball', ...MYS_Q, 'Bouncing ball', 'كرة ترتد', 'Each bounce is lower and quicker than the last.', 'كل ارتداد أقصر وأسرع من الذي قبله.', { alt: ['ball', 'bounce', 'كرة', 'طابة'] }),
];
const ANI_Q = ['Which creature makes this sound?', 'أي كائن يصدر هذا الصوت؟'];
const nature = [
  A('nat_bird', ...ANI_Q, 'Songbird', 'عصفور', 'Quick high chirps in the morning.', 'زقزقة عالية وسريعة في الصباح.', { alt: ['bird', 'sparrow', 'عصفور', 'طير', 'عصافير'] }),
  A('nat_owl', ...ANI_Q, 'Owl', 'بومة', 'Hoo… hoo-hoo at night.', 'هوو… هوو هوو في الليل.', { alt: ['owl', 'بومه', 'بوم'] }),
  A('nat_bee', ...ANI_Q, 'Bee', 'نحلة', 'A buzzing insect that makes honey.', 'حشرة طنانة تصنع العسل.', { alt: ['bee', 'نحله', 'نحل'] }),
  A('nat_cricket', ...ANI_Q, 'Cricket', 'صرصور الليل', 'Tiny chirps on a summer night.', 'زقزقة صغيرة في ليلة صيفية.', { alt: ['cricket', 'صرصور', 'جدجد'] }),
  A('nat_frog', ...ANI_Q, 'Frog', 'ضفدع', 'Ribbit by the pond.', 'نقيق عند البركة.', { alt: ['frog', 'ضفدعة', 'ضفدع'] }),
  A('nat_mosquito', ...ANI_Q, 'Mosquito', 'بعوضة', 'That annoying whine next to your ear at night.', 'الطنين المزعج قرب أذنك في الليل.', { alt: ['mosquito', 'بعوضه', 'ناموسة', 'ناموس', 'بقة'] }),
  A('nat_woodpecker', ...ANI_Q, 'Woodpecker', 'نقار الخشب', 'Rapid knocking on a tree trunk.', 'طرق سريع على جذع شجرة.', { alt: ['woodpecker', 'نقار'] }),
  A('nat_duck', ...ANI_Q, 'Duck', 'بطة', 'Quack quack on the lake.', 'كواك كواك في البحيرة.', { alt: ['duck', 'بطه', 'بط'] }),
];
const MAQAM_Q = ['Which maqam is this oud playing?', 'ما هو المقام الذي يعزفه العود؟'];
const RHYTHM_Q = ['Which darbuka rhythm is this?', 'ما هو إيقاع الدربكة هذا؟'];
const maqam = (k, en, ar, ce, ca) => [k, en, ar, ce, ca];
const MAQAMAT = [
  maqam('rast', 'Rast', 'راست', 'The "father" of the maqamat, with two quarter-tone notes; calm and proud.', 'أبو المقامات، فيه ربعا تون؛ هادئ وفخور.'),
  maqam('bayati', 'Bayati', 'بياتي', 'The most common maqam in Arabic singing; its second note is a quarter tone low.', 'أكثر المقامات شيوعاً في الغناء العربي؛ درجته الثانية منخفضة ربع تون.'),
  maqam('hijaz', 'Hijaz', 'حجاز', 'A wide jump between the 2nd and 3rd notes; sounds like the call to prayer.', 'قفزة واسعة بين الدرجة الثانية والثالثة؛ يذكّر بالأذان.'),
  maqam('nahawand', 'Nahawand', 'نهاوند', 'Romantic and close to the Western minor scale.', 'رومانسي وقريب من السلم الصغير الغربي.'),
  maqam('kurd', 'Kurd', 'كرد', 'A small half-step right after the tonic; tender and sad.', 'نصف تون صغير بعد القرار مباشرة؛ حنون وحزين.'),
  maqam('saba', 'Saba', 'صبا', 'The saddest maqam; its 4th note drops low.', 'أحزن المقامات؛ درجته الرابعة منخفضة.'),
  maqam('ajam', 'Ajam', 'عجم', 'Bright and festive, like the Western major scale.', 'مشرق واحتفالي، مثل السلم الكبير الغربي.'),
];
const maqamNames = MAQAMAT.map((m) => [m[1], m[2]]);
const RHYTHMS = [
  ['maqsum', 'Maqsum', 'مقسوم', 'Doum-tak, tak-doum, tak: the everyday rhythm of Arabic pop.', 'دُم تك، تك دُم، تك: إيقاع الأغاني العربية اليومي.'],
  ['baladi', 'Baladi', 'بلدي', 'Starts with two heavy doums: doum-doum, tak-doum, tak.', 'يبدأ بدُمّين ثقيلين: دُم دُم، تك دُم، تك.'],
  ['saidi', 'Saidi', 'صعيدي', 'From Upper Egypt, used for the cane dance: doum-tak, doum-doum, tak.', 'من صعيد مصر، لرقصة العصا: دُم تك، دُم دُم، تك.'],
  ['malfuf', 'Malfuf', 'ملفوف', 'Fast and light: doum… tak… tak, often for entrances.', 'سريع وخفيف: دُم… تك… تك، يُستخدم للدخلات.'],
];
const rhythmNames = RHYTHMS.map((r) => [r[1], r[2]]);
const heritage = [
  ...MAQAMAT.map(([k, en, ar, ce, ca]) => A('maqam_' + k, ...MAQAM_Q, en, ar, ce, ca, { w: maqamNames.filter((n) => n[0] !== en) })),
  ...RHYTHMS.map(([k, en, ar, ce, ca]) => A('rhythm_' + k, ...RHYTHM_Q, en, ar, ce, ca, { w: rhythmNames.filter((n) => n[0] !== en) })),
];

const C = (id, icon, en, ar, questions) => ({ id, icon, type: 'audio', name: [en, ar], region: null, questions });
const audioCategories = [
  C('a_instruments', '🎻', 'Instruments', 'آلات موسيقية', instruments),
  C('a_melodies', '🎹', 'Famous Melodies', 'ألحان مشهورة', melodies),
  C('a_reverse', '🔄', 'Backwards!', 'بالمقلوب!', reversed),
  C('a_retro', '🕹️', 'Retro Game Sounds', 'أصوات ألعاب زمان', retro),
  C('a_phone', '☎️', 'Sounds of the Past', 'أصوات زمان', phone),
  C('a_life', '🏠', 'Everyday Sounds', 'أصوات من حياتنا', everyday),
  C('a_vehicles', '🚗', 'Vehicles', 'أصوات المركبات', vehicles),
  C('a_tech', '💻', 'Technology Sounds', 'أصوات التكنولوجيا', tech),
  C('a_nature', '🦉', 'Nature & Animals', 'أصوات الطبيعة والحيوانات', nature),
  C('a_mystery', '❓', 'Mystery Sounds', 'أصوات غامضة', mystery),
  C('a_heritage', '🪕', 'Arabic Heritage: Maqam & Rhythm', 'التراث العربي: مقامات وإيقاعات', heritage),
  // ARDI Artists: filled from the admin page with tracks licensed in writing by independent artists.
  C('a_artists', '🎤', 'Independent Artists', 'فنانين مستقلين', []),
];

module.exports = { audioCategories };
