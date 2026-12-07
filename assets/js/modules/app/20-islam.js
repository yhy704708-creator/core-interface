/* --- modules/app/20-islam.js --- */
const Intent11 = (() => {
  'use strict';
  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[ً-ْٰـۖ-ۭ]/g, '')
      .replace(/\p{M}/gu, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))
      .replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
      .replace(/[^\p{L}\p{N}\s:؟?]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const tokens = (s) => norm(s).split(' ').filter(Boolean);
  const hasAr = (s) => /[؀-ۿ]/u.test(String(s || ''));

  /* ---------- dictionaries (generated: stems × Arabic affixes + English words) ---------- */
  const PRE = ['', 'ال', 'و', 'وال', 'ب', 'بال', 'ل', 'لل', 'ف', 'فال', 'ك', 'كال'];
  const SUF = ['', 'ك', 'كم', 'ه', 'ها', 'هم', 'ي', 'نا'];
  function expand(stems, extra = []) {
    const set = new Set();
    for (const st of stems) for (const p of PRE) for (const s of SUF) set.add(norm(p + st + s));
    for (const w of extra) set.add(norm(w));
    set.delete('');
    return set;
  }
  const IMG = expand(
    [
      'صوره',
      'صور',
      'صورت',
      'تصوير',
      'تصاوير',
      'خلفيه',
      'خلفيات',
      'شعار',
      'شعارات',
      'لوجو',
      'لوجوهات',
      'رسمه',
      'رسم',
      'رسوم',
      'رسومات',
      'رسمات',
      'لوحه',
      'لوحات',
      'ايقونه',
      'ايقونات',
      'بوستر',
      'بوسترات',
      'ملصق',
      'ملصقات',
      'تصميم',
      'تصاميم',
      'بورتريه',
      'سيلفي',
      'كاريكاتير',
      'كاريكاتور',
      'جرافيك',
      'انفوجرافيك',
      'انفوجراف',
      'اسكتش',
      'سكتش',
      'فوتو',
      'فوتوغرافيا',
      'لقطه',
      'لقطات',
      'كولاج',
      'رمزيات',
      'رمزيه',
      'افاتار',
      'ستيكر',
      'ستيكرات',
      'شكل',
      'اشكال',
      'مشهد',
      'مناظر',
      'منظر',
      'زخرفه',
      'زخارف',
      'خريطه ذهنيه',
      'مخطط',
      'مخططات',
      'ثيم',
      'ثيمات',
      'غلاف',
      'اغلفه',
      'كفر',
      'بروفايل',
      'ايموشن',
      'منشور',
      'بانر',
      'بانرات',
      'لافته',
      'كرت',
      'كروت',
      'بطاقه',
      'بطاقات',
    ],
    [
      'photo',
      'photos',
      'photograph',
      'photographs',
      'photography',
      'picture',
      'pictures',
      'pic',
      'pics',
      'pix',
      'image',
      'images',
      'img',
      'imagery',
      'wallpaper',
      'wallpapers',
      'logo',
      'logos',
      'icon',
      'icons',
      'drawing',
      'drawings',
      'sketch',
      'sketches',
      'illustration',
      'illustrations',
      'poster',
      'posters',
      'png',
      'jpg',
      'jpeg',
      'gif',
      'svg',
      'webp',
      'clipart',
      'clip-art',
      'vector',
      'vectors',
      'portrait',
      'portraits',
      'selfie',
      'artwork',
      'artworks',
      'painting',
      'paintings',
      'meme',
      'memes',
      'background',
      'backgrounds',
      'hd',
      '4k',
      'thumbnail',
      'thumbnails',
      'banner',
      'banners',
      'infographic',
      'infographics',
      'collage',
      'avatar',
      'avatars',
      'sticker',
      'stickers',
      'mockup',
      'mockups',
      'screenshot',
      'screenshots',
      'diagram',
      'diagrams',
      'figure',
      'figures',
      'caricature',
      'cartoon',
      'cartoons',
      'graphic',
      'graphics',
      'visual',
      'visuals',
      'render',
      'renders',
      'rendering',
      'snapshot',
      'photoshoot',
      'pinterest',
      'unsplash',
      'imagen',
      'imagenes',
      'imágenes',
      'fotos',
      'foto',
      'bilder',
      'bild',
      'immagini',
      'imagens',
      'görseller',
      'fotoğraf',
      'image search',
      'stock photo',
      'stock photos',
      'desktop wallpaper',
      'phone wallpaper',
      'cover photo',
      'profile picture',
    ],
  );
  const LESSON = expand(
    [
      'شرح',
      'شروحات',
      'درس',
      'دروس',
      'تعلم',
      'تعليم',
      'كيفيه',
      'طريقه',
      'خطوات',
      'دوره',
      'كورس',
      'كورسات',
      'محاضره',
      'محاضرات',
      'مراجعه',
      'مراجعات',
      'حل',
      'حلول',
      'تمارين',
      'تمرين',
      'مسائل',
      'مساله',
      'منهج',
      'مناهج',
      'نموذج',
      'نماذج',
      'امتحان',
      'امتحانات',
      'اختبار',
      'تلخيص',
      'ملخص',
      'مذكره',
      'مذكرات',
      'تحضير',
      'تدريب',
      'تدريبات',
      'توضيح',
      'تبسيط',
      'مبسط',
      'للمبتدئين',
      'الدرس',
      'وحده',
      'باب',
      'فصل',
    ],
    [
      'كيف',
      'ازاي',
      'إزاي',
      'ازى',
      'كيفاش',
      'شلون',
      'ليش',
      'ليه',
      'لماذا',
      'الصف',
      'ثانوي',
      'ثانويه',
      'اعدادي',
      'ابتدائي',
      'جامعه',
      'كليه',
      'بكالوريا',
      'توجيهي',
      'ترم',
      'تالته',
      'تانيه',
      'اولي',
      'الاول',
      'الثاني',
      'الثالث',
      'tutorial',
      'tutorials',
      'lesson',
      'lessons',
      'course',
      'courses',
      'how',
      'how to',
      'howto',
      'learn',
      'learning',
      'explained',
      'explain',
      'explanation',
      'lecture',
      'lectures',
      'walkthrough',
      'guide',
      'step by step',
      'class',
      'classes',
      'review',
      'revision',
      'exercise',
      'exercises',
      'solved',
      'solution',
      'solutions',
      'crash course',
      'masterclass',
      'beginners',
      'beginner',
      'basics',
      'introduction',
      'intro',
      'curriculum',
      'syllabus',
      'grade',
      'chapter',
      'unit',
      'exam',
      'teach',
      'teacher',
    ],
  );
  const VIDEO = expand(
    [
      'فيديو',
      'فيديوهات',
      'مقطع',
      'مقاطع',
      'يوتيوب',
      'حلقه',
      'حلقات',
      'وثائقي',
      'وثائقيات',
      'فيلم',
      'افلام',
      'مسلسل',
      'مسلسلات',
      'تريلر',
      'بث',
      'مشاهده',
    ],
    [
      'video',
      'videos',
      'youtube',
      'yt',
      'clip',
      'clips',
      'watch',
      'episode',
      'episodes',
      'documentary',
      'documentaries',
      'movie',
      'film',
      'trailer',
      'stream',
      'streaming',
      'vlog',
      'shorts',
      'reels',
      'tiktok',
      'animation',
      'footage',
      'timelapse',
    ],
  );
  const SOUND = expand(
    [
      'صوت',
      'اصوات',
      'صوتيات',
      'صوتي',
      'صوتيه',
      'سماعي',
      'بودكاست',
      'راديو',
      'اذاعه',
      'اذاعات',
      'تلاوه',
      'تلاوات',
      'ترتيل',
      'استماع',
      'سماع',
      'مسموع',
      'مسموعه',
      'تسجيل',
      'تسجيلات',
      'مؤثرات',
      'نغمه',
      'نغمات',
      'رنه',
      'رنات',
      'همسات',
      'ضوضاء بيضاء',
    ],
    [
      'sound',
      'sounds',
      'audio',
      'noise',
      'white noise',
      'asmr',
      'ambience',
      'ambient',
      'soundscape',
      'soundscapes',
      'podcast',
      'podcasts',
      'radio',
      'audiobook',
      'audiobooks',
      'listen',
      'listening',
      'recording',
      'recordings',
      'ringtone',
      'ringtones',
      'sfx',
      'sound effect',
      'sound effects',
      'rain sounds',
      'ocean sounds',
      'nature sounds',
      'sleep sounds',
      'relaxing sounds',
      'binaural',
      'lofi',
      'recitation',
      'nasheed',
      'spoken',
    ],
  );
  const NATURE = expand(
    [
      'مطر',
      'امطار',
      'بحر',
      'امواج',
      'موج',
      'غابه',
      'طيور',
      'عصافير',
      'رعد',
      'رياح',
      'ريح',
      'نار',
      'مدفاه',
      'شلال',
      'نهر',
      'جدول',
      'ليل',
      'صراصير',
      'ضفادع',
      'مروحه',
      'مكيف',
      'قطار',
      'مقهي',
    ],
    [
      'rain',
      'ocean',
      'sea',
      'waves',
      'forest',
      'birds',
      'thunder',
      'storm',
      'wind',
      'fire',
      'fireplace',
      'waterfall',
      'river',
      'stream',
      'night',
      'crickets',
      'frogs',
      'fan',
      'train',
      'cafe',
      'coffee shop',
      'campfire',
      'jungle',
      'snow',
      'creek',
      'beach',
    ],
  );

  const inDict = (dict, q) => {
    const ts = tokens(q);
    if (ts.some((t) => dict.has(t))) return true;
    const n = ' ' + ts.join(' ') + ' ';
    for (const w of dict) if (w.includes(' ') && n.includes(' ' + w + ' ')) return true;
    return false;
  };
  const wantsImages = (q) =>
    inDict(IMG, q) ||
    /صور(?:ه|ة)?\s?ل(?:ل)?\S|\bpic(?:ture)?s?\s+of\b|\bphotos?\s+of\b|\bimages?\s+of\b/iu.test(
      String(q || ''),
    );
  const wantsVideo = (q) => inDict(VIDEO, q);
  const wantsLesson = (q) => !wantsImages(q) && (inDict(VIDEO, q) || inDict(LESSON, q));
  const wantsSounds = (q) =>
    !wantsImages(q) &&
    !wantsVideo(q) &&
    (inDict(SOUND, q) ||
      (inDict(NATURE, q) &&
        /استرخا|تهدئ|نوم|هادئ|relax|calm|sleep|ambien|soothing|focus|study/iu.test(norm(q))));

  /* ---------- surah index ---------- */
  const SURAHS =
    `الفاتحة|Al-Fatihah|7|M;البقرة|Al-Baqarah|286|D;آل عمران|Aal-Imran|200|D;النساء|An-Nisa|176|D;المائدة|Al-Ma'idah|120|D;الأنعام|Al-An'am|165|M;الأعراف|Al-A'raf|206|M;الأنفال|Al-Anfal|75|D;التوبة|At-Tawbah|129|D;يونس|Yunus|109|M;هود|Hud|123|M;يوسف|Yusuf|111|M;الرعد|Ar-Ra'd|43|D;إبراهيم|Ibrahim|52|M;الحجر|Al-Hijr|99|M;النحل|An-Nahl|128|M;الإسراء|Al-Isra|111|M;الكهف|Al-Kahf|110|M;مريم|Maryam|98|M;طه|Ta-Ha|135|M;الأنبياء|Al-Anbiya|112|M;الحج|Al-Hajj|78|D;المؤمنون|Al-Mu'minun|118|M;النور|An-Nur|64|D;الفرقان|Al-Furqan|77|M;الشعراء|Ash-Shu'ara|227|M;النمل|An-Naml|93|M;القصص|Al-Qasas|88|M;العنكبوت|Al-Ankabut|69|M;الروم|Ar-Rum|60|M;لقمان|Luqman|34|M;السجدة|As-Sajdah|30|M;الأحزاب|Al-Ahzab|73|D;سبأ|Saba|54|M;فاطر|Fatir|45|M;يس|Ya-Sin|83|M;الصافات|As-Saffat|182|M;ص|Sad|88|M;الزمر|Az-Zumar|75|M;غافر|Ghafir|85|M;فصلت|Fussilat|54|M;الشورى|Ash-Shura|53|M;الزخرف|Az-Zukhruf|89|M;الدخان|Ad-Dukhan|59|M;الجاثية|Al-Jathiyah|37|M;الأحقاف|Al-Ahqaf|35|M;محمد|Muhammad|38|D;الفتح|Al-Fath|29|D;الحجرات|Al-Hujurat|18|D;ق|Qaf|45|M;الذاريات|Adh-Dhariyat|60|M;الطور|At-Tur|49|M;النجم|An-Najm|62|M;القمر|Al-Qamar|55|M;الرحمن|Ar-Rahman|78|D;الواقعة|Al-Waqi'ah|96|M;الحديد|Al-Hadid|29|D;المجادلة|Al-Mujadilah|22|D;الحشر|Al-Hashr|24|D;الممتحنة|Al-Mumtahanah|13|D;الصف|As-Saff|14|D;الجمعة|Al-Jumu'ah|11|D;المنافقون|Al-Munafiqun|11|D;التغابن|At-Taghabun|18|D;الطلاق|At-Talaq|12|D;التحريم|At-Tahrim|12|D;الملك|Al-Mulk|30|M;القلم|Al-Qalam|52|M;الحاقة|Al-Haqqah|52|M;المعارج|Al-Ma'arij|44|M;نوح|Nuh|28|M;الجن|Al-Jinn|28|M;المزمل|Al-Muzzammil|20|M;المدثر|Al-Muddaththir|56|M;القيامة|Al-Qiyamah|40|M;الإنسان|Al-Insan|31|D;المرسلات|Al-Mursalat|50|M;النبأ|An-Naba|40|M;النازعات|An-Nazi'at|46|M;عبس|Abasa|42|M;التكوير|At-Takwir|29|M;الانفطار|Al-Infitar|19|M;المطففين|Al-Mutaffifin|36|M;الانشقاق|Al-Inshiqaq|25|M;البروج|Al-Buruj|22|M;الطارق|At-Tariq|17|M;الأعلى|Al-A'la|19|M;الغاشية|Al-Ghashiyah|26|M;الفجر|Al-Fajr|30|M;البلد|Al-Balad|20|M;الشمس|Ash-Shams|15|M;الليل|Al-Layl|21|M;الضحى|Ad-Duha|11|M;الشرح|Ash-Sharh|8|M;التين|At-Tin|8|M;العلق|Al-Alaq|19|M;القدر|Al-Qadr|5|M;البينة|Al-Bayyinah|8|D;الزلزلة|Az-Zalzalah|8|D;العاديات|Al-Adiyat|11|M;القارعة|Al-Qari'ah|11|M;التكاثر|At-Takathur|8|M;العصر|Al-Asr|3|M;الهمزة|Al-Humazah|9|M;الفيل|Al-Fil|5|M;قريش|Quraysh|4|M;الماعون|Al-Ma'un|7|M;الكوثر|Al-Kawthar|3|M;الكافرون|Al-Kafirun|6|M;النصر|An-Nasr|3|D;المسد|Al-Masad|5|M;الإخلاص|Al-Ikhlas|4|M;الفلق|Al-Falaq|5|M;الناس|An-Nas|6|M`
      .split(';')
      .map((row, i) => {
        const [ar, en, n, t] = row.split('|');
        return { number: i + 1, ar, en, verses: Number(n), meccan: t === 'M' };
      });
  const ALIASES = {
    17: ['بني اسرائيل'],
    40: ['المؤمن'],
    41: ['حم السجده'],
    76: ['الدهر'],
    94: ['الانشراح'],
    111: ['اللهب', 'تبت'],
    9: ['براءه'],
    35: ['الملائكه'],
    47: ['القتال'],
    78: ['عم'],
    112: ['التوحيد'],
    36: ['ياسين'],
    20: ['طاها'],
    1: ['ام الكتاب', 'الحمد'],
    2: ['البقره'],
    18: ['الكهف'],
  };
  const cumulative = [0];
  for (const s of SURAHS) cumulative.push(cumulative[cumulative.length - 1] + s.verses);
  const globalAyah = (s, a) => cumulative[s - 1] + a;
  const byName = new Map();
  for (const s of SURAHS) {
    byName.set(norm(s.ar), s.number);
    byName.set(norm(s.en).replace(/[^a-z0-9 ]/g, ''), s.number);
    byName.set(norm(s.en).replace(/[^a-z0-9]/g, ''), s.number);
    for (const a of ALIASES[s.number] || []) byName.set(norm(a), s.number);
  }
  // Single words that are also ordinary vocabulary need a Quran context before they count as a surah name.
  const COMMON = new Set(
    [
      'النور',
      'الفتح',
      'النصر',
      'الحديد',
      'القمر',
      'الشمس',
      'الليل',
      'النجم',
      'الفجر',
      'البلد',
      'الملك',
      'محمد',
      'نوح',
      'يوسف',
      'مريم',
      'الناس',
      'الحج',
      'الروم',
      'القلم',
      'الطور',
      'العصر',
      'التين',
      'الصف',
      'الجمعه',
      'الطلاق',
      'الدخان',
      'الجن',
      'الرعد',
      'النحل',
      'النمل',
      'الانسان',
      'القدر',
      'القصص',
      'العلق',
      'سبا',
      'ص',
      'ق',
      'هود',
      'يونس',
      'ابراهيم',
      'لقمان',
      'الكهف',
      'الفيل',
      'قريش',
      'الحشر',
      'الشرح',
      'الحجر',
      'الزمر',
      'الفرقان',
      'الواقعه',
      'الحاقه',
      'الصافات',
      'الكوثر',
      'التوبه',
      'الانفال',
      'عبس',
    ].map(norm),
  );
  const quranContext = (q) =>
    /(?:سور[هة]|سورت|\bsurah?\b|\bsura\b|\bchapter\b|قران|القران|\bquran\b|\bkoran\b|اي[هة]|ايات|\bayah?\b|\bverse|المصحف|جزء|\bjuz\b|تفسير|\btafsir\b|تلاو[هة]|قراء[هة]|استماع|حفظ|مكي[هة]|مدني[هة])/u.test(
      norm(q),
    );
  function surahIn(q) {
    const n = norm(q),
      ts = n.split(' ');
    const ctx = quranContext(q);
    const m = n.match(
      /(?:سور[هة]|سورت|surah?|sura|chapter)\s+(?:ال)?([\p{L}\s]{1,14}?)(?=\s+(?:اي[هة]|ايات|رقم|verse|ayah?|\d)|$)/u,
    );
    if (m) {
      const key = m[1].trim();
      for (const [k, v] of byName)
        if (k === key || k === 'ال' + key || key === k.replace(/^ال/, '')) return v;
    }
    for (let w = 3; w >= 1; w--)
      for (let i = 0; i + w <= ts.length; i++) {
        const piece = ts.slice(i, i + w).join(' ');
        const hit =
          byName.get(piece) ?? byName.get(piece.replace(/^ال/, '')) ?? byName.get('ال' + piece);
        if (
          hit &&
          (ctx ||
            (!COMMON.has(piece) && w >= 2) ||
            (!COMMON.has(piece) &&
              /^(?:البقره|ال عمران|النساء|المائده|الانعام|الاعراف|الكهف|يس|الرحمن|الملك|الاخلاص|الفلق|الناس|الفاتحه)$/u.test(
                piece,
              )))
        )
          return hit;
      }
    return 0;
  }
  const NAMED = [
    [/اي[هة]\s*الكرسي|ayat\s*(?:al|ul)[\s-]*kursi/u, [[2, 255]]],
    [
      /المعوذات|المعوذتين|al[\s-]*mu'?awwi(?:dh|z)at/u,
      [
        [113, 1],
        [114, 1],
      ],
    ],
    [/اي[هة]\s*الدين/u, [[2, 282]]],
    [/اي[هة]\s*النور/u, [[24, 35]]],
    [/خواتيم\s*البقر[هة]|اخر\s*(?:ايتين\s*من\s*)?(?:سور[هة]\s*)?البقر[هة]/u, [[2, 285]]],
    [/اي[هة]\s*المباهل[هة]/u, [[3, 61]]],
    [/اي[هة]\s*التطهير/u, [[33, 33]]],
  ];
  function refsIn(q) {
    const n = norm(q),
      out = [];
    for (const [re, refs] of NAMED) if (re.test(n)) out.push(...refs);
    const m = n.match(/(?:^|[^\d])(\d{1,3})\s*[:：]\s*(\d{1,3})(?:$|[^\d])/);
    if (m && +m[1] >= 1 && +m[1] <= 114 && +m[2] >= 1 && +m[2] <= SURAHS[+m[1] - 1].verses)
      out.push([+m[1], +m[2]]);
    const s = surahIn(q);
    if (s) {
      const v =
        n.match(/(?:اي[هة]|الاي[هة]|ayah?|verse|رقم)\s*(?:رقم\s*)?(\d{1,3})/u) ||
        n.match(
          new RegExp(
            '(?:' +
              norm(SURAHS[s - 1].ar).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
              ')\\s+(\\d{1,3})(?:\\s|$)',
            'u',
          ),
        );
      if (v && +v[1] >= 1 && +v[1] <= SURAHS[s - 1].verses) out.push([s, +v[1]]);
    }
    const seen = new Set();
    return out.filter((r) => !seen.has(r.join(':')) && seen.add(r.join(':')));
  }

  /* ---------- Islamic detection and the six-section classifier ---------- */
  const STRONG =
    /(?:رياض الصالحين|بلوغ المرام|زاد المعاد|فتح الباري|احياء علوم الدين|الموطا|مسند احمد|الادب المفرد|مشكا[هة] المصابيح|الشمائل المحمدي[هة]|ابن كثير|الطبري|القرطبي|السعدي|البغوي|الجلالين|ابن تيمي[هة]|ابن القيم|ابن باز|ابن عثيمين|الالباني|النووي|ابن حجر|الغزالي|الشافعي|ابو حنيف[هة]|ابن حنبل|الشعراوي|الفوزان|العدوي|ابن رجب|الذهبي|ابن الجوزي|الشوكاني|الطحاوي[هة]|الواسطي[هة]|is it permissible|is it allowed|is it haram|is it halal|\bpermissible\b|\bfasting\b|قران|القران|مصحف|المصحف|سور[هة]|ايات|حديث|احاديث|الحديث|قال رسول الله|قال النبي|صلي الله عليه وسلم|عليه الصلاه والسلام|رواه|البخاري|مسلم|الترمذي|ابو داود|ابي داود|النسائي|ابن ماجه|سنن|صحيح البخاري|صحيح مسلم|الاربعين|النوويه|فتوي|فتاوي|ما حكم|هل يجوز|يجوز|حرام|حلال|مكروه|مستحب|كفار[هة]|تفسير|اذكار|الاذكار|ذكر الله|دعاء|ادعيه|الدعاء|رقي[هة]|استغفار|تسبيح|حصن المسلم|سيد الاستغفار|اي[هة] الكرسي|المعوذات|عقيد[هة]|فقه|الفقه|اصول الفقه|سير[هة]|السير[هة] النبوي[هة]|الصحاب[هة]|صحابي|الخلفاء|زكا[هة]|الزكا[هة]|صيام|الصيام|صوم|رمضان|الحج|عمر[هة]|العمر[هة]|وضوء|الوضوء|طهار[هة]|الصلا[هة]|صلا[هة]|مسجد|خطب[هة]|الجمع[هة]|تجويد|قار[ئي]|تلاو[هة]|جزء عم|التوحيد|الشريع[هة]|شرعي|الاسلام|اسلامي|اسلاميه|النبي|الرسول|رسول الله|هل يجوز|ما حكم|ايه الكرسي|المكتبه الاسلاميه|كتب اسلاميه|شرح حديث|\bhadith\b|\bhadeeth\b|\bquran\b|\bkoran\b|\bqur'?an\b|\bsurah?\b|\bayah?\b|\btafsir\b|\btafseer\b|\bfatwa\b|\bfatawa\b|\bhalal\b|\bharam\b|\bdua\b|\bduas\b|\badhkar\b|\bazkar\b|\bdhikr\b|\bzikr\b|\bseerah\b|\bsirah\b|\bfiqh\b|\baqeedah\b|\baqidah\b|\bislam\b|\bislamic\b|\bmuslim\b|\bprophet muhammad\b|\bsunnah\b|\bruqyah\b|\bramadan\b|\bzakat\b|\bzakah\b|\bhajj\b|\bumrah\b|\bwudu\b|\bsalah\b|\bsalat\b|\bbukhari\b|\bsahih\b|\bnawawi\b|\btirmidhi\b|\bmasjid\b|\bmosque\b|\bimam\b|\bsheikh\b|\bshaykh\b|\bmufti\b|\b(?:morning|evening|night|bedtime|sleep|travel) (?:remembrances?|supplications?|duas?|adhkar|azkar)\b|\bsupplications? (?:for|before|after|when|upon|of)\b|\bistighfar\b|\bsalawat\b|\btasbih\b|\bhisn al.?muslim\b|\bayat al.?kursi\b)/u;
  const WEAK =
    /(?:حكم|سن[هة]|صحيح|حسن|ضعيف|الله|توب[هة]|ايمان|الايمان|جنه|الجنه|نار|جهنم|الاخره|القيامه|الموت|القبر|الملائكه|الشيطان|ابليس|الانبياء|موسي|عيسي|ابراهيم|يوسف|نوح|مريم|العلماء|الشيخ|شيخ|الامام|امام|خطيب|مفتي|\bgod\b|\ballah\b|\bfaith\b|\bparadise\b|\bhell\b|\bangels\b|\bscholar\b)/u;
  function islamicScore(q) {
    const n = ' ' + norm(q) + ' ';
    let score = 0;
    const strong = n.match(new RegExp(STRONG.source, 'gu')) || [];
    score += strong.length * 2;
    const weak = n.match(new RegExp(WEAK.source, 'gu')) || [];
    score += Math.min(2, weak.length);
    if (surahIn(q) && quranContext(q)) score += 2;
    const refs = refsIn(q),
      bare = /^\d{1,3}\s*[:：]\s*\d{1,3}$/.test(norm(q));
    if (refs.length && (surahIn(q) || NAMED.some(([re]) => re.test(n)) || bare)) score += 3;
    else if (refs.length) score += 1;
    return { score, strong: strong.length + (refs.length && (surahIn(q) || bare) ? 1 : 0) };
  }
  const isIslamic = (q) => {
    const s = islamicScore(q);
    return s.strong > 0 || s.score >= 3;
  };

  const FIQH =
    /(?:ما حكم|حكم|هل يجوز|يجوز|لا يجوز|حرام|حلال|مكروه|واجب|فرض|مستحب|سن[هة] مؤكد[هة]|كفار[هة]|فتوي|فتاوي|افتوني|افتونا|يحرم|يحل|مباح|شروط|اركان|نواقض|مبطلات|فدي[هة]|قضاء|زكا[هة]|الزكا[هة]|نصاب|ميراث|مواريث|طلاق|خلع|عده|نفق[هة]|ربا|قرض|تقسيط|بيع|شراء|تجار[هة]|اسهم|تامين|معامل[هة]|معاملات|نكاح|زواج|مهر|رضاع|حضان[هة]|صيام|صوم|افطار|قيء|وضوء|غسل|تيمم|جناب[هة]|حيض|نفاس|مسح|خفين|جمع الصلا[هة]|قصر الصلا[هة]|سجود السهو|صلاه الجمع[هة]|العيد|اضحي[هة]|عقيق[هة]|نذر|يمين|حلف|لباس|حجاب|نقاب|لحي[هة]|موسيقي|اغاني|تصوير|تدخين|\bfatwa\b|\bruling\b|\bpermissible\b|\bhalal\b|\bharam\b|\bmakruh\b|\bwajib\b|\bis it allowed\b|\bcan a muslim\b|\bzakat\b|\bzakah\b|\bfasting\b|\bwudu\b|\bghusl\b|\bdivorce\b|\binheritance\b|\briba\b|\binterest\b)/u;
  const TAFSIR =
    /(?:تفسير|فسر|معني اي[هة]|معني قوله تعالي|معني قوله|تدبر|تاويل|اسباب النزول|سبب نزول|مقاصد السور[هة]|شرح اي[هة]|\btafsir\b|\btafseer\b|\bexegesis\b|\bmeaning of (?:the )?(?:verse|ayah|surah)\b|\binterpretation of\b|\basbab\b)/u;
  const ADHKAR =
    /(?:اذكار|الاذكار|ذكر|اذكر|دعاء|ادعي[هة]|الادعي[هة]|رقي[هة]|استغفار|تسبيح|تحميد|تهليل|تكبير|حوقل[هة]|حصن المسلم|سيد الاستغفار|اي[هة] الكرسي|المعوذات|الصلا[هة] علي النبي|اللهم|سبحان الله|الحمد لله|لا اله الا الله|الله اكبر|ورد|اوراد|\badhkar\b|\bazkar\b|\bdhikr\b|\bzikr\b|\bdua\b|\bduas\b|\bsupplication|\bruqyah\b|\bistighfar\b|\btasbih\b|\bmorning remembrance\b|\bevening remembrance\b|\bhisn\b|\bremembrances?\b|\bsupplications?\b|\binvocations?\b|\bistighfar\b|\bsalawat\b|\btasbih\b|\bduaa\b|\bathkar\b)/u;
  const HADITH =
    /(?:حديث|احاديث|الحديث|قال رسول الله|قال النبي|صلي الله عليه وسلم|عليه الصلاه والسلام|رواه|البخاري|مسلم|الترمذي|ابو داود|ابي داود|النسائي|ابن ماجه|مالك|الموطا|مسند احمد|الدارمي|سنن|صحيح|حسن|ضعيف|موضوع|متفق عليه|الاربعين|النوويه|رياض الصالحين|بلوغ المرام|الادب المفرد|مشكا[هة] المصابيح|الشمائل|السن[هة] النبوي[هة]|السير[هة]|درج[هة] الحديث|تخريج|شرح حديث|راوي|الراوي|الصحاب[هة]|صحابي|\bhadith\b|\bhadeeth\b|\bahadith\b|\bnarrated\b|\bsahih\b|\bbukhari\b|\bmuslim\b|\btirmidhi\b|\babu dawud\b|\bnasai\b|\bibn majah\b|\bnawawi\b|\bsunan\b|\bsunnah\b|\bseerah\b|\bsirah\b|\bisnad\b|\bgrade of\b)/u;
  const BOOKS =
    /(?:رياض الصالحين|بلوغ المرام|زاد المعاد|فتح الباري|احياء علوم الدين|الموطا|مسند احمد|الادب المفرد|مشكا[هة] المصابيح|الشمائل المحمدي[هة]|تفسير ابن كثير|تفسير الطبري|تفسير القرطبي|تفسير السعدي|تفسير البغوي|الجلالين|العقيد[هة] الواسطي[هة]|العقيد[هة] الطحاوي[هة]|المغني|المجموع|الام|بداي[هة] المجتهد|الروض[هة] الندي[هة]|فقه السن[هة]|نيل الاوطار|سبل السلام|صحيح الجامع|السلسل[هة] الصحيح[هة]|الرحيق المختوم|سير[هة] ابن هشام|البداي[هة] والنهاي[هة]|الاذكار للنووي|مدارج السالكين|الفوائد|الداء والدواء)/u;
  const LIBRARY =
    /(?:كتاب|كتب|مؤلف|مؤلفات|تحميل|pdf|مكتب[هة]|مخطوط|مخطوطات|تصفح|اقرا|قراء[هة] كتاب|شرح كتاب|متن|متون|منظوم[هة]|رسال[هة]|مجلد|مجلدات|الشامل[هة]|شاملة|تراث|التراث|وقفيه|الوقفي[هة]|\bbook\b|\bbooks\b|\blibrary\b|\bmanuscript|\bauthor\b|\bdownload\b|\bread online\b|\bturath\b|\bshamela\b)/u;
  const QURAN =
    /(?:قران|القران|مصحف|المصحف|سور[هة]|سورت|ايات|اي[هة]|الاي[هة]|جزء|احزاب|حزب|ربع|تلاو[هة]|ترتيل|تجويد|قار[ئي]|قراء|القراء|روا[يئ][هة]|حفص|ورش|قالون|الدوري|شعب[هة]|خلف|حفظ القران|ختم[هة]|مقرا|\bquran\b|\bkoran\b|\bqur'?an\b|\bsurah?\b|\bsura\b|\bayah?\b|\bayat\b|\bverse\b|\bverses\b|\bjuz\b|\bmushaf\b|\brecit|\breciter\b|\bqari\b|\briwayah?\b|\bhafs\b|\bwarsh\b|\btajweed\b|\bmemoriz)/u;
  function sections(q) {
    const n = ' ' + norm(q) + ' ';
    const refs = refsIn(q),
      surah = surahIn(q);
    const out = new Set();
    if (FIQH.test(n)) out.add('fiqh');
    if (TAFSIR.test(n)) {
      out.add('tafsir');
      if (refs.length || surah) out.add('quran');
    }
    if (ADHKAR.test(n)) {
      out.add('adhkar');
      if (/اي[هة] الكرسي|المعوذات|ayat.?kursi|mu'?awwi/u.test(n)) out.add('quran');
    }
    if (HADITH.test(n) && !/حديث (?:عن|نبوي)?\s*(?:الصلا[هة] علي)/u.test(n)) out.add('hadith');
    if (LIBRARY.test(n) || BOOKS.test(n)) out.add('library');
    if (QURAN.test(n) || refs.length || (surah && quranContext(q))) out.add('quran');
    // A bare "حكم" inside a hadith/tafsir request is the ruling of that text, not a fatwa request.
    if (
      out.has('fiqh') &&
      (out.has('hadith') || out.has('tafsir')) &&
      !/ما حكم|هل يجوز|فتوي|فتاوي|يجوز|حرام|حلال|\bfatwa\b|\bpermissible\b/u.test(n)
    )
      out.delete('fiqh');
    // Explicit fatwa phrasing wins over an incidental Quran word.
    if (
      /ما حكم|هل يجوز|فتوي|فتاوي|\bfatwa\b|\bis it (?:permissible|allowed|haram|halal)\b/u.test(n)
    ) {
      out.delete('library');
      if (!refs.length) out.delete('quran');
    }
    const order = ['quran', 'hadith', 'tafsir', 'fiqh', 'adhkar', 'library'];
    const list = order.filter((k) => out.has(k));
    const first =
      /ما حكم|هل يجوز|فتوي|فتاوي|\bfatwa\b/u.test(n) && list.includes('fiqh')
        ? 'fiqh'
        : TAFSIR.test(n) && list.includes('tafsir')
          ? 'tafsir'
          : ADHKAR.test(n) && list.includes('adhkar') && !/حديث|hadith/u.test(n)
            ? 'adhkar'
            : '';
    if (first) {
      list.splice(list.indexOf(first), 1);
      list.unshift(first);
    }
    return list;
  }
  function classify(q) {
    const islamic = isIslamic(q);
    const media = wantsImages(q)
      ? 'image'
      : wantsVideo(q)
        ? 'video'
        : wantsSounds(q)
          ? 'audio'
          : '';
    if (islamic) {
      const secs = sections(q),
        refs = refsIn(q),
        surah = surahIn(q);
      // «صورة آية الكرسي» stays Quran and «فيديو تفسير سورة البقرة» stays Tafsir: a media word only
      // wins when no Islamic section, ayah reference or surah was recognised in the query.
      if ((media !== 'image' && media !== 'video') || secs.length || refs.length || surah)
        return {
          islamic: true,
          route: 'islam',
          sections: secs,
          primary: secs[0] || '',
          refs,
          surah,
          media,
        };
    }
    if (wantsImages(q)) return { islamic: false, route: 'images', sections: [], media };
    if (wantsVideo(q)) return { islamic: false, route: 'videos', sections: [], media };
    return { islamic: false, route: 'web', sections: [], media };
  }
  // True when the user asked for an image of a specific ayah/surah: the Islamic card shows the real ayah image,
  // so the generic image strip (web image results) is not drawn for that query.
  const ayahImage = (q) => {
    const c = classify(q);
    return !!(c.islamic && c.media === 'image' && ((c.refs || []).length || c.surah));
  };

  /* ---------- questions ---------- */
  const QWORDS =
    /^(?:ما|ماذا|ماهو|ماهي|ما هو|ما هي|لماذا|كيف|كيفيه|متي|اين|هل|من هو|من هي|من هم|كم|ايه|ايش|وش|شو|ليه|ليش|ازاي|إزاي|امتي|فين|مين|هو|هي|what|why|how|when|where|who|which|whom|whose|is|are|can|could|does|do|did|should|would|will|was|were)(?=\s|$)/u;
  const isQuestion = (q) => /[؟?]\s*$/.test(String(q || '').trim()) || QWORDS.test(norm(q));

  return {
    norm,
    tokens,
    hasAr,
    wantsImages,
    wantsVideo,
    wantsLesson,
    wantsSounds,
    isIslamic,
    islamicScore,
    sections,
    classify,
    ayahImage,
    isQuestion,
    SURAHS,
    surahIn,
    refsIn,
    globalAyah,
    quranContext,
    dictSize: () => IMG.size + LESSON.size + VIDEO.size + SOUND.size + NATURE.size,
    imageDictSize: () => IMG.size,
  };
})();

/* ============================================================================
 * [SECTION D] CORE ISLAMIC SEARCH (Islam11)
 * A search engine inside Core for six sections — Quran, Sunnah & Hadith,
 * Tafsir, Fiqh & Fatwa, Adhkar & Duas, Islamic Library — reachable from the
 * home app, the Categories page, and the All page (Islamic card). Public,
 * keyless sources only (see the appendix numbers in comments). Nothing here is
 * generated by a model: every verse, hadith, grade, dhikr, book or quote is
 * displayed verbatim from its source with the source name and the original
 * link; whatever a source does not provide is shown as "غير متوفر".
 * ============================================================================ */
const Islam11 = (() => {
  'use strict';
  const root = $('#is11');
  const E = esc;
  const L = L11;
  const AR = () => lang === 'ar';
  const IN = Intent11,
    norm = IN.norm,
    SURAHS = IN.SURAHS;
  const hasAr = (s) => /[؀-ۿ]/u.test(String(s || ''));
  const mdr = (() => {
    try {
      return window.markdownit
        ? window.markdownit({ html: false, breaks: true, linkify: false })
        : null;
    } catch {
      return null;
    }
  })();
  const render = (t) => (mdr ? mdr.render(String(t || '')) : '<p>' + esc(String(t || '')) + '</p>');
  const sleep = (ms, signal) =>
    new Promise((res, rej) => {
      if (signal?.aborted) return rej(new DOMException('Aborted', 'AbortError'));
      const t = setTimeout(() => {
        signal?.removeEventListener('abort', f);
        res();
      }, ms);
      const f = () => {
        clearTimeout(t);
        rej(new DOMException('Aborted', 'AbortError'));
      };
      signal?.addEventListener('abort', f, { once: true });
    });

  /* ---------- sources (appendix ids) ---------- */
  const S1 = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/',
    S1RAW = 'https://raw.githubusercontent.com/fawazahmed0/quran-api/1/';
  const S2 = 'https://api.alquran.cloud/v1/',
    S3 = 'https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/chapters/en/',
    S4 = 'https://quranapi.pages.dev/api/tafsir/';
  const S5 = 'https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/',
    S6 = 'https://www.mp3quran.net/api/v3/',
    S7 = 'https://cdn.islamic.network/quran/',
    S8 = 'https://everyayah.com/data/',
    QE = 'https://quranenc.com/api/v1/';
  const H1 = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/',
    H1RAW = 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/',
    H2 = 'https://cdn.jsdelivr.net/gh/AhmedBaset/hadith-json@v1.2.0/db/',
    H2RAW = 'https://raw.githubusercontent.com/AhmedBaset/hadith-json/v1.2.0/db/',
    H10 = 'https://hadeethenc.com/api/v1/';
  const T1 = 'https://cdn.jsdelivr.net/gh/rn0x/Adhkar-json@main/',
    T1RAW = 'https://raw.githubusercontent.com/rn0x/Adhkar-json/main/',
    T2 = 'https://cdn.jsdelivr.net/gh/rn0x/hisn_almuslim_json@main/hisn_almuslim.json',
    T2RAW = 'https://raw.githubusercontent.com/rn0x/hisn_almuslim_json/main/hisn_almuslim.json';
  const A1 = 'https://api.turath.io/',
    HF = 'https://datasets-server.huggingface.co/';
  const SRC = {
    S1: ['fawazahmed0/quran-api', 'https://github.com/fawazahmed0/quran-api'],
    S2: ['AlQuran Cloud', 'https://alquran.cloud/api'],
    S3: ['quran-json', 'https://github.com/risan/quran-json'],
    S4: ['quranapi.pages.dev', 'https://quranapi.pages.dev/'],
    S5: ['spa5k/tafsir_api', 'https://github.com/spa5k/tafsir_api'],
    S6: ['MP3Quran', 'https://www.mp3quran.net/'],
    S7: ['Islamic Network CDN', 'https://alquran.cloud/cdn'],
    S8: ['EveryAyah', 'https://everyayah.com/'],
    QE: ['QuranEnc.com', 'https://quranenc.com/'],
    H1: ['fawazahmed0/hadith-api', 'https://github.com/fawazahmed0/hadith-api'],
    H2: ['AhmedBaset/hadith-json', 'https://github.com/AhmedBaset/hadith-json'],
    H10: ['HadeethEnc.com', 'https://hadeethenc.com/'],
    T1: ['rn0x/Adhkar-json · قراءة حمد الدريهم', 'https://github.com/rn0x/Adhkar-json'],
    T2: ['rn0x/hisn_almuslim_json', 'https://github.com/rn0x/hisn_almuslim_json'],
    A1: ['Turath.io', 'https://app.turath.io/'],
    A2: ['Waqfeya · HuggingFace', 'https://huggingface.co/datasets/ieasybooks-org/waqfeya-library'],
    A3: [
      'Shamela text · HuggingFace',
      'https://huggingface.co/datasets/MoMonir/shamela_books_text_full',
    ],
  };

  /* ---------- network layer: cache + inflight dedupe + per-host spacing + 429 cooldown ---------- */
  const mem = new Map(),
    hostNext = new Map(),
    cool = new Map();
  async function getJSON(
    u,
    signal,
    { ttl = 600000, ms = 12000, allow404 = false, gap = 350, viaProxy = false, text = false } = {},
  ) {
    const hit = mem.get(u);
    if (hit && hit.exp > Date.now()) return hit.val;
    if (hit?.promise) return hit.promise;
    const host = new URL(u).hostname;
    const p = (async () => {
      if ((cool.get(host) || 0) > Date.now()) throw Error('cooldown');
      const next = hostNext.get(host) || 0,
        now = Date.now();
      if (next > now) await sleep(next - now, signal);
      hostNext.set(host, Date.now() + gap);
      if (viaProxy) {
        const txt = await ProxyPool11.raceText(u, {
          count: 5,
          signal,
          ms,
          validate: (t) => /^\s*[\[{]/.test(t),
        });
        return JSON.parse(txt);
      }
      if (
        typeof CORE_SERVICE_ADAPTERS !== 'undefined' &&
        CORE_SERVICE_ADAPTERS.islamic &&
        !allow404
      ) {
        const routed = await CORE_SERVICE_ADAPTERS.islamic.fetchDirect({
          url: u,
          signal,
          ttl,
          ms,
          text,
          locale: typeof lang !== 'undefined' ? lang : 'ar',
        });
        if (routed.ok) return routed.data;
        if (routed.cancelled) throw new DOMException('Aborted', 'AbortError');
        if (routed.status === 429) {
          cool.set(host, Date.now() + 30000);
          throw Error('HTTP 429');
        }
        throw Error(routed.error || 'HTTP ' + (routed.status || 503));
      }
      const c = new AbortController(),
        onAbort = () => c.abort(),
        tm = setTimeout(onAbort, ms);
      signal?.addEventListener('abort', onAbort, { once: true });
      try {
        const r = await fetch(u, {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal: c.signal,
        });
        if (r.status === 429) {
          const ra = Number(r.headers.get('retry-after')) || 30;
          cool.set(host, Date.now() + ra * 1000);
          throw Error('HTTP 429');
        }
        if (r.status === 404 && allow404) return null;
        if (!r.ok) throw Error('HTTP ' + r.status);
        const body = (await r.text()).replace(/^﻿/, '');
        return text ? body : JSON.parse(body);
      } finally {
        clearTimeout(tm);
        signal?.removeEventListener('abort', onAbort);
      }
    })();
    mem.set(u, { promise: p, exp: 0 });
    try {
      const val = await p;
      mem.set(u, { val, exp: Date.now() + ttl });
      return val;
    } catch (e) {
      mem.delete(u);
      throw e;
    }
  }
  // Try the pinned CDN copy first, then the GitHub raw mirror of the same pinned file. An aborted request is never retried on a mirror.
  async function getJSONAny(urls, signal, opts = {}) {
    let err = null;
    for (const u of urls) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      try {
        return await getJSON(u, signal, opts);
      } catch (e) {
        err = e;
        if (e?.name === 'AbortError') throw e;
      }
    }
    throw err || Error('no source');
  }
  const debounce = (fn, ms = 400) => {
    let t = 0;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  };

  /* ---------- sections ---------- */
  const CATS = [
    {
      id: 'quran',
      ar: 'القرآن الكريم',
      en: 'Holy Quran',
      src: 'AlQuran Cloud · fawazahmed0 · MP3Quran',
      ph: [
        'ابحث عن كلمة أو جزء آية، أو اكتب السورة والآية (البقرة ٢٥٥ أو ٢:٢٥٥)',
        'Search a word or part of an ayah, or enter surah:ayah (2:255)',
      ],
    },
    {
      id: 'hadith',
      ar: 'السنة النبوية والحديث',
      en: 'Hadith & Sunnah',
      src: 'hadith-json · hadith-api · HadeethEnc',
      ph: [
        'ابحث بنص الحديث أو جزء منه أو بالمعنى…',
        'Search by the hadith text, a fragment, or the meaning…',
      ],
    },
    {
      id: 'tafsir',
      ar: 'التفسير',
      en: 'Tafsir',
      src: 'spa5k/tafsir_api · AlQuran Cloud',
      ph: [
        'اكتب السورة والآية (البقرة ٢٥٥) أو كلمة للبحث في التفسير الميسر',
        'Enter surah and ayah (2:255) or a word to search the tafsir',
      ],
    },
    {
      id: 'fiqh',
      ar: 'الفقه والفتاوى',
      en: 'Fiqh & Fatwas',
      src: 'مواقع الفتوى الرسمية',
      ph: ['اكتب مسألتك أو سؤالك الفقهي…', 'Enter your fiqh question…'],
    },
    {
      id: 'adhkar',
      ar: 'الأذكار والأدعية',
      en: 'Adhkar & Duas',
      src: 'حصن المسلم · Adhkar-json',
      ph: ['ابحث في الأذكار والأدعية…', 'Search adhkar and duas…'],
    },
    {
      id: 'library',
      ar: 'المكتبة الإسلامية',
      en: 'Islamic Library',
      src: 'Turath · الوقفية · الشاملة · Internet Archive',
      ph: [
        'ابحث عن كتاب أو مؤلف أو موضوع أو نص…',
        'Search a book, an author, a topic or a passage…',
      ],
    },
  ];
  const byCat = (id) => CATS.find((c) => c.id === id);
  const QUICK = [
    ['quran', 'القرآن', 'Quran', 'book'],
    ['hadith', 'الحديث', 'Hadith', 'scroll'],
    ['tafsir', 'التفسير', 'Tafsir', 'lamp'],
    ['fiqh', 'الفتاوى', 'Fatwa', 'scale'],
    ['adhkar', 'الأذكار', 'Adhkar', 'beads'],
    ['library', 'المكتبة', 'Library', 'shelf'],
  ];

  const I = (k) => Glyph11.svg(k, 'book');
  const appName = () => (T[lang] || T.en).islamic || 'Islamic Search';
  const appsBtn = () =>
    `<button type="button" class="im-btn im-apps" data-imapps>${I('grid')}<span>${E(X11('Apps'))}</span></button>`;
  const micBtn = () =>
    `<button type="button" data-is-mic title="${E(X11('Voice search'))}" aria-label="${E(X11('Voice search'))}">${I('mic')}</button>`;
  const searchBtn = () =>
    `<button type="submit" title="${E(X11('Search'))}" aria-label="${E(X11('Search'))}">${I('search')}</button>`;
  const resultBar = () =>
    `<div class="im-resultbar im-wrap"><a class="im-resultbrand" href="${E(href('', ''))}" dir="ltr"><i></i>Core <em>Islamic</em></a><div><a class="im-btn vd-backbtn" href="${E(href('', ''))}">${I('back')}<span>${E(X11('Back'))}</span></a>${Image11.langField()}${appsBtn()}</div></div>`;
  const arabicDigits = (n) => (AR() ? String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n));
  const latinDigits = (s) =>
    String(s ?? '')
      .replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))
      .replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
  const stripBOM = (s) => String(s || '').replace(/﻿/g, '');
  const wait = (msg) =>
    `<div class="is-wait" role="status"><i></i><span>${E(msg || L('جارٍ التحميل…', 'Loading…'))}</span></div>`;
  const empty = (msg) => `<p class="is-empty">${E(msg || L('لا توجد نتائج.', 'No results.'))}</p>`;
  const failed = (msg) =>
    `<p class="is-empty">${E(msg || L('تعذّر الوصول إلى المصدر. أعد المحاولة لاحقًا.', 'The source is unavailable right now. Try again later.'))}</p>`;
  const NA = () => `<span class="is-na">${E(L('غير متوفر', 'Not available'))}</span>`;
  const notice = () =>
    `<p class="is-notice">${I('warn')}<span>${E(L('تأكد من المصادر، فهذا أمر ديني. كل نص معروض هنا منقول من مصدره كما هو، وما لم يوفره المصدر يُعرض «غير متوفر».', 'Verify with the sources; this is religious content. Every text here is reproduced from its source as is, and anything the source does not provide is shown as "Not available".'))}</span></p>`;
  const sources = (keys) =>
    `<div class="is-sources"><b>${E(L('المصادر', 'Sources'))}</b>${keys.map((k) => (SRC[k] ? `<a href="${E(SRC[k][1])}" target="_blank" rel="noopener noreferrer" dir="ltr">${E(SRC[k][0])}</a>` : '')).join('')}</div>`;
  const hostOf = (u) => {
    try {
      return new URL(u).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  };
  const plain = (s) =>
    String(s || '')
      .replace(/<[^>]{0,400}>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  /* ---------- routing ---------- */
  function href(q = '', cat = '', extra = {}) {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    p.set('tab', 'islam');
    if (cat && byCat(cat)) p.set('icat', cat);
    for (const [k, v] of Object.entries(extra))
      if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
    return '#/search?' + p;
  }
  function search(q, cat = state?.cat || '') {
    q = String(q || '')
      .trim()
      .slice(0, 4000);
    if (!q) return;
    setRecent([q, ...getRecent().filter((v) => v !== q)]);
    const h = href(q, cat);
    if (CoreRoute.hash === h) window.scrollTo({ top: 0 });
    else CoreRoute.hash = h;
  }
  const researcher = () => store.get('core:islam:researcher', '') === '1';

  let state = null;
  const savedDocs = new Map();
  function getDoc(key) {
    if (!savedDocs.has(key)) {
      if (savedDocs.size >= 10) savedDocs.delete(savedDocs.keys().next().value);
      savedDocs.set(key, { y: 0, idx: 0 });
    }
    return savedDocs.get(key);
  }
  function snapshot() {
    if (state) state.doc.y = scrollY;
  }
  function leave() {
    if (!state) return;
    state.ctl.abort();
    stopAudio();
    state = null;
    root.hidden = true;
    root.replaceChildren();
    document.body.classList.remove('is-on', 'im-first');
    root.classList.remove('im-home');
  }
  const alive = (c) => c === state && !c.ctl.signal.aborted;
  const body = () => root.querySelector('#is-body');

  /* ---------- audio mini player ---------- */
  let audioEl = null;
  function stopAudio() {
    if (audioEl) {
      audioEl.pause();
      audioEl.remove();
      audioEl = null;
    }
    root.querySelector('.is-player')?.remove();
  }
  function play(src, title, via, fallbacks = []) {
    stopAudio();
    const bar = document.createElement('div');
    bar.className = 'is-player';
    bar.innerHTML = `<div class="is-playerhead"><span class="is-playertitle" dir="auto"><b>${E(title || '')}</b><small dir="ltr">${E(via || '')}</small></span><button type="button" class="im-ic" data-is-act="stop" aria-label="${E(L('إيقاف', 'Stop'))}">×</button></div>`;
    audioEl = document.createElement('audio');
    audioEl.controls = true;
    audioEl.autoplay = true;
    audioEl.preload = 'metadata';
    const list = [src, ...fallbacks].filter(Boolean);
    let i = 0;
    audioEl.onerror = () => {
      if (++i < list.length) {
        audioEl.src = list[i];
        audioEl.play().catch(() => {});
      } else
        bar.insertAdjacentHTML(
          'beforeend',
          `<p class="is-empty">${E(L('تعذّر تشغيل هذا الملف الصوتي من المصدر.', 'This audio file could not be played from the source.'))}</p>`,
        );
    };
    audioEl.src = list[0];
    bar.append(audioEl);
    root.querySelector('.is-page, .im-landing')?.prepend(bar);
    audioEl.play().catch(() => {});
  }

  /* ---------- shared page frame ---------- */
  function topTools(cat) {
    return `<div class="is-tools"><button type="button" class="im-btn is-toggle" data-is-act="researcher" aria-pressed="${researcher()}">${I('toggle')}<span>${E(L('وضع الباحث الشرعي', 'Researcher mode'))}</span><i>${E(researcher() ? L('مفعّل', 'On') : L('متوقف', 'Off'))}</i></button><a class="im-btn" href="#/search?tab=categories">${I('cats')}<span>${E(L('التصنيفات', 'Categories'))}</span></a></div>`;
  }
  function frame(cat, q, inner) {
    const c = byCat(cat);
    return `<div class="im-results is-page">
      ${resultBar()}
      <div class="im-wrap">
        <div class="im-queryline"><h1>${E(L(c.ar, c.en))}</h1><bdi lang="${AR() ? 'en' : 'ar'}" dir="${AR() ? 'ltr' : 'rtl'}">${E(L(c.en, c.ar))}</bdi>${q ? `<bdi>${E(q)}</bdi>` : ''}<span class="vd-via-pill" dir="ltr">${E(c.src)}</span></div>
        <div class="im-scopes">${CATS.map((ct) => `<a href="${E(href(q, ct.id))}" ${ct.id === cat ? 'aria-current="page"' : ''}>${E(L(ct.ar, ct.en))}</a>`).join('')}</div>
        <form class="im-search is-sectionsearch" data-is-form="${c.id}" role="search" autocomplete="off">${searchBtn()}<input type="search" name="q" dir="auto" maxlength="400" value="${E(q)}" placeholder="${E(L(...c.ph))}" aria-label="${E(L(...c.ph))}" enterkeyhint="search">${micBtn()}</form>
        ${topTools(cat)}
        <div class="is-body" id="is-body">${inner}</div>
      </div>
      <div id="is-deck-slot"></div>
      <div id="is-extra" class="im-wrap"></div>
    </div>`;
  }
  const chips = (items, cat, pressed = '', extra = {}) =>
    `<div class="is-chips">${items.map(([q, label]) => `<button type="button" data-is-q="${E(q)}" data-is-cat="${cat}" aria-pressed="${q === pressed}">${E(label)}</button>`).join('')}</div>`;
  function rowsHTML(rows) {
    return `<div class="is-rows">${rows
      .map(
        (r) => `<article class="is-row">
      <h3 dir="auto"><a href="${E(r.url)}" ${r.internal ? '' : 'target="_blank" rel="noopener noreferrer"'}>${E(r.title)}</a></h3>
      ${r.snippet ? `<p dir="auto" ${hasAr(r.snippet) ? 'lang="ar"' : ''}>${E(r.snippet)}</p>` : ''}
      <small dir="ltr">${E(r.via || '')}${r.tag ? ' · ' + E(r.tag) : ''}</small>${r.url && !r.internal ? `<a class="is-origin" href="${E(r.url)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('المصدر الأصلي', 'Original source'))}</span></a>` : ''}
    </article>`,
      )
      .join('')}</div>`;
  }
  function mountDeck(c, q, title) {
    const slot = root.querySelector('#is-deck-slot');
    if (slot && c.onDeck && q) c.onDeck(slot, c, q, title);
  }
  function ytStrip(c, q, title, container) {
    const box = container || root.querySelector('#is-extra');
    if (!box || !q) return;
    const id = 'is-yt-' + Math.random().toString(36).slice(2, 8);
    box.insertAdjacentHTML(
      'beforeend',
      `<section class="im-rail pk-rail pk-video" id="${id}" aria-label="${E(title)}"><div class="im-rhead"><div><span class="im-kicker" dir="ltr">CORE VIDEO · YOUTUBE</span><h2>${E(title)}</h2></div><div class="im-rtools"><a class="im-alllink" href="${E(Video11.href(q, ''))}">${E(L('فتح صفحة الفيديوهات', 'Open the Videos page'))}${I('out')}</a></div></div><div class="im-rlist pk-rlist im-skeleton" tabindex="0" role="list"></div><div class="im-rfoot"><small class="im-rstatus" role="status">${E(L('جارٍ التحميل…', 'Loading…'))}</small></div></section>`,
    );
    const sec = box.querySelector('#' + id),
      list = sec.querySelector('.pk-rlist'),
      status = sec.querySelector('.im-rstatus');
    (async () => {
      try {
        const items = (await ProxyPool11.scrapeYouTube(q, c.ctl.signal))
          .filter((v) => v.videoId && v.title && !SHIA.test(norm(v.title + ' ' + (v.author || ''))))
          .slice(0, 12);
        if (!alive(c)) return;
        list.classList.remove('im-skeleton');
        if (!items.length) {
          sec.remove();
          return;
        }
        list.innerHTML = items
          .map(
            (v, i) =>
              `<div class="im-entry vd-entry" role="listitem"><button type="button" class="vd-card" data-is-yt="${E(v.videoId)}" data-title="${E(v.title)}"><span class="vd-thumb"><img ${i > 3 ? 'loading="lazy"' : ''} src="${E(v.thumb || 'https://i.ytimg.com/vi/' + v.videoId + '/hqdefault.jpg')}" alt="" referrerpolicy="no-referrer"><span class="vd-playbadge">${I('play')}</span>${v.duration ? `<time dir="ltr">${E(v.duration)}</time>` : ''}</span><span class="vd-card-body"><small dir="ltr">YouTube</small><b dir="auto">${E(v.title)}</b>${v.author ? `<em dir="auto">${E(v.author)}</em>` : ''}</span></button></div>`,
          )
          .join('');
        status.textContent = L(
          'من قسم الفيديو · يوتيوب عبر البروكسيات',
          'From the Video section · YouTube via the proxy pool',
        );
      } catch {
        if (alive(c)) sec.remove();
      }
    })();
  }
  const SHIA =
    /(?:شيع[هة]|الشيعي|شيعي|حسيني[هة]|السيستاني|الخامنئي|الخميني|الصدر|كربلاء|النجف|المرجع|اثني عشري|اثنا عشري|زينبي[هة]|الحسين \(ع\)|عليه السلام \(ع\)|\(ع\)|شيرازي|الكوراني|الوائلي|القزويني|الحيدري|يا حسين|يا علي مدد|ولاي[هة] الفقيه|النوري|القبانجي)/u;
  const SUNNI_SHEIKHS = [
    'مصطفى العدوي',
    'ابن عثيمين',
    'ابن باز',
    'الألباني',
    'صالح الفوزان',
    'محمد حسان',
    'عمر عبد الكافي',
    'الشعراوي',
    'أبو إسحاق الحويني',
    'عثمان الخميس',
    'صالح المغامسي',
    'سعيد الكملي',
    'محمد صالح المنجد',
    'عبد الله المطلق',
    'عبد الرزاق البدر',
  ];

  /* ======================================================================
   * QURAN
   * ==================================================================== */
  const Quran = (() => {
    let text = null,
      loading = null,
      surahMeta = null,
      audioEditions = null,
      reciters = null,
      riwayat = null;
    const surah = (n) => SURAHS[n - 1];
    async function loadText(signal) {
      if (text) return text;
      if (!loading)
        loading = (async () => {
          let d;
          try {
            d = await getJSON(S1 + 'editions/ara-quransimple.min.json', signal, {
              ttl: 864e5,
              ms: 60000,
            });
          } catch {
            d = await getJSON(S1RAW + 'editions/ara-quransimple.min.json', signal, {
              ttl: 864e5,
              ms: 60000,
            });
          }
          text = (d.quran || []).map((v) => ({
            s: v.chapter,
            a: v.verse,
            t: v.text,
            n: norm(v.text),
          }));
          return text;
        })().catch((e) => {
          loading = null;
          throw e;
        });
      return loading;
    }
    function searchAyat(q, limit = 60) {
      const n = norm(q).replace(/[:؟?]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!n || !text) return [];
      const ts = n.split(' ').filter((w) => w.length > 1);
      const out = [],
        seen = new Set();
      const push = (v, score) => {
        const k = v.s + ':' + v.a;
        if (seen.has(k)) return;
        seen.add(k);
        out.push({ v, score });
      };
      for (const v of text) if (v.n.includes(n)) push(v, 100);
      if (ts.length > 1 && out.length < limit)
        for (const v of text) {
          let hit = 0;
          for (const t of ts) if (v.n.includes(t)) hit++;
          if (hit === ts.length) push(v, 60);
        }
      if (ts.length > 2 && out.length < 10)
        for (const v of text) {
          let hit = 0;
          for (const t of ts) if (v.n.includes(t)) hit++;
          if (hit >= Math.ceil(ts.length * 0.6)) push(v, 20 + hit);
        }
      return out
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((x) => x.v);
    }
    async function meta(signal) {
      if (surahMeta) return surahMeta;
      try {
        const d = await getJSON(S2 + 'surah', signal, { ttl: 864e5 });
        surahMeta = Array.isArray(d?.data) && d.data.length === 114 ? d.data : null;
      } catch {
        surahMeta = null;
      }
      return surahMeta;
    }
    async function ayah(s, a, signal) {
      let info = null;
      try {
        const d = await getJSON(S2 + `ayah/${s}:${a}/quran-uthmani`, signal, {
          ttl: 864e5,
          allow404: true,
        });
        if (d?.data)
          info = {
            text: stripBOM(d.data.text),
            juz: d.data.juz,
            page: d.data.page,
            hizb: d.data.hizbQuarter,
            sajda: !!d.data.sajda,
            number: d.data.number,
            via: 'S2',
          };
      } catch {}
      if (!info) {
        try {
          const d = await getJSON(S1 + `editions/ara-quranuthmanihaf/${s}/${a}.min.json`, signal, {
            ttl: 864e5,
            allow404: true,
          });
          if (d?.text) info = { text: d.text, number: IN.globalAyah(s, a), via: 'S1' };
        } catch {}
      }
      return info;
    }
    async function surahText(n, edition, signal) {
      const ed = edition || 'ara-quranuthmanihaf';
      let d;
      try {
        d = await getJSON(S1 + `editions/${ed}/${n}.min.json`, signal, { ttl: 864e5, ms: 20000 });
      } catch {
        d = await getJSON(S1RAW + `editions/${ed}/${n}.json`, signal, { ttl: 864e5, ms: 20000 });
      }
      return (d.chapter || []).map((v) => ({ s: v.chapter, a: v.verse, t: v.text }));
    }
    const RIWAYAT_TEXT = [
      ['hafs', 'حفص عن عاصم', 'ara-quranuthmanihaf', 1],
      ['warsh', 'ورش عن نافع', 'ara-quranwarsh', 2],
      ['qaloon', 'قالون عن نافع', 'ara-quranqaloon', 5],
      ['doori', 'الدوري عن أبي عمرو', 'ara-qurandoori', 8],
      ['shouba', 'شعبة عن عاصم', 'ara-quranshouba', 7],
      ['bazzi', 'البزي عن ابن كثير', 'ara-quranbazzi', 4],
      ['qumbul', 'قنبل عن ابن كثير', 'ara-quranqumbul', 6],
      ['soosi', 'السوسي عن أبي عمرو', 'ara-quransoosi', 9],
    ];
    const riwayahFromQuery = (q) => {
      const n = norm(q);
      return RIWAYAT_TEXT.find((r) => n.includes(norm(r[1].split(' ')[0])))?.[0] || '';
    };
    async function recitersList(signal) {
      if (reciters) return reciters;
      const d = await getJSON(S6 + 'reciters?language=ar', signal, { ttl: 36e5, ms: 15000 });
      reciters = (d.reciters || []).filter((r) => r.moshaf?.length);
      return reciters;
    }
    async function riwayatList(signal) {
      if (riwayat) return riwayat;
      const d = await getJSON(S6 + 'riwayat?language=ar', signal, { ttl: 864e5 });
      riwayat = d.riwayat || [];
      return riwayat;
    }
    async function audioEditionsList(signal) {
      if (audioEditions) return audioEditions;
      try {
        const d = await getJSON(S2 + 'edition?format=audio&language=ar', signal, { ttl: 864e5 });
        audioEditions = (d.data || []).filter((e) => e.type === 'versebyverse' || !e.type);
      } catch {
        audioEditions = [];
      }
      if (!audioEditions.length)
        audioEditions = [
          { identifier: 'ar.alafasy', englishName: 'Mishary Rashid Alafasy', name: 'العفاسي' },
          {
            identifier: 'ar.minshawi',
            englishName: 'Mohamed Siddiq al-Minshawi',
            name: 'المنشاوي',
          },
          { identifier: 'ar.husary', englishName: 'Mahmoud Khalil Al-Husary', name: 'الحصري' },
          { identifier: 'ar.abdulbasitmurattal', englishName: 'Abdul Basit', name: 'عبد الباسط' },
        ];
      return audioEditions;
    }
    const pad3 = (n) => String(n).padStart(3, '0');
    const ayahAudio = (s, a, edition) => `${S7}audio/128/${edition}/${IN.globalAyah(s, a)}.mp3`;
    const ayahAudioFallbacks = (s, a, edition) => [
      `${S7}audio/64/${edition}/${IN.globalAyah(s, a)}.mp3`,
      `${S8}Minshawy_Murattal_128kbps/${pad3(s)}${pad3(a)}.mp3`,
      `${S8}Alafasy_128kbps/${pad3(s)}${pad3(a)}.mp3`,
      `${S7}audio/128/ar.alafasy/${IN.globalAyah(s, a)}.mp3`,
    ];
    const prefReciter = () => store.get('core:quran:ayah:reciter', 'ar.minshawi');
    const prefSurahReciter = () => Number(store.get('core:quran:surah:reciter', '112')) || 112;
    function surahAudio(rec, n, rewaya = 0) {
      const m = (rec?.moshaf || []).find(
        (x) =>
          (!rewaya || Number(x.rewaya_id) === Number(rewaya)) &&
          (',' + x.surah_list + ',').includes(',' + n + ','),
      );
      return m?.server
        ? { url: m.server.replace(/\/?$/, '/') + pad3(n) + '.mp3', moshaf: m }
        : null;
    }
    async function reciterSurahUrl(n, signal, rewaya = 0) {
      try {
        const list = await recitersList(signal);
        const want = prefSurahReciter();
        const rec =
          list.find((r) => Number(r.id) === want) ||
          list.find((r) => Number(r.id) === 112) ||
          list[0];
        const hit =
          surahAudio(rec, n, rewaya) ||
          (rewaya
            ? null
            : surahAudio(
                list.find((r) => Number(r.id) === 112),
                n,
              ));
        if (hit)
          return { url: hit.url, label: `${rec.name} · ${hit.moshaf.name}`, via: 'MP3Quran' };
      } catch {}
      return {
        url: `${S7}audio-surah/128/ar.alafasy/${n}.mp3`,
        label: L('مشاري العفاسي', 'Mishary Alafasy'),
        via: 'Islamic Network CDN',
      };
    }
    return {
      surah,
      loadText,
      searchAyat,
      meta,
      ayah,
      surahText,
      RIWAYAT_TEXT,
      riwayahFromQuery,
      recitersList,
      riwayatList,
      audioEditionsList,
      ayahAudio,
      ayahAudioFallbacks,
      prefReciter,
      prefSurahReciter,
      surahAudio,
      reciterSurahUrl,
      pad3,
      get text() {
        return text;
      },
    };
  })();

  /* ---------- Quran views ---------- */
  const TAFSIR_AR = [
    ['ar-tafsir-muyassar', 'التفسير الميسر'],
    ['ar-tafsir-ibn-kathir', 'تفسير ابن كثير'],
    ['ar-tafseer-al-saddi', 'تفسير السعدي'],
    ['ar-tafsir-al-tabari', 'تفسير الطبري'],
    ['ar-tafseer-al-qurtubi', 'تفسير القرطبي'],
    ['ar-tafsir-al-baghawi', 'تفسير البغوي'],
    ['ar-tafsir-al-jalalayn', 'تفسير الجلالين'],
    ['ar-tafsir-al-wasit', 'التفسير الوسيط'],
    ['ar-tafsir-al-mukhtasar', 'المختصر في التفسير'],
    ['tafsir-ibn-uthaymeen', 'تفسير ابن عثيمين'],
    ['al-muharrar-al-wajiz-ibn-atiyyah', 'المحرر الوجيز (ابن عطية)'],
    ['fath-al-qadir-al-shawkani', 'فتح القدير (الشوكاني)'],
    ['tafsir-al-baydawi', 'تفسير البيضاوي'],
    ['tafsir-ibn-al-qayyim', 'تفسير ابن القيم'],
  ];
  const TAFSIR_EN = [
    ['en-tafisr-ibn-kathir', 'Ibn Kathir (English)'],
    ['en-al-jalalayn', 'Al-Jalalayn (English)'],
    ['en-tafsir-al-mukhtasar', 'Al-Mukhtasar (English)'],
    ['en-asbab-al-nuzul-by-al-wahidi', 'Asbab al-Nuzul · al-Wahidi (English)'],
  ];
  async function tafsirText(slug, s, a, signal) {
    try {
      const d = await getJSON(`${S5}${slug}/${s}/${a}.json`, signal, {
        ttl: 864e5,
        allow404: true,
      });
      const t = d && (d.text || d.tafsir || d.content || '');
      return t ? String(t).trim() : '';
    } catch {
      return '';
    }
  }
  const quranLink = (s, a) => `https://quran.com/${s}${a ? '/' + a : ''}`;
  const surahTitle = (s) => `${L('سورة', 'Surah')} ${AR() ? Quran.surah(s).ar : Quran.surah(s).en}`;
  function ayahCard(s, a, info, { full = false, inlineTafsir = '' } = {}) {
    const su = Quran.surah(s),
      long = info.text.length > 520 && !full,
      shown = long ? info.text.slice(0, 480) + '…' : info.text;
    return `<article class="is-ayahcard" data-ref="${s}:${a}">
      <div class="is-ayahtop"><span class="is-ref" dir="auto"><b>${E(surahTitle(s))}</b> · ${E(L('الآية', 'Ayah'))} ${arabicDigits(a)} · ${arabicDigits(s)}:${arabicDigits(a)}</span>${info.juz ? `<span class="is-juz" dir="auto">${E(L('الجزء', 'Juz'))} ${arabicDigits(info.juz)}${info.page ? ' · ' + E(L('صفحة', 'page')) + ' ' + arabicDigits(info.page) : ''}${info.sajda ? ' · ' + E(L('سجدة', 'sajdah')) : ''}</span>` : ''}</div>
      <p class="is-ayahtext" lang="ar" dir="rtl">${E(shown)} <span class="is-ayahnum">﴿${arabicDigits(a)}﴾</span></p>
      ${long ? `<a class="im-btn" href="${E(href('', 'quran', { ayah: s + ':' + a }))}">${I('more')}<span>${E(L('تكملة الآية', 'Full ayah'))}</span></a>` : ''}
      <div class="is-ayahacts">
        <button type="button" class="im-btn" data-is-act="riwayat" data-ref="${s}:${a}">${I('layers')}<span>${E(L('قراءات أخرى', 'Other riwayat'))}</span></button>
        <button type="button" class="im-btn" data-is-act="tafsir" data-ref="${s}:${a}" aria-expanded="false">${I('lamp')}<span>${E(L('التفسير', 'Tafsir'))}</span></button>
        <button type="button" class="im-primary" data-is-act="listen" data-ref="${s}:${a}">${I('play')}<span>${E(L('استماع', 'Listen'))}</span></button>
        <a class="im-btn" href="${E(href('', 'quran', { ayah: s + ':' + a, tool: 'reciters' }))}">${I('more')}<span>${E(L('المزيد', 'More'))}</span></a>
        <a class="im-btn" href="${E(href('', 'quran', { surah: s }))}">${I('book')}<span>${E(L('قراءة السورة', 'Read the surah'))}</span></a>
      </div>
      <div class="is-ayahpanel" data-panel="${s}:${a}" hidden></div>
      ${inlineTafsir}
      <footer class="is-cardfoot">${sources(['S2', 'S1', 'S5', 'S7', 'S6'])}<a class="is-origin" href="${E(quranLink(s, a))}" target="_blank" rel="noopener noreferrer">${I('out')}<span>Quran.com</span></a></footer>
    </article>`;
  }
  async function surahCard(n, signal) {
    const su = Quran.surah(n),
      meta = await Quran.meta(signal),
      m = meta?.[n - 1];
    let first = '';
    try {
      const t = await Quran.surahText(n, '', signal);
      first = t[0]?.t || '';
    } catch {}
    return `<article class="is-surahcard">
      <div class="is-surahhead"><h2 lang="ar" dir="rtl">${E(m?.name || 'سورة ' + su.ar)}</h2><small dir="ltr">${E(su.en)}${m?.englishNameTranslation ? ' · ' + E(m.englishNameTranslation) : ''}</small></div>
      <div class="is-meta"><span>${arabicDigits(su.verses)} ${E(L('آية', 'ayahs'))}</span><span>${E(su.meccan ? L('مكية', 'Meccan') : L('مدنية', 'Medinan'))}</span><span>${E(L('رقم السورة', 'Surah'))} ${arabicDigits(n)}</span></div>
      ${first ? `<p class="is-ayahtext" lang="ar" dir="rtl">${E(first)} <span class="is-ayahnum">﴿١﴾</span></p>` : ''}
      <div class="is-ayahacts"><a class="im-primary" href="${E(href('', 'quran', { surah: n }))}">${I('book')}<span>${E(L('قراءة', 'Read'))}</span></a><button type="button" class="im-btn" data-is-act="listen-surah" data-surah="${n}">${I('play')}<span>${E(L('استماع للسورة', 'Listen to the surah'))}</span></button><a class="im-btn" href="${E(href('', 'tafsir', { ref: n + ':1' }))}">${I('lamp')}<span>${E(L('التفسير', 'Tafsir'))}</span></a></div>
      <footer class="is-cardfoot">${sources(['S2', 'S1', 'S6'])}<a class="is-origin" href="${E(quranLink(n))}" target="_blank" rel="noopener noreferrer">${I('out')}<span>Quran.com</span></a></footer>
    </article>`;
  }
  async function quranSection(c, q, params) {
    const ayahP = latinDigits(params.get('ayah') || '').match(/^(\d{1,3}):(\d{1,3})$/),
      surahP = Number(latinDigits(params.get('surah'))) || 0,
      tool = params.get('tool') || '';
    if (ayahP && +ayahP[1] >= 1 && +ayahP[1] <= 114)
      return tool === 'reciters'
        ? recitersPage(c, +ayahP[1], +ayahP[2])
        : ayahPage(c, +ayahP[1], +ayahP[2], params);
    if (surahP >= 1 && surahP <= 114) return surahPage(c, surahP, params, q);
    if (q) return quranSearch(c, q);
    return quranIndex(c);
  }
  async function quranIndex(c) {
    const meta = await Quran.meta(c.ctl.signal);
    if (!alive(c)) return;
    body().innerHTML = `<p class="is-note">${E(L('فهرس السور الـ١١٤. اختر سورة لقراءتها بالرسم العثماني مع الاستماع والتفسير، أو ابحث عن كلمة أو جزء آية أو رقم (البقرة ٢٥٥).', 'All 114 surahs. Open a surah to read it in the Uthmani script with audio and tafsir, or search a word, a fragment or a reference (2:255).'))}</p>
      <div class="is-grid">${SURAHS.map((s) => {
        const m = meta?.[s.number - 1];
        return `<a class="is-tile" href="${E(href('', 'quran', { surah: s.number }))}"><span class="is-num" dir="ltr">${arabicDigits(s.number)}</span><b lang="ar" dir="rtl">${E(m ? m.name.replace(/^سُورَةُ\s*/, '') : s.ar)}</b><small dir="ltr">${E(s.en)} · ${arabicDigits(s.verses)} ${E(L('آية', 'ayahs'))}</small></a>`;
      }).join('')}</div>`;
  }
  async function quranSearch(c, q) {
    const refs = IN.refsIn(q),
      s = IN.surahIn(q);
    const parts = [];
    if (refs.length) {
      for (const [rs, ra] of refs.slice(0, 3)) {
        const info = await Quran.ayah(rs, ra, c.ctl.signal);
        if (!alive(c)) return;
        if (info) parts.push(ayahCard(rs, ra, info));
      }
    } else if (s) {
      parts.push(await surahCard(s, c.ctl.signal));
      if (!alive(c)) return;
    }
    body().innerHTML =
      parts.join('') +
      `<div id="is-results">${wait(L('جارٍ البحث في نص القرآن…', 'Searching the Quran text…'))}</div>`;
    mountDeck(c, q, L('نوافذ البحث · القرآن', 'Search windows · Quran'));
    try {
      await Quran.loadText(c.ctl.signal);
      if (!alive(c)) return;
      const cleaned =
        refs.length || s
          ? q
              .replace(/(?:سور[هة]|surah?|اي[هة]|ayah?|verse|رقم)\s*/giu, ' ')
              .replace(/\d+[:：]?\d*/g, ' ')
              .trim()
          : q;
      const hits = cleaned.length > 1 ? Quran.searchAyat(cleaned) : [];
      const box = root.querySelector('#is-results');
      if (!box) return;
      box.innerHTML = hits.length
        ? `<h2 class="is-h2">${E(L('مطابقات في نص القرآن', 'Matches in the Quran text'))} <small>${arabicDigits(hits.length)}</small></h2><div class="is-rows">${hits.map((v) => `<article class="is-row is-ayahrow"><h3 dir="auto"><a href="${E(href('', 'quran', { ayah: v.s + ':' + v.a }))}">${E(surahTitle(v.s))} · ${arabicDigits(v.a)}</a></h3><p lang="ar" dir="rtl">${E(v.t)}</p><small dir="ltr">fawazahmed0/quran-api · ${arabicDigits(v.s)}:${arabicDigits(v.a)}</small></article>`).join('')}</div>` +
          notice()
        : parts.length
          ? ''
          : empty(
              L(
                'لا توجد آيات تحتوي هذه الكلمات. جرّب كلمة أقصر أو بدون تشكيل.',
                'No ayahs contain these words. Try a shorter word.',
              ),
            ) + notice();
    } catch {
      if (alive(c) && root.querySelector('#is-results'))
        root.querySelector('#is-results').innerHTML = failed();
    }
  }
  async function ayahPage(c, s, a, params) {
    const su = Quran.surah(s);
    if (a < 1 || a > su.verses) {
      body().innerHTML = empty(
        L('لا توجد آية بهذا الرقم في هذه السورة.', 'This surah has no ayah with that number.'),
      );
      return;
    }
    const info = await Quran.ayah(s, a, c.ctl.signal);
    if (!alive(c)) return;
    if (!info) {
      body().innerHTML = failed();
      return;
    }
    const prev = a > 1 ? href('', 'quran', { ayah: s + ':' + (a - 1) }) : '',
      next = a < su.verses ? href('', 'quran', { ayah: s + ':' + (a + 1) }) : '';
    body().innerHTML =
      ayahCard(s, a, info, { full: true }) +
      `<div class="is-pager">${prev ? `<a class="im-btn" href="${E(prev)}">${I('left')}<span>${E(L('الآية السابقة', 'Previous ayah'))}</span></a>` : ''}<a class="im-btn" href="${E(href('', 'quran', { surah: s }))}">${I('book')}<span>${E(L('السورة كاملة', 'Whole surah'))}</span></a>${next ? `<a class="im-btn" href="${E(next)}"><span>${E(L('الآية التالية', 'Next ayah'))}</span>${I('right')}</a>` : ''}</div>
      <section class="is-toolbox"><h2 class="is-h2">${E(L('أدوات الآية', 'Ayah tools'))}</h2>
        <div class="is-toolgrid">
          <details class="is-tool"><summary>${I('image')}<span>${E(L('صورة الآية', 'Ayah image'))}</span></summary><div class="is-toolbody"><img class="is-ayahimg" loading="lazy" alt="${E(surahTitle(s) + ' ' + a)}" src="${S7}images/${s}_${a}.png" onerror="this.src='${S7}images/high-resolution/${s}_${a}.png';this.onerror=null"><small dir="ltr">Islamic Network CDN</small></div></details>
          <details class="is-tool" data-tool="translations" data-lazy="translations" data-ref="${s}:${a}"><summary>${I('layers')}<span>${E(L('مقارنة الترجمات', 'Compare translations'))}</span></summary><div class="is-toolbody">${wait()}</div></details>
          <details class="is-tool" data-tool="asbab" data-lazy="asbab" data-ref="${s}:${a}"><summary>${I('scroll')}<span>${E(L('أسباب النزول (الواحدي · إنجليزي)', 'Asbab al-Nuzul (al-Wahidi · English)'))}</span></summary><div class="is-toolbody">${wait()}</div></details>
          <details class="is-tool" data-tool="tafsirs" data-lazy="tafsirs" data-ref="${s}:${a}"><summary>${I('lamp')}<span>${E(L('التفاسير جنبًا إلى جنب', 'Tafsirs side by side'))}</span></summary><div class="is-toolbody">${wait()}</div></details>
        </div></section>` +
      notice();
    mountDeck(c, `${surahTitle(s)} ${L('الآية', 'ayah')} ${a}`, L('نوافذ البحث', 'Search windows'));
    ytStrip(c, `تفسير ${surahTitle(s)} الآية ${a}`, L('فيديوهات التفسير', 'Tafsir videos'));
  }
  async function surahPage(c, n, params, q) {
    const su = Quran.surah(n),
      riw = params.get('riw') || Quran.riwayahFromQuery(q || '') || 'hafs',
      rt = Quran.RIWAYAT_TEXT.find((r) => r[0] === riw) || Quran.RIWAYAT_TEXT[0];
    let verses;
    try {
      verses = await Quran.surahText(n, rt[2], c.ctl.signal);
    } catch {
      if (alive(c)) body().innerHTML = failed();
      return;
    }
    if (!alive(c)) return;
    const meta = await Quran.meta(c.ctl.signal);
    if (!alive(c)) return;
    const m = meta?.[n - 1];
    body().innerHTML =
      `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'quran'))}">${I('back')}<span>${E(L('فهرس السور', 'Surah index'))}</span></a><h2 lang="ar" dir="rtl">${E(m?.name || 'سورة ' + su.ar)}</h2><small dir="ltr">${E(su.en)}${m?.englishNameTranslation ? ' · ' + E(m.englishNameTranslation) : ''} · ${arabicDigits(su.verses)} ${E(L('آية', 'ayahs'))} · ${E(su.meccan ? L('مكية', 'Meccan') : L('Medinan', 'Medinan') && L('مدنية', 'Medinan'))}</small></div>
      <div class="is-surahtools">
        <button type="button" class="im-primary" data-is-act="listen-surah" data-surah="${n}" data-rewaya="${rt[3]}">${I('play')}<span>${E(L('استماع للسورة', 'Listen to the surah'))}</span></button>
        <label class="is-select">${E(L('الرواية (نص)', 'Riwayah (text)'))}<select data-is-riw="${n}">${Quran.RIWAYAT_TEXT.map((r) => `<option value="${r[0]}" ${r[0] === riw ? 'selected' : ''}>${E(r[1])}</option>`).join('')}</select></label>
        <label class="is-select">${E(L('القارئ', 'Reciter'))}<select data-is-reciter="surah" data-surah="${n}"><option value="">${E(L('جارٍ تحميل القراء…', 'Loading reciters…'))}</option></select></label>
        <form class="is-inner" data-is-inner="${n}" autocomplete="off"><input type="search" dir="auto" placeholder="${E(L('ابحث داخل السورة بكلمة أو جزء آية…', 'Search within the surah…'))}" aria-label="${E(L('بحث داخل السورة', 'Search within surah'))}"><span class="is-innercount" aria-live="polite"></span></form>
      </div>
      <div class="is-ayahs" lang="ar" dir="rtl" id="is-ayahs">${verses.map((v) => `<span class="is-ayah" data-a="${v.a}" data-n="${E(norm(v.t))}">${E(v.t)} <button type="button" class="is-ayahnum" data-is-act="ayahmenu" data-ref="${n}:${v.a}" title="${E(L('التفسير والاستماع', 'Tafsir and audio'))}">﴿${arabicDigits(v.a)}﴾</button></span>`).join(' ')}</div>
      <div class="is-pager">${n > 1 ? `<a class="im-btn" href="${E(href('', 'quran', { surah: n - 1 }))}">${I('left')}<span>${E(L('السورة السابقة', 'Previous surah'))}</span></a>` : ''}<a class="im-btn" href="${E(quranLink(n))}" target="_blank" rel="noopener noreferrer">${I('out')}<span>Quran.com</span></a>${n < 114 ? `<a class="im-btn" href="${E(href('', 'quran', { surah: n + 1 }))}"><span>${E(L('السورة التالية', 'Next surah'))}</span>${I('right')}</a>` : ''}</div>
      <p class="is-note">${E(L('النص من fawazahmed0/quran-api بالرواية المختارة؛ اضغط رقم الآية للتفسير والاستماع إليها. الصوت من MP3Quran وIslamic Network.', 'Text from fawazahmed0/quran-api in the selected riwayah; tap an ayah number for its tafsir and audio. Audio from MP3Quran and the Islamic Network CDN.'))}</p>${sources(['S1', 'S6', 'S7', 'S5'])}` +
      notice();
    const sel = root.querySelector('[data-is-reciter="surah"]');
    Quran.recitersList(c.ctl.signal)
      .then((list) => {
        if (!alive(c) || !sel) return;
        const want = Quran.prefSurahReciter();
        const ok = list.filter((r) => Quran.surahAudio(r, n, rt[3] === 1 ? 0 : rt[3]));
        sel.innerHTML = (ok.length ? ok : list)
          .map(
            (r) =>
              `<option value="${r.id}" ${Number(r.id) === want ? 'selected' : ''}>${E(r.name)}</option>`,
          )
          .join('');
      })
      .catch(() => {
        if (sel)
          sel.innerHTML = `<option value="">${E(L('قائمة القراء غير متاحة الآن', 'Reciters unavailable'))}</option>`;
      });
    const inner = root.querySelector('[data-is-inner]'),
      count = inner.querySelector('.is-innercount');
    inner.onsubmit = (ev) => ev.preventDefault();
    inner.querySelector('input').oninput = debounce((ev) => {
      const n0 = norm(ev.target.value);
      let hits = 0;
      for (const sp of root.querySelectorAll('#is-ayahs .is-ayah')) {
        const hit = n0 && sp.dataset.n.includes(n0);
        sp.classList.toggle('is-hit', !!hit);
        sp.classList.toggle('is-dim', !!n0 && !hit);
        if (hit) hits++;
      }
      count.textContent = n0 ? `${arabicDigits(hits)} ${L('آية', 'ayahs')}` : '';
      if (hits)
        root
          .querySelector('#is-ayahs .is-hit')
          ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 400);
    if (q && !IN.surahIn(q)) {
      const inp = inner.querySelector('input');
      inp.value = q;
      inp.dispatchEvent(new Event('input'));
    }
    mountDeck(c, `${surahTitle(n)}`, L('نوافذ البحث', 'Search windows'));
  }
  async function recitersPage(c, s, a) {
    const [eds, recs] = await Promise.all([
      Quran.audioEditionsList(c.ctl.signal),
      Quran.recitersList(c.ctl.signal).catch(() => []),
    ]);
    if (!alive(c)) return;
    const cur = Quran.prefReciter(),
      curS = Quran.prefSurahReciter();
    body().innerHTML = `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'quran', { ayah: s + ':' + a }))}">${I('back')}<span>${E(L('رجوع إلى الآية', 'Back to the ayah'))}</span></a><h2>${E(L('اختيار القارئ', 'Choose a reciter'))}</h2><small>${E(surahTitle(s))} · ${arabicDigits(a)}</small></div>
      <h3 class="is-h3">${E(L('تلاوة الآية (آية بآية)', 'Ayah-by-ayah recitation'))} · <small dir="ltr">Islamic Network CDN</small></h3>
      <div class="is-grid is-reciters">${eds.map((e) => `<button type="button" class="is-tile ${e.identifier === cur ? 'is-sel' : ''}" data-is-act="pick-reciter" data-ed="${E(e.identifier)}" data-ref="${s}:${a}"><b dir="auto">${E(e.englishName || e.name)}</b><small dir="ltr">${E(e.identifier)}</small></button>`).join('')}</div>
      <h3 class="is-h3">${E(L('تلاوة السورة كاملة', 'Whole-surah recitation'))} · <small dir="ltr">MP3Quran · ${arabicDigits(recs.length)} ${E(L('قارئًا', 'reciters'))}</small></h3>
      <div class="is-grid is-reciters">${recs
        .map(
          (r) =>
            `<button type="button" class="is-tile ${Number(r.id) === curS ? 'is-sel' : ''}" data-is-act="pick-surah-reciter" data-id="${r.id}" data-surah="${s}"><b dir="auto">${E(r.name)}</b><small dir="auto">${E(
              (r.moshaf || [])
                .map((m) => m.name)
                .slice(0, 2)
                .join(' · '),
            )}</small></button>`,
        )
        .join('')}</div>${sources(['S7', 'S6', 'S8'])}`;
  }
  async function fillAyahPanel(c, s, a, kind, panel) {
    if (kind === 'tafsir') {
      panel.innerHTML = wait();
      const picks = AR() ? TAFSIR_AR.slice(0, 2) : [TAFSIR_AR[0], TAFSIR_EN[0]];
      const texts = await Promise.all(picks.map(([slug]) => tafsirText(slug, s, a, c.ctl.signal)));
      if (!alive(c)) return;
      panel.innerHTML =
        picks
          .map(
            ([slug, name], i) =>
              `<div class="is-tafsirmini"><b>${E(name)}</b>${texts[i] ? (slug.startsWith('en-') ? `<div dir="ltr" class="is-md">${render(texts[i].slice(0, 6000))}</div>` : `<p lang="ar" dir="rtl">${E(texts[i].slice(0, 2500))}${texts[i].length > 2500 ? '…' : ''}</p>`) : `<p>${NA()}</p>`}</div>`,
          )
          .join('') +
        `<a class="im-btn" href="${E(href('', 'tafsir', { ref: s + ':' + a }))}">${I('lamp')}<span>${E(L('صفحة التفسير الكاملة', 'Full tafsir page'))}</span></a>`;
    } else if (kind === 'riwayat') {
      panel.innerHTML = wait();
      const [riw, recs] = await Promise.all([
        Quran.riwayatList(c.ctl.signal).catch(() => []),
        Quran.recitersList(c.ctl.signal).catch(() => []),
      ]);
      if (!alive(c)) return;
      const textRows = await Promise.all(
        Quran.RIWAYAT_TEXT.slice(1, 4).map(async (r) => {
          try {
            const d = await getJSON(S1 + `editions/${r[2]}/${s}/${a}.min.json`, c.ctl.signal, {
              ttl: 864e5,
              allow404: true,
            });
            return [r, d?.text || ''];
          } catch {
            return [r, ''];
          }
        }),
      );
      if (!alive(c)) return;
      const byR = (id) =>
        recs.filter((r) =>
          (r.moshaf || []).some(
            (m) =>
              Number(m.rewaya_id) === Number(id) &&
              (',' + m.surah_list + ',').includes(',' + s + ','),
          ),
        );
      panel.innerHTML = `<div class="is-tafsirmini"><b>${E(L('نص الآية بروايات أخرى', 'The ayah in other riwayat'))} · <small dir="ltr">fawazahmed0/quran-api</small></b>${textRows.map(([r, t]) => `<p lang="ar" dir="rtl"><small>${E(r[1])}:</small> ${t ? E(t) : NA()}</p>`).join('')}</div>
        <div class="is-tafsirmini"><b>${E(L('الاستماع للسورة بالروايات (MP3Quran)', 'Listen to the surah in each riwayah (MP3Quran)'))}</b><div class="is-chips">${
          riw
            .map((r) => {
              const list = byR(r.id);
              return list.length
                ? `<button type="button" data-is-act="play-rewaya" data-surah="${s}" data-rewaya="${r.id}" data-rec="${list[0].id}">${I('play')} ${E(r.name)} · ${E(list[0].name)}${list.length > 1 ? ` <small>+${arabicDigits(list.length - 1)}</small>` : ''}</button>`
                : '';
            })
            .join('') || NA()
        }</div></div>`;
    }
  }
  async function fillLazyTool(c, det) {
    const kind = det.dataset.lazy,
      [s, a] = det.dataset.ref.split(':').map(Number),
      bodyEl = det.querySelector('.is-toolbody');
    det.dataset.lazy = ''; // once
    try {
      if (kind === 'translations') {
        const want = [
          ['QE', 'english_saheeh', 'Saheeh International · QuranEnc'],
          ['S1', 'eng-abdelhaleem', 'Abdel Haleem · fawazahmed0'],
          ['S3', '', 'quran-json (English)'],
          [
            'QE',
            lang === 'fr'
              ? 'french_hameedullah'
              : lang === 'tr'
                ? 'turkish_rwwad'
                : lang === 'de'
                  ? 'german_bubenheim'
                  : lang === 'es'
                    ? 'spanish_rwwad'
                    : lang === 'pt'
                      ? 'portuguese_nasr'
                      : lang === 'it'
                        ? 'italian_rwwad'
                        : lang === 'ja'
                          ? 'japanese_saeedsato'
                          : lang === 'zh'
                            ? 'chinese_makin'
                            : '',
            'QuranEnc · ' + lang,
          ],
        ];
        const rows = await Promise.all(
          want.map(async ([src, key, label]) => {
            if (src === 'QE' && !key) return null;
            try {
              if (src === 'QE') {
                const d = await getJSON(QE + `translation/aya/${key}/${s}/${a}`, c.ctl.signal, {
                  ttl: 864e5,
                });
                return d?.result?.translation
                  ? [
                      label,
                      d.result.translation,
                      'https://quranenc.com/en/browse/' + key + '/' + s + '/' + a,
                    ]
                  : [label, '', ''];
              }
              if (src === 'S1') {
                const d = await getJSON(S1 + `editions/${key}/${s}/${a}.min.json`, c.ctl.signal, {
                  ttl: 864e5,
                  allow404: true,
                });
                return [label, d?.text || '', 'https://github.com/fawazahmed0/quran-api'];
              }
              const d = await getJSON(S3 + s + '.json', c.ctl.signal, { ttl: 864e5 });
              const v = (d.verses || []).find((x) => Number(x.id) === a);
              return [label, v?.translation || '', 'https://github.com/risan/quran-json'];
            } catch {
              return [label, '', ''];
            }
          }),
        );
        if (!alive(c)) return;
        bodyEl.innerHTML = `<div class="is-compare">${rows
          .filter(Boolean)
          .map(
            ([label, t, u]) =>
              `<div class="is-cmpcol"><b dir="ltr">${E(label)}</b><p dir="auto">${t ? E(t) : NA()}</p>${u ? `<a href="${E(u)}" target="_blank" rel="noopener noreferrer" dir="ltr">${E(hostOf(u))} ↗</a>` : ''}</div>`,
          )
          .join('')}</div>`;
      } else if (kind === 'asbab') {
        const t = await tafsirText('en-asbab-al-nuzul-by-al-wahidi', s, a, c.ctl.signal);
        if (!alive(c)) return;
        bodyEl.innerHTML = t
          ? `<div dir="ltr" class="is-md">${render(t.slice(0, 8000))}</div><small dir="ltr">spa5k/tafsir_api · Asbab al-Nuzul by al-Wahidi</small>`
          : `<p>${NA()} — ${E(L('لا يذكر المصدر سبب نزول لهذه الآية.', 'The source has no entry for this ayah.'))}</p>`;
      } else if (kind === 'tafsirs') {
        bodyEl.innerHTML = await tafsirRow(
          c,
          s,
          a,
          AR() ? TAFSIR_AR.slice(0, 6) : [TAFSIR_AR[0], ...TAFSIR_EN.slice(0, 3)],
        );
      }
    } catch {
      if (alive(c)) bodyEl.innerHTML = failed();
    }
  }
  async function tafsirRow(c, s, a, eds) {
    const texts = await Promise.all(eds.map(([slug]) => tafsirText(slug, s, a, c.ctl.signal)));
    if (!alive(c)) return '';
    return `<div class="is-tafsirrow" tabindex="0">${eds.map(([slug, name], i) => `<article class="is-tafsircard"><h3>${E(name)}</h3>${texts[i] ? (slug.startsWith('en-') ? `<div dir="ltr" class="is-md">${render(texts[i].slice(0, 9000))}</div>` : `<p lang="ar" dir="rtl">${E(texts[i])}</p>`) : `<p>${NA()}</p>`}<a class="is-origin" href="https://quran.com/${s}/${a}/tafsirs" target="_blank" rel="noopener noreferrer">${I('out')}<span>Quran.com · tafsirs</span></a></article>`).join('')}</div>`;
  }

  /* ======================================================================
   * HADITH
   * ==================================================================== */
  const BOOKS = {
    nawawi40: {
      path: 'forties/nawawi40',
      h1: 'ara-nawawi',
      sunnah: 'nawawi40',
      ar: 'الأربعون النووية',
      en: 'Forty Hadith of an-Nawawi',
      mb: 0.07,
      quick: true,
    },
    qudsi40: {
      path: 'forties/qudsi40',
      h1: 'ara-qudsi',
      sunnah: 'qudsi40',
      ar: 'الأربعون القدسية',
      en: 'Forty Hadith Qudsi',
      mb: 0.08,
      quick: true,
    },
    riyad: {
      path: 'other_books/riyad_assalihin',
      h1: '',
      sunnah: 'riyadussalihin',
      ar: 'رياض الصالحين',
      en: 'Riyad as-Salihin',
      mb: 2.2,
      quick: true,
    },
    bulugh: {
      path: 'other_books/bulugh_almaram',
      h1: '',
      sunnah: 'bulugh',
      ar: 'بلوغ المرام',
      en: 'Bulugh al-Maram',
      mb: 2,
    },
    adab: {
      path: 'other_books/aladab_almufrad',
      h1: '',
      sunnah: 'adab',
      ar: 'الأدب المفرد',
      en: 'Al-Adab Al-Mufrad',
      mb: 1.7,
    },
    shamail: {
      path: 'other_books/shamail_muhammadiyah',
      h1: '',
      sunnah: 'shamail',
      ar: 'الشمائل المحمدية',
      en: "Ash-Shama'il Al-Muhammadiyah",
      mb: 0.5,
    },
    mishkat: {
      path: 'other_books/mishkat_almasabih',
      h1: '',
      sunnah: 'mishkat',
      ar: 'مشكاة المصابيح',
      en: 'Mishkat al-Masabih',
      mb: 5.2,
    },
    bukhari: {
      path: 'the_9_books/bukhari',
      h1: 'ara-bukhari',
      sunnah: 'bukhari',
      ar: 'صحيح البخاري',
      en: 'Sahih al-Bukhari',
      mb: 12.7,
      nine: true,
    },
    muslim: {
      path: 'the_9_books/muslim',
      h1: 'ara-muslim',
      sunnah: 'muslim',
      ar: 'صحيح مسلم',
      en: 'Sahih Muslim',
      mb: 11.4,
      nine: true,
    },
    abudawud: {
      path: 'the_9_books/abudawud',
      h1: 'ara-abudawud',
      sunnah: 'abudawud',
      ar: 'سنن أبي داود',
      en: 'Sunan Abi Dawud',
      mb: 7.9,
      nine: true,
    },
    tirmidhi: {
      path: 'the_9_books/tirmidhi',
      h1: 'ara-tirmidhi',
      sunnah: 'tirmidhi',
      ar: 'جامع الترمذي',
      en: 'Jami at-Tirmidhi',
      mb: 7.7,
      nine: true,
    },
    nasai: {
      path: 'the_9_books/nasai',
      h1: 'ara-nasai',
      sunnah: 'nasai',
      ar: 'سنن النسائي',
      en: "Sunan an-Nasa'i",
      mb: 7.9,
      nine: true,
    },
    ibnmajah: {
      path: 'the_9_books/ibnmajah',
      h1: 'ara-ibnmajah',
      sunnah: 'ibnmajah',
      ar: 'سنن ابن ماجه',
      en: 'Sunan Ibn Majah',
      mb: 5.7,
      nine: true,
    },
    malik: {
      path: 'the_9_books/malik',
      h1: 'ara-malik',
      sunnah: 'malik',
      ar: 'موطأ مالك',
      en: 'Muwatta Malik',
      mb: 3.3,
      nine: true,
    },
    ahmed: {
      path: 'the_9_books/ahmed',
      h1: '',
      sunnah: 'ahmad',
      ar: 'مسند أحمد',
      en: 'Musnad Ahmad',
      mb: 2.4,
      nine: true,
    },
    darimi: {
      path: 'the_9_books/darimi',
      h1: '',
      sunnah: 'darimi',
      ar: 'سنن الدارمي',
      en: 'Sunan ad-Darimi',
      mb: 3.1,
      nine: true,
    },
  };
  // Query phrasings that mean a whole book (normalised with norm()); used by the book card, the local library rows and the preview.
  const BOOK_ALIASES = {
    nawawi40: [
      'الاربعون النوويه',
      'الاربعين النوويه',
      'الاربعين حديثا',
      'الاربعون حديثا',
      'اربعين النووي',
      'اربعون النووي',
      'الاربعين',
      'الاربعون',
      'nawawi 40',
      '40 nawawi',
      'nawawi forty',
      'forty hadith of an nawawi',
      'forty hadith',
      '40 hadith',
      'al nawawi',
      'imam nawawi',
      'nawawi',
      'arbaeen nawawi',
      'arbain nawawi',
    ],
    qudsi40: [
      'الاربعون القدسيه',
      'الاربعين القدسيه',
      'الاحاديث القدسيه',
      'حديث قدسي',
      'forty hadith qudsi',
      'hadith qudsi',
      'qudsi',
    ],
    riyad: [
      'رياض الصالحين',
      'riyad us saliheen',
      'riyadh as salihin',
      'riyadus salihin',
      'riyad as salihin',
    ],
    bukhari: ['البخاري', 'sahih bukhari', 'sahih al bukhari', 'bukhari'],
    muslim: ['صحيح مسلم', 'sahih muslim'],
  };
  const bookFromQuery = (q) => {
    const n = norm(q);
    return /بخاري|bukhari/.test(n)
      ? 'bukhari'
      : /مسلم|muslim/.test(n)
        ? 'muslim'
        : /داود|dawud/.test(n)
          ? 'abudawud'
          : /ترمذي|tirmidhi/.test(n)
            ? 'tirmidhi'
            : /نسائي|nasai/.test(n)
              ? 'nasai'
              : /ابن ماجه|ibn majah/.test(n)
                ? 'ibnmajah'
                : /موطا|مالك|malik/.test(n)
                  ? 'malik'
                  : /مسند احمد|musnad/.test(n)
                    ? 'ahmed'
                    : /دارمي|darimi/.test(n)
                      ? 'darimi'
                      : /رياض الصالحين|riyad/.test(n)
                        ? 'riyad'
                        : /بلوغ المرام|bulugh/.test(n)
                          ? 'bulugh'
                          : /الادب المفرد|adab/.test(n)
                            ? 'adab'
                            : /الشمائل|shamail/.test(n)
                              ? 'shamail'
                              : /مشكا[هة]|mishkat/.test(n)
                                ? 'mishkat'
                                : /قدسي|qudsi/.test(n)
                                  ? 'qudsi40'
                                  : /اربعين|اربعون|نووي|nawawi|\bforty\b|\b40 hadith\b|arba.?een|arbain/.test(
                                        n,
                                      )
                                    ? 'nawawi40'
                                    : '';
  };
  const H_STOP = new Set([
    'عن',
    'ان',
    'انه',
    'انها',
    'قال',
    'قالت',
    'يقول',
    'رسول',
    'الله',
    'صلي',
    'عليه',
    'وسلم',
    'النبي',
    'رضي',
    'عنه',
    'عنها',
    'عنهما',
    'حدثنا',
    'اخبرنا',
    'بن',
    'ابن',
    'ابي',
    'ابو',
    'في',
    'من',
    'الي',
    'علي',
    'ما',
    'لا',
    'و',
    'ثم',
    'او',
    'حديث',
    'الحديث',
    'شرح',
    'معني',
    'hadith',
    'the',
    'of',
    'and',
    'narrated',
    'said',
    'prophet',
    'messenger',
    'allah',
  ]);
  const SYN = {
    النبي: ['الرسول', 'رسول الله', 'محمد'],
    الرسول: ['النبي', 'رسول الله'],
    رسول: ['النبي', 'الرسول'],
    صلاه: ['الصلاه'],
    الصلاه: ['صلاه'],
  };
  const hadithTerms = (q) => {
    const n = norm(q).replace(
      /صلي الله عليه وسلم|عليه الصلاه والسلام|رضي الله عن(?:ه|ها|هما|هم)/g,
      ' ',
    );
    const ts = n.split(' ').filter((w) => w.length > 1 && !H_STOP.has(w));
    return { phrase: n.trim(), tokens: ts, alt: ts.flatMap((t) => SYN[t] || []).map(norm) };
  };
  const loaded = new Map();
  async function loadBook(key, signal, onProgress) {
    if (loaded.has(key)) return loaded.get(key);
    const b = BOOKS[key];
    onProgress?.(b);
    const d = await getJSONAny(
      [H2 + 'by_book/' + b.path + '.json', H2RAW + 'by_book/' + b.path + '.json'],
      signal,
      { ttl: 864e5, ms: 120000 },
    );
    const chapters = new Map((d.chapters || []).map((ch) => [Number(ch.id), ch]));
    const items = (d.hadiths || []).map((h) => ({
      key,
      id: Number(h.id),
      num: Number(h.idInBook),
      chapterId: Number(h.chapterId),
      chapter: chapters.get(Number(h.chapterId)),
      arabic: String(h.arabic || ''),
      narrator: String(h.english?.narrator || ''),
      english: String(h.english?.text || ''),
      n: norm(h.arabic) + ' ' + norm(h.english?.text || ''),
    }));
    const book = { key, meta: d.metadata || {}, chapters: d.chapters || [], items };
    loaded.set(key, book);
    return book;
  }
  function scoreHadith(it, t) {
    if (!t.tokens.length && !t.phrase) return 0;
    let score = 0;
    if (t.phrase.length > 3 && it.n.includes(t.phrase)) score += 100;
    let hit = 0,
      pre = 0;
    for (const tok of t.tokens) {
      if (it.n.includes(tok)) hit++;
      else if (tok.length >= 5 && it.n.includes(tok.slice(0, 4))) pre++;
    }
    for (const a of t.alt) if (it.n.includes(a)) hit += 0.5;
    const need = t.tokens.length || 1;
    if (hit >= need) score += 60;
    else if (hit + pre >= need) score += 35;
    else if (hit >= Math.ceil(need * 0.6)) score += 20 + hit;
    else if (hit + pre >= Math.ceil(need * 0.6)) score += 10 + hit;
    return score;
  }
  function searchBooks(books, q, limit = 40) {
    const t = hadithTerms(q),
      out = [];
    for (const b of books)
      for (const it of b.items) {
        const s = scoreHadith(it, t);
        if (s >= 20) out.push({ it, s });
      }
    return out
      .sort((a, b) => b.s - a.s || a.it.arabic.length - b.it.arabic.length)
      .slice(0, limit)
      .map((x) => x.it);
  }
  const numbered = (key) => !!BOOKS[key].nine || /40$/.test(key);
  const sunnahLink = (key, num) =>
    numbered(key)
      ? `https://sunnah.com/${BOOKS[key].sunnah}:${num}`
      : `https://sunnah.com/${BOOKS[key].sunnah}`;
  const narratorAr = (text) => {
    const m = String(text).match(
      /^\s*(?:و?عن|حدثني|حدثنا|اخبرنا|أخبرنا|سمعت)\s+([^،:.]{3,70}?)\s*(?:رضي الله عنه|رضي الله عنها|رضي الله عنهما|رضي الله عنهم|قال|قالت|أن|أنه|يقول|عن النبي|عن رسول)/u,
    );
    return m ? m[1].trim() : '';
  };
  function hadithCard(it, { full = false } = {}) {
    const b = BOOKS[it.key],
      long = it.arabic.length > 700 && !full,
      shown = long ? it.arabic.slice(0, 650) + '…' : it.arabic,
      nar = it.narrator || narratorAr(it.arabic);
    return `<article class="is-hadith" data-hkey="${it.key}" data-hnum="${it.num}">
      <p class="is-htext" lang="ar" dir="rtl">${E(shown)}</p>
      ${long ? `<a class="im-btn" href="${E(href('', 'hadith', { book: it.key, num: it.num }))}">${I('more')}<span>${E(L('النص كاملًا', 'Full text'))}</span></a>` : ''}
      <dl class="is-hmeta">
        <div><dt>${E(L('الكتاب والباب والرقم', 'Book · chapter · number'))}</dt><dd dir="auto">${E(AR() ? b.ar : b.en)}${it.chapter ? ' · ' + E(AR() ? it.chapter.arabic : it.chapter.english) : ''} · ${E(L('رقم', 'No.'))} ${arabicDigits(it.num)}</dd></div>
        <div><dt>${E(L('الراوي', 'Narrator'))}</dt><dd dir="auto">${nar ? E(nar) + (it.narrator ? ' <small dir="ltr">hadith-json</small>' : ` <small>${E(L('مستخرج من مطلع النص', 'taken from the opening of the text'))}</small>`) : NA()}</dd></div>
        <div><dt>${E(L('الدرجة', 'Grade'))}</dt><dd class="is-grade" data-grade="${it.key}:${it.num}"><button type="button" class="im-btn" data-is-act="grade" data-hkey="${it.key}" data-hnum="${it.num}">${I('check')}<span>${E(L('عرض الدرجة والشرح', 'Show grade & explanation'))}</span></button> <small>${E(L('من hadith-api والموسوعة الحديثية بعد التحقق من تطابق النص', 'from hadith-api and HadeethEnc after the text is verified'))}</small></dd></div>
        <div><dt>${E(L('التخريج والمصدر', 'Reference & source'))}</dt><dd><a href="${E(sunnahLink(it.key, it.num))}" target="_blank" rel="noopener noreferrer" dir="ltr">sunnah.com/${E(b.sunnah)}${numbered(it.key) ? ':' + it.num : ''} ↗</a> · <small dir="ltr">AhmedBaset/hadith-json</small>${numbered(it.key) ? '' : ` <small>${E(L('الرقم من ملف البيانات', 'number from the data file'))}</small>`}<span class="is-heattr" data-heattr="${it.key}:${it.num}"></span></dd></div>
        <div><dt>${E(L('الشرح', 'Explanation'))}</dt><dd class="is-explain" data-explain="${it.key}:${it.num}"><button type="button" class="im-btn" data-is-act="explain" data-hkey="${it.key}" data-hnum="${it.num}">${I('lamp')}<span>${E(L('الشرح من الموسوعة الحديثية', 'Explanation from HadeethEnc'))}</span></button> <a class="im-btn" href="${E(dorarSearch(it.arabic))}" target="_blank" rel="noopener noreferrer">dorar.net ↗</a> <a class="im-btn" href="https://www.google.com/search?q=${encodeURIComponent('شرح حديث ' + it.arabic.slice(0, 60) + ' site:islamweb.net')}" target="_blank" rel="noopener noreferrer">islamweb.net ↗</a></dd></div>
      </dl>
      ${it.english && !AR() ? `<p class="is-hen" dir="ltr">${E(it.english.slice(0, 900))}</p>` : ''}
      <footer class="is-cardfoot"><span class="is-verify">${I('warn')}${E(L('تحقق من المصدر', 'Verify with the source'))}</span><a class="is-origin" href="${E(sunnahLink(it.key, it.num))}" target="_blank" rel="noopener noreferrer">${I('out')}<span>sunnah.com</span></a></footer>
    </article>`;
  }
  /* ======================================================================
   * HADITH ENRICHMENT (Core 0.1.4) — grade, attribution, reference, explanation and word meanings
   *   only from sources whose text was verified against this very hadith:
   *     1. memory cache            2. hadith-json text already loaded (book, number, Arabic)
   *     3. HadeethEnc (pinned id matched offline by text, or the once-built title index) — verified by matn similarity
   *     4. fawazahmed0/hadith-api (jsDelivr → GitHub raw mirror) — verified by edition + number + text
   *     5. verification links (sunnah.com page, Dorar search page, HadeethEnc, Islamweb) when nothing verifiable exists
   *   Nothing is inferred from the book name or the hadith number. Grades are kept exactly as the source wrote them,
   *   each with its source; when the sources differ the difference is shown, never resolved by Core.
   * ==================================================================== */
  // HadeethEnc ids for the forties, matched offline by matn similarity (≥ .5 shingle containment) and re-verified
  // against the live text every time before anything is displayed. Missing numbers had no verified match.
  const HE_PIN = {
    nawawi40: {
      1: '4560',
      2: '4563',
      3: '65000',
      4: '66513',
      5: '66514',
      6: '4314',
      7: '4309',
      8: '4211',
      9: '4725',
      10: '66518',
      11: '66519',
      12: '65255',
      13: '4717',
      14: '4714',
      15: '5437',
      17: '4319',
      18: '4302',
      19: '66522',
      20: '4559',
      21: '65018',
      22: '66525',
      23: '66526',
      24: '4810',
      25: '4558',
      26: '66527',
      27: '4308',
      28: '66529',
      29: '66530',
      30: '66510',
      31: '4307',
      32: '66531',
      33: '66532',
      34: '65001',
      35: '4706',
      36: '4801',
      37: '66533',
      38: '66534',
      39: '4216',
      40: '4704',
      41: '66535',
      42: '5456',
    },
    qudsi40: {
      2: '6327',
      3: '65010',
      4: '66284',
      5: '3342',
      6: '8899',
      7: '65390',
      8: '65099',
      11: '5805',
      12: '3707',
      16: '4322',
      17: '4810',
      18: '5544',
      21: '66163',
      23: '3369',
      24: '6458',
      25: '6337',
      27: '65882',
      28: '2981',
      29: '3162',
      33: '4817',
      34: '5456',
      37: '10404',
      38: '65034',
      39: '3261',
    },
  };
  const GRADE_WORDS = [
    ['صحيح', /صحيح|sahih|saheeh|authentic/i],
    ['حسن', /حسن|hasan|\bgood\b/i],
    ['ضعيف', /ضعيف|da.?if|daeef|weak/i],
    ['موضوع', /موضوع|mawdu|fabricated/i],
    ['منكر', /منكر|munkar/i],
    ['شاذ', /شاذ|shadh|shaadh/i],
    ['مرسل', /مرسل|mursal/i],
    ['لا يصح', /لا يصح|لا اصل له|لم يصح|not authentic/i],
  ];
  // Comparison key only (the displayed text is never altered): the set of grade words a source used.
  const gradeKey = (g) => {
    const t = String(g || ''),
      n = norm(t),
      ks = GRADE_WORDS.filter(([, re]) => re.test(t) || re.test(n)).map(([k]) => k);
    return ks.length ? ks.sort().join('+') : n || '?';
  };
  // The matn without the isnad opening and without the takhrij tail, normalised.
  const heMatn = (t) => {
    let n = norm(t)
      .replace(/صلي الله عليه و?سلم|عليه الصلاه والسلام|رضي الله عنهم?ا?|رضي الله عنها/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    n = n.split(/(?:^|\s)(?:رواه|اخرجه|متفق عليه|حديث حسن|حديث صحيح)(?=\s|$)/u)[0];
    const m = n.match(/(?:قال|يقول|قالت)\s*:?\s/u);
    if (m && m.index + m[0].length < n.length * 0.6) n = n.slice(m.index + m[0].length);
    return n.trim();
  };
  const heShingles = (words, k) => {
    const out = new Set();
    for (let i = 0; i + k <= words.length; i++) out.add(words.slice(i, i + k).join(' '));
    return out;
  };
  // Same hadith? Word-shingle containment of the two matns (3-grams, 2-grams for very short texts).
  function heVerify(ours, theirs) {
    const a = heMatn(ours).split(' ').filter(Boolean),
      b = heMatn(theirs).split(' ').filter(Boolean);
    if (a.length < 2 || b.length < 2) return { ok: false, sim: 0, inter: 0, k: 0 };
    const k = Math.min(a.length, b.length) >= 8 ? 3 : 2,
      sa = heShingles(a, k),
      sb = heShingles(b, k);
    let inter = 0;
    for (const x of sa) if (sb.has(x)) inter++;
    const sim = inter / Math.max(1, Math.min(sa.size, sb.size));
    return { ok: sim >= 0.5 && inter >= (k === 3 ? 3 : 2), sim, inter, k };
  }
  const dorarSearch = (text) =>
    'https://dorar.net/hadith/search?q=' +
    encodeURIComponent(heMatn(text).split(' ').slice(0, 6).join(' '));
  const heUrl = (id) =>
    `https://hadeethenc.com/${AR() ? 'ar' : 'en'}/browse/hadith/${encodeURIComponent(id)}`;
  const heOne = (id, lg, signal) =>
    getJSON(`${H10}hadeeths/one/?language=${lg}&id=${encodeURIComponent(id)}`, signal, {
      ttl: 864e5,
      ms: 15000,
    });
  /* HadeethEnc title index (the API has no text search): built once (≈48 requests), kept 7 days, never tied to a page's abort signal. */
  const HE_KEY = 'core:hadeethenc:index:v2';
  let heIndex = null,
    heLoading = null,
    heFailedAt = 0;
  try {
    localStorage.removeItem('core:hadeethenc:index:v1');
  } catch {}
  const heParse = (items) =>
    items.map(([id, t]) => {
      const n = norm(t);
      return {
        id: String(id),
        t: String(t || ''),
        n,
        toks: n.split(' ').filter((w) => w.length > 2 && !H_STOP.has(w)),
      };
    });
  function heCached() {
    if (heIndex) return heIndex;
    try {
      const raw = JSON.parse(store.get(HE_KEY, 'null'));
      if (
        raw &&
        Date.now() - raw.at < 7 * 864e5 &&
        Array.isArray(raw.items) &&
        raw.items.length > 1000
      ) {
        heIndex = heParse(raw.items);
        return heIndex;
      }
    } catch {}
    return null;
  }
  function heLoad(onProgress) {
    const c = heCached();
    if (c) return Promise.resolve(c);
    if (!heLoading && Date.now() - heFailedAt < 600000) return Promise.reject(Error('cooldown'));
    if (!heLoading)
      heLoading = (async () => {
        const roots = await getJSON(`${H10}categories/roots/?language=ar`, undefined, {
          ttl: 864e5,
          ms: 20000,
        });
        const items = [],
          total = roots.reduce((n, r) => n + Number(r.hadeeths_count || 0), 0);
        for (const r of roots) {
          let page = 1,
            last = 1;
          do {
            const d = await getJSON(
              `${H10}hadeeths/list/?language=ar&category_id=${r.id}&per_page=100&page=${page}`,
              undefined,
              { ttl: 864e5, ms: 25000, gap: 300 },
            );
            for (const h of d.data || []) items.push([h.id, h.title]);
            last = Number(d.meta?.last_page) || 1;
            page++;
            onProgress?.(items.length, total);
          } while (page <= last);
        }
        if (items.length < 1000) throw Error('index too small');
        try {
          store.set(HE_KEY, JSON.stringify({ at: Date.now(), items }));
        } catch {}
        heIndex = heParse(items);
        heLoading = null;
        return heIndex;
      })().catch((e) => {
        heLoading = null;
        heFailedAt = Date.now();
        throw e;
      });
    return heLoading;
  }
  // Title candidates: ≥ 60% of a title's content words occur in the hadith text (single-word titles only when the word is long).
  function heCandidates(textAr, k = 3) {
    const idx = heCached();
    if (!idx) return [];
    const body = ' ' + norm(textAr) + ' ',
      out = [];
    for (const it of idx) {
      const toks = it.toks;
      if (!toks.length || (toks.length < 2 && toks[0].length < 5)) continue;
      let hit = 0;
      for (const w of toks) if (body.includes(' ' + w + ' ')) hit++;
      const sc = hit / toks.length;
      if (sc >= 0.6) out.push({ it, sc });
    }
    return out
      .sort((a, b) => b.sc - a.sc || b.it.toks.length - a.it.toks.length)
      .slice(0, k)
      .map((x) => ({ id: x.it.id, title: x.it.t, single: x.it.toks.length < 2, score: x.sc }));
  }
  const verifyLinks = (it) => [
    { label: 'sunnah.com', url: sunnahLink(it.key, it.num) },
    { label: 'dorar.net', url: dorarSearch(it.arabic) },
    { label: 'HadeethEnc', url: `https://hadeethenc.com/${AR() ? 'ar' : 'en'}/home` },
    {
      label: 'islamweb.net',
      url: `https://www.google.com/search?q=${encodeURIComponent(String(it.arabic || '').slice(0, 60) + ' site:islamweb.net')}`,
    },
  ];
  const enrichCache = new Map();
  /**
   * enrichHadith(it, signal, { index: 'cached' | 'build', onProgress, force })
   * it = { key, num, arabic } from hadith-json. Returns
   * { state: 'ok' | 'conflict' | 'na' | 'na-noindex', grades: [{grade, by, source, url, key}], he: {...} | null, heEn, hadithApi, links, indexState }
   */
  async function enrichHadith(
    it,
    signal,
    { index = 'cached', onProgress = null, force = false } = {},
  ) {
    const ck = it.key + ':' + it.num;
    if (!force && enrichCache.has(ck)) {
      try {
        const prev = await enrichCache.get(ck);
        if (!(prev.indexState === 'missing' && (index === 'build' || heCached()))) return prev;
      } catch {}
    }
    const p = (async () => {
      const b = BOOKS[it.key],
        out = {
          key: it.key,
          num: it.num,
          grades: [],
          state: 'na',
          he: null,
          heEn: null,
          hadithApi: null,
          links: verifyLinks(it),
          indexState: '',
        };
      // 4) hadith-api: an edition with grades exists for some books; the text must match this hadith (same edition + number + matn).
      if (b.h1) {
        try {
          const d = await getJSONAny(
            [
              `${H1}editions/${b.h1}/${it.num}.min.json`,
              `${H1RAW}editions/${b.h1}/${it.num}.min.json`,
            ],
            signal,
            { ttl: 864e5, allow404: true, ms: 12000 },
          );
          const h = d?.hadiths?.[0],
            same = !!h && heVerify(it.arabic, String(h.text || '')).ok;
          out.hadithApi = {
            found: !!h,
            same,
            grades: same && Array.isArray(h.grades) ? h.grades.filter((g) => g && g.grade) : [],
          };
          for (const g of out.hadithApi.grades)
            out.grades.push({
              grade: String(g.grade),
              by: String(g.name || ''),
              source: 'fawazahmed0/hadith-api',
              url: `https://github.com/fawazahmed0/hadith-api`,
              key: gradeKey(g.grade),
            });
        } catch (e) {
          if (e?.name === 'AbortError') throw e;
          out.hadithApi = { error: true };
        }
      }
      // 3) HadeethEnc: the pinned id first, then the title index (built now only when asked to).
      const cand = [];
      const pin = HE_PIN[it.key]?.[it.num];
      if (pin) cand.push({ id: pin, pinned: true, single: false });
      let idx = heCached();
      if (!idx && index === 'build') {
        try {
          idx = await heLoad(onProgress);
        } catch {}
      }
      if (idx) {
        for (const c of heCandidates(it.arabic)) if (!cand.some((x) => x.id === c.id)) cand.push(c);
      } else out.indexState = 'missing';
      for (const c of cand.slice(0, 4)) {
        if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
        try {
          const h = await heOne(c.id, 'ar', signal),
            v = heVerify(it.arabic, h.hadeeth || '');
          if (!v.ok || (c.single && v.sim < 0.6)) continue;
          out.he = {
            id: String(c.id),
            title: h.title || '',
            grade: h.grade || '',
            attribution: h.attribution || '',
            reference: h.reference || '',
            explanation: h.explanation || '',
            hints: Array.isArray(h.hints) ? h.hints : [],
            words: Array.isArray(h.words_meanings) ? h.words_meanings : [],
            sim: v.sim,
            pinned: !!c.pinned,
            url: heUrl(c.id),
          };
          if (h.grade)
            out.grades.push({
              grade: String(h.grade),
              by: '',
              source: 'HadeethEnc',
              url: heUrl(c.id),
              key: gradeKey(h.grade),
            });
          if (!AR()) {
            try {
              const e = await heOne(c.id, 'en', signal);
              out.heEn = {
                grade: e.grade || '',
                attribution: e.attribution || '',
                explanation: e.explanation || '',
                hints: Array.isArray(e.hints) ? e.hints : [],
                words: Array.isArray(e.words_meanings) ? e.words_meanings : [],
              };
            } catch {}
          }
          break;
        } catch (e) {
          if (e?.name === 'AbortError') throw e;
        }
      }
      const keys = new Set(out.grades.map((g) => g.key));
      out.state = out.grades.length
        ? keys.size > 1
          ? 'conflict'
          : 'ok'
        : out.indexState === 'missing'
          ? 'na-noindex'
          : 'na';
      return out;
    })();
    enrichCache.set(ck, p);
    try {
      return await p;
    } catch (e) {
      enrichCache.delete(ck);
      throw e;
    }
  }
  // Grade cell renderer shared by the section cards, the book page and the All-page preview.
  function gradeHTML(r, { compact = false, links = null } = {}) {
    const vl = links || r?.links || [];
    const linksHTML = vl.length
      ? `<span class="is-verifylinks">${E(L('تحقق من المصادر الأصلية', 'Verify with the original sources'))}: ${vl.map((l) => `<a href="${E(l.url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${E(l.label)} ↗</a>`).join(' · ')}</span>`
      : '';
    const na = (extra) =>
      `<span class="is-gradena">${E(L('الدرجة غير متوفرة من المصدر الحالي', 'Grade not available from the current source'))}${extra ? ' · ' + E(extra) : ''}</span>`;
    if (!r || !Array.isArray(r.grades)) return na('') + ' ' + linksHTML;
    const chips = r.grades
      .map(
        (g) =>
          `<span class="is-gradechip" dir="auto"><b>${E(g.grade)}</b><small class="is-gradesrc" dir="ltr">${E(L('المصدر', 'Source'))}: <a href="${E(g.url)}" target="_blank" rel="noopener noreferrer">${E(g.source)}</a>${g.by ? ' · ' + E(g.by) : ''}</small></span>`,
      )
      .join(' ');
    if (r.state === 'conflict')
      return `<p class="is-notice is-gradeconflict">${I('warn')}<span>${E(L('توجد أحكام مختلفة في المصادر. لا يرجّح Core بينها؛ افتح المصادر للمقارنة.', 'The sources give different grades. Core does not choose between them; open the sources to compare.'))}</span></p>${chips}${compact ? '' : ' ' + linksHTML}`;
    if (r.state === 'ok') return chips + (compact ? '' : ' ' + linksHTML);
    return (
      na(
        r.state === 'na-noindex'
          ? L('فهرس الموسوعة الحديثية لم يُبنَ بعد', 'the HadeethEnc index is not built yet')
          : r.hadithApi?.found && !r.hadithApi.same
            ? L(
                'نص hadith-api لا يطابق هذا الحديث فلم تُنقل درجته',
                'the hadith-api text does not match this hadith, so its grade was not copied',
              )
            : '',
      ) +
      ' ' +
      linksHTML
    );
  }
  function heExplainHTML(r, it) {
    const list = (v) =>
      Array.isArray(v) && v.length
        ? `<ul>${v.map((x) => `<li dir="auto">${E(typeof x === 'string' ? x : [x.word, x.meaning].filter(Boolean).join(': '))}</li>`).join('')}</ul>`
        : '';
    const links = ` <a class="im-btn" href="${E(dorarSearch(it.arabic))}" target="_blank" rel="noopener noreferrer">dorar.net ↗</a>`;
    if (!r?.he)
      return `<span class="is-gradena">${E(L('لم يُعثر على هذا الحديث في الموسوعة الحديثية بعد التحقق من النص', 'This hadith was not found in HadeethEnc after text verification'))}${r?.indexState === 'missing' ? ' · ' + E(L('الفهرس غير مبني بعد', 'index not built yet')) : ''}</span>${links}`;
    const h = r.he,
      en = r.heEn,
      pick = (k) => (en && en[k] && (!Array.isArray(en[k]) || en[k].length) ? en[k] : h[k]);
    return `<div class="is-he"><b dir="auto">${E(h.title)}</b>${h.attribution ? `<span class="is-gradechip" dir="auto">${E(L('التخريج', 'Attribution'))}: ${E(pick('attribution'))} <small dir="ltr">HadeethEnc</small></span>` : ''}${pick('explanation') ? `<p dir="auto">${E(pick('explanation'))}</p>` : `<p>${NA()}</p>`}${list(pick('hints')) ? `<b>${E(L('من فوائد الحديث', 'Lessons'))}</b>${list(pick('hints'))}` : ''}${list(pick('words')) ? `<b>${E(L('معاني الكلمات', 'Word meanings'))}</b>${list(pick('words'))}` : ''}${h.reference ? `<p class="is-heref" dir="auto"><b>${E(L('المرجع', 'Reference'))}:</b> ${E(h.reference)}</p>` : ''}<small class="is-hesim" dir="ltr">${E(L('تطابق النص مع الموسوعة', 'Text match with HadeethEnc'))}: ${Math.round(h.sim * 100)}%${h.pinned ? ' · ' + E(L('مطابقة مسبقة', 'pre-matched')) : ''}</small><a class="is-origin" href="${E(h.url)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>HadeethEnc.com</span></a></div>${links}`;
  }
  // Fill the grade / attribution / explanation cells of one hadith card (section pages). Idempotent per card.
  async function enrichInto(key, num, c, card) {
    const book = loaded.get(key),
      it = book?.items.find((x) => x.num === num);
    if (!it || !card || card.dataset.enriched === 'busy') return;
    const gradeCell = card.querySelector(`.is-grade[data-grade="${key}:${num}"]`),
      expCell = card.querySelector(`.is-explain[data-explain="${key}:${num}"]`),
      attrSlot = card.querySelector(`.is-heattr[data-heattr="${key}:${num}"]`);
    card.dataset.enriched = 'busy';
    if (gradeCell) gradeCell.innerHTML = wait(L('جارٍ التحقق من المصادر…', 'Checking the sources…'));
    if (expCell)
      expCell.innerHTML = wait(
        heCached()
          ? L('جارٍ جلب الشرح…', 'Fetching the explanation…')
          : L(
              'جارٍ تجهيز فهرس الموسوعة الحديثية (مرة واحدة)…',
              'Preparing the HadeethEnc index (one time)…',
            ),
      );
    try {
      const r = await enrichHadith(it, c.ctl.signal, {
        index: 'build',
        onProgress: (n, total) => {
          if (alive(c) && expCell)
            expCell.innerHTML = wait(
              L(
                `جارٍ تحميل فهرس الموسوعة الحديثية (${arabicDigits(n)} / ${arabicDigits(total)})…`,
                `Loading the HadeethEnc index (${n} / ${total})…`,
              ),
            );
        },
      });
      if (!alive(c)) return;
      if (gradeCell) gradeCell.innerHTML = gradeHTML(r);
      if (attrSlot)
        attrSlot.innerHTML = r.he?.attribution
          ? ` · <span dir="auto">${E(L('التخريج', 'Attribution'))}: ${E(r.he.attribution)}</span> <small dir="ltr">HadeethEnc</small>`
          : '';
      if (expCell) expCell.innerHTML = heExplainHTML(r, it);
      card.dataset.enriched = 'done';
    } catch (e) {
      if (!alive(c)) return;
      card.dataset.enriched = '';
      if (gradeCell) gradeCell.innerHTML = gradeHTML(null, { links: verifyLinks(it) });
      if (expCell)
        expCell.innerHTML = failed(
          L(
            'تعذر جلب الشرح من المصادر الحالية.',
            'The explanation could not be fetched from the current sources.',
          ),
        );
    }
  }
  // Shown when hadith-json (CDN and mirror) could not be read: the honest state plus the verification sources.
  function hadithFailHTML(key, q = '') {
    const b = BOOKS[key] || BOOKS.nawawi40,
      head = String(q || b.ar).slice(0, 80);
    const links = [
      { label: 'sunnah.com', url: `https://sunnah.com/${b.sunnah}` },
      { label: 'dorar.net', url: `https://dorar.net/hadith/search?q=${encodeURIComponent(head)}` },
      { label: 'HadeethEnc', url: `https://hadeethenc.com/${AR() ? 'ar' : 'en'}/home` },
      {
        label: 'islamweb.net',
        url: `https://www.google.com/search?q=${encodeURIComponent(head + ' site:islamweb.net')}`,
      },
    ];
    return `<div class="is-hfail"><p class="is-notice">${I('warn')}<span>${E(L('تعذر جلب بيانات الحديث من المصادر الحالية.', 'The hadith data could not be fetched from the current sources.'))}<br>${E(L('يمكنك فتح مصادر التحقق التالية.', 'You can open the following verification sources.'))}</span></p><div class="is-chips">${links.map((l) => `<a href="${E(l.url)}" target="_blank" rel="noopener noreferrer" dir="ltr">${E(l.label)} ↗</a>`).join('')}</div></div>`;
  }
  const failedBooksNote = (keys) =>
    keys.length
      ? `<p class="is-notice">${I('warn')}<span>${E(L('تعذر تحميل: ', 'Could not load: '))}${E(keys.map((k) => (AR() ? BOOKS[k].ar : BOOKS[k].en)).join('، '))}</span></p>`
      : '';
  async function hadithSection(c, q, params) {
    const lg = AR() ? 'ar' : 'en',
      hid = params.get('hid'),
      cid = params.get('cid'),
      pg = Math.max(1, Number(params.get('pg')) || 1),
      bookP = params.get('book'),
      numP = Number(params.get('num')) || 0,
      chP = params.get('ch');
    if (hid) return hadithOne(c, lg, hid, cid, pg);
    if (cid) return hadithList(c, lg, cid, pg);
    if (bookP && BOOKS[bookP]) return bookPage(c, bookP, numP, chP);
    if (q) return hadithSearch(c, q, params.get('deep') === '1');
    return hadithHome(c, lg);
  }
  async function hadithHome(c, lg) {
    body().innerHTML = `<p class="is-note">${E(L('ابحث بنص الحديث أو جزء منه أو بالمعنى من الحقل أعلاه؛ البحث يجري محليًا داخل كتب محمّلة من hadith-json. أو تصفّح الكتب والأبواب، أو موضوعات الموسوعة الحديثية (HadeethEnc) بالشرح ودرجة الحديث.', 'Search by text, fragment or meaning above; the search runs locally over books downloaded from hadith-json. Or browse the books and chapters, or HadeethEnc themes with explanations and grading.'))}</p>
      <h2 class="is-h2">${E(L('تصفح الكتب', 'Browse the books'))}</h2>
      <div class="is-grid">${Object.entries(BOOKS)
        .map(
          ([k, b]) =>
            `<a class="is-tile" href="${E(href('', 'hadith', { book: k }))}"><b dir="auto">${E(AR() ? b.ar : b.en)}</b><small dir="ltr">${E(AR() ? b.en : b.ar)} · ${b.mb} MB</small></a>`,
        )
        .join('')}</div>
      <h2 class="is-h2">${E(L('موضوعات الموسوعة الحديثية', 'HadeethEnc themes'))} <small dir="ltr">HadeethEnc</small></h2><div id="is-he-roots">${wait()}</div>`;
    try {
      const cats = await getJSON(`${H10}categories/roots/?language=${lg}`, c.ctl.signal, {
        ttl: 864e5,
      });
      if (!alive(c)) return;
      root.querySelector('#is-he-roots').innerHTML =
        `<div class="is-grid">${(cats || []).map((z) => `<a class="is-tile" href="${E(href('', 'hadith', { cid: z.id }))}"><b dir="auto">${E(z.title)}</b><small dir="ltr">${arabicDigits(z.hadeeths_count)} ${E(L('حديثًا', 'hadiths'))}</small></a>`).join('')}</div>`;
    } catch {
      if (alive(c)) root.querySelector('#is-he-roots').innerHTML = failed();
    }
  }
  async function hadithSearch(c, q, deep) {
    const asked = bookFromQuery(q);
    const quick = asked ? [asked] : Object.keys(BOOKS).filter((k) => BOOKS[k].quick);
    const all = deep ? Object.keys(BOOKS) : quick;
    const label = all.map((k) => (AR() ? BOOKS[k].ar : BOOKS[k].en)).join('، ');
    body().innerHTML = `<div class="is-hsearchhead"><p class="is-note">${E(deep ? L('بحث عميق: يجري البحث في كل الكتب الـ١٦ محليًا بعد تحميلها (نحو ٧٥ ميجابايت مرة واحدة، تبقى في ذاكرة المتصفح).', 'Deep search: all 16 books are searched locally after a one-time download (about 75 MB, kept in the browser cache).') : L('البحث يجري محليًا في: ', 'Searching locally in: ') + label)}</p>${deep ? '' : `<a class="im-btn" href="${E(href(q, 'hadith', { deep: 1 }))}">${I('layers')}<span>${E(L('بحث عميق في كل الكتب', 'Deep search in all books'))}</span></a>`}</div>
      ${chips(
        Object.keys(BOOKS)
          .filter((k) => BOOKS[k].nine || BOOKS[k].quick || k === 'bulugh')
          .map((k) => [
            (
              q
                .replace(
                  /(?:صحيح|سنن|جامع|موطا|مسند|رياض الصالحين|بلوغ المرام|الاربعين|الأربعين|النووية|البخاري|مسلم|أبي داود|ابي داود|الترمذي|النسائي|ابن ماجه|مالك|أحمد|الدارمي|bukhari|muslim|abu dawud|tirmidhi|nasai|ibn majah|malik|ahmad|darimi|nawawi|riyad)/giu,
                  ' ',
                )
                .replace(/\s+/g, ' ')
                .trim() +
              ' ' +
              BOOKS[k].ar
            ).trim(),
            AR() ? BOOKS[k].ar : BOOKS[k].en,
          ]),
        'hadith',
        asked ? q.trim() : '',
      )}
      <div id="is-progress" class="is-progress" hidden></div><div id="is-results">${wait()}</div>`;
    mountDeck(c, q, L('نوافذ البحث · الحديث', 'Search windows · Hadith'));
    const prog = root.querySelector('#is-progress'),
      res = root.querySelector('#is-results');
    const books = [],
      failedKeys = [];
    try {
      for (const k of all) {
        if (!alive(c)) return;
        prog.hidden = false;
        prog.innerHTML = `<i></i><span>${E(L('جارٍ تحميل', 'Loading'))} ${E(AR() ? BOOKS[k].ar : BOOKS[k].en)} (${BOOKS[k].mb} MB)…</span>`;
        try {
          books.push(await loadBook(k, c.ctl.signal));
        } catch (e) {
          if (c.ctl.signal.aborted) return;
          failedKeys.push(k);
        }
        const hits = searchBooks(books, q);
        res.innerHTML = hits.length
          ? `<h2 class="is-h2">${E(L('نتائج مطابقة', 'Matching hadiths'))} <small>${arabicDigits(hits.length)}</small></h2>` +
            hits.map((h) => hadithCard(h)).join('')
          : wait(L('لا مطابقات بعد…', 'No matches yet…'));
      }
      prog.hidden = true;
      const hits = searchBooks(books, q);
      if (!books.length) res.innerHTML = hadithFailHTML(asked || all[0], q) + sources(['H2']);
      else if (!hits.length)
        res.innerHTML =
          failedBooksNote(failedKeys) +
          empty(
            L(
              'لا توجد أحاديث مطابقة في الكتب المحمّلة. جرّب كلمات أقل، أو البحث العميق، أو كتابًا آخر.',
              'No matching hadiths in the loaded books. Try fewer words, the deep search, or another book.',
            ),
          );
      else
        res.insertAdjacentHTML(
          'beforeend',
          failedBooksNote(failedKeys) +
            `<p class="is-note">${E(L('نتائج مقاربة تُعرض بترتيب التطابق. اضغط «عرض الدرجة والشرح» في كل بطاقة لجلبهما من مصدرهما بعد التحقق من تطابق النص.', 'Close matches are ordered by match strength. Use "Show grade & explanation" on each card to fetch them from their sources after the text is verified.'))}</p>` +
            sources(['H2', 'H1', 'H10']) +
            notice(),
        );
    } catch {
      if (alive(c)) res.innerHTML = hadithFailHTML(asked || all[0], q);
    }
  }
  async function bookPage(c, key, num, chP) {
    const b = BOOKS[key];
    body().innerHTML = `<div class="is-progress"><i></i><span>${E(L('جارٍ تحميل', 'Loading'))} ${E(AR() ? b.ar : b.en)} (${b.mb} MB)…</span></div>`;
    let book;
    try {
      book = await loadBook(key, c.ctl.signal);
    } catch {
      if (alive(c)) body().innerHTML = hadithFailHTML(key) + sources(['H2']);
      return;
    }
    if (!alive(c)) return;
    const title = AR() ? book.meta?.arabic?.title || b.ar : book.meta?.english?.title || b.en,
      author = AR() ? book.meta?.arabic?.author || '' : book.meta?.english?.author || '';
    const count = Number(book.meta?.length) || book.items.length;
    const srcLine = `<small dir="auto">${author ? E(author) + ' · ' : ''}${arabicDigits(count)} ${E(L('حديثًا', 'hadiths'))} · <span dir="ltr">AhmedBaset/hadith-json v1.2.0</span></small>`;
    const openSrc = `<a class="im-btn" href="https://sunnah.com/${E(b.sunnah)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('فتح المصدر', 'Open the source'))} · sunnah.com</span></a>`;
    const single = book.chapters.length <= 1;
    if (num) {
      const it = book.items.find((x) => x.num === num);
      body().innerHTML =
        `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'hadith', single ? { book: key } : { book: key, ch: it?.chapterId }))}">${I('back')}<span>${E(single ? L('رجوع إلى الكتاب', 'Back to the book') : L('رجوع إلى الباب', 'Back to the chapter'))}</span></a><h2 dir="auto">${E(title)}</h2>${srcLine}</div>` +
        (it
          ? hadithCard(it, { full: true })
          : empty(
              L(
                'لا يوجد حديث بهذا الرقم في ملف البيانات.',
                'No hadith with this number in the data file.',
              ),
            )) +
        sources(['H2', 'H1', 'H10']) +
        notice();
      if (it)
        void enrichInto(
          key,
          num,
          c,
          root.querySelector(`.is-hadith[data-hkey="${key}"][data-hnum="${num}"]`),
        );
      return;
    }
    const listHTML = (items) =>
      items
        .slice(0, 80)
        .map((h) => hadithCard(h))
        .join('') +
      (items.length > 80
        ? `<p class="is-note">${E(L('يُعرض أول ٨٠ حديثًا؛ استخدم البحث للوصول إلى البقية.', 'The first 80 hadiths are shown; use the search for the rest.'))}</p>`
        : '');
    const lazyNote = `<p class="is-note">${E(L('الدرجة والشرح يُجلبان لكل حديث عند الطلب من hadith-api والموسوعة الحديثية بعد التحقق من تطابق النص؛ ما لا يعيده المصدر يظهر «الدرجة غير متوفرة من المصدر الحالي».', 'Grade and explanation are fetched per hadith on demand from hadith-api and HadeethEnc after the text is verified; whatever the source does not return is shown as "Grade not available from the current source".'))}</p>`;
    if (chP !== null && chP !== undefined && chP !== '') {
      const chId = Number(chP),
        ch = book.chapters.find((x) => Number(x.id) === chId),
        items = book.items.filter((x) => x.chapterId === chId);
      body().innerHTML =
        `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'hadith', { book: key }))}">${I('back')}<span>${E(L('أبواب الكتاب', 'Chapters'))}</span></a><h2 dir="auto">${E(ch ? (AR() ? ch.arabic : ch.english) : '')}</h2><small>${E(title)} · ${arabicDigits(items.length)} ${E(L('حديثًا', 'hadiths'))}</small></div>` +
        lazyNote +
        listHTML(items) +
        sources(['H2', 'H1', 'H10']) +
        notice();
      return;
    }
    // Single-chapter collections (the forties) list their hadiths directly: name, author, count from the data file, numbered texts, source.
    if (single) {
      body().innerHTML =
        `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'hadith'))}">${I('back')}<span>${E(L('الكتب', 'Books'))}</span></a><h2 dir="auto">${E(title)}</h2>${srcLine}${openSrc}</div>` +
        lazyNote +
        listHTML(book.items) +
        sources(['H2', 'H1', 'H10']) +
        notice();
      return;
    }
    body().innerHTML =
      `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'hadith'))}">${I('back')}<span>${E(L('الكتب', 'Books'))}</span></a><h2 dir="auto">${E(title)}</h2>${srcLine}${openSrc}</div>
      <div class="is-rows">${book.chapters.map((ch) => `<article class="is-row"><h3 dir="auto"><a href="${E(href('', 'hadith', { book: key, ch: ch.id }))}">${E(AR() ? ch.arabic : ch.english)}</a></h3><small dir="auto">${E(AR() ? ch.english : ch.arabic)} · ${arabicDigits(book.items.filter((x) => x.chapterId === Number(ch.id)).length)}</small></article>`).join('')}</div>` +
      sources(['H2']);
  }
  async function hadithList(c, lg, cid, pg) {
    const d = await getJSON(
      `${H10}hadeeths/list/?language=${lg}&category_id=${encodeURIComponent(cid)}&per_page=20&page=${pg}`,
      c.ctl.signal,
      { ttl: 36e5 },
    );
    if (!alive(c)) return;
    const cats = await getJSON(`${H10}categories/roots/?language=${lg}`, c.ctl.signal, {
      ttl: 864e5,
    }).catch(() => []);
    if (!alive(c)) return;
    const title = (cats || []).find((z) => String(z.id) === String(cid))?.title || '',
      last = Number(d.meta?.last_page) || 1;
    body().innerHTML =
      `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'hadith'))}">${I('back')}<span>${E(L('الموضوعات', 'Themes'))}</span></a><h2 dir="auto">${E(title)}</h2><small dir="ltr">${arabicDigits(d.meta?.total_items || 0)} ${E(L('حديثًا', 'hadiths'))} · ${E(L('صفحة', 'page'))} ${arabicDigits(pg)} / ${arabicDigits(last)}</small></div>
      <div class="is-rows">${(d.data || []).map((h) => `<article class="is-row"><h3 dir="auto"><a href="${E(href('', 'hadith', { cid, hid: h.id, pg }))}">${E(h.title)}</a></h3><small dir="ltr">HadeethEnc</small></article>`).join('')}</div>
      <div class="is-pager">${pg > 1 ? `<a class="im-btn" href="${E(href('', 'hadith', { cid, pg: pg - 1 }))}">${I('left')}<span>${E(L('السابق', 'Previous'))}</span></a>` : ''}${pg < last ? `<a class="im-btn" href="${E(href('', 'hadith', { cid, pg: pg + 1 }))}"><span>${E(L('التالي', 'Next'))}</span>${I('right')}</a>` : ''}</div>` +
      sources(['H10']);
  }
  async function hadithOne(c, lg, hid, cid, pg) {
    const h = await getJSON(
      `${H10}hadeeths/one/?language=${lg}&id=${encodeURIComponent(hid)}`,
      c.ctl.signal,
      { ttl: 864e5 },
    );
    if (!alive(c)) return;
    const list = (v) =>
      Array.isArray(v) && v.length
        ? `<ul>${v.map((x) => `<li dir="auto">${E(typeof x === 'string' ? x : [x.word, x.meaning].filter(Boolean).join(': '))}</li>`).join('')}</ul>`
        : '';
    body().innerHTML =
      `<div class="is-surahhead"><a class="im-btn" href="${E(cid ? href('', 'hadith', { cid, pg }) : href('', 'hadith'))}">${I('back')}<span>${E(L('رجوع إلى القائمة', 'Back to the list'))}</span></a></div>
      <article class="is-sheet"><h2 dir="auto">${E(h.title || '')}</h2><p class="is-ayahtext" lang="ar" dir="rtl">${E(h.hadeeth_ar || h.hadeeth || '')}</p>${lg !== 'ar' && h.hadeeth ? `<p dir="auto">${E(h.hadeeth)}</p>` : ''}
        <div class="is-meta">${h.attribution ? `<span dir="auto">${E(L('التخريج', 'Attribution'))}: ${E(h.attribution)}</span>` : `<span>${E(L('التخريج', 'Attribution'))}: ${NA()}</span>`}${h.grade ? `<span dir="auto">${E(L('الدرجة', 'Grade'))}: ${E(h.grade)}</span>` : `<span>${E(L('الدرجة', 'Grade'))}: ${NA()}</span>`}</div>
        ${h.explanation ? `<h3>${E(L('الشرح', 'Explanation'))}</h3><p dir="auto">${E(h.explanation)}</p>` : ''}${list(h.hints) ? `<h3>${E(L('من فوائد الحديث', 'Lessons from the hadith'))}</h3>${list(h.hints)}` : ''}${list(h.words_meanings) ? `<h3>${E(L('معاني الكلمات', 'Word meanings'))}</h3>${list(h.words_meanings)}` : ''}
        <footer class="is-cardfoot"><span class="is-verify">${I('warn')}${E(L('تحقق من المصدر', 'Verify with the source'))}</span><a class="is-origin" href="https://hadeethenc.com/${lg}/browse/hadith/${encodeURIComponent(hid)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>HadeethEnc.com</span></a></footer></article>` +
      sources(['H10']) +
      notice();
    mountDeck(c, (h.title || '').slice(0, 80), L('نوافذ البحث', 'Search windows'));
  }

  /* ======================================================================
   * TAFSIR
   * ==================================================================== */
  async function tafsirSection(c, q, params) {
    const refP = latinDigits(params.get('ref') || '').match(/^(\d{1,3}):(\d{1,3})$/);
    const refs = refP ? [[+refP[1], +refP[2]]] : IN.refsIn(q || '');
    const s0 = refs[0]?.[0] || IN.surahIn(q || '') || 0;
    const meta = await Quran.meta(c.ctl.signal);
    if (!alive(c)) return;
    const form = (s, a) =>
      `<form class="is-form" id="is-tafsir-form"><label>${E(L('السورة', 'Surah'))}<select name="s">${SURAHS.map((z) => `<option value="${z.number}" ${z.number === s ? 'selected' : ''}>${arabicDigits(z.number)} · ${E(AR() ? z.ar : z.en)}</option>`).join('')}</select></label><label>${E(L('الآية', 'Ayah'))}<input name="a" type="number" min="1" max="286" required value="${a || 1}"></label><button type="submit">${E(L('عرض التفسير', 'Show tafsir'))}</button></form>`;
    if (!refs.length) {
      body().innerHTML =
        form(s0 || 1, 1) +
        `<p class="is-note">${E(L('اختر السورة ورقم الآية، أو اكتب في الحقل أعلاه «تفسير آية الكرسي» أو «البقرة ٢٥٥»، أو كلمة للبحث في نص التفسير الميسر.', 'Choose a surah and ayah, type "tafsir 2:255" above, or a word to search the Muyassar tafsir text.'))}</p><div id="is-results">${q ? wait() : ''}</div>`;
      if (q) {
        try {
          const d = await getJSON(
            S2 +
              `search/${encodeURIComponent(
                IN.norm(q)
                  .replace(/تفسير|معني|اي[هة]/g, ' ')
                  .trim() || q,
              )}/all/ar.muyassar`,
            c.ctl.signal,
            { ms: 15000, allow404: true },
          );
          if (!alive(c)) return;
          const hits = (d?.data?.matches || []).slice(0, 40);
          root.querySelector('#is-results').innerHTML = hits.length
            ? `<h2 class="is-h2">${E(L('مطابقات في التفسير الميسر', 'Matches in Tafsir al-Muyassar'))} <small>${arabicDigits(hits.length)}</small></h2><div class="is-rows">${hits.map((v) => `<article class="is-row"><h3 dir="auto"><a href="${E(href('', 'tafsir', { ref: v.surah.number + ':' + v.numberInSurah }))}">${E(v.surah.name)} · ${arabicDigits(v.numberInSurah)}</a></h3><p lang="ar" dir="rtl">${E(stripBOM(v.text))}</p><small dir="ltr">AlQuran Cloud · ar.muyassar</small></article>`).join('')}</div>` +
              notice()
            : empty();
        } catch {
          if (alive(c)) root.querySelector('#is-results').innerHTML = failed();
        }
      }
      mountDeck(c, q, L('نوافذ البحث · التفسير', 'Search windows · Tafsir'));
      return;
    }
    const [s, a] = refs[0],
      su = Quran.surah(s);
    if (a < 1 || a > su.verses) {
      body().innerHTML =
        form(s, 1) +
        empty(
          L('لا توجد آية بهذا الرقم في هذه السورة.', 'This surah has no ayah with that number.'),
        );
      return;
    }
    const info = await Quran.ayah(s, a, c.ctl.signal);
    if (!alive(c)) return;
    body().innerHTML =
      form(s, a) +
      `<article class="is-sheet"><h2 lang="ar" dir="rtl">${E(surahTitle(s))} · ${E(L('الآية', 'Ayah'))} ${arabicDigits(a)}</h2>${info ? `<p class="is-ayahtext" lang="ar" dir="rtl">${E(info.text)} <span class="is-ayahnum">﴿${arabicDigits(a)}﴾</span></p>` : `<p>${NA()}</p>`}<div class="is-ayahacts"><a class="im-btn" href="${E(href('', 'quran', { ayah: s + ':' + a }))}">${I('book')}<span>${E(L('صفحة الآية في القرآن', 'Ayah page in the Quran section'))}</span></a><button type="button" class="im-btn" data-is-act="listen" data-ref="${s}:${a}">${I('play')}<span>${E(L('استماع للآية', 'Listen'))}</span></button></div></article>
      <h2 class="is-h2">${E(L('التفاسير جنبًا إلى جنب', 'Tafsirs side by side'))} <small dir="ltr">spa5k/tafsir_api</small></h2><div id="is-tafsirs">${wait()}</div>
      <div class="is-pager">${a > 1 ? `<a class="im-btn" href="${E(href('', 'tafsir', { ref: s + ':' + (a - 1) }))}">${I('left')}<span>${E(L('الآية السابقة', 'Previous ayah'))}</span></a>` : ''}<a class="im-btn" href="https://quran.com/${s}/${a}/tafsirs" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('المصدر الأصلي', 'Original source'))}</span></a>${a < su.verses ? `<a class="im-btn" href="${E(href('', 'tafsir', { ref: s + ':' + (a + 1) }))}"><span>${E(L('الآية التالية', 'Next ayah'))}</span>${I('right')}</a>` : ''}</div>
      <div id="is-tafsir-audio"></div>` +
      sources(['S5', 'S2', 'S4', 'S6']) +
      notice();
    mountDeck(
      c,
      `تفسير ${surahTitle(s)} الآية ${a}`,
      L('نوافذ البحث · التفسير', 'Search windows · Tafsir'),
    );
    ytStrip(
      c,
      `تفسير ${surahTitle(s)} الآية ${a}`,
      L('فيديوهات التفسير (يوتيوب)', 'Tafsir videos (YouTube)'),
    );
    const eds = AR() ? TAFSIR_AR : [TAFSIR_AR[0], ...TAFSIR_EN, ...TAFSIR_AR.slice(1, 4)];
    const html = await tafsirRow(c, s, a, eds);
    if (!alive(c)) return;
    const box = root.querySelector('#is-tafsirs');
    if (box) box.innerHTML = html;
    if (!AR()) {
      try {
        const d = await getJSON(`${S4}${s}_${a}.json`, c.ctl.signal, {
          ttl: 864e5,
          allow404: true,
        });
        if (alive(c) && d?.tafsirs?.length && box)
          box.insertAdjacentHTML(
            'afterend',
            `<h3 class="is-h3">quranapi.pages.dev (English)</h3><div class="is-tafsirrow" tabindex="0">${d.tafsirs
              .slice(0, 3)
              .map(
                (t) =>
                  `<article class="is-tafsircard"><h3 dir="ltr">${E(t.author || '')}</h3><div dir="ltr" class="is-md">${render(String(t.content || '').slice(0, 9000))}</div></article>`,
              )
              .join('')}</div>`,
          );
      } catch {}
    }
    try {
      const d = await getJSON(S6 + 'tafsir?tafsir=1&language=ar', c.ctl.signal, { ttl: 864e5 });
      if (!alive(c)) return;
      const rows = (d?.tafasir?.soar || []).filter((x) => Number(x.sura_id) === s);
      const ab = root.querySelector('#is-tafsir-audio');
      if (ab && rows.length)
        ab.innerHTML = `<h3 class="is-h3">${E(L('تفسير صوتي للسورة', 'Audio tafsir of the surah'))} · <small dir="auto">${E(d.tafasir.name)}</small> <small dir="ltr">MP3Quran</small></h3><div class="is-chips">${rows
          .slice(0, 12)
          .map(
            (x) =>
              `<button type="button" data-is-play="${E(x.url)}" data-title="${E(x.name)}" data-via="MP3Quran">${I('play')} ${E(x.name)}</button>`,
          )
          .join('')}</div>`;
    } catch {}
  }

  /* ======================================================================
   * FIQH & FATWA (links and windows only; no model text)
   * ==================================================================== */
  const FATWA_HOSTS = [
    'islamqa.info',
    'islamqa.com',
    'islamweb.net',
    'islamweb.com',
    'binbaz.org.sa',
    'dar-alifta.org',
    'dar-alifta.gov.eg',
    'dorar.net',
    'alukah.net',
    'islamonline.net',
    'binothaimeen.net',
    'aliftaa.jo',
    'islamqa.org',
    'al-eman.com',
    'islamway.net',
    'saaid.net',
    'alifta.gov.sa',
    'e-cfr.org',
    'azhar.eg',
    'islamtoday.net',
    'ferkous.com',
    'almoslim.net',
    'ibnbaz.org.sa',
    'awqaf.gov.ae',
    'awqaf.gov.kw',
    'iifa-aifi.org',
    'alfawzan.af.org.sa',
    'lohaidan.af.org.sa',
    'al-badr.net',
    'alkahf.net',
    'islamqa.info',
  ];
  const FATWA_SITES = [
    ['islamweb.net', 'إسلام ويب', 'Islamweb'],
    ['binbaz.org.sa', 'موقع الشيخ ابن باز', 'Ibn Baz'],
    ['dar-alifta.org', 'دار الإفتاء المصرية', 'Dar al-Ifta (Egypt)'],
    ['islamqa.info', 'الإسلام سؤال وجواب', 'IslamQA'],
    ['binothaimeen.net', 'موقع الشيخ ابن عثيمين', 'Ibn Uthaymeen'],
    ['alfawzan.af.org.sa', 'موقع الشيخ صالح الفوزان', 'Al-Fawzan'],
    ['lohaidan.af.org.sa', 'موقع الشيخ صالح اللحيدان', 'Al-Luhaidan'],
    ['al-badr.net', 'موقع الشيخ عبد الرزاق البدر', 'Al-Badr'],
  ];
  const isFatwaHost = (u) => {
    const h = hostOf(u);
    return FATWA_HOSTS.some((x) => h === x || h.endsWith('.' + x));
  };
  const siteLabel = (u) => {
    const h = hostOf(u);
    const hit = FATWA_SITES.find(([d]) => h === d || h.endsWith('.' + d));
    return hit ? (AR() ? hit[1] : hit[2]) : h;
  };
  const TOPICS = [
    ['الطهارة والوضوء', 'أحكام الطهارة والوضوء'],
    ['الصلاة', 'أحكام الصلاة'],
    ['الزكاة', 'أحكام الزكاة'],
    ['الصيام', 'أحكام الصيام'],
    ['الحج والعمرة', 'أحكام الحج والعمرة'],
    ['المعاملات المالية', 'أحكام البيوع والمعاملات المالية'],
    ['الأسرة والزواج', 'أحكام الزواج والأسرة'],
    ['الأطعمة والأشربة', 'أحكام الأطعمة والأشربة'],
    ['اللباس والزينة', 'أحكام اللباس والزينة'],
    ['الجنائز', 'أحكام الجنائز'],
    ['الأيمان والنذور', 'أحكام الأيمان والنذور'],
  ];
  const topicOf = (q) => {
    const n = norm(q);
    return (
      TOPICS.find(([lbl, full]) =>
        norm(full)
          .split(' ')
          .slice(1)
          .some((w) => w.length > 3 && n.includes(w)),
      )?.[0] || ''
    );
  };
  function askDialogHTML() {
    return `<details class="is-ask"><summary class="im-primary">${I('scroll')}<span>${E(L('اسأل أهل العلم (المواقع الرسمية)', 'Ask a scholar (official sites)'))}</span></summary><div class="is-askbody"><p class="is-note">${E(L('روابط صفحات «إرسال سؤال» لم تُضف بعد؛ لن نخمّن روابط. يمكنك فتح الموقع الرسمي نفسه.', 'The "submit a question" links are not added yet; links are never guessed. You can open the official site itself.'))}</p><div class="is-asklist">${FATWA_SITES.map(([d, ar, en]) => `<div class="is-askrow"><b dir="auto">${E(AR() ? ar : en)}</b><small dir="ltr">${E(d)}</small><button type="button" class="im-btn" disabled title="${E(L('الرابط غير مضاف بعد', 'Link not added yet'))}">${E(L('إرسال سؤال', 'Submit a question'))}</button><a class="im-btn" href="https://${E(d)}/" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('فتح الموقع', 'Open site'))}</span></a></div>`).join('')}</div></div></details>`;
  }
  const fiqhNotice = () =>
    `<p class="is-notice is-fiqhnotice">${I('warn')}<span>${E(L('الفتوى تختلف بحسب الحال، تحقق من المصدر واسأل أهل العلم. لا يُفتي Core ولا يلخّص حكمًا ولا يرجّح فتوى؛ المعروض روابط إلى مصادرها.', 'Rulings depend on circumstances; verify the source and ask qualified scholars. Core does not issue, summarize or rank rulings; only links to their sources are shown.'))}</span></p>`;
  async function fiqhSection(c, q) {
    if (!q) {
      body().innerHTML =
        `<p class="is-note">${E(L('اكتب مسألتك في الحقل أعلاه أو ابدأ من أحد الأبواب. تُعرض أولًا الفتاوى من المواقع الرسمية، ثم نوافذ البحث المقيّدة بتلك المواقع، ثم فتاوى الفيديو، ثم زر «اسأل».', 'Enter your question above or start from a chapter. Fatwas from official sites come first, then search windows restricted to those sites, then video fatwas, then the "Ask" button.'))}</p>` +
        chips(
          TOPICS.map(([lbl, full]) => [full, lbl]),
          'fiqh',
        ) +
        fiqhNotice() +
        askDialogHTML();
      return;
    }
    const topic = topicOf(q);
    body().innerHTML =
      `${topic ? `<div class="is-chips is-topic"><span>${E(L('الموضوع', 'Topic'))}:</span><button type="button" data-is-q="${E(TOPICS.find((t) => t[0] === topic)[1])}" data-is-cat="fiqh" aria-pressed="true">${E(topic)}</button></div>` : ''}
      <h2 class="is-h2">${E(L('فتاوى مباشرة من المواقع الرسمية', 'Fatwas from official sites'))}</h2><div id="is-fatwas">${wait()}</div>
      <h2 class="is-h2">${E(L('نوافذ البحث في مواقع الفتوى', 'Search windows on fatwa sites'))}</h2>` +
      fiqhNotice();
    mountDeck(
      c,
      `${q} (site:islamweb.net OR site:binbaz.org.sa OR site:dar-alifta.org OR site:islamqa.info OR site:binothaimeen.net OR site:alfawzan.af.org.sa OR site:lohaidan.af.org.sa OR site:al-badr.net)`,
      L('نوافذ الفتاوى', 'Fatwa windows'),
    );
    const extra = root.querySelector('#is-extra');
    extra.innerHTML =
      `<h2 class="is-h2">${E(L('فتاوى فيديو (أهل السنة والجماعة)', 'Video fatwas (Sunni scholars)'))}</h2><div id="is-fatwa-videos"></div>` +
      `<div class="is-asklink">${askDialogHTML()}</div><div class="is-verifycard"><b>${E(L('تحقق من هذه الفتوى', 'Verify this fatwa'))}</b><p>${E(L('راجع النص الكامل في موقعه الأصلي، وانظر هل يختلف العلماء في المسألة.', 'Read the full text on its original site and check whether scholars differ on the matter.'))}</p><div class="is-chips">${FATWA_SITES.map(([d, ar, en]) => `<a href="https://${E(d)}/" target="_blank" rel="noopener noreferrer">${E(AR() ? ar : en)} ↗</a>`).join('')}</div><small>${E(L('دخول للمواقع الموثوقة', 'Trusted sites'))}</small></div>`;
    const vbox = extra.querySelector('#is-fatwa-videos');
    for (const sh of [SUNNI_SHEIKHS[0], SUNNI_SHEIKHS[1]])
      ytStrip(c, `فتوى ${q} ${sh}`, `${L('فتوى', 'Fatwa')} · ${sh}`, vbox);
    try {
      const z = await Hub.call('web', q + (hasAr(q) ? ' فتوى حكم' : ' fatwa ruling'), c.ctl.signal);
      if (!alive(c)) return;
      const rows = (z.rows || []).filter((r) => isFatwaHost(r.url)).slice(0, 20),
        others = (z.rows || []).filter((r) => !isFatwaHost(r.url)).slice(0, 8);
      const box = root.querySelector('#is-fatwas');
      box.innerHTML =
        (rows.length
          ? `<div class="is-rows">${rows.map((r) => `<article class="is-row is-fatwa"><h3 dir="auto">${E(r.title)}</h3><p class="is-fsite" dir="auto"><b>${E(siteLabel(r.url))}</b> <small dir="ltr">${E(hostOf(r.url))}</small></p>${r.snippet ? `<p dir="auto">${E(r.snippet)}</p>` : ''}<a class="im-primary" href="${E(r.url)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('فتح الفتوى في الموقع', 'Open the fatwa on the site'))}</span></a></article>`).join('')}</div>`
          : empty(
              L(
                'لم تُرجع فهارس الويب المتاحة فتاوى من المواقع الرسمية لهذه الصيغة. استخدم نوافذ البحث أدناه.',
                'The available web indexes returned no fatwas from official sites for this wording. Use the search windows below.',
              ),
            )) +
        (others.length
          ? `<details class="is-other"><summary>${E(L('نتائج ويب أخرى (غير مواقع الفتوى)', 'Other web results (not fatwa sites)'))} · ${arabicDigits(others.length)}</summary>${rowsHTML(others.map((r) => ({ title: r.title, url: r.url, snippet: r.snippet, via: r.via })))}</details>`
          : '');
    } catch {
      if (alive(c)) root.querySelector('#is-fatwas').innerHTML = failed();
    }
  }

  /* ======================================================================
   * ADHKAR & DUAS
   * ==================================================================== */
  const GROUPS = [
    ['morning', 'الصباح والمساء', 'Morning & evening', /الصباح والمساء/],
    ['salawat', 'الصلاة على النبي', 'Salawat on the Prophet', /فضل الصلاه علي النبي/],
    [
      'istighfar',
      'الاستغفار والتوبة',
      'Istighfar & repentance',
      /الاستغفار|التوبه|اذنب ذنبا|كفاره المجلس/,
    ],
    [
      'ruqyah',
      'الرقية الشرعية',
      'Ruqyah',
      /وجعا في جسده|يصيب شييا بعينه|يعوذ به الاولاد|كيد مرده الشياطين|طرد الشيطان|الرقيه|الرقي /,
    ],
    ['sleep', 'النوم والاستيقاظ', 'Sleep & waking', /النوم|الاستيقاظ|تقلب ليلا|الرويا|الحلم/],
    ['wudu', 'الوضوء والطهارة', 'Wudu & purity', /الخلاء|الوضوء|الطهاره|الغسل/],
    [
      'prayer',
      'بعد الصلاة',
      'After prayer',
      /المسجد|الاذان|الآذان|الاستفتاح|الركوع|السجود|السجدتين|التشهد|قبل السلام|بعد السلام من الصلاه|الاستخاره|قنوت الوتر|السلام من الوتر|سجود التلاوه/,
    ],
    [
      'travel',
      'السفر',
      'Travel',
      /السفر|الركوب|المركوب|المسافر|المقيم|القريه|السوق|نزل مترلا|نزل منزلا|يلبي المحرم|الركن|الصفا والمروه|يوم عرفه|المشعر الحرام|رمي الجمار|الحج/,
    ],
    [
      'tasbih',
      'التسبيح والتحميد',
      'Tasbih & praise',
      /فضل التسبيح|كيف كان النبي يسبح|التكبير و التسبيح/,
    ],
    [
      'distress',
      'الكرب والهم',
      'Distress & worry',
      /الهم والحزن|الكرب|العدو|السلطان|خاف قوما|وسوسه|الوسوسه|قضاء الدين|استصعب|ما لا يرضاه|غلب علي امره|المريض|للمريض|المحتضر|مصيبه|الميت|للميت|للفرط|التعزيه|القبر|القبور|الغضب|مبتلي|الدجال|الخوف من الشرك|الطيره|يسره او يكرهه|عند الفزع|الخوف/,
    ],
    ['home', 'الطعام واللباس والمنزل', 'Food, clothing & home', /./],
    ['quranic', 'أدعية القرآن', 'Quranic duas', /^$/],
  ];
  const QURANIC_DUAS = [
    [2, 201],
    [2, 250],
    [2, 286],
    [3, 8],
    [3, 16],
    [3, 38],
    [3, 147],
    [3, 191],
    [3, 193],
    [7, 23],
    [7, 126],
    [10, 85],
    [12, 101],
    [14, 40],
    [14, 41],
    [17, 24],
    [17, 80],
    [18, 10],
    [20, 25],
    [20, 114],
    [21, 83],
    [21, 87],
    [21, 89],
    [23, 97],
    [23, 109],
    [23, 118],
    [25, 65],
    [25, 74],
    [26, 83],
    [27, 19],
    [28, 24],
    [40, 7],
    [46, 15],
    [59, 10],
    [60, 4],
    [66, 8],
    [71, 28],
  ];
  let t1 = null,
    t2 = null,
    t2Index = null;
  async function adhkarCats(signal) {
    if (t1) return t1;
    const d = await getJSONAny([T1 + 'adhkar.json', T1RAW + 'adhkar.json'], signal, {
      ttl: 864e5,
      ms: 30000,
    });
    t1 = (Array.isArray(d) ? d : []).map((cat) => ({
      id: String(cat.id),
      title: cat.category,
      audio: cat.audio ? T1.replace(/\/$/, '') + cat.audio : '',
      items: (cat.array || []).map((it) => ({
        id: String(it.id),
        text: String(it.text || ''),
        count: Math.max(1, Number(it.count) || 1),
        audio: it.audio ? T1.replace(/\/$/, '') + it.audio : '',
      })),
    }));
    return t1;
  }
  async function hisn(signal) {
    if (t2) return t2;
    const d = await getJSONAny([T2, T2RAW], signal, { ttl: 864e5, ms: 30000 });
    t2 = d;
    t2Index = [];
    for (const [cat, v] of Object.entries(d)) {
      const texts = Array.isArray(v.text) ? v.text : [],
        notes = Array.isArray(v.footnote) ? v.footnote : [];
      texts.forEach((t, i) =>
        t2Index.push({ cat, n: norm(t).slice(0, 40), full: norm(t), note: notes[i] || '' }),
      );
    }
    return t2;
  }
  function takhrijFor(text) {
    if (!t2Index) return '';
    const n = norm(text),
      head = n.slice(0, 40);
    let best = t2Index.find((x) => x.n === head);
    if (!best) {
      let bs = 0;
      for (const x of t2Index) {
        if (x.n.length < 12) continue;
        const k = Math.min(x.n.length, 26);
        if (n.includes(x.n.slice(0, k))) {
          const s = k;
          if (s > bs) {
            bs = s;
            best = x;
          }
        }
      }
    }
    return best?.note || '';
  }
  const groupOf = (title) => {
    const n = norm(title);
    return GROUPS.find((g) => g[0] !== 'quranic' && g[3].test(n))?.[0] || 'home';
  };
  /* ---------- Adhkar query matching (Core 0.1.4): Arabic forms and English words map to the chapter vocabulary of Adhkar-json ---------- */
  const ADHKAR_EN = [
    [/\b(?:morning|dawn|fajr)\b/, 'الصباح'],
    [/\b(?:evening|night|nightfall|maghrib)\b/, 'المساء'],
    [/\b(?:sleep|sleeping|bed|bedtime)\b/, 'النوم'],
    [/\b(?:wake|waking|woke|waking up)\b/, 'الاستيقاظ'],
    [/\b(?:toilet|bathroom|restroom|lavatory)\b/, 'الخلاء'],
    [/\b(?:wudu|wudhu|ablution)\b/, 'الوضوء'],
    [/\b(?:mosque|masjid)\b/, 'المسجد'],
    [/\b(?:adhan|azan|athan|call to prayer)\b/, 'الآذان'],
    [/\b(?:after (?:the )?(?:prayer|salah|salat)|post.?prayer)\b/, 'بعد السلام من الصلاة'],
    [/\b(?:prayer|salah|salat|namaz)\b/, 'الصلاة'],
    [/\b(?:istikhara|istikharah)\b/, 'الاستخارة'],
    [/\b(?:travel|traveling|travelling|journey|trip|traveller|traveler)\b/, 'السفر'],
    [/\b(?:riding|ride|vehicle|car|mount)\b/, 'الركوب'],
    [/\b(?:food|eating|meal|eat)\b/, 'الطعام'],
    [/\b(?:fasting|iftar|breaking the fast|fast)\b/, 'الصائم'],
    [/\brain(?:s|ing|y|fall)?\b/, 'المطر'],
    [/\b(?:enter|entering|entrance|going to)\b/, 'دخول'],
    [/\b(?:leave|leaving|exit|exiting)\b/, 'الخروج'],
    [/\b(?:new clothes|new garment|new dress)\b/, 'الجديد'],
    [/\b(?:wind|storm)\b/, 'الريح'],
    [/\bthunder\b/, 'الرعد'],
    [/\b(?:moon|crescent|hilal)\b/, 'الهلال'],
    [/\b(?:anger|angry)\b/, 'الغضب'],
    [
      /\b(?:distress|anxiety|anxious|grief|sorrow|sadness|worry|worried|depress\w*)\b/,
      'الهم والحزن',
    ],
    [/\b(?:hardship|difficulty|calamity|affliction|trouble|crisis)\b/, 'الكرب'],
    [/\b(?:debt|debts|loan)\b/, 'قضاء الدين'],
    [/\b(?:sick|sickness|illness|ill|patient|disease|visiting the sick)\b/, 'المريض'],
    [/\b(?:funeral|dead|death|deceased|grave|graves|cemetery|burial)\b/, 'الميت'],
    [/\bcondolence\w*\b/, 'التعزية'],
    [/\bsneez\w*\b/, 'العطاس'],
    [/\b(?:marriage|married|wedding|newlywed|newlyweds)\b/, 'المتزوج'],
    [/\b(?:newborn|baby)\b/, 'المولود'],
    [/\b(?:children|kids)\b/, 'الأولاد'],
    [/\b(?:market|bazaar|shopping)\b/, 'السوق'],
    [/\b(?:home|house)\b/, 'المنزل'],
    [/\b(?:clothes|clothing|dress|garment)\b/, 'الثوب'],
    [/\b(?:istighfar|forgiveness|repentance|repent)\b/, 'الاستغفار'],
    [
      /\b(?:tasbih|tasbeeh|glorification|subhanallah|alhamdulillah|tahmid|tahlil|takbir)\b/,
      'التسبيح',
    ],
    [/\b(?:salawat|durood|blessings (?:up)?on the prophet)\b/, 'الصلاة على النبي'],
    [/\b(?:ruqyah|ruqya|evil eye|pain)\b/, 'وجعا'],
    [/\b(?:hajj|umrah|pilgrimage|ihram|talbiyah|arafah|arafat|tawaf|safa|marwa)\b/, 'الحج'],
    [/\b(?:guest|host)\b/, 'الضيف'],
    [/\b(?:gathering|assembly|meeting)\b/, 'المجلس'],
    [/\b(?:enemy|oppressor|ruler|tyrant)\b/, 'العدو'],
    [/\b(?:whisper\w*|waswas\w*|doubt\w*)\b/, 'الوسوسة'],
    [/\b(?:dajjal|antichrist)\b/, 'الدجال'],
    [/\bshirk\b/, 'الشرك'],
    [/\b(?:omen|superstition)\b/, 'الطيرة'],
    [/\b(?:dog|dogs|barking|rooster|donkey)\b/, 'الكلاب'],
    [/\b(?:slaughter|sacrifice|udhiyah)\b/, 'الذبح'],
    [/\b(?:salam|greeting|greet)\b/, 'السلام'],
    [/\b(?:witr|qunut)\b/, 'الوتر'],
    [/\b(?:sujud|prostration)\b/, 'السجود'],
    [/\b(?:ruku|bowing)\b/, 'الركوع'],
    [/\btashahhud\b/, 'التشهد'],
    [/\b(?:dream|nightmare)\b/, 'الرؤيا'],
    [/\b(?:fear|afraid|scared|panic|fright)\b/, 'الفزع'],
    [/\b(?:fruit|fruits)\b/, 'الثمر'],
    [/\b(?:good news|glad tidings)\b/, 'يسره'],
    [/\bayat\s*(?:al|ul)[\s-]*kursi\b/, 'آية الكرسي'],
    [/\bsayyid\w* (?:al.?)?istighfar\b|\bmaster of (?:seeking )?forgiveness\b/, 'سيد الاستغفار'],
  ];
  const ADHKAR_AR = [
    [/(?:^|\s)(?:الصباح|صباح|الصبح|الفجر|صباحا)(?=\s|$)/u, 'الصباح'],
    [/(?:^|\s)(?:المساء|مساء|المغرب|العشاء|الليل|مساءا)(?=\s|$)/u, 'المساء'],
    [/(?:^|\s)(?:النوم|نوم|للنوم|نام|ينام|الفراش)(?=\s|$)/u, 'النوم'],
    [/(?:^|\s)(?:الاستيقاظ|استيقاظ|الصحيان|الصحو)(?=\s|$)/u, 'الاستيقاظ'],
    [/(?:^|\s)(?:الحمام|دوره المياه|الخلاء|المرحاض)(?=\s|$)/u, 'الخلاء'],
    [/(?:^|\s)(?:الوضوء|وضوء|الطهاره)(?=\s|$)/u, 'الوضوء'],
    [/(?:^|\s)(?:المسجد|مسجد|الجامع)(?=\s|$)/u, 'المسجد'],
    [/(?:^|\s)(?:الاذان|اذان|الآذان|المؤذن)(?=\s|$)/u, 'الآذان'],
    [/(?:^|\s)(?:بعد الصلاه|عقب الصلاه|دبر الصلاه|بعد السلام)(?=\s|$)/u, 'بعد السلام من الصلاة'],
    [/(?:^|\s)(?:الاستخاره|استخاره)(?=\s|$)/u, 'الاستخارة'],
    [/(?:^|\s)(?:السفر|سفر|المسافر|الطريق|الرحله)(?=\s|$)/u, 'السفر'],
    [/(?:^|\s)(?:السياره|العربيه|الركوب|ركوب|الدابه|الطائره)(?=\s|$)/u, 'الركوب'],
    [/(?:^|\s)(?:الاكل|الطعام|طعام|الاكل|الغداء|العشاء|الفطور)(?=\s|$)/u, 'الطعام'],
    [/(?:^|\s)(?:الافطار|الصائم|الصيام|الصوم|رمضان)(?=\s|$)/u, 'الصائم'],
    [/(?:^|\s)(?:المطر|مطر|الامطار)(?=\s|$)/u, 'المطر'],
    [/(?:^|\s)(?:الريح|الرياح|العاصفه)(?=\s|$)/u, 'الريح'],
    [/(?:^|\s)(?:الرعد|البرق)(?=\s|$)/u, 'الرعد'],
    [/(?:^|\s)(?:الهلال|القمر)(?=\s|$)/u, 'الهلال'],
    [/(?:^|\s)(?:الغضب|غضب|الغضبان|غاضب)(?=\s|$)/u, 'الغضب'],
    [/(?:^|\s)(?:الهم|الحزن|الضيق|الاكتياب|القلق|الضيقه|الحزين)(?=\s|$)/u, 'الهم والحزن'],
    [/(?:^|\s)(?:الكرب|الشده|البلاء|المصيبه|مصيبه|الكروب)(?=\s|$)/u, 'الكرب'],
    [/(?:^|\s)(?:الدين|الديون|قضاء الدين|المديون)(?=\s|$)/u, 'قضاء الدين'],
    [/(?:^|\s)(?:المريض|مريض|المرض|العياده|عياده|الشفاء)(?=\s|$)/u, 'المريض'],
    [/(?:^|\s)(?:الميت|ميت|الموت|الجنازه|القبر|القبور|المقابر|الدفن|المتوفي)(?=\s|$)/u, 'الميت'],
    [/(?:^|\s)(?:التعزيه|العزاء)(?=\s|$)/u, 'التعزية'],
    [/(?:^|\s)(?:العطاس|العطس|عطس)(?=\s|$)/u, 'العطاس'],
    [/(?:^|\s)(?:الزواج|زواج|المتزوج|العريس|العرس|الزفاف)(?=\s|$)/u, 'المتزوج'],
    [/(?:^|\s)(?:المولود|مولود|الولاده)(?=\s|$)/u, 'المولود'],
    [/(?:^|\s)(?:الاولاد|الاطفال|الابناء)(?=\s|$)/u, 'الأولاد'],
    [/(?:^|\s)(?:السوق|سوق|التسوق)(?=\s|$)/u, 'السوق'],
    [/(?:^|\s)(?:المنزل|البيت|منزل|بيت)(?=\s|$)/u, 'المنزل'],
    [/(?:^|\s)(?:الثوب|الملابس|اللبس|لبس|الثياب)(?=\s|$)/u, 'الثوب'],
    [/(?:^|\s)(?:الاستغفار|استغفار|التوبه|توبه|استغفر)(?=\s|$)/u, 'الاستغفار'],
    [/(?:^|\s)(?:التسبيح|تسبيح|التحميد|التهليل|التكبير|سبحان الله)(?=\s|$)/u, 'التسبيح'],
    [
      /(?:^|\s)(?:الصلاه علي النبي|الصلاه علي الرسول|الصلاه الابراهيميه|الصلاه علي محمد)(?=\s|$)/u,
      'الصلاة على النبي',
    ],
    [/(?:^|\s)(?:الرقيه|رقيه|العين|الحسد|الوجع|الالم)(?=\s|$)/u, 'وجعا'],
    [/(?:^|\s)(?:الحج|العمره|الاحرام|التلبيه|عرفه|الطواف|الصفا|المروه)(?=\s|$)/u, 'الحج'],
    [/(?:^|\s)(?:الضيف|الضيافه)(?=\s|$)/u, 'الضيف'],
    [/(?:^|\s)(?:المجلس|كفاره المجلس)(?=\s|$)/u, 'المجلس'],
    [/(?:^|\s)(?:العدو|الظالم|السلطان|الحاكم|الاعداء)(?=\s|$)/u, 'العدو'],
    [/(?:^|\s)(?:الوسوسه|وسوسه|الوساوس|الشك)(?=\s|$)/u, 'الوسوسة'],
    [/(?:^|\s)(?:الدجال)(?=\s|$)/u, 'الدجال'],
    [/(?:^|\s)(?:الشرك)(?=\s|$)/u, 'الشرك'],
    [/(?:^|\s)(?:الطيره|التشاؤم)(?=\s|$)/u, 'الطيرة'],
    [/(?:^|\s)(?:الكلاب|الكلب|الديك|الحمار)(?=\s|$)/u, 'الكلاب'],
    [/(?:^|\s)(?:الذبح|النحر|الاضحيه)(?=\s|$)/u, 'الذبح'],
    [/(?:^|\s)(?:السلام|التحيه|افشاء السلام)(?=\s|$)/u, 'السلام'],
    [/(?:^|\s)(?:الوتر|القنوت|قنوت)(?=\s|$)/u, 'الوتر'],
    [/(?:^|\s)(?:السجود|سجود)(?=\s|$)/u, 'السجود'],
    [/(?:^|\s)(?:الركوع|ركوع)(?=\s|$)/u, 'الركوع'],
    [/(?:^|\s)(?:التشهد)(?=\s|$)/u, 'التشهد'],
    [/(?:^|\s)(?:الرويا|الحلم|الكابوس|المنام)(?=\s|$)/u, 'الرؤيا'],
    [/(?:^|\s)(?:الفزع|الخوف|الذعر|خائف)(?=\s|$)/u, 'الفزع'],
    [/(?:^|\s)(?:الثمر|الفاكهه|الثمار)(?=\s|$)/u, 'الثمر'],
    [/(?:^|\s)(?:اي[هة] الكرسي)(?=\s|$)/u, 'آية الكرسي'],
    [/(?:^|\s)(?:سيد الاستغفار)(?=\s|$)/u, 'سيد الاستغفار'],
  ];
  const ADHKAR_GENERIC =
    /(?:^|\s)(?:اذكار|الاذكار|ذكر|الذكر|دعاء|الدعاء|ادعيه|الادعيه|اوراد|ورد|صور[هة]?|فيديو|صوت|adhkar|azkar|athkar|dhikr|zikr|dua|duaa|duas|supplications?|remembrances?|invocations?|prayers?|islamic|muslim|of|the|for|before|after|when|upon|a|an|to|in|at|on|and|al|ال)(?=\s|$)/giu;
  function adhkarTerms(q) {
    const raw = String(q || ''),
      n = norm(raw),
      en = raw.toLowerCase(),
      needles = new Set();
    for (const [re, ar] of ADHKAR_EN) if (re.test(en)) needles.add(norm(ar));
    for (const [re, ar] of ADHKAR_AR) if (re.test(' ' + n + ' ')) needles.add(norm(ar));
    const bare = n.replace(ADHKAR_GENERIC, ' ').replace(/\s+/g, ' ').trim();
    return {
      n,
      bare,
      needles: [...needles],
      words: bare.split(' ').filter((w) => w.length > 2 && !/^[a-z]+$/.test(w)),
    };
  }
  // Scored chapters: exact chapter (after generic words) → phrase inside the title → all words → mapped vocabulary → one strong word.
  function adhkarFind(cats, q) {
    const t = adhkarTerms(q),
      scored = [];
    for (const c of cats) {
      const tn = norm(c.title),
        tb = tn.replace(ADHKAR_GENERIC, ' ').replace(/\s+/g, ' ').trim();
      let sc = 0;
      if (t.bare && tb === t.bare) sc += 10;
      else if (t.bare && tn.includes(t.bare)) sc += 6;
      if (t.words.length && t.words.every((w) => tn.includes(w))) sc += 4;
      else if (t.words.some((w) => w.length > 3 && tn.includes(w))) sc += 1;
      for (const nd of t.needles) if (tn.includes(nd)) sc += 3;
      if (sc) scored.push({ cat: c, sc, len: tn.split(' ').length });
    }
    scored.sort((a, b) => b.sc - a.sc || a.len - b.len);
    return { terms: t, cats: scored.map((x) => x.cat), scores: scored.map((x) => x.sc) };
  }
  function adhkarTextHits(cats, t, limit = 40) {
    const out = [],
      nd = t.bare.length > 3 ? t.bare : '';
    if (!nd) return out;
    for (const c of cats)
      for (const it of c.items)
        if (norm(it.text).includes(nd)) {
          out.push({ cat: c, it });
          if (out.length >= limit) return out;
        }
    return out;
  }
  const PROG_KEY = 'core:adhkar:progress:v1';
  function progress() {
    try {
      const p = JSON.parse(store.get(PROG_KEY, 'null'));
      const today = new Date().toISOString().slice(0, 10);
      if (p && p.date === today) return p;
      return { date: today, done: {} };
    } catch {
      return { date: new Date().toISOString().slice(0, 10), done: {} };
    }
  }
  const saveProgress = (p) => store.set(PROG_KEY, JSON.stringify(p));
  function dhikrCard(cat, it, pr) {
    const key = cat.id + ':' + it.id,
      left = pr.done[key] !== undefined ? pr.done[key] : it.count,
      done = left <= 0;
    const note = takhrijFor(it.text);
    return `<article class="is-dhikr ${done ? 'is-done' : ''}" data-dk="${E(key)}">
      <p lang="ar" dir="rtl">${E(it.text)}</p>
      <div class="is-dhikrmeta">
        <div class="is-counter"><button type="button" class="is-count" data-is-act="count" data-dk="${E(key)}" data-total="${it.count}" aria-label="${E(L('عدّاد التكرار', 'Repeat counter'))}"><b>${arabicDigits(left)}</b><small>/ ${arabicDigits(it.count)}</small></button><button type="button" class="im-btn is-donebtn" data-is-act="done" data-dk="${E(key)}">${I('check')}<span>${E(L('تم', 'Done'))}</span></button><button type="button" class="im-ic" data-is-act="resetcount" data-dk="${E(key)}" data-total="${it.count}" aria-label="${E(L('إعادة', 'Reset'))}">${I('reset')}</button></div>
        ${it.audio ? `<button type="button" class="im-btn" data-is-play="${E(it.audio)}" data-title="${E(cat.title)}" data-via="${E(L('قراءة حمد الدريهم · Adhkar-json', 'Hamad Al-Duraihim · Adhkar-json'))}">${I('play')}<span>${E(L('تشغيل الصوت', 'Play audio'))}</span></button>` : `<span class="is-na">${E(L('بدون صوت', 'No audio'))}</span>`}
      </div>
      <dl class="is-hmeta"><div><dt>${E(L('المصدر والتخريج', 'Source & takhrij'))}</dt><dd dir="auto">${note ? E(note) + ' <small dir="ltr">hisn_almuslim_json</small>' : NA()}</dd></div><div><dt>${E(L('فضل الذكر', 'Virtue'))}</dt><dd>${NA()}</dd></div></dl>
    </article>`;
  }
  async function adhkarSection(c, q, params) {
    const zid = params.get('zid'),
      grp = params.get('grp');
    const cats = await adhkarCats(c.ctl.signal);
    if (!alive(c)) return;
    hisn(c.ctl.signal).catch(() => {});
    if (zid)
      return adhkarCategory(
        c,
        cats.find((x) => x.id === String(zid)),
      );
    if (grp === 'quranic') return quranicDuas(c);
    if (grp) {
      const g = GROUPS.find((x) => x[0] === grp);
      const list = cats.filter((x) => groupOf(x.title) === grp);
      body().innerHTML =
        `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'adhkar'))}">${I('back')}<span>${E(L('الأقسام', 'Sections'))}</span></a><h2>${E(AR() ? g[1] : g[2])}</h2><small>${arabicDigits(list.length)} ${E(L('بابًا', 'chapters'))}</small></div><div class="is-grid">${list.map((z) => `<a class="is-tile" href="${E(href('', 'adhkar', { zid: z.id }))}"><span class="is-num" dir="ltr">${arabicDigits(z.id)}</span><b dir="auto">${E(z.title)}</b><small>${arabicDigits(z.items.length)} ${E(L('ذكرًا', 'items'))}</small></a>`).join('')}</div>` +
        sources(['T1', 'T2']);
      return;
    }
    if (q) {
      const found = adhkarFind(cats, q),
        titleHits = found.cats.slice(0, 12);
      const textHits = adhkarTextHits(cats, found.terms, 40);
      const pr = progress();
      body().innerHTML =
        (titleHits.length
          ? `<h2 class="is-h2">${E(L('أبواب مطابقة', 'Matching chapters'))}</h2><div class="is-grid">${titleHits.map((z) => `<a class="is-tile" href="${E(href('', 'adhkar', { zid: z.id }))}"><b dir="auto">${E(z.title)}</b><small>${arabicDigits(z.items.length)} ${E(L('ذكرًا', 'items'))}</small></a>`).join('')}</div>`
          : '') +
        (textHits.length
          ? `<h2 class="is-h2">${E(L('أذكار تحتوي الكلمات', 'Adhkar containing the words'))} <small>${arabicDigits(textHits.length)}</small></h2>` +
            textHits
              .slice(0, 40)
              .map(
                (x) =>
                  `<small class="is-catlabel" dir="auto">${E(x.cat.title)}</small>` +
                  dhikrCard(x.cat, x.it, pr),
              )
              .join('')
          : '') +
        (!titleHits.length && !textHits.length ? empty() : '') +
        sources(['T1', 'T2']) +
        notice();
      ytStrip(c, `أذكار ${q}`, L('فيديوهات الأذكار (يوتيوب)', 'Adhkar videos (YouTube)'));
      mountDeck(
        c,
        `${q} (site:sunnah.com OR site:hisnmuslim.com OR site:hesnalmuslim.com OR site:islamweb.net OR site:islamqa.info OR site:binbaz.org.sa OR site:dorar.net)`,
        L('نوافذ الأذكار', 'Adhkar windows'),
      );
      return;
    }
    body().innerHTML =
      `<p class="is-note">${E(L('أبواب حصن المسلم كاملة من Adhkar-json مع عدّاد التكرار والصوت (قراءة حمد الدريهم) والتخريج من hisn_almuslim_json. تقدّم أذكار الصباح والمساء يُحفظ على هذا الجهاز بتاريخ اليوم.', 'All chapters of Hisn al-Muslim from Adhkar-json with repeat counters, audio (Hamad Al-Duraihim) and takhrij from hisn_almuslim_json. Morning and evening progress is saved on this device for today.'))}</p>
      <div class="is-grid is-groups">${GROUPS.map((g) => `<a class="is-tile" href="${E(href('', 'adhkar', { grp: g[0] }))}"><b dir="auto">${E(AR() ? g[1] : g[2])}</b><small>${g[0] === 'quranic' ? arabicDigits(QURANIC_DUAS.length) + ' ' + E(L('آية', 'ayahs')) : arabicDigits(cats.filter((x) => groupOf(x.title) === g[0]).length) + ' ' + E(L('بابًا', 'chapters'))}</small></a>`).join('')}</div>` +
      sources(['T1', 'T2']);
  }
  async function adhkarCategory(c, cat) {
    if (!cat) {
      body().innerHTML = empty();
      return;
    }
    await hisn(c.ctl.signal).catch(() => {});
    if (!alive(c)) return;
    const pr = progress(),
      doneCount = cat.items.filter((it) => (pr.done[cat.id + ':' + it.id] ?? it.count) <= 0).length;
    body().innerHTML =
      `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'adhkar', { grp: groupOf(cat.title) }))}">${I('back')}<span>${E(L('الأبواب', 'Chapters'))}</span></a><h2 dir="auto">${E(cat.title)}</h2><small dir="auto"><span id="is-donecount">${arabicDigits(doneCount)}</span> / ${arabicDigits(cat.items.length)} ${E(L('تم اليوم', 'done today'))}</small>${cat.audio ? `<button type="button" class="im-btn" data-is-play="${E(cat.audio)}" data-title="${E(cat.title)}" data-via="${E(L('قراءة حمد الدريهم · Adhkar-json', 'Hamad Al-Duraihim · Adhkar-json'))}">${I('play')}<span>${E(L('تشغيل الباب كاملًا', 'Play the whole chapter'))}</span></button>` : ''}</div>
      ${cat.items.map((it) => dhikrCard(cat, it, pr)).join('')}<p class="is-note">${E(L('ممنوع تعديل نص الذكر؛ النص كما ورد في المصدر.', 'The dhikr text is never edited; it is shown exactly as in the source.'))}</p>` +
      sources(['T1', 'T2']) +
      notice();
    ytStrip(c, `أذكار ${cat.title}`, L('فيديوهات (يوتيوب)', 'Videos (YouTube)'));
    mountDeck(
      c,
      `${cat.title} (site:sunnah.com OR site:hisnmuslim.com OR site:islamweb.net OR site:dorar.net)`,
      L('نوافذ الأذكار', 'Adhkar windows'),
    );
  }
  async function quranicDuas(c) {
    body().innerHTML = `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'adhkar'))}">${I('back')}<span>${E(L('الأقسام', 'Sections'))}</span></a><h2>${E(L('أدعية القرآن الكريم', 'Quranic duas'))}</h2><small>${E(L('آيات دعاء مختارة، نصها من المصدر', 'Selected supplication ayahs, text from the source'))}</small></div><div id="is-results">${wait()}</div>`;
    try {
      await Quran.loadText(c.ctl.signal);
      if (!alive(c)) return;
      const rows = QURANIC_DUAS.map(([s, a]) =>
        Quran.text.find((v) => v.s === s && v.a === a),
      ).filter(Boolean);
      root.querySelector('#is-results').innerHTML =
        `<div class="is-rows">${rows.map((v) => `<article class="is-row is-ayahrow"><h3 dir="auto"><a href="${E(href('', 'quran', { ayah: v.s + ':' + v.a }))}">${E(surahTitle(v.s))} · ${arabicDigits(v.a)}</a></h3><p lang="ar" dir="rtl">${E(v.t)}</p><div class="is-ayahacts"><button type="button" class="im-btn" data-is-act="listen" data-ref="${v.s}:${v.a}">${I('play')}<span>${E(L('استماع', 'Listen'))}</span></button></div><small dir="ltr">fawazahmed0/quran-api · ${v.s}:${v.a}</small></article>`).join('')}</div>` +
        sources(['S1', 'S7']) +
        notice();
    } catch {
      if (alive(c)) root.querySelector('#is-results').innerHTML = failed();
    }
  }

  /* ======================================================================
   * LIBRARY
   * ==================================================================== */
  const LIB_TOPICS = [
    ['aqeedah', 'كتب العقيدة', 'Aqeedah', 'العقيدة'],
    ['fiqh', 'كتب الفقه', 'Fiqh', 'الفقه'],
    ['hadith', 'كتب الحديث', 'Hadith', 'الحديث'],
    ['tafsir', 'كتب التفسير', 'Tafsir', 'التفسير'],
    ['seerah', 'السيرة والتاريخ', 'Seerah & history', 'السيرة النبوية'],
    ['usul', 'أصول الفقه', 'Usul al-Fiqh', 'أصول الفقه'],
    ['scholars', 'كتب العلماء', "Scholars' books", ''],
  ];
  const SCHOLARS = [
    'ابن تيمية',
    'ابن القيم',
    'النووي',
    'ابن حجر العسقلاني',
    'الغزالي',
    'ابن كثير',
    'السعدي',
    'ابن باز',
    'ابن عثيمين',
    'الشافعي',
    'ابن قدامة',
    'الذهبي',
  ];
  const pyList = (s) => {
    try {
      return JSON.parse(
        String(s || '')
          .replace(/^\[|\]$/g, (m) => m)
          .replace(/'/g, '"'),
      );
    } catch {
      const m = String(s || '').match(/'([^']+)'/g);
      return m ? m.map((x) => x.slice(1, -1)) : [];
    }
  };
  const hfPdf = (p) =>
    'https://huggingface.co/datasets/ieasybooks-org/waqfeya-library/resolve/main/' +
    String(p).replace(/^\.\//, '').split('/').map(encodeURIComponent).join('/');
  const coverPlaceholder = () =>
    `<span class="is-cover is-nocover"><span>${E(L('غلاف غير متوفر', 'No cover'))}</span></span>`;
  function bookCard(b) {
    return `<article class="is-book">${b.cover ? `<img class="is-cover" loading="lazy" src="${E(b.cover)}" alt="" onerror="this.outerHTML='${coverPlaceholder().replace(/'/g, '&#39;')}'">` : coverPlaceholder()}
      <div class="is-bookbody"><h3 dir="auto"><a href="${E(b.url)}" ${b.internal ? '' : 'target="_blank" rel="noopener noreferrer"'}>${E(b.title || L('بدون عنوان', 'Untitled'))}</a></h3>
      <p class="is-bookauthor" dir="auto">${E(L('المؤلف', 'Author'))}: ${b.author ? E(b.author) : NA()}</p>
      ${b.snippet ? `<p class="is-booksnip" dir="auto">${b.snippet}</p>` : ''}
      <p class="is-booksrc"><small dir="ltr">${E(b.via)}</small>${b.extra || ''}</p>
      <div class="is-bookacts"><a class="im-btn" href="${E(b.url)}" ${b.internal ? '' : 'target="_blank" rel="noopener noreferrer"'}>${I('out')}<span>${E(L('المصدر الأصلي', 'Original source'))}</span></a>${b.pdf ? `<a class="im-btn" href="${E(b.pdf)}" target="_blank" rel="noopener noreferrer">PDF ↗</a>` : ''}${b.inside ? `<button type="button" class="im-btn" data-is-q="${E(b.inside.q)}" data-is-cat="library" data-is-book="${E(b.inside.book)}">${I('search')}<span>${E(L('ابحث داخل هذا الكتاب', 'Search inside this book'))}</span></button>` : ''}</div></div></article>`;
  }
  const snipHTML = (s) =>
    E(
      plain(
        String(s || '')
          .replace(/<em>/g, '')
          .replace(/<\/em>/g, ''),
      ),
    )
      .replace(//g, '<mark>')
      .replace(//g, '</mark>')
      .slice(0, 700);
  const LIB = {
    async turath(q, signal, { book = '', author = '' } = {}) {
      const u = new URL(A1 + 'search');
      u.searchParams.set('q', q);
      u.searchParams.set('ver', '3');
      if (book) u.searchParams.set('book', book);
      if (author) u.searchParams.set('author', author);
      let d;
      try {
        d = await getJSON(u.href, signal, { ms: 15000 });
      } catch {
        d = await getJSON(u.href, signal, { ms: 20000, viaProxy: true });
      }
      return (d?.data || []).slice(0, 15).map((x) => {
        let meta = {};
        try {
          meta = typeof x.meta === 'string' ? JSON.parse(x.meta) : x.meta || {};
        } catch {}
        return {
          title: meta.book_name || '',
          author: meta.author_name || '',
          snippet: snipHTML(x.snip || x.text),
          url: `https://shamela.ws/book/${x.book_id}/${meta.page || 1}`,
          via: `Turath.io · ${L('المجلد', 'vol.')} ${meta.vol || '—'} · ${L('صفحة', 'p.')} ${meta.page || '—'}`,
          extra: meta.headings?.length
            ? `<small dir="auto"> · ${E(meta.headings.slice(0, 3).join(' › '))}</small>`
            : '',
          inside: x.book_id ? { q, book: String(x.book_id) } : null,
          bookId: String(x.book_id || ''),
        };
      });
    },
    async waqfeya(q, signal) {
      const lit = String(q).replace(/'/g, "''").replace(/[%_]/g, ' ').trim();
      const run = async (where) => {
        const u = new URL(HF + 'filter');
        u.searchParams.set('dataset', 'ieasybooks-org/waqfeya-library');
        u.searchParams.set('config', 'index');
        u.searchParams.set('split', 'index');
        u.searchParams.set('where', where);
        u.searchParams.set('offset', '0');
        u.searchParams.set('length', '20');
        return getJSON(u.href, signal, { ms: 15000 });
      };
      let d;
      try {
        d = await run(`"title" LIKE '%${lit}%' OR "author" LIKE '%${lit}%'`);
      } catch {
        d = await run(`"title" LIKE '%${lit}%'`);
      }
      return (d?.rows || [])
        .map((r) => r.row)
        .map((r) => {
          const pdfs = pyList(r.pdf_paths);
          return {
            title: r.title,
            author: r.author,
            url: 'https://huggingface.co/datasets/ieasybooks-org/waqfeya-library',
            pdf: pdfs[0] ? hfPdf(pdfs[0]) : '',
            via: `الوقفية · ${r.category || ''} · ${r.pages || '—'} ${L('صفحة', 'pages')}`,
            cover: '',
            topic: r.category || '',
          };
        });
    },
    async shamelaText(q, signal) {
      const u = new URL(HF + 'search');
      u.searchParams.set('dataset', 'MoMonir/shamela_books_text_full');
      u.searchParams.set('config', 'default');
      u.searchParams.set('split', 'train');
      u.searchParams.set('query', q);
      u.searchParams.set('offset', '0');
      u.searchParams.set('length', '10');
      const d = await getJSON(u.href, signal, { ms: 15000 });
      return (d?.rows || [])
        .map((r) => r.row)
        .map((r) => ({
          title: r.book_title,
          author: r.author || '',
          snippet: E(plain(r.text).slice(0, 400)),
          url: r.book_id
            ? `https://shamela.ws/book/${r.book_id}/${r.page_number || 1}`
            : 'https://huggingface.co/datasets/MoMonir/shamela_books_text_full',
          via: `نص الشاملة (تجريبي) · ${r.category || ''} · ${L('صفحة', 'p.')} ${r.page_number || '—'}`,
        }));
    },
    local(q) {
      const n = norm(q),
        out = [];
      for (const [k, b] of Object.entries(BOOKS))
        if (
          norm(b.ar).includes(n) ||
          norm(b.en).includes(n) ||
          (BOOK_ALIASES[k] || []).some((a) => norm(a) === n || n.includes(norm(a))) ||
          n.split(' ').some((w) => w.length > 3 && norm(b.ar).includes(w))
        )
          out.push({
            title: b.ar,
            author: '',
            url: href('', 'hadith', { book: k }),
            internal: true,
            via: L(
              'متاح للتصفح والبحث داخل Core · hadith-json',
              'Browsable inside Core · hadith-json',
            ),
          });
      for (const [slug, name] of TAFSIR_AR)
        if (
          norm(name).includes(n) ||
          n.split(' ').some((w) => w.length > 3 && norm(name).includes(w))
        )
          out.push({
            title: name,
            author: '',
            url: href('', 'tafsir'),
            internal: true,
            via: L(
              'متاح في قسم التفسير · spa5k/tafsir_api',
              'Available in the Tafsir section · spa5k/tafsir_api',
            ),
          });
      if (/موسوع[هة]|حديثي[هة]|hadeeth/u.test(n))
        out.push({
          title: 'الموسوعة الحديثية',
          author: '',
          url: href('', 'hadith'),
          internal: true,
          via: 'HadeethEnc',
        });
      return out.slice(0, 6);
    },
    async archive(q, signal) {
      const u = new URL('https://archive.org/advancedsearch.php');
      u.searchParams.set('q', `(${q.replace(/[()\[\]{}:"*\\]/g, ' ')}) AND mediatype:texts`);
      for (const f of ['identifier', 'title', 'creator', 'year']) u.searchParams.append('fl[]', f);
      u.searchParams.set('rows', '6');
      u.searchParams.set('output', 'json');
      const d = await getJSON(u.href, signal, { ms: 15000 });
      return (d.response?.docs || []).map((x) => ({
        title: x.title,
        author: Array.isArray(x.creator) ? x.creator[0] : x.creator || '',
        url: 'https://archive.org/details/' + encodeURIComponent(x.identifier),
        cover: 'https://archive.org/services/img/' + encodeURIComponent(x.identifier),
        via: 'Internet Archive' + (x.year ? ' · ' + x.year : ''),
      }));
    },
    async openlibrary(q, signal) {
      const d = await getJSON(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&language=ara&limit=6`,
        signal,
        { ms: 15000 },
      );
      return (d.docs || []).map((x) => ({
        title: x.title,
        author: (x.author_name || [])[0] || '',
        url: 'https://openlibrary.org' + x.key,
        cover: x.cover_i ? `https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg` : '',
        via: 'Open Library' + (x.first_publish_year ? ' · ' + x.first_publish_year : ''),
      }));
    },
    async wikisource(q, signal) {
      const d = await getJSON(
        `https://ar.wikisource.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=6&format=json&origin=*`,
        signal,
      );
      return (d.query?.search || []).map((v) => ({
        title: v.title,
        author: '',
        snippet: E(plain(v.snippet)),
        url: `https://ar.wikisource.org/wiki/${encodeURIComponent(v.title.replace(/ /g, '_'))}`,
        via: 'Wikisource',
      }));
    },
    async wikipedia(q, signal) {
      const d = await getJSON(
        `https://ar.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=4&format=json&origin=*`,
        signal,
      );
      return (d.query?.search || []).map((v) => ({
        title: v.title,
        author: '',
        snippet: E(plain(v.snippet)),
        url: `https://ar.wikipedia.org/wiki/${encodeURIComponent(v.title.replace(/ /g, '_'))}`,
        via: 'Wikipedia',
      }));
    },
    async wikidata(q, signal) {
      const d = await getJSON(
        `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(q)}&language=ar&limit=4&format=json&origin=*`,
        signal,
      );
      return (d.search || []).map((v) => ({
        title: v.label,
        author: '',
        snippet: E(v.description || ''),
        url: v.concepturi || `https://www.wikidata.org/wiki/${v.id}`,
        via: 'Wikidata',
      }));
    },
    async commons(q, signal) {
      const d = await getJSON(
        `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srsearch=${encodeURIComponent(q + ' manuscript')}&srlimit=4&format=json&origin=*`,
        signal,
      );
      return (d.query?.search || []).map((v) => ({
        title: v.title.replace(/^File:/, ''),
        author: '',
        url: `https://commons.wikimedia.org/wiki/${encodeURIComponent(v.title.replace(/ /g, '_'))}`,
        cover: `https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/${encodeURIComponent(v.title.replace(/^File:/, ''))}&width=240`,
        via: 'Wikimedia Commons',
      }));
    },
    async crossref(q, signal) {
      const d = await getJSON(
        `https://api.crossref.org/works?query=${encodeURIComponent(q)}&rows=4`,
        signal,
      );
      return (d.message?.items || []).map((v) => ({
        title: (v.title || [])[0] || '',
        author: (v.author || [])
          .slice(0, 2)
          .map((a) => [a.given, a.family].filter(Boolean).join(' '))
          .join(', '),
        url: v.URL,
        via:
          'Crossref' +
          (v.issued?.['date-parts']?.[0]?.[0] ? ' · ' + v.issued['date-parts'][0][0] : ''),
      }));
    },
    async doaj(q, signal) {
      const d = await getJSON(
        `https://doaj.org/api/search/articles/${encodeURIComponent(q)}?pageSize=4`,
        signal,
      );
      return (d.results || []).map((v) => ({
        title: v.bibjson?.title || '',
        author: (v.bibjson?.author || [])
          .slice(0, 2)
          .map((a) => a.name)
          .join(', '),
        url: (v.bibjson?.link || [])[0]?.url || 'https://doaj.org/article/' + v.id,
        via: 'DOAJ',
      }));
    },
    async zenodo(q, signal) {
      const d = await getJSON(
        `https://zenodo.org/api/records?q=${encodeURIComponent(q)}&size=4`,
        signal,
      );
      return (d.hits?.hits || []).map((v) => ({
        title: v.metadata?.title || '',
        author: (v.metadata?.creators || [])
          .slice(0, 2)
          .map((a) => a.name)
          .join(', '),
        url: v.links?.html || v.doi_url || '',
        via: 'Zenodo',
      }));
    },
    async loc(q, signal) {
      const d = await getJSON(
        `https://www.loc.gov/search/?q=${encodeURIComponent(q)}&fo=json&c=4`,
        signal,
        { ms: 20000, gap: 3000 },
      );
      return (d.results || [])
        .slice(0, 4)
        .map((v) => ({
          title: v.title || '',
          author: (v.contributor || [])[0] || '',
          url: v.id || v.url || '',
          cover: Array.isArray(v.image_url) ? v.image_url[0] : '',
          via: 'Library of Congress',
        }));
    },
    async gutendex(q, signal) {
      const d = await getJSON(
        `https://gutendex.com/books?search=${encodeURIComponent(q)}`,
        signal,
        { ms: 20000 },
      );
      return (d.results || [])
        .slice(0, 4)
        .map((v) => ({
          title: v.title,
          author: (v.authors || [])[0]?.name || '',
          url: `https://www.gutenberg.org/ebooks/${v.id}`,
          cover: v.formats?.['image/jpeg'] || '',
          via: 'Project Gutenberg',
        }));
    },
  };
  async function librarySection(c, q, params) {
    const bookP = params.get('book') || '',
      topic = params.get('topic') || '',
      compare = params.get('cmp') === '1';
    if (!q && !topic) {
      body().innerHTML =
        `<p class="is-note">${E(L('محرك بحث في الكتب والنصوص الإسلامية: Turath (نحو ٨٥٠٠ كتاب، بحث في النص)، المكتبة الوقفية (PDF)، نص الشاملة (تجريبي)، وكتب الحديث والتفسير المتاحة داخل Core. تحت ذلك قسم مطوي بمصادر عامة غير متخصصة. ما لا يوفره المصدر يظهر «غير متوفر».', 'A search engine over Islamic books and texts: Turath (about 8,500 books, full text), the Waqfeya library (PDF), Shamela text (experimental), and the hadith and tafsir books available inside Core. Below it, a collapsed section lists general, non-specialist sources.'))}</p>
        <h2 class="is-h2">${E(L('الأقسام', 'Sections'))}</h2><div class="is-grid is-groups">${LIB_TOPICS.map((t) => `<a class="is-tile" href="${E(href('', 'library', { topic: t[0] }))}"><b>${E(AR() ? t[1] : t[2])}</b></a>`).join('')}</div>
        <h2 class="is-h2">${E(L('بحث سريع', 'Quick search'))}</h2>` +
        chips(
          [
            ['صحيح البخاري', 'صحيح البخاري'],
            ['رياض الصالحين', 'رياض الصالحين'],
            ['تفسير ابن كثير', 'تفسير ابن كثير'],
            ['زاد المعاد', 'زاد المعاد'],
            ['العقيدة الواسطية', 'العقيدة الواسطية'],
            ['الرحيق المختوم', 'الرحيق المختوم'],
            ['فقه السنة', 'فقه السنة'],
            ['الأذكار للنووي', 'الأذكار للنووي'],
          ],
          'library',
        ) +
        sources(['A1', 'A2', 'A3', 'H2', 'S5']);
      return;
    }
    if (!q && topic) {
      const t = LIB_TOPICS.find((x) => x[0] === topic);
      body().innerHTML =
        `<div class="is-surahhead"><a class="im-btn" href="${E(href('', 'library'))}">${I('back')}<span>${E(L('الأقسام', 'Sections'))}</span></a><h2>${E(AR() ? t[1] : t[2])}</h2></div>` +
        (topic === 'scholars'
          ? chips(
              SCHOLARS.map((s) => [s, s]),
              'library',
            )
          : chips(
              [
                [t[3], t[3]],
                ...(topic === 'fiqh'
                  ? [
                      ['الفقه الشافعي', 'الفقه الشافعي'],
                      ['الفقه الحنفي', 'الفقه الحنفي'],
                      ['الفقه المالكي', 'الفقه المالكي'],
                      ['الفقه الحنبلي', 'الفقه الحنبلي'],
                      ['فقه العبادات', 'فقه العبادات'],
                    ]
                  : topic === 'aqeedah'
                    ? [
                        ['التوحيد', 'التوحيد'],
                        ['الإيمان', 'الإيمان'],
                        ['أسماء الله الحسنى', 'أسماء الله الحسنى'],
                      ]
                    : topic === 'hadith'
                      ? [
                          ['مصطلح الحديث', 'مصطلح الحديث'],
                          ['شرح الأربعين النووية', 'شرح الأربعين النووية'],
                          ['فتح الباري', 'فتح الباري'],
                        ]
                      : topic === 'tafsir'
                        ? [
                            ['علوم القرآن', 'علوم القرآن'],
                            ['أسباب النزول', 'أسباب النزول'],
                            ['تفسير السعدي', 'تفسير السعدي'],
                          ]
                        : topic === 'seerah'
                          ? [
                              ['الرحيق المختوم', 'الرحيق المختوم'],
                              ['سيرة ابن هشام', 'سيرة ابن هشام'],
                              ['البداية والنهاية', 'البداية والنهاية'],
                              ['الخلفاء الراشدون', 'الخلفاء الراشدون'],
                            ]
                          : [
                              ['الورقات', 'الورقات في أصول الفقه'],
                              ['القواعد الفقهية', 'القواعد الفقهية'],
                              ['الرسالة للشافعي', 'الرسالة للشافعي'],
                            ]),
              ],
              'library',
            )) +
        `<p class="is-note">${E(L('اختر عنوانًا أو اكتب بحثك في الحقل أعلاه.', 'Pick a title or type your search above.'))}</p>`;
      return;
    }
    const filter = params.get('f') || 'all';
    body().innerHTML =
      `<div class="is-libtools"><div class="is-chips is-filters"><span>${E(L('تصفية', 'Filter'))}:</span>${[
        ['all', L('الكل', 'All')],
        ['book', L('اسم الكتاب', 'Book title')],
        ['author', L('العالم/المؤلف', 'Scholar/author')],
        ['topic', L('الموضوع', 'Topic')],
      ]
        .map(
          ([k, lbl]) =>
            `<a href="${E(href(q, 'library', { f: k, book: bookP, cmp: compare ? 1 : '' }))}" aria-pressed="${filter === k}">${E(lbl)}</a>`,
        )
        .join(
          '',
        )}</div><a class="im-btn" href="${E(href(q, 'library', { f: filter, book: bookP, cmp: compare ? '' : 1 }))}" aria-pressed="${compare}">${I('layers')}<span>${E(compare ? L('عرض متسلسل', 'Stacked view') : L('مقارنة المصادر جنبًا إلى جنب', 'Compare sources side by side'))}</span></a></div>
      ${bookP ? `<p class="is-note">${E(L('البحث داخل كتاب واحد في Turath (رقم الكتاب ', 'Searching inside one Turath book (book id '))}${E(bookP)})${E(L(' — ', ' — '))}<a href="${E(href(q, 'library'))}">${E(L('إلغاء القيد', 'Remove the restriction'))}</a></p>` : ''}
      <div class="is-libgrid ${compare ? 'is-cmp' : ''}" id="is-lib">
        <section class="is-libcol" data-src="turath"><h2 class="is-h2">Turath.io <small>${E(L('بحث في النصوص', 'full text'))}</small></h2><div>${wait()}</div></section>
        <section class="is-libcol" data-src="waqfeya"><h2 class="is-h2">${E(L('المكتبة الوقفية', 'Waqfeya library'))} <small>PDF</small></h2><div>${wait()}</div></section>
        <section class="is-libcol" data-src="shamela"><h2 class="is-h2">${E(L('نص الشاملة', 'Shamela text'))} <small>${E(L('تجريبي', 'experimental'))}</small></h2><div>${wait()}</div></section>
        <section class="is-libcol" data-src="local"><h2 class="is-h2">${E(L('متاح داخل Core', 'Inside Core'))}</h2><div>${wait()}</div></section>
      </div>
      <details class="is-other" id="is-lib-other"><summary>${E(L('مصادر أخرى (غير متخصصة)', 'Other sources (non-specialist)'))}</summary><div class="is-libgrid" id="is-lib-other-grid"></div></details>` +
      sources(['A1', 'A2', 'A3']) +
      notice();
    mountDeck(
      c,
      `كتاب ${q} إسلامي (site:shamela.ws OR site:waqfeya.net OR site:alwaraq.net OR site:noor-book.com OR site:ketabonline.com OR site:al-maktaba.org OR site:islamweb.net)`,
      L('نوافذ المكتبات', 'Library windows'),
    );
    const post = (rows) =>
      filter === 'all'
        ? rows
        : rows.filter((b) =>
            filter === 'book'
              ? norm(b.title).includes(norm(q))
              : filter === 'author'
                ? norm(b.author).includes(norm(q))
                : true,
          );
    const fill = async (src, fn) => {
      const col = root.querySelector(`[data-src="${src}"] > div`);
      try {
        const rows = post(await fn());
        if (!alive(c)) return;
        col.innerHTML = rows.length ? rows.map(bookCard).join('') : empty();
      } catch {
        if (alive(c)) col.innerHTML = failed();
      }
    };
    void fill('turath', () => LIB.turath(q, c.ctl.signal, { book: bookP }));
    void fill('waqfeya', () => LIB.waqfeya(q, c.ctl.signal));
    void fill('shamela', () => LIB.shamelaText(q, c.ctl.signal));
    void fill('local', async () => LIB.local(q));
    const other = root.querySelector('#is-lib-other');
    other.ontoggle = () => {
      if (!other.open || other.dataset.done) return;
      other.dataset.done = '1';
      const grid = root.querySelector('#is-lib-other-grid');
      for (const [k, fn, label] of [
        ['archive', LIB.archive, 'Internet Archive'],
        ['openlibrary', LIB.openlibrary, 'Open Library'],
        ['wikisource', LIB.wikisource, 'Wikisource'],
        ['wikipedia', LIB.wikipedia, 'Wikipedia'],
        ['wikidata', LIB.wikidata, 'Wikidata'],
        ['commons', LIB.commons, 'Wikimedia Commons'],
        ['crossref', LIB.crossref, 'Crossref'],
        ['doaj', LIB.doaj, 'DOAJ'],
        ['zenodo', LIB.zenodo, 'Zenodo'],
        ['loc', LIB.loc, 'Library of Congress'],
        ['gutendex', LIB.gutendex, 'Project Gutenberg'],
      ]) {
        grid.insertAdjacentHTML(
          'beforeend',
          `<section class="is-libcol" data-src="${k}"><h2 class="is-h2">${E(label)}</h2><div>${wait()}</div></section>`,
        );
        void fill(k, () => fn(q, c.ctl.signal));
      }
    };
  }

  /* ======================================================================
   * OVERVIEW (query without a section) + researcher mode
   * ==================================================================== */
  const PREVIEW = {
    async quran(q, s, limit = 4) {
      const refs = IN.refsIn(q),
        rows = [];
      for (const [rs, ra] of refs.slice(0, 2)) {
        const info = await Quran.ayah(rs, ra, s);
        if (info)
          rows.push({
            title: `${surahTitle(rs)} · ${arabicDigits(ra)}`,
            snippet: info.text,
            url: href('', 'quran', { ayah: rs + ':' + ra }),
            internal: true,
            via: 'AlQuran Cloud',
          });
      }
      if (rows.length) return rows;
      const su = IN.surahIn(q);
      if (su)
        rows.push({
          title: surahTitle(su),
          snippet: `${arabicDigits(Quran.surah(su).verses)} ${L('آية', 'ayahs')} · ${Quran.surah(su).meccan ? L('مكية', 'Meccan') : L('مدنية', 'Medinan')}`,
          url: href('', 'quran', { surah: su }),
          internal: true,
          via: 'Core · Quran',
        });
      await Quran.loadText(s);
      return [
        ...rows,
        ...Quran.searchAyat(q, limit).map((v) => ({
          title: `${surahTitle(v.s)} · ${arabicDigits(v.a)}`,
          snippet: v.t,
          url: href('', 'quran', { ayah: v.s + ':' + v.a }),
          internal: true,
          via: 'fawazahmed0/quran-api',
        })),
      ].slice(0, limit);
    },
    async hadith(q, s, limit = 4) {
      const books = [];
      for (const k of Object.keys(BOOKS).filter((x) => BOOKS[x].quick)) {
        try {
          books.push(await loadBook(k, s));
        } catch {}
      }
      return searchBooks(books, q, limit).map((it) => ({
        title: `${BOOKS[it.key].ar} · ${arabicDigits(it.num)}`,
        snippet: it.arabic.slice(0, 300),
        url: href('', 'hadith', { book: it.key, num: it.num }),
        internal: true,
        via: 'AhmedBaset/hadith-json',
      }));
    },
    async tafsir(q, s, limit = 3) {
      const refs = IN.refsIn(q);
      const rows = [];
      for (const [rs, ra] of refs.slice(0, 2)) {
        const t = await tafsirText('ar-tafsir-muyassar', rs, ra, s);
        if (t)
          rows.push({
            title: `${L('التفسير الميسر', 'Tafsir al-Muyassar')} · ${surahTitle(rs)} ${arabicDigits(ra)}`,
            snippet: t.slice(0, 400),
            url: href('', 'tafsir', { ref: rs + ':' + ra }),
            internal: true,
            via: 'spa5k/tafsir_api',
          });
      }
      if (rows.length) return rows;
      try {
        const d = await getJSON(S2 + `search/${encodeURIComponent(q)}/all/ar.muyassar`, s, {
          ms: 14000,
          allow404: true,
        });
        return (d?.data?.matches || [])
          .slice(0, limit)
          .map((v) => ({
            title: `${v.surah.name} · ${arabicDigits(v.numberInSurah)}`,
            snippet: stripBOM(v.text),
            url: href('', 'tafsir', { ref: v.surah.number + ':' + v.numberInSurah }),
            internal: true,
            via: 'AlQuran Cloud · ar.muyassar',
          }));
      } catch {
        return [];
      }
    },
    async fiqh(q, s, limit = 4) {
      const z = await Hub.call('web', q + (hasAr(q) ? ' فتوى حكم' : ' fatwa ruling'), s);
      return (z.rows || [])
        .filter((r) => isFatwaHost(r.url))
        .slice(0, limit)
        .map((r) => ({
          title: r.title,
          snippet: r.snippet,
          url: r.url,
          via: siteLabel(r.url),
          tag: L('موقع فتاوى', 'Fatwa site'),
        }));
    },
    async adhkar(q, s, limit = 4) {
      const cats = await adhkarCats(s),
        found = adhkarFind(cats, q);
      const hits = found.cats.slice(0, limit);
      if (hits.length)
        return hits.map((x) => ({
          title: x.title,
          snippet: x.items[0]?.text.slice(0, 200) || '',
          url: href('', 'adhkar', { zid: x.id }),
          internal: true,
          via: 'Adhkar-json',
        }));
      const needles = [],
        bare = found.terms.bare;
      if (bare.length > 3) needles.push(bare);
      for (const [rs, ra] of IN.refsIn(q).slice(0, 1)) {
        try {
          const info = await Quran.ayah(rs, ra, s);
          if (info) needles.push(norm(info.text).split(' ').slice(0, 6).join(' '));
        } catch {}
      }
      const rows = [],
        seen = new Set();
      for (const nd of needles)
        for (const c of cats) {
          if (seen.has(c.id)) continue;
          const it = c.items.find((x) => norm(x.text).includes(nd));
          if (it) {
            seen.add(c.id);
            rows.push({
              title: c.title,
              snippet: it.text.slice(0, 200),
              url: href('', 'adhkar', { zid: c.id }),
              internal: true,
              via: 'Adhkar-json',
            });
            if (rows.length >= limit) return rows;
          }
        }
      return rows;
    },
    async library(q, s, limit = 4) {
      const local = LIB.local(q);
      let t = [];
      try {
        t = await LIB.turath(q, s);
      } catch {}
      return [...local, ...t]
        .slice(0, limit)
        .map((b) => ({
          title: b.title,
          snippet: b.snippet ? plain(b.snippet) : b.author,
          url: b.url,
          internal: b.internal,
          via: b.via,
        }));
    },
  };
  function overview(c, q, { into = null, only = null } = {}) {
    const secs = only || CATS.map((x) => x.id),
      cls = IN.classify(q),
      order = [...(cls.sections || []), ...secs.filter((x) => !(cls.sections || []).includes(x))];
    const html = `<div class="is-blocks">${order
      .filter((id) => secs.includes(id))
      .map((id) => {
        const ct = byCat(id);
        return `<section class="is-block" data-block="${id}" aria-busy="true"><div class="is-blockhead"><h2><bdi lang="ar" dir="rtl">${E(ct.ar)}</bdi><small lang="en" dir="ltr">${E(ct.en)}</small></h2><a class="im-alllink" href="${E(href(q, id))}">${E(L('فتح القسم', 'Open section'))}${I('out')}</a></div><div class="is-blockbody">${wait()}</div></section>`;
      })
      .join('')}</div>`;
    if (into) into.innerHTML = html;
    else body().innerHTML = html;
    for (const id of order)
      if (secs.includes(id))
        (async () => {
          const box = root.querySelector(`[data-block="${id}"]`);
          if (!box) return;
          try {
            const rows = await PREVIEW[id](q, c.ctl.signal);
            if (!alive(c)) return;
            box.querySelector('.is-blockbody').innerHTML = rows.length
              ? rowsHTML(rows)
              : empty(L('لا توجد نتائج في هذا القسم.', 'No results in this section.'));
          } catch {
            if (alive(c)) box.querySelector('.is-blockbody').innerHTML = failed();
          }
          box.setAttribute('aria-busy', 'false');
        })();
  }
  function renderOverview(c, q) {
    root.innerHTML = `<div class="im-results is-page">
      ${resultBar()}
      <div class="im-wrap">
        <div class="im-queryline"><h1>${E(L('نتائج البحث الإسلامي', 'Islamic search results'))}</h1><bdi>${E(q)}</bdi></div>
        <div class="im-scopes"><a href="${E(href(q, ''))}" aria-current="page">${E(L('كل الأقسام', 'All sections'))}</a>${CATS.map((ct) => `<a href="${E(href(q, ct.id))}">${E(L(ct.ar, ct.en))}</a>`).join('')}</div>
        ${topTools('')}
        <div class="is-body" id="is-body"></div>
      </div>
      <div id="is-deck-slot"></div>
      <div id="is-extra" class="im-wrap"></div>
      <div class="im-wrap">${notice()}</div>
    </div>`;
    overview(c, q);
    mountDeck(c, q, L('نوافذ البحث · Google ثم Bing', 'Search windows · Google then Bing'));
  }

  /* ======================================================================
   * LANDING
   * ==================================================================== */
  function renderLanding() {
    let idx = 0;
    const rhythm = [2, 3, 1];
    const mosaic = rhythm
      .map(
        (cnt) =>
          `<div class="im-mosaic row-${cnt}">${Array.from({ length: cnt }, () => {
            const i = idx++,
              cat = CATS[i];
            return `<a class="im-plate is-plate" href="${E(href('', cat.id))}" aria-label="${E(cat.ar + ' · ' + cat.en)}"><span class="im-art" style="background-image:url('${ART11['is_' + cat.id] || ''}')" aria-hidden="true"></span><span class="plate-index" dir="ltr">${String(i + 1).padStart(2, '0')} <i></i></span><span class="plate-out" aria-hidden="true">${I('out')}</span><span class="plate-names"><b dir="rtl" lang="ar">${E(cat.ar)}</b><small dir="ltr" lang="en">${E(cat.en)}</small></span></a>`;
          }).join('')}</div>`,
      )
      .join('');
    const scope = store.get('core:islam:scope', '');
    const rec = getRecent()
      .filter((v) => typeof v === 'string')
      .slice(0, 4);
    const sg = [
      [L('سورة الكهف', 'Surah Al-Kahf'), 'quran', 'book'],
      [L('تفسير آية الكرسي', 'Tafsir 2:255'), 'tafsir', 'lamp'],
      [L('إنما الأعمال بالنيات', 'actions are by intentions'), 'hadith', 'scroll'],
      ['أذكار الصباح', 'adhkar', 'beads'],
    ];
    root.innerHTML = `<div class="im-landing"><div class="im-topbar"><a href="#/" class="im-monogram" aria-label="Core"><b>Core</b><i>/</i><span>ISLAMIC</span></a><div>${Image11.langField()}${appsBtn()}</div></div><div class="im-wrap">
      <section class="im-hero"><div class="im-hero-art" aria-hidden="true"></div><div class="im-hero-inner"><span class="im-eyebrow"><i></i> ${E(appName())}</span><h1 dir="ltr">Core <em>Islamic</em><span>.</span></h1>
        <form class="im-search is-landingsearch" data-is-form="${E(scope)}" role="search" autocomplete="off">${searchBtn()}<input id="is-home-q" type="search" name="q" dir="auto" maxlength="400" autocomplete="off" enterkeyhint="search" placeholder="${E(L('ابحث في القرآن والحديث والفتاوى والتفسير…', 'Search the Quran, Hadith, Fatwa and Tafsir…'))}" aria-label="${E(X11('Search'))}">${micBtn()}</form>
        <div class="is-chips is-scopes" role="group" aria-label="${E(L('نطاق البحث', 'Search scope'))}"><span>${E(L('نطاق البحث', 'Scope'))}</span>${[
          ['', L('كل الأقسام', 'All sections')],
          ['quran', L('القرآن الكريم', 'Quran')],
          ['hadith', L('الحديث', 'Hadith')],
          ['fiqh', L('الفتاوى', 'Fatwa')],
          ['tafsir', L('التفسير', 'Tafsir')],
        ]
          .map(
            ([k, lbl]) =>
              `<button type="button" data-is-scope="${k}" aria-pressed="${scope === k}">${E(lbl)}</button>`,
          )
          .join('')}</div>
        <div class="im-chips"><small>${E(X11('Suggestions'))}</small>${sg.map(([q, cat, ic]) => `<a href="${E(href(q, cat))}">${I(ic)}<bdi>${E(q)}</bdi></a>`).join('')}</div>
        <div class="im-recent">${I('clock')}<span>${E(X11('Recent'))}</span>${rec.length ? rec.map((v) => `<a href="${E(href(v))}"><bdi>${E(v)}</bdi></a>`).join('') : `<small>${E(X11('No recent searches'))}</small>`}</div>
        ${topTools('')}
      </div></section>
      <section class="im-catalog"><div class="im-sectionhead"><div><span class="im-eyebrow" dir="ltr"><i></i> QUICK ACCESS</span><h2>${E(L('الوصول السريع', 'Quick access'))}</h2></div></div><div class="is-quick">${QUICK.map(([id, ar, en, ic]) => `<a href="${E(href('', id))}"><span class="is-quickicon">${I(ic)}</span><b lang="ar" dir="rtl">${E(ar)}</b><small lang="en" dir="ltr">${E(en)}</small></a>`).join('')}</div></section>
      <section class="im-catalog"><div class="im-sectionhead"><div><span class="im-eyebrow" dir="ltr"><i></i> ISLAMIC INDEX</span><h2>${E(X11('Explore categories'))}</h2></div><span class="im-count" dir="ltr">01 — ${String(CATS.length).padStart(2, '0')}</span></div>${mosaic}</section>
      ${notice()}
      <div class="im-footer"><span dir="ltr">Core Islamic</span><div><a href="#/">${E(X11('All'))}</a><a href="#/search?tab=categories">${E(X11('Categories'))}</a></div></div>
    </div></div>`;
  }

  /* ======================================================================
   * PREVIEW CARD FOR THE ALL PAGE — one shared component (Core 0.1.3)
   *   previewPlan(q)                      sync plan: primary section, related sections, media intent, strips
   *   previewCard(box, q, plan, signal)   renders header → typed preview → footer into `box`
   *   previewVideos(plan.video, signal)   YouTube items for the related-videos strip (SHIA filter)
   *   previewAudio(plan.audio, signal)    playable items for the related-audio strip
   * Every text is copied from its section source as is; nothing is authored here.
   * Missing data is shown as «غير متوفر»; no trustworthy source → the unavailable state.
   * ==================================================================== */
  const PV_MEDIA =
    /(?:^|\s)(?:صور[هة]?|صوره|الصور|الصوره|فيديو|فيديوهات|الفيديو|مقطع|مقاطع|يوتيوب|صوت|الصوت|صوتي[هة]?|صوتيات|سماع|استماع|سمعي|mp3|mp4|audio|video|videos|images?|pictures?|photos?|pics?|listen|youtube|clips?)(?=\s|$)/giu;
  const pvClean = (q) => {
    const c = String(q || '')
      .replace(PV_MEDIA, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return c || String(q || '').trim();
  };
  const PV_TYPE = {
    ayah: ['آية', 'Ayah'],
    surah: ['سورة', 'Surah'],
    hadith: ['حديث', 'Hadith'],
    hbook: ['كتاب حديث', 'Hadith book'],
    tafsir: ['تفسير', 'Tafsir'],
    fatwa: ['فتوى', 'Fatwa'],
    dhikr: ['ذكر', 'Dhikr'],
    book: ['كتاب', 'Book'],
  };
  const PV_SOURCES = {
    quran: ['S2', 'S1', 'S7', 'S6'],
    hadith: ['H2', 'H1', 'H10'],
    tafsir: ['S5', 'S2'],
    fiqh: [],
    adhkar: ['T1', 'T2'],
    library: ['A1', 'A2', 'H2'],
  };
  const PV_FAIL = () =>
    L(
      'لم تتوفر معاينة موثوقة من المصادر الحالية.',
      'No reliable preview was available from the current sources.',
    );
  const pvShort = (t, max) => {
    t = String(t || '')
      .replace(/\s+/g, ' ')
      .trim();
    return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, '') + '…' : t;
  };
  const pvThumb = (u) =>
    String(u || '').replace(
      'https://ik.imagekit.io/1lbs7ykk4/',
      'https://ik.imagekit.io/1lbs7ykk4/tr:w-480,h-270,fo-auto/',
    );
  const budget = (p, ms, signal) =>
    new Promise((res, rej) => {
      let t = 0;
      const finish = (err) => {
        clearTimeout(t);
        signal?.removeEventListener('abort', onAbort);
        if (err) rej(err);
      };
      const onAbort = () => finish(Error('abort'));
      t = setTimeout(() => finish(Error('timeout')), ms);
      signal?.addEventListener('abort', onAbort, { once: true });
      Promise.resolve(p).then(
        (v) => {
          finish(null);
          res(v);
        },
        (e) => finish(e || Error('failed')),
      );
    });
  const pvBtn = (a) =>
    `<a class="${a.primary ? 'im-primary' : 'im-btn'}" href="${E(a.href)}" ${a.external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${I(a.icon || (a.external ? 'out' : 'more'))}<span>${E(a.label)}</span></a>`;
  const pvSkeleton = () =>
    `<div class="is-pvskel" role="status" aria-label="${E(L('جارٍ التحميل…', 'Loading…'))}"><i></i><i></i><i></i><i></i></div>`;
  const pvBookOnly = (q, key) => {
    const b = BOOKS[key];
    let r = ' ' + norm(pvClean(q)) + ' ';
    for (const nm of [
      b.ar,
      b.en,
      b.ar.replace(/^(?:صحيح|سنن|جامع|موطأ|مسند) /u, ''),
      ...(BOOK_ALIASES[key] || []),
    ].sort((x, y) => y.length - x.length)) {
      const nn = norm(nm);
      if (nn) r = r.split(nn).join(' ');
    }
    r = r.replace(
      /(?:^|\s)(?:كتاب|كتب|حديث|احاديث|الحديث|صحيح|سنن|جامع|مسند|موطا|الامام|book|hadith|sahih|sunan|jami|the|of)(?=\s|$)/gu,
      ' ',
    );
    return !r.trim();
  };

  function previewPlan(q) {
    q = String(q || '').trim();
    const cls = IN.classify(q);
    if (!q || !cls.islamic || cls.route !== 'islam') return null;
    const n = norm(q),
      refs = cls.refs || [],
      surah = cls.surah || 0,
      media = cls.media || '';
    const secs = (cls.sections || []).filter((id) => byCat(id));
    if (!secs.length) secs.push('quran', 'hadith');
    const bookKey = bookFromQuery(q);
    const bookWord =
      /(?:^|\s)(?:كتاب|كتب|مكتب[هة]|تحميل|pdf|مؤلف|مؤلفات|books?|library|download)(?=\s|$)/u.test(
        n,
      );
    const fatwaWord =
      /ما حكم|هل يجوز|فتوي|فتاوي|\bfatwa\b|\bis it (?:permissible|allowed|haram|halal)\b|\bruling\b/u.test(
        n,
      );
    const hadithWord =
      /حديث|احاديث|\bhadith\b|\bhadeeth\b|صحيح|سنن|مسند|موطا|الاربعين|الاربعون|النوويه|\bnawawi\b|\bforty\b|\bsahih\b|\bsunan\b|\bnarrated\b/u.test(
        n,
      );
    let primary = '';
    if (secs.includes('fiqh') && fatwaWord) primary = 'fiqh';
    else if (secs.includes('tafsir') && (refs.length || surah)) primary = 'tafsir';
    else if (secs.includes('library') && bookWord && !(hadithWord && !bookKey)) primary = 'library';
    else if (secs.includes('hadith') && hadithWord && !refs.length) primary = 'hadith';
    else if (secs.includes('quran') && (refs.length || surah)) primary = 'quran';
    else primary = cls.primary || secs[0];
    if (!secs.includes(primary)) secs.unshift(primary);
    const related = secs.filter((id) => id !== primary).slice(0, 2);
    const clean = pvClean(q),
      ar = hasAr(q);
    const sharh = /شرح|\bexplain|\bsharh\b|\bcommentary\b/u.test(n);
    let video = null;
    if (
      media === 'video' ||
      IN.wantsLesson(q) ||
      primary === 'tafsir' ||
      primary === 'fiqh' ||
      (primary === 'hadith' && sharh)
    ) {
      const vq =
        primary === 'fiqh'
          ? clean + (ar ? ' فتوى' : ' fatwa')
          : primary === 'quran' && surah && !refs.length && !/تلاو[هة]|recit/u.test(n)
            ? (ar ? 'تلاوة ' : 'recitation ') + surahTitle(surah)
            : clean;
      video = { q: vq, title: L('فيديوهات مرتبطة', 'Related videos') };
    }
    let audio = null;
    const soundWord =
      media === 'audio' || /تلاو[هة]|استماع|سماع|\brecit|\blisten|\bmp3\b|صوت/u.test(n);
    if (soundWord && (primary === 'quran' || (primary === 'tafsir' && surah)))
      audio = {
        kind: 'quran',
        q: surah ? surahTitle(surah) : clean,
        surah,
        cat: 'quran',
        title: L('تلاوات مرتبطة', 'Related recitations'),
      };
    else if (soundWord && primary === 'adhkar')
      audio = {
        kind: 'adhkar',
        q: clean,
        cat: 'adhkar',
        title: L('صوتيات الأذكار', 'Adhkar audio'),
      };
    else if (media === 'audio')
      audio = {
        kind: 'generic',
        q: clean,
        cat: Audio11.categoryFor(clean),
        title: L('صوتيات مرتبطة', 'Related audio'),
      };
    return {
      q,
      clean,
      primary,
      related,
      sections: secs,
      media,
      refs,
      surah,
      bookKey,
      video,
      audio,
      image: media === 'image',
    };
  }

  /* ---------- typed previews (each returns {type, src, srcKeys, origin, html, actions} or null) ---------- */
  const pvImg = (s, a, hero) =>
    `<figure class="is-pvfig ${hero ? 'is-pvfig-hero' : ''}"><img class="is-ayahimg" src="${S7}images/${s}_${a}.png" alt="${E(L('صورة الآية', 'Ayah image'))} ${s}:${a}" loading="${hero ? 'eager' : 'lazy'}" referrerpolicy="no-referrer"><figcaption dir="ltr">${E(SRC.S7[0])} · ${s}:${a}</figcaption></figure>`;
  async function pvAyahFor(s, a, plan, signal, extraRows = []) {
    const info = await Quran.ayah(s, a, signal);
    if (!info || signal?.aborted) return null;
    const su = Quran.surah(s),
      srcKey = info.via === 'S1' ? 'S1' : 'S2',
      rec = Quran.prefReciter();
    const html = `<article class="is-ayahcard is-pvayah" data-ref="${s}:${a}">
      <div class="is-ayahtop"><span class="is-ref" dir="auto"><b>${E(surahTitle(s))}</b> · ${E(L('الآية', 'Ayah'))} ${arabicDigits(a)} · <span dir="ltr">${s}:${a}</span></span><span dir="ltr">${E(SRC[srcKey][0])}</span></div>
      ${pvImg(s, a, !!plan.image)}
      <p class="is-ayahtext" lang="ar" dir="rtl">${E(pvShort(info.text, 700))} <span class="is-ayahnum">﴿${arabicDigits(a)}﴾</span></p>
      <div class="is-pvmeta"><span>${E(L('السورة', 'Surah'))}: ${E(AR() ? su.ar : su.en)} · ${E(su.meccan ? L('مكية', 'Meccan') : L('مدنية', 'Medinan'))}</span><span>${E(L('الجزء', 'Juz'))}: ${info.juz ? arabicDigits(info.juz) : NA()}</span><span>${E(L('الصفحة', 'Page'))}: ${info.page ? arabicDigits(info.page) : NA()}</span><span>${E(L('الرواية', 'Riwayah'))}: ${E(L('حفص عن عاصم', 'Hafs from Asim'))} <small dir="ltr">· ${info.via === 'S1' ? 'ara-quranuthmanihaf' : 'quran-uthmani'}</small></span></div>
      <div class="is-ayahacts">
        <button type="button" class="im-primary" data-pv-play="${E(Quran.ayahAudio(s, a, rec))}" data-pv-alt="${E(Quran.ayahAudioFallbacks(s, a, rec).join('|'))}" data-pv-title="${E(surahTitle(s) + ' · ' + arabicDigits(a))}" data-pv-via="${E(SRC.S7[0] + ' · ' + SRC.S8[0])}">${I('play')}<span>${E(L('استماع', 'Listen'))}</span></button>
        <a class="im-btn" href="${E(href('', 'tafsir', { ref: s + ':' + a }))}">${I('lamp')}<span>${E(L('التفسير', 'Tafsir'))}</span></a>
        <a class="im-btn" href="${E(href('', 'quran', { ayah: s + ':' + a }))}">${I('layers')}<span>${E(L('الروايات والقراءات', 'Riwayat'))}</span></a>
      </div>
      <div class="is-pvplayer" hidden></div>
      ${extraRows.length ? `<div class="is-pvrows">${rowsHTML(extraRows)}</div>` : ''}
    </article>`;
    return {
      type: 'ayah',
      src: SRC[srcKey][0],
      srcKeys: [srcKey, 'S7', 'S8', 'S5'],
      origin: { url: quranLink(s, a), label: 'Quran.com' },
      html,
      actions: [
        {
          href: href('', 'quran', { ayah: s + ':' + a }),
          label: L('عرض الآية كاملة', 'Full ayah'),
          icon: 'book',
        },
      ],
    };
  }
  async function pvSurah(q, plan, signal) {
    const n = plan.surah;
    if (!n) return null;
    const su = Quran.surah(n);
    let m = null;
    try {
      const meta = await budget(Quran.meta(signal), 10000, signal);
      m = meta?.[n - 1] || null;
    } catch {}
    let first = null;
    try {
      first = await budget(Quran.ayah(n, 1, signal), 10000, signal);
    } catch {}
    if (signal?.aborted) return null;
    const name = m ? String(m.name || '').replace(/^سُورَةُ\s*/, '') || su.ar : su.ar,
      en = m?.englishName || su.en,
      count = m?.numberOfAyahs || su.verses,
      meccan = m ? m.revelationType === 'Meccan' : su.meccan;
    const srcLabel = m ? SRC.S2[0] : L('فهرس السور في Core', 'Core surah index');
    const html = `<article class="is-surahcard is-pvsurah" data-surah="${n}">
      <div class="is-ayahtop"><span class="is-ref" dir="auto"><b>${E(L('سورة', 'Surah'))} <bdi lang="ar">${E(name)}</bdi></b> · <span dir="ltr">${E(en)}</span> · ${arabicDigits(n)}</span><span dir="ltr">${E(srcLabel)}</span></div>
      <div class="is-pvmeta"><span>${E(L('عدد الآيات', 'Ayahs'))}: ${arabicDigits(count)}</span><span>${E(meccan ? L('مكية', 'Meccan') : L('مدنية', 'Medinan'))}</span>${m?.englishNameTranslation ? `<span dir="ltr">${E(m.englishNameTranslation)}</span>` : ''}</div>
      ${first ? `<p class="is-ayahtext" lang="ar" dir="rtl">${E(pvShort(first.text, 420))} <span class="is-ayahnum">﴿${arabicDigits(1)}﴾</span></p><small class="is-pvnote" dir="auto">${E(L('الآية الأولى', 'First ayah'))} · <span dir="ltr">${E(SRC[first.via === 'S1' ? 'S1' : 'S2'][0])}</span></small>` : `<p class="is-empty">${E(L('الآية الأولى', 'First ayah'))}: ${NA()}</p>`}
      <div class="is-ayahacts">
        <a class="im-primary" href="${E(href('', 'quran', { surah: n }))}">${I('book')}<span>${E(L('قراءة السورة', 'Read the surah'))}</span></a>
        <button type="button" class="im-btn" data-pv-surah="${n}" data-pv-title="${E(L('سورة', 'Surah') + ' ' + (AR() ? name : en))}">${I('play')}<span>${E(L('استماع', 'Listen'))}</span></button>
        <a class="im-btn" href="${E(href('', 'tafsir', { ref: n + ':1' }))}">${I('lamp')}<span>${E(L('التفسير', 'Tafsir'))}</span></a>
      </div>
      <div class="is-pvplayer" hidden></div>
    </article>`;
    return {
      type: 'surah',
      src: srcLabel,
      srcKeys: ['S2', 'S1', 'S6', 'S7'],
      origin: { url: quranLink(n, 0), label: 'Quran.com' },
      html,
      actions: [
        {
          href: href('', 'quran', { surah: n }),
          label: L('عرض السورة كاملة', 'Full surah'),
          icon: 'book',
        },
      ],
    };
  }
  async function pvQuran(q, plan, signal) {
    if (plan.refs.length) return pvAyahFor(plan.refs[0][0], plan.refs[0][1], plan, signal);
    if (plan.surah) return pvSurah(q, plan, signal);
    await Quran.loadText(signal);
    if (signal?.aborted) return null;
    const hits = Quran.searchAyat(plan.clean, 3);
    if (!hits.length) return null;
    const more = hits
      .slice(1)
      .map((v) => ({
        title: `${surahTitle(v.s)} · ${arabicDigits(v.a)}`,
        snippet: pvShort(v.t, 160),
        url: href('', 'quran', { ayah: v.s + ':' + v.a }),
        internal: true,
        via: SRC.S1[0],
      }));
    return pvAyahFor(hits[0].s, hits[0].a, plan, signal, more);
  }
  async function pvHadithBook(key, signal) {
    const b = BOOKS[key];
    let book = null;
    if (b.mb < 1) {
      try {
        book = await budget(loadBook(key, signal), 15000, signal);
      } catch {
        book = null;
      }
    }
    if (signal?.aborted) return null;
    const count = book ? Number(book.meta?.length) || book.items.length : 0;
    const rows = book
      ? book.items
          .slice(0, 3)
          .map((h) => ({
            title: `${arabicDigits(h.num)} · ${pvShort(h.arabic, 90)}`,
            snippet: '',
            url: href('', 'hadith', { book: key, num: h.num }),
            internal: true,
            via: SRC.H2[0],
          }))
      : [];
    const author = book
      ? AR()
        ? book.meta?.arabic?.author
        : book.meta?.english?.author || book.meta?.arabic?.author
      : '';
    const html = `<article class="is-hadith is-pvhbook" data-hkey="${key}"><h3 class="is-pvh3" dir="auto"><bdi lang="ar">${E(book?.meta?.arabic?.title || b.ar)}</bdi> <small dir="ltr">${E(book?.meta?.english?.title || b.en)}</small></h3>
      <dl class="is-hmeta">
        <div><dt>${E(L('النوع', 'Type'))}</dt><dd>${E(b.nine ? L('من الكتب التسعة', 'One of the nine books') : /40$/.test(key) ? L('متن الأربعين', 'Forty-hadith collection') : L('كتاب حديث', 'Hadith collection'))}</dd></div>
        <div><dt>${E(L('المؤلف', 'Author'))}</dt><dd dir="auto">${author ? E(author) + ' <small dir="ltr">hadith-json</small>' : NA()}</dd></div>
        <div><dt>${E(L('عدد الأحاديث', 'Hadiths'))}</dt><dd>${count ? arabicDigits(count) + ' <small dir="ltr">hadith-json v1.2.0</small>' : `<small>${E(L(`يُحسب عند فتح الكتاب (${b.mb} MB)`, `Counted when the book is opened (${b.mb} MB)`))}</small>`}</dd></div>
        <div><dt>${E(L('الدرجات', 'Grades'))}</dt><dd>${E(L('لكل حديث عند الطلب، من hadith-api والموسوعة الحديثية بعد التحقق من النص', 'Per hadith on demand, from hadith-api and HadeethEnc after text verification'))}</dd></div>
        <div><dt>${E(L('النسخة الأصلية', 'Original'))}</dt><dd><a href="https://sunnah.com/${E(b.sunnah)}" target="_blank" rel="noopener noreferrer" dir="ltr">sunnah.com/${E(b.sunnah)} ↗</a></dd></div>
      </dl>${rows.length ? `<div class="is-pvrows">${rowsHTML(rows)}</div>` : ''}</article>`;
    return {
      type: 'hbook',
      src: SRC.H2[0],
      srcKeys: ['H2', 'H1', 'H10'],
      origin: { url: `https://sunnah.com/${b.sunnah}`, label: 'sunnah.com' },
      html,
      actions: [
        {
          href: href('', 'hadith', { book: key }),
          label: L('تصفح الكتاب والبحث فيه', 'Browse & search the book'),
          icon: 'book',
        },
      ],
    };
  }
  async function pvHadith(q, plan, signal) {
    const key = plan.bookKey;
    if (key && pvBookOnly(q, key)) return pvHadithBook(key, signal);
    const books = [];
    for (const k of Object.keys(BOOKS).filter((x) => BOOKS[x].quick)) {
      try {
        books.push(await budget(loadBook(k, signal), 20000, signal));
      } catch {}
    }
    if (signal?.aborted) return null;
    if (!books.length) return { failed: true, html: hadithFailHTML(key || 'nawawi40', plan.clean) };
    const hits = searchBooks(books, plan.clean, 3);
    if (!hits.length) return key ? pvHadithBook(key, signal) : null;
    // Prefer a hit whose book carries grades (hadith-api) when the best-scored hit has none — same matched text, more metadata.
    let it = hits[0];
    if (!BOOKS[it.key].h1) {
      const graded = hits.find((h) => BOOKS[h.key].h1);
      if (graded) it = graded;
    }
    const others = hits.filter((h) => h !== it),
      b = BOOKS[it.key],
      nar = it.narrator || narratorAr(it.arabic);
    const detail = href('', 'hadith', { book: it.key, num: it.num });
    const html = `<article class="is-hadith is-pvhadith" data-hkey="${it.key}" data-hnum="${it.num}">
      <p class="is-htext" lang="ar" dir="rtl">${E(pvShort(it.arabic, 460))}</p>
      <dl class="is-hmeta">
        <div><dt>${E(L('الكتاب', 'Book'))}</dt><dd dir="auto">${E(AR() ? b.ar : b.en)} · ${E(L('رقم', 'No.'))} ${arabicDigits(it.num)}</dd></div>
        <div><dt>${E(L('الباب', 'Chapter'))}</dt><dd dir="auto">${it.chapter ? E(AR() ? it.chapter.arabic : it.chapter.english) : NA()}</dd></div>
        <div><dt>${E(L('الراوي', 'Narrator'))}</dt><dd dir="auto">${nar ? E(nar) + (it.narrator ? ' <small dir="ltr">hadith-json</small>' : ` <small>${E(L('مستخرج من مطلع النص', 'taken from the opening of the text'))}</small>`) : NA()}</dd></div>
        <div><dt>${E(L('الدرجة', 'Grade'))}</dt><dd class="is-grade" data-pvgrade="${it.key}:${it.num}"><span class="is-gradepending">${E(L('جارٍ التحقق من الدرجة في المصادر…', 'Checking the grade in the sources…'))}</span></dd></div>
        <div><dt>${E(L('التخريج والمصدر', 'Reference & source'))}</dt><dd><a href="${E(sunnahLink(it.key, it.num))}" target="_blank" rel="noopener noreferrer" dir="ltr">sunnah.com/${E(b.sunnah)}${numbered(it.key) ? ':' + it.num : ''} ↗</a> · <small dir="ltr">AhmedBaset/hadith-json</small><span class="is-heattr" data-pvattr="${it.key}:${it.num}"></span></dd></div>
      </dl>
      <div class="is-ayahacts"><a class="im-btn" href="${E(detail)}">${I('lamp')}<span>${E(L('شرح الحديث (الموسوعة الحديثية)', 'Explanation (HadeethEnc)'))}</span></a><span data-pvhe></span></div>
      ${others.length ? `<div class="is-pvrows">${rowsHTML(others.map((h) => ({ title: `${AR() ? BOOKS[h.key].ar : BOOKS[h.key].en} · ${arabicDigits(h.num)}`, snippet: pvShort(h.arabic, 180), url: href('', 'hadith', { book: h.key, num: h.num }), internal: true, via: SRC.H2[0] })))}</div>` : ''}
    </article>`;
    // After the card is on screen: verified grade / attribution / explanation link, patched in place while the card is still live.
    const after = async (box, live) => {
      const paint = (r) => {
        if (!live()) return;
        const cell = box.querySelector(`[data-pvgrade="${it.key}:${it.num}"]`);
        if (cell) cell.innerHTML = gradeHTML(r);
        const attr = box.querySelector(`[data-pvattr="${it.key}:${it.num}"]`);
        if (attr)
          attr.innerHTML = r?.he?.attribution
            ? ` · <span dir="auto">${E(L('التخريج', 'Attribution'))}: ${E(r.he.attribution)}</span> <small dir="ltr">HadeethEnc</small>`
            : '';
        const he = box.querySelector('[data-pvhe]');
        if (he)
          he.innerHTML = r?.he
            ? `<a class="im-btn" href="${E(r.he.url)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('الشرح في الموسوعة الحديثية', 'Explanation on HadeethEnc'))}</span></a>`
            : '';
      };
      let r = null;
      try {
        r = await budget(enrichHadith(it, signal, { index: 'cached' }), 30000, signal);
      } catch {
        r = null;
      }
      if (!live()) return;
      paint(r || { grades: [], state: 'failed', links: verifyLinks(it) });
      // The HadeethEnc index is built once in the background (not tied to this card); when it lands, re-check if the card is still live.
      if (r && r.indexState === 'missing')
        heLoad()
          .then(async () => {
            if (!live()) return;
            try {
              const r2 = await enrichHadith(it, signal, { index: 'cached', force: true });
              if (live()) paint(r2);
            } catch {}
          })
          .catch(() => {});
    };
    return {
      type: 'hadith',
      src: SRC.H2[0],
      srcKeys: ['H2', ...(b.h1 ? ['H1'] : []), 'H10'],
      origin: { url: sunnahLink(it.key, it.num), label: 'sunnah.com' },
      html,
      after,
      actions: [{ href: detail, label: L('عرض الحديث كاملًا', 'Full hadith'), icon: 'scroll' }],
    };
  }
  async function pvTafsir(q, plan, signal) {
    const ref = plan.refs[0] || (plan.surah ? [plan.surah, 1] : null);
    if (!ref) return null;
    const [s, a] = ref;
    let info = null;
    try {
      info = await budget(Quran.ayah(s, a, signal), 10000, signal);
    } catch {}
    let slug = 'ar-tafsir-muyassar',
      text = '';
    for (const sl of ['ar-tafsir-muyassar', 'ar-tafseer-al-saddi', 'ar-tafsir-ibn-kathir']) {
      try {
        text = await budget(tafsirText(sl, s, a, signal), 10000, signal);
      } catch {
        text = '';
      }
      if (text) {
        slug = sl;
        break;
      }
    }
    if (signal?.aborted || (!text && !info)) return null;
    const name = TAFSIR_AR.find((x) => x[0] === slug)?.[1] || slug,
      detail = href('', 'tafsir', { ref: s + ':' + a });
    const html = `<article class="is-ayahcard is-pvtafsir" data-ref="${s}:${a}">
      <div class="is-ayahtop"><span class="is-ref" dir="auto"><b>${E(surahTitle(s))}</b> · ${E(L('الآية', 'Ayah'))} ${arabicDigits(a)} · <span dir="ltr">${s}:${a}</span>${plan.refs.length ? '' : ` · ${E(L('الآية الأولى من السورة', 'first ayah of the surah'))}`}</span><span dir="ltr">${E(SRC.S5[0])}</span></div>
      ${info ? `<p class="is-ayahtext" lang="ar" dir="rtl">${E(pvShort(info.text, 360))} <span class="is-ayahnum">﴿${arabicDigits(a)}﴾</span></p>` : `<p class="is-empty">${E(L('نص الآية', 'Ayah text'))}: ${NA()}</p>`}
      <div class="is-tafsirmini"><b dir="auto">${E(name)} <small dir="ltr">· ${E(slug)}</small></b>${text ? `<p lang="ar" dir="rtl">${E(pvShort(plain(text), 620))}</p>` : `<p>${NA()}</p>`}</div>
      <div class="is-ayahacts">
        <a class="im-btn" href="${E(href('', 'quran', { ayah: s + ':' + a }))}">${I('book')}<span>${E(L('عرض الآية', 'Open the ayah'))}</span></a>
        <a class="im-btn" href="${E(detail)}">${I('layers')}<span>${E(L('تفاسير أخرى', 'Other tafsirs'))}</span></a>
      </div>
    </article>`;
    return {
      type: 'tafsir',
      src: text ? SRC.S5[0] : SRC.S2[0],
      srcKeys: ['S5', 'S2'],
      origin: { url: quranLink(s, a), label: 'Quran.com' },
      html,
      actions: [{ href: detail, label: L('عرض التفسير كاملًا', 'Full tafsir'), icon: 'lamp' }],
    };
  }
  async function pvFiqh(q, plan, signal) {
    const ar = hasAr(q),
      clean = plan.clean;
    const bare =
      clean
        .replace(
          /^(?:ما\s+)?حكم\s+|^هل\s+يجوز\s+|^what is the ruling on\s+|^is it (?:permissible|allowed|haram|halal) to\s+/iu,
          '',
        )
        .replace(/[؟?]+$/u, '')
        .trim() || clean;
    // Three phrasings run concurrently: the plain question, the official-sites restriction the Fiqh section uses for its
    // search windows, and the short «حكم …» form; only fatwa hosts are kept, in that order of preference.
    const queries = [
      clean + (ar ? ' فتوى حكم' : ' fatwa ruling'),
      `${bare} (site:islamweb.net OR site:islamqa.info OR site:binbaz.org.sa OR site:dar-alifta.org)`,
      (ar ? 'حكم ' : 'ruling ') + bare,
    ];
    const settled = await Promise.allSettled(
      queries.map((x) => budget(Hub.call('web', x, signal), 20000, signal)),
    );
    if (signal?.aborted) return null;
    const seen = new Set(),
      rows = [];
    for (const st of settled)
      if (st.status === 'fulfilled')
        for (const r of st.value?.rows || []) {
          if (!r.url || !isFatwaHost(r.url)) continue;
          const k = r.url.replace(/[#?].*$/, '');
          if (!seen.has(k)) {
            seen.add(k);
            rows.push(r);
          }
        }
    rows.splice(3);
    if (!rows.length) return null;
    const html = `<div class="is-pvfatwa"><div class="is-rows">${rows.map((r) => `<article class="is-row"><h3 dir="auto"><a href="${E(r.url)}" target="_blank" rel="noopener noreferrer">${E(plain(r.title) || hostOf(r.url))}</a></h3><small dir="auto">${E(siteLabel(r.url))} · <span dir="ltr">${E(hostOf(r.url))}</span></small><a class="is-origin" href="${E(r.url)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('فتح الفتوى في الموقع', 'Open the fatwa on the site'))}</span></a></article>`).join('')}</div><p class="is-notice is-fiqhnotice">${I('warn')}<span>${E(L('تحقق من المصدر واسأل أهل العلم.', 'Verify the source and ask qualified scholars.'))}</span></p></div>`;
    const sites = [...new Set(rows.map((r) => hostOf(r.url)))];
    return {
      type: 'fatwa',
      src: siteLabel(rows[0].url),
      srcKeys: [],
      sourcesHTML: `<div class="is-sources"><b>${E(L('المصادر', 'Sources'))}</b>${sites.map((h) => `<a href="https://${E(h)}/" target="_blank" rel="noopener noreferrer" dir="ltr">${E(h)}</a>`).join('')}</div>`,
      origin: { url: rows[0].url, label: hostOf(rows[0].url) },
      html,
      actions: [
        {
          href: rows[0].url,
          label: L('فتح الفتوى في الموقع', 'Open the fatwa on the site'),
          external: true,
        },
      ],
    };
  }
  const pvAdhkarCat = (cats, q) => adhkarFind(cats, q).cats[0] || null;
  async function pvAdhkar(q, plan, signal) {
    const cats = await budget(adhkarCats(signal), 20000, signal);
    const cat = pvAdhkarCat(cats, plan.clean);
    let picked = [];
    if (cat) picked = cat.items.slice(0, 3).map((it) => ({ cat, it }));
    else {
      const n = adhkarTerms(plan.clean).bare;
      if (n.length > 3)
        for (const c of cats) {
          for (const it of c.items)
            if (norm(it.text).includes(n)) {
              picked.push({ cat: c, it });
              if (picked.length >= 3) break;
            }
          if (picked.length >= 3) break;
        }
    }
    if (!picked.length) return null;
    try {
      await budget(hisn(signal), 7000, signal);
    } catch {}
    if (signal?.aborted) return null;
    const via = L('قراءة حمد الدريهم · Adhkar-json', 'Hamad Al-Duraihim · Adhkar-json');
    const html = `<div class="is-pvadhkar">${picked
      .map(({ cat: c, it }) => {
        const note = takhrijFor(it.text);
        return `<article class="is-dhikr is-pvdhikr" data-dk="${E(c.id + ':' + it.id)}">
      <p lang="ar" dir="rtl">${E(pvShort(it.text, 420))}</p>
      <div class="is-pvmeta"><span>${E(L('الباب', 'Chapter'))}: ${E(c.title)}</span><span>${E(L('التكرار', 'Repeat'))}: ${arabicDigits(it.count)}</span></div>
      <dl class="is-hmeta"><div><dt>${E(L('المصدر والتخريج', 'Source & takhrij'))}</dt><dd dir="auto">${note ? E(note) + ' <small dir="ltr">hisn_almuslim_json</small>' : NA()}</dd></div><div><dt>${E(L('فضل الذكر', 'Virtue'))}</dt><dd>${NA()}</dd></div></dl>
      <div class="is-ayahacts">${it.audio ? `<button type="button" class="im-btn" data-pv-play="${E(it.audio)}" data-pv-title="${E(c.title)}" data-pv-via="${E(via)}">${I('play')}<span>${E(L('تشغيل الصوت', 'Play audio'))}</span></button>` : `<span class="is-na">${E(L('بدون صوت', 'No audio'))}</span>`}<a class="im-btn" href="${E(href('', 'adhkar', { zid: c.id }))}">${I('beads')}<span>${E(L('فتح الباب', 'Open the chapter'))}</span></a></div>
      <div class="is-pvplayer" hidden></div>
    </article>`;
      })
      .join('')}</div>`;
    const main = cat || picked[0].cat;
    return {
      type: 'dhikr',
      src: SRC.T1[0],
      srcKeys: ['T1', 'T2'],
      origin: { url: SRC.T1[1], label: 'rn0x/Adhkar-json' },
      html,
      actions: [
        {
          href: href('', 'adhkar', { zid: main.id }),
          label: L('عرض المزيد', 'Show more'),
          icon: 'more',
        },
      ],
    };
  }
  async function pvLibrary(q, plan, signal) {
    const libQ =
      plan.clean
        .replace(
          /(?:^|\s)(?:كتاب|كتب|مكتب[هة]|تحميل|pdf|مؤلف|مؤلفات|books?|library|download)(?=\s|$)/giu,
          ' ',
        )
        .replace(/\s+/g, ' ')
        .trim() || plan.clean;
    const n = norm(libQ),
      local = LIB.local(libQ);
    const [t, w] = await Promise.all([
      budget(LIB.turath(libQ, signal), 16000, signal).catch(() => []),
      budget(LIB.waqfeya(libQ, signal), 12000, signal).catch(() => []),
    ]);
    if (signal?.aborted) return null;
    const titled = (b) => norm(b.title || '').includes(n);
    const seen = new Set(),
      tr = t.filter((b) => b.title && b.bookId && !seen.has(b.bookId) && seen.add(b.bookId));
    const wq = w.filter((b) => b.title && titled(b));
    const rows = [
      ...local.slice(0, 1),
      ...wq.slice(0, 1),
      ...tr.filter(titled).slice(0, 1),
      ...wq.slice(1),
      ...tr.filter((b) => !titled(b)),
    ].slice(0, 3);
    if (!rows.length) return null;
    const html = `<div class="is-pvbooks is-rows">${rows
      .map((b) => {
        const open = b.pdf || b.url,
          ext = !b.internal;
        return `<article class="is-row is-pvbook"><h3 dir="auto"><a href="${E(open)}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ''}>${E(b.title || L('بدون عنوان', 'Untitled'))}</a></h3>
      <dl class="is-hmeta"><div><dt>${E(L('المؤلف', 'Author'))}</dt><dd dir="auto">${b.author ? E(b.author) : NA()}</dd></div><div><dt>${E(L('الموضوع', 'Topic'))}</dt><dd dir="auto">${b.extra ? b.extra.replace('> · ', '>') : b.topic ? E(b.topic) : NA()}</dd></div><div><dt>${E(L('المصدر', 'Source'))}</dt><dd dir="auto">${E(plain(b.via))}</dd></div></dl>
      ${b.snippet ? `<p dir="auto" lang="ar">${b.snippet}</p>` : ''}
      <div class="is-ayahacts"><a class="im-btn" href="${E(open)}" ${ext ? 'target="_blank" rel="noopener noreferrer"' : ''}>${I(ext ? 'out' : 'book')}<span>${E(b.pdf ? L('فتح الكتاب (PDF)', 'Open the book (PDF)') : L('فتح الكتاب', 'Open the book'))}</span></a>${b.bookId ? `<a class="im-btn" href="${E(href(libQ, 'library', { book: b.bookId }))}">${I('search')}<span>${E(L('البحث داخل الكتاب', 'Search inside the book'))}</span></a>` : ''}</div></article>`;
      })
      .join('')}</div>`;
    const first = rows.find((b) => !b.internal) || rows[0];
    const keys = [
      ...(tr.length ? ['A1'] : []),
      ...(wq.length ? ['A2'] : []),
      ...(local.length ? ['H2'] : []),
    ];
    return {
      type: 'book',
      src: wq.length ? SRC.A2[0] : tr.length ? SRC.A1[0] : SRC.H2[0],
      srcKeys: keys.length ? keys : ['A1', 'A2', 'H2'],
      origin: first.internal
        ? null
        : { url: first.pdf || first.url, label: hostOf(first.pdf || first.url) },
      html,
      actions: [
        {
          href: rows[0].pdf || rows[0].url,
          label: L('فتح الكتاب', 'Open the book'),
          external: !rows[0].internal,
          icon: rows[0].internal ? 'book' : 'out',
        },
      ],
    };
  }
  const PV_MAIN = {
    quran: pvQuran,
    hadith: pvHadith,
    tafsir: pvTafsir,
    fiqh: pvFiqh,
    adhkar: pvAdhkar,
    library: pvLibrary,
  };

  /* ---------- shell, footer, events ---------- */
  function pvShell(q, plan) {
    const ct = byCat(plan.primary);
    return `<section class="is-card is-pv" data-pv-section="${E(plan.primary)}" aria-label="${E(L('معاينة البحث الإسلامي', 'Islamic search preview'))}">
      <header class="is-pvhead"><span class="im-eyebrow" dir="ltr"><i></i> CORE ISLAMIC</span>
        <div class="is-pvtitle"><h2><bdi lang="ar" dir="rtl">${E(ct.ar)}</bdi><small lang="en" dir="ltr">${E(ct.en)}</small></h2>
        <div class="is-pvtags"><span class="is-pvtype" data-pv-typelabel>${E(L('جارٍ التحميل…', 'Loading…'))}</span><span class="is-pvsrc" dir="ltr" data-pv-srclabel>${E(ct.src)}</span></div></div>
        ${plan.related.length ? `<div class="is-chips is-pvchips"><span>${E(L('أقسام أخرى', 'Also in'))}</span>${plan.related.map((id) => `<a href="${E(href(q, id))}">${E(L(byCat(id).ar, byCat(id).en))}</a>`).join('')}</div>` : ''}
      </header>
      <div class="is-pvbody" aria-busy="true">${pvSkeleton()}</div>
      <footer class="is-pvfoot">${pvFoot(q, plan, null)}</footer>
    </section>`;
  }
  function pvFoot(q, plan, main) {
    const jump = `<a class="im-primary" data-pv-jump href="${E(href(q, plan.primary))}">${I('out')}<span>${E(L('الانتقال إلى البحث الإسلامي', 'Open Islamic Search'))}</span></a>`;
    const acts = (main?.actions || []).map(pvBtn).join('');
    const src = main
      ? main.sourcesHTML || sources(main.srcKeys)
      : PV_SOURCES[plan.primary].length
        ? sources(PV_SOURCES[plan.primary])
        : `<div class="is-sources"><b>${E(L('المصادر', 'Sources'))}</b>${FATWA_SITES.slice(0, 4)
            .map(
              ([d, ar, en]) =>
                `<a href="https://${E(d)}/" target="_blank" rel="noopener noreferrer" dir="auto">${E(AR() ? ar : en)}</a>`,
            )
            .join('')}</div>`;
    const origin = main?.origin
      ? `<a class="is-origin" href="${E(main.origin.url)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('فتح المصدر', 'Open the source'))} · ${E(main.origin.label)}</span></a>`
      : '';
    return `<div class="is-pvactions">${jump}${acts}</div><div class="is-pvorigin">${src}${origin}</div>${notice()}`;
  }
  function pvPlay(slot, urls, title, via) {
    for (const el of document.querySelectorAll('.is-pvplayer:not([hidden])'))
      if (el !== slot) {
        el.hidden = true;
        el.replaceChildren();
      }
    slot.hidden = false;
    const head = `<div class="pk-playerhead"><b dir="auto">${E(title)}</b><button type="button" class="im-ic" data-pv-close aria-label="${E(L('إغلاق', 'Close'))}">×</button></div>`;
    const fail = () => {
      slot.innerHTML =
        head +
        `<p class="is-empty">${E(L('تعذّر تشغيل الصوت من المصدر الحالي.', 'The audio could not be played from the current source.'))}</p>`;
    };
    if (!urls.length) {
      fail();
      return;
    }
    slot.innerHTML =
      head +
      `<audio controls autoplay preload="none"></audio>${via ? `<small dir="ltr">${E(via)}</small>` : ''}`;
    const au = slot.querySelector('audio');
    let i = 0;
    au.onerror = () => {
      i++;
      if (i < urls.length) {
        au.src = urls[i];
        au.play().catch(() => {});
      } else fail();
    };
    au.src = urls[0];
    au.play().catch(() => {});
    slot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function pvBind(box) {
    if (box.dataset.pvBound) return;
    box.dataset.pvBound = '1';
    box.addEventListener('click', async (ev) => {
      const b = ev.target.closest('[data-pv-play],[data-pv-surah],[data-pv-close]');
      if (!b || !box.contains(b)) return;
      if (b.hasAttribute('data-pv-close')) {
        const p = b.closest('.is-pvplayer');
        p.hidden = true;
        p.replaceChildren();
        return;
      }
      const slot = b.closest('article')?.querySelector('.is-pvplayer');
      if (!slot) return;
      if (b.dataset.pvSurah) {
        b.disabled = true;
        try {
          const r = await Quran.reciterSurahUrl(Number(b.dataset.pvSurah));
          pvPlay(slot, [r.url], b.dataset.pvTitle || '', `${r.label} · ${r.via}`);
        } catch {
          pvPlay(slot, [], b.dataset.pvTitle || '', '');
        } finally {
          b.disabled = false;
        }
        return;
      }
      pvPlay(
        slot,
        [b.dataset.pvPlay, ...(b.dataset.pvAlt ? b.dataset.pvAlt.split('|') : [])].filter(Boolean),
        b.dataset.pvTitle || '',
        b.dataset.pvVia || '',
      );
    });
    // Image errors do not bubble: capture them on the box and show the honest state instead of a broken image.
    box.addEventListener(
      'error',
      (ev) => {
        const img = ev.target;
        if (!(img instanceof HTMLImageElement) || !img.closest('.is-pvfig')) return;
        img.closest('.is-pvfig').innerHTML =
          `<p class="is-empty">${E(L('صورة الآية غير متوفرة من المصادر الحالية.', 'The ayah image is not available from the current sources.'))}</p>`;
      },
      true,
    );
  }
  async function previewCard(box, q, plan, signal) {
    plan = plan || previewPlan(q);
    if (!plan) {
      box.hidden = true;
      box.dataset.pvState = 'none';
      return 'none';
    }
    const token = (box.dataset.pvSeq = String((Number(box.dataset.pvSeq) || 0) + 1));
    const live = () => !signal?.aborted && box.dataset.pvSeq === token;
    box.hidden = false;
    box.dir = AR() ? 'rtl' : 'ltr';
    box.dataset.pvState = 'loading';
    box.dataset.pvQ = q;
    box.innerHTML = pvShell(q, plan);
    pvBind(box);
    let main = null;
    try {
      main = await budget(
        PV_MAIN[plan.primary](q, plan, signal),
        plan.primary === 'fiqh' ? 32000 : 24000,
        signal,
      );
    } catch {
      main = null;
    }
    if (!live()) return 'aborted';
    const body = box.querySelector('.is-pvbody'),
      foot = box.querySelector('.is-pvfoot'),
      card = box.querySelector('.is-pv');
    const relatedHTML = plan.related.length
      ? `<div class="is-pvrelated">${plan.related.map((id) => `<div class="is-cardblock" data-pv-rel="${id}"><h3><bdi lang="ar" dir="rtl">${E(byCat(id).ar)}</bdi><small lang="en" dir="ltr">${E(byCat(id).en)}</small></h3>${wait()}</div>`).join('')}</div>`
      : '';
    body.setAttribute('aria-busy', 'false');
    if (main && main.failed) {
      // The section's data files could not be read: the honest state with verification links, the jump button stays.
      card.dataset.pvType = 'failed';
      box.querySelector('[data-pv-typelabel]').textContent = L('تعذر الجلب', 'Fetch failed');
      body.innerHTML = `<div class="is-pvmain">${main.html}</div>${relatedHTML}`;
      foot.innerHTML = pvFoot(q, plan, null);
      box.dataset.pvState = 'failed';
    } else if (main) {
      card.dataset.pvType = main.type;
      box.querySelector('[data-pv-typelabel]').textContent = L(...PV_TYPE[main.type]);
      box.querySelector('[data-pv-srclabel]').textContent = main.src || '';
      body.innerHTML = `<div class="is-pvmain">${main.html}</div>${relatedHTML}`;
      foot.innerHTML = pvFoot(q, plan, main);
      box.dataset.pvState = 'ready';
      if (typeof main.after === 'function') {
        try {
          void main.after(box, live);
        } catch {}
      }
    } else {
      card.dataset.pvType = 'none';
      box.querySelector('[data-pv-typelabel]').textContent = L('غير متوفر', 'Not available');
      body.innerHTML = `<p class="is-empty is-pvfail">${I('warn')}<span>${E(PV_FAIL())}</span></p>${relatedHTML}`;
      foot.innerHTML = pvFoot(q, plan, null);
      box.dataset.pvState = 'empty';
    }
    if (plan.related.length)
      await Promise.all(
        plan.related.map(async (id) => {
          let rows = null;
          try {
            rows = await budget(PREVIEW[id](q, signal, 2), 14000, signal);
          } catch {
            rows = null;
          }
          if (!live()) return;
          const slot = box.querySelector(`[data-pv-rel="${id}"]`);
          if (!slot) return;
          slot.querySelector('.is-wait')?.remove();
          slot.insertAdjacentHTML(
            'beforeend',
            rows === null
              ? failed()
              : rows.length
                ? rowsHTML(rows)
                : empty(L('لا توجد معاينة من هذا القسم.', 'No preview from this section.')),
          );
        }),
      );
    return box.dataset.pvState;
  }
  /* ---------- related media for the strips under the card ---------- */
  async function previewVideos(v, signal) {
    const clean = (items) =>
      (items || [])
        .filter(
          (x) =>
            x.videoId &&
            x.title &&
            !SHIA.test(norm(x.title + ' ' + (x.author || '') + ' ' + (x.description || ''))),
        )
        .slice(0, 10);
    let items = clean(await ProxyPool11.scrapeYouTube(v.q, signal));
    // The proxy pool races different relays on each call: one retry absorbs a transient empty answer.
    if (!items.length && !signal?.aborted) {
      await new Promise((r) => setTimeout(r, 1200));
      items = clean(await ProxyPool11.scrapeYouTube(v.q, signal));
    }
    return items;
  }
  async function previewAudio(a, signal) {
    const ok = (it) => it && typeof it.stream === 'string' && /^https?:/i.test(it.stream);
    if (a.kind === 'adhkar') {
      const cats = await adhkarCats(signal),
        cat = pvAdhkarCat(cats, a.q);
      if (!cat) return [];
      const thumb = pvThumb(ART11.is_adhkar),
        via = L('قراءة حمد الدريهم · Adhkar-json', 'Hamad Al-Duraihim · Adhkar-json'),
        page = SRC.T1[1],
        out = [];
      if (cat.audio)
        out.push({
          title: cat.title,
          author: L('الباب كاملًا', 'Whole chapter'),
          stream: cat.audio,
          thumb,
          via,
          page,
        });
      for (const it of cat.items) {
        if (it.audio)
          out.push({
            title: pvShort(it.text, 70),
            author: cat.title,
            stream: it.audio,
            thumb,
            via,
            page,
          });
        if (out.length >= 10) break;
      }
      return out;
    }
    let items = [];
    try {
      items = (await Audio11.quickItems(a.q, a.cat, signal)).filter(ok);
    } catch {
      items = [];
    }
    if (a.kind === 'quran') {
      const trusted = /mp3quran|alquran|everyayah|islamic network|quran\.com|qurancdn/i;
      items = items.filter((it) => trusted.test(it.via || '') || trusted.test(it.stream || ''));
      if (!items.length && a.surah) {
        try {
          const list = await Quran.recitersList(signal),
            thumb = pvThumb(ART11.au_quran);
          for (const rec of list.slice(0, 14)) {
            const hit = Quran.surahAudio(rec, a.surah);
            if (hit)
              items.push({
                title: `${surahTitle(a.surah)} · ${rec.name}`,
                author: hit.moshaf?.name || '',
                stream: hit.url,
                thumb,
                via: 'MP3Quran',
                page: 'https://mp3quran.net/ar',
              });
            if (items.length >= 10) break;
          }
        } catch {}
      }
    }
    return items.slice(0, 10);
  }

  /* ======================================================================
   * EVENTS
   * ==================================================================== */
  root.addEventListener('submit', (e) => {
    const f = e.target.closest('form');
    if (!f) return;
    e.preventDefault();
    if (f.matches('[data-is-form]')) {
      search(f.q.value, f.dataset.isForm || '');
      return;
    }
    if (f.id === 'is-tafsir-form') {
      const s = Number(f.s.value),
        a = Number(f.a.value);
      if (s && a) CoreRoute.hash = href('', 'tafsir', { ref: s + ':' + a });
    }
  });
  root.addEventListener('change', (e) => {
    const sel = e.target;
    if (sel.matches('[data-is-riw]')) {
      CoreRoute.hash = href('', 'quran', { surah: sel.dataset.isRiw, riw: sel.value });
      return;
    }
    if (sel.matches('[data-is-reciter="surah"]')) {
      store.set('core:quran:surah:reciter', sel.value);
    }
  });
  root.addEventListener(
    'toggle',
    (e) => {
      const d = e.target;
      if (d.matches?.('details[data-lazy]') && d.open && d.dataset.lazy && state)
        void fillLazyTool(state, d);
    },
    true,
  );
  root.addEventListener('click', async (e) => {
    const c = state;
    if (!c) return;
    if (e.target.closest('[data-imapps]')) {
      setLauncher(true);
      return;
    }
    const mic = e.target.closest('[data-is-mic]');
    if (mic) {
      const input = mic.closest('form')?.querySelector('input[type=search]');
      if (input) openVoice(input);
      return;
    }
    const yt = e.target.closest('[data-is-yt]');
    if (yt) {
      const rail = yt.closest('.pk-rail');
      rail.querySelector('.pk-player')?.remove();
      const box = document.createElement('div');
      box.className = 'pk-player';
      box.innerHTML = `<div class="pk-playerhead"><b dir="auto">${E(yt.dataset.title || '')}</b><button type="button" class="im-ic" aria-label="${E(L('إغلاق', 'Close'))}">×</button></div><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt.dataset.isYt)}?autoplay=1" title="${E(yt.dataset.title || '')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="no-referrer"></iframe>`;
      box.querySelector('button').onclick = () => box.remove();
      rail.append(box);
      return;
    }
    const pl = e.target.closest('[data-is-play]');
    if (pl) {
      play(pl.dataset.isPlay, pl.dataset.title, pl.dataset.via);
      return;
    }
    const scope = e.target.closest('[data-is-scope]');
    if (scope) {
      store.set('core:islam:scope', scope.dataset.isScope);
      root
        .querySelectorAll('[data-is-scope]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b === scope)));
      const f = root.querySelector('.is-landingsearch');
      if (f) f.dataset.isForm = scope.dataset.isScope;
      return;
    }
    const chip = e.target.closest('[data-is-q]');
    if (chip) {
      if (chip.dataset.isBook) {
        CoreRoute.hash = href(chip.dataset.isQ, 'library', { book: chip.dataset.isBook });
        return;
      }
      search(chip.dataset.isQ, chip.dataset.isCat || '');
      return;
    }
    const b = e.target.closest('[data-is-act]');
    if (!b) return;
    const act = b.dataset.isAct;
    if (act === 'stop') {
      stopAudio();
      return;
    }
    if (act === 'researcher') {
      const on = !researcher();
      store.set('core:islam:researcher', on ? '1' : '');
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('i').textContent = on ? L('مفعّل', 'On') : L('متوقف', 'Off');
      if (c.q && c.cat) {
        const ex = root.querySelector('#is-researcher');
        if (on && !ex) {
          const box = document.createElement('div');
          box.id = 'is-researcher';
          box.innerHTML = `<h2 class="is-h2">${E(L('وضع الباحث الشرعي · كل المصادر', 'Researcher mode · all sources'))}</h2>`;
          root.querySelector('#is-extra')?.append(box);
          const inner = document.createElement('div');
          box.append(inner);
          overview(c, c.q, { into: inner, only: CATS.map((x) => x.id).filter((x) => x !== c.cat) });
        } else if (!on && ex) ex.remove();
      }
      return;
    }
    const ref = (b.dataset.ref || '').split(':').map(Number),
      [s, a] = ref;
    if (act === 'listen' && s) {
      const ed = Quran.prefReciter();
      play(
        Quran.ayahAudio(s, a, ed),
        `${surahTitle(s)} · ${L('الآية', 'ayah')} ${arabicDigits(a)}`,
        `${ed} · Islamic Network CDN`,
        Quran.ayahAudioFallbacks(s, a, ed),
      );
      return;
    }
    if (act === 'listen-surah') {
      const n = Number(b.dataset.surah),
        rew = Number(b.dataset.rewaya) || 0;
      b.disabled = true;
      try {
        const r = await Quran.reciterSurahUrl(n, c.ctl.signal, rew === 1 ? 0 : rew);
        if (alive(c))
          play(r.url, surahTitle(n), `${r.label} · ${r.via}`, [
            `${S7}audio-surah/128/ar.alafasy/${n}.mp3`,
          ]);
      } finally {
        b.disabled = false;
      }
      return;
    }
    if (act === 'play-rewaya') {
      const n = Number(b.dataset.surah),
        rew = Number(b.dataset.rewaya),
        recs = await Quran.recitersList(c.ctl.signal).catch(() => []);
      const rec = recs.find((r) => Number(r.id) === Number(b.dataset.rec));
      const hit = rec && Quran.surahAudio(rec, n, rew);
      if (hit) play(hit.url, surahTitle(n), `${rec.name} · ${hit.moshaf.name} · MP3Quran`);
      return;
    }
    if (act === 'pick-reciter') {
      store.set('core:quran:ayah:reciter', b.dataset.ed);
      root
        .querySelectorAll('[data-is-act="pick-reciter"]')
        .forEach((x) => x.classList.toggle('is-sel', x === b));
      play(
        Quran.ayahAudio(s, a, b.dataset.ed),
        `${surahTitle(s)} · ${arabicDigits(a)}`,
        `${b.dataset.ed} · Islamic Network CDN`,
        Quran.ayahAudioFallbacks(s, a, b.dataset.ed),
      );
      return;
    }
    if (act === 'pick-surah-reciter') {
      store.set('core:quran:surah:reciter', b.dataset.id);
      root
        .querySelectorAll('[data-is-act="pick-surah-reciter"]')
        .forEach((x) => x.classList.toggle('is-sel', x === b));
      const r = await Quran.reciterSurahUrl(Number(b.dataset.surah), c.ctl.signal);
      if (alive(c)) play(r.url, surahTitle(Number(b.dataset.surah)), `${r.label} · ${r.via}`);
      return;
    }
    if (act === 'tafsir' || act === 'riwayat') {
      const panel = root.querySelector(`.is-ayahpanel[data-panel="${b.dataset.ref}"]`);
      if (!panel) return;
      const open = panel.dataset.kind === act && !panel.hidden;
      panel.hidden = open;
      panel.dataset.kind = act;
      b.closest('.is-ayahacts')
        .querySelectorAll('[data-is-act]')
        .forEach((x) => x.setAttribute('aria-expanded', 'false'));
      if (!open) {
        b.setAttribute('aria-expanded', 'true');
        await fillAyahPanel(c, s, a, act, panel);
      }
      return;
    }
    if (act === 'ayahmenu') {
      const sp = b.closest('.is-ayah');
      let menu = sp.querySelector('.is-ayahmenu');
      if (menu) {
        menu.remove();
        return;
      }
      root.querySelectorAll('.is-ayahmenu').forEach((m) => m.remove());
      menu = document.createElement('span');
      menu.className = 'is-ayahmenu';
      menu.innerHTML = `<button type="button" class="im-btn" data-is-act="listen" data-ref="${s}:${a}">${I('play')}<span>${E(L('استماع', 'Listen'))}</span></button><a class="im-btn" href="${E(href('', 'tafsir', { ref: s + ':' + a }))}">${I('lamp')}<span>${E(L('التفسير', 'Tafsir'))}</span></a><a class="im-btn" href="${E(href('', 'quran', { ayah: s + ':' + a }))}">${I('book')}<span>${E(L('صفحة الآية', 'Ayah page'))}</span></a>`;
      sp.append(menu);
      return;
    }
    if (act === 'grade' || act === 'explain') {
      await enrichInto(b.dataset.hkey, Number(b.dataset.hnum), c, b.closest('.is-hadith'));
      return;
    }
    if (act === 'count' || act === 'done' || act === 'resetcount') {
      const key = b.dataset.dk,
        card = root.querySelector(`.is-dhikr[data-dk="${CSS.escape(key)}"]`),
        total = Number(card.querySelector('.is-count').dataset.total) || 1,
        pr = progress();
      let left = pr.done[key] !== undefined ? pr.done[key] : total;
      left = act === 'done' ? 0 : act === 'resetcount' ? total : Math.max(0, left - 1);
      pr.done[key] = left;
      saveProgress(pr);
      card.querySelector('.is-count b').textContent = arabicDigits(left);
      card.classList.toggle('is-done', left <= 0);
      const dc = root.querySelector('#is-donecount');
      if (dc) dc.textContent = arabicDigits(root.querySelectorAll('.is-dhikr.is-done').length);
      return;
    }
  });

  /* ======================================================================
   * ENTRY
   * ==================================================================== */
  const SECTION_RENDER = {
    quran: quranSection,
    hadith: hadithSection,
    tafsir: tafsirSection,
    fiqh: fiqhSection,
    adhkar: adhkarSection,
    library: librarySection,
  };
  function open(entry, params, onDeck) {
    leave();
    const q = (entry.q || '').trim();
    const cat = byCat(params.get('icat'))?.id || '';
    const key = [
      lang,
      q,
      cat,
      ...[
        'surah',
        'ayah',
        'tool',
        'riw',
        'cid',
        'hid',
        'pg',
        'book',
        'num',
        'ch',
        'deep',
        'ref',
        'zid',
        'grp',
        'topic',
        'f',
        'cmp',
      ].map((k) => params.get(k) || ''),
    ].join('\x02');
    const c = (state = { q, cat, doc: getDoc(key), ctl: new AbortController(), onDeck });
    root.dir = AR() ? 'rtl' : 'ltr';
    root.hidden = false;
    document.body.classList.add('is-on');
    document.body.classList.toggle('im-first', !q && !cat);
    root.classList.toggle('im-home', !q && !cat);
    document.title =
      (q ? q + ' · ' : '') + (cat ? L(byCat(cat).ar, byCat(cat).en) + ' · ' : '') + 'Core Islamic';
    if (!q && !cat) renderLanding();
    else if (!cat) renderOverview(c, q);
    else {
      root.innerHTML = frame(cat, q, wait());
      SECTION_RENDER[cat](c, q, params)
        .then(() => {
          if (alive(c) && q && researcher()) {
            const box = document.createElement('div');
            box.id = 'is-researcher';
            box.innerHTML = `<h2 class="is-h2">${E(L('وضع الباحث الشرعي · كل المصادر', 'Researcher mode · all sources'))}</h2>`;
            const inner = document.createElement('div');
            box.append(inner);
            root.querySelector('#is-extra')?.append(box);
            overview(c, q, { into: inner, only: CATS.map((x) => x.id).filter((x) => x !== cat) });
          }
        })
        .catch(() => {
          if (alive(c) && body()) body().innerHTML = failed();
        });
    }
    return c;
  }
  return {
    open,
    leave,
    snapshot,
    search,
    href,
    current: () => state,
    CATS,
    previewPlan,
    previewCard,
    previewVideos,
    previewAudio,
    classify: IN.classify,
    Hadith: {
      enrich: enrichHadith,
      verify: heVerify,
      matn: heMatn,
      index: heLoad,
      cached: heCached,
      candidates: heCandidates,
      pin: HE_PIN,
      gradeKey,
      load: loadBook,
      BOOKS,
      bookFromQuery,
    },
    adhkarFind,
    adhkarTerms,
  };
})();

/* ============================================================================
 * Peeks11 — the "All" page intelligence under the AI brief (order: brief → Islamic card → image
 * previews → video strip → audio strip → index → windows):
 *   • Islamic preview card (Islam11.previewCard) for Islamic queries, typed per section, with the
 *     «الانتقال إلى البحث الإسلامي» button and the related video/audio strips when the plan asks for them
 *   • video strip (YouTube via the existing proxy pool) for lesson/explanation queries
 *   • audio strip (Audio11 sources, music filter inherited) for sound queries
 *   • "أسئلة أخرى" / "تم البحث أيضًا عن" after the first results (Google Autocomplete, JSONP)
 * All strips are horizontally scrollable rails that reuse the Video/Audio card identity.
 * ============================================================================ */
const Peeks11 = (() => {
  'use strict';
  const E = esc;
  const L = L11;
  const vdBox = $('#vd-peek'),
    auBox = $('#au-peek'),
    isBox = $('#is-peek'),
    rsBox = $('#rs-peek');
  let active = null;
  const I = (k) => Glyph11.svg(k, '');

  function leave() {
    if (active) {
      active.ctl.abort();
      active = null;
    }
    for (const b of [vdBox, auBox, isBox, rsBox]) {
      if (b) {
        b.hidden = true;
        b.replaceChildren();
      }
    }
    delete isBox.dataset.pvState;
    delete isBox.dataset.pvQ;
    for (const a of document.querySelectorAll('#pk-player')) a.remove();
  }
  const alive = (z) => active === z && !z.ctl.signal.aborted;

  function railShell(box, { kicker, title, link, linkLabel, cls }) {
    box.hidden = false;
    box.innerHTML = `<section class="im-rail pk-rail ${cls}" aria-label="${E(title)}">
      <div class="im-rhead"><div><span class="im-kicker" dir="ltr">${E(kicker)}</span><h2>${E(title)}</h2></div>
      <div class="im-rtools"><a class="im-alllink" href="${E(link)}">${E(linkLabel)}${I('out')}</a><button type="button" class="im-ic" data-pk="prev" aria-label="${E(L('السابق', 'Previous'))}">${I('left')}</button><button type="button" class="im-ic" data-pk="next" aria-label="${E(L('التالي', 'Next'))}">${I('right')}</button></div></div>
      <div class="im-rlist pk-rlist im-skeleton" tabindex="0" role="list"></div>
      <div class="im-rfoot"><small class="im-rstatus" role="status">${E(L('جارٍ التحميل…', 'Loading…'))}</small></div></section>`;
    const list = box.querySelector('.pk-rlist');
    box.onclick = (ev) => {
      const b = ev.target.closest('[data-pk]');
      if (!b) return;
      const dir = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
      list.scrollBy({
        left: (b.dataset.pk === 'prev' ? -1 : 1) * dir * Math.max(220, list.clientWidth * 0.8),
        behavior: 'smooth',
      });
    };
    return { list, status: box.querySelector('.im-rstatus') };
  }
  // Visible failure state (Islamic context): the rail stays, the list is hidden and the status says why.
  function failRail(box, list, status, msg) {
    list.hidden = true;
    status.textContent = msg;
    box.querySelector('.pk-rail')?.classList.add('pk-failed');
  }
  const videoCard = (v, i) =>
    `<div class="im-entry vd-entry" role="listitem"><button type="button" class="vd-card" data-yt="${E(v.videoId)}" data-title="${E(v.title)}"><span class="vd-thumb"><img ${i > 3 ? 'loading="lazy"' : ''} src="${E(v.thumb || 'https://i.ytimg.com/vi/' + v.videoId + '/hqdefault.jpg')}" alt="" referrerpolicy="no-referrer"><span class="vd-playbadge">${I('play')}</span>${v.duration ? `<time dir="ltr">${E(v.duration)}</time>` : ''}</span><span class="vd-card-body"><small dir="ltr">YouTube</small><b dir="auto">${E(v.title)}</b>${v.author ? `<em dir="auto">${E(v.author)}</em>` : ''}</span></button></div>`;
  const audioCard = (v, i, withSource) =>
    `<div class="im-entry au-entry" role="listitem"><button type="button" class="au-card" data-ai="${i}"><span class="au-cover"><img ${i > 3 ? 'loading="lazy"' : ''} src="${E(v.thumb || '')}" alt=""><span class="vd-playbadge">${I('play')}</span>${v.duration ? `<time dir="ltr">${E(v.duration)}</time>` : ''}</span><span class="vd-card-body"><small dir="ltr">${E(v.via || '')}</small><b dir="auto">${E(v.title)}</b>${v.author ? `<em dir="auto">${E(v.author)}</em>` : ''}</span></button>${withSource && v.page ? `<a class="au-srclink" href="${E(v.page)}" target="_blank" rel="noopener noreferrer">${I('out')}<span>${E(L('فتح المصدر', 'Open the source'))}</span></a>` : ''}</div>`;

  /* ---------- video strip (generic lesson strip, or the Islamic related-videos strip when `opt` is given) ---------- */
  async function videoStrip(z, opt = null) {
    const q = opt?.q || z.e.q,
      islamic = !!opt,
      link = Video11.href(q, '');
    const { list, status } = railShell(vdBox, {
      kicker: 'CORE VIDEO',
      title: opt?.title || L('فيديوهات تعليمية', 'Lesson videos'),
      link,
      linkLabel: islamic
        ? L('عرض المزيد من الفيديوهات', 'More videos')
        : L('فتح صفحة الفيديوهات', 'Open the Videos page'),
      cls: 'pk-video',
    });
    const noVideos = () =>
      failRail(
        vdBox,
        list,
        status,
        L(
          'لم تتوفر فيديوهات موثوقة من المصادر الحالية.',
          'No reliable videos were available from the current sources.',
        ),
      );
    try {
      const items = islamic
        ? await Islam11.previewVideos(opt, z.ctl.signal)
        : (await ProxyPool11.scrapeYouTube(q, z.ctl.signal))
            .filter((v) => v.videoId && v.title)
            .slice(0, 12);
      if (!alive(z)) return;
      list.classList.remove('im-skeleton');
      if (!items.length) {
        if (islamic) noVideos();
        else vdBox.hidden = true;
        return;
      }
      list.innerHTML = items.map(videoCard).join('');
      status.textContent = L(
        'يوتيوب · اضغط للتشغيل هنا أو افتح صفحة الفيديوهات',
        'YouTube · tap to play here or open the Videos page',
      );
      list.onclick = (ev) => {
        const b = ev.target.closest('[data-yt]');
        if (!b) return;
        player(
          b,
          `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1`,
          b.dataset.title,
        );
      };
    } catch {
      if (!alive(z)) return;
      list.classList.remove('im-skeleton');
      if (islamic) noVideos();
      else vdBox.hidden = true;
    }
  }

  /* ---------- audio strip (generic sound strip, or the Islamic related-audio strip when `opt` is given) ---------- */
  async function audioStrip(z, opt = null) {
    const q = opt?.q || z.e.q,
      islamic = !!opt,
      cat = opt?.cat || Audio11.categoryFor(q),
      link = Audio11.href(q, cat);
    const { list, status } = railShell(auBox, {
      kicker: 'CORE AUDIO',
      title: opt?.title || L('صوتيات', 'Audio'),
      link,
      linkLabel: islamic
        ? L('عرض المزيد من الصوتيات', 'More audio')
        : L('فتح قسم الصوتيات', 'Open the Audio section'),
      cls: 'pk-audio',
    });
    const noAudio = () =>
      failRail(
        auBox,
        list,
        status,
        L(
          'لم تتوفر صوتيات صالحة للتشغيل من المصادر الحالية.',
          'No playable audio was available from the current sources.',
        ),
      );
    try {
      const items = islamic
        ? (await Islam11.previewAudio(opt, z.ctl.signal)).filter((it) => it.stream).slice(0, 10)
        : (await Audio11.quickItems(q, cat, z.ctl.signal)).slice(0, 12);
      if (!alive(z)) return;
      list.classList.remove('im-skeleton');
      if (!items.length) {
        if (islamic) noAudio();
        else auBox.hidden = true;
        return;
      }
      list.innerHTML = items.map((v, i) => audioCard(v, i, islamic)).join('');
      status.textContent = [...new Set(items.map((x) => x.via))].join(' · ');
      list.onclick = (ev) => {
        const b = ev.target.closest('[data-ai]');
        if (!b) return;
        const it = items[+b.dataset.ai];
        if (it.stream) player(b, it.stream, it.title, true, it.page);
        else if (it.embed) player(b, it.embed, it.title);
        else if (it.page) window.open(it.page, '_blank', 'noopener');
      };
    } catch {
      if (!alive(z)) return;
      list.classList.remove('im-skeleton');
      if (islamic) noAudio();
      else auBox.hidden = true;
    }
  }

  function player(anchor, src, title, isAudio = false, page = '') {
    for (const a of document.querySelectorAll('#pk-player')) a.remove();
    const box = document.createElement('div');
    box.id = 'pk-player';
    box.className = 'pk-player' + (isAudio ? ' pk-audioplayer' : '');
    box.innerHTML = `<div class="pk-playerhead"><b dir="auto">${E(title || '')}</b><button type="button" class="im-ic" aria-label="${E(L('إغلاق', 'Close'))}">×</button></div>${isAudio ? `<audio controls autoplay src="${E(src)}"></audio>` : `<iframe src="${E(src)}" title="${E(title || '')}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="no-referrer"></iframe>`}`;
    box.querySelector('button').onclick = () => box.remove();
    const au = box.querySelector('audio');
    if (au)
      au.onerror = () => {
        au.replaceWith(
          Object.assign(document.createElement('p'), {
            className: 'is-empty',
            textContent:
              L(
                'تعذّر تشغيل الصوت من المصدر الحالي.',
                'The audio could not be played from the current source.',
              ) + (page ? ' ' : ''),
          }),
        );
        if (page)
          box
            .querySelector('.is-empty')
            .insertAdjacentHTML(
              'beforeend',
              `<a href="${E(page)}" target="_blank" rel="noopener noreferrer">${E(L('فتح المصدر', 'Open the source'))} ↗</a>`,
            );
      };
    anchor.closest('.pk-rail').append(box);
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  /* ---------- Islamic card (shared component in Islam11) ---------- */
  async function islamicCard(z, plan) {
    try {
      await Islam11.previewCard(isBox, z.e.q, plan, z.ctl.signal);
    } catch {
      if (alive(z)) {
        isBox.dataset.pvState = 'failed';
        const body = isBox.querySelector('.is-pvbody');
        if (body) {
          body.setAttribute('aria-busy', 'false');
          body.innerHTML = `<p class="is-empty is-pvfail">${I('warn')}<span>${E(L('لم تتوفر معاينة موثوقة من المصادر الحالية.', 'No reliable preview was available from the current sources.'))}</span></p>`;
        }
      }
    }
  }

  /* ---------- entry ---------- */
  function start(e) {
    if (active?.e === e && active.lang === lang) return;
    leave();
    const z = (active = { e, lang, ctl: new AbortController() });
    const q = e.q;
    const c = Intent11.classify(q);
    const plan = c.islamic ? Islam11.previewPlan(q) : null;
    const sciMatch =
      typeof Research11 !== 'undefined' && Research11.classifyScientificQuery
        ? Research11.classifyScientificQuery(q)
        : null;
    if (sciMatch && sciMatch.isScientific && rsBox) {
      void Research11.previewCard(rsBox, q, sciMatch, z.ctl.signal).catch(() => {});
    }
    if (plan) {
      void islamicCard(z, plan);
      if (plan.video) void videoStrip(z, plan.video);
      if (plan.audio) void audioStrip(z, plan.audio);
      return;
    }
    if (!Intent11.wantsImages(q)) {
      if (Intent11.wantsLesson(q)) void videoStrip(z);
      else if (Intent11.wantsSounds(q)) void audioStrip(z);
    }
  }

  /* ---------- related suggestions (Google Autocomplete, JSONP, no key) ---------- */
  const related = new Map();
  function relatedFor(e, onReady) {
    const key = lang + '|' + e.q;
    if (related.has(key)) return related.get(key);
    const pending = {
      state: 'loading',
      items: [],
      question: Intent11.isQuestion(e.q),
      blocked: false,
    };
    related.set(key, pending);
    (async () => {
      try {
        const raw = await suggest(e.q);
        const n0 = Intent11.norm(e.q);
        let items = raw.map((s) => s.trim()).filter((s) => s && Intent11.norm(s) !== n0);
        if (pending.question) {
          const qs = items.filter((s) => Intent11.isQuestion(s));
          items = qs.length ? qs : items;
        }
        pending.items = [...new Set(items)].slice(0, 10);
        pending.state = 'ok';
      } catch {
        pending.state = 'failed';
        pending.blocked = true;
      }
      onReady?.();
    })();
    return pending;
  }
  function relatedHTML(e) {
    const r = related.get(lang + '|' + e.q);
    if (!r || r.state !== 'ok' || !r.items.length) return '';
    const first = r.question ? Math.min(3, r.items.length) : Math.min(4, r.items.length);
    const head = r.question
      ? L('أسئلة أخرى', 'People also ask')
      : L('تم البحث أيضًا عن', 'Also searched for');
    const row = (s, hidden) =>
      `<a class="pk-rel" href="${E(CoreSearch.hrefFor(s))}" ${hidden ? 'data-more hidden' : ''} dir="auto">${I(r.question ? 'search' : 'search')}<span>${E(s)}</span></a>`;
    return `<section class="pk-related" aria-label="${E(head)}"><h3>${E(head)}</h3><div class="pk-rellist">${r.items.map((s, i) => row(s, i >= first)).join('')}</div>${r.items.length > first ? `<button type="button" class="pk-relmore" data-relmore aria-expanded="false">${I('down')}<span>${E(L('عرض المزيد', 'Show more'))}</span></button>` : ''}<small class="pk-relsrc" dir="ltr">Google Autocomplete</small></section>`;
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-relmore]');
    if (!b) return;
    const sec = b.closest('.pk-related');
    const open = b.getAttribute('aria-expanded') !== 'true';
    sec.querySelectorAll('[data-more]').forEach((a) => (a.hidden = !open));
    b.setAttribute('aria-expanded', String(open));
    b.querySelector('span').textContent = open
      ? L('عرض أقل', 'Show less')
      : L('عرض المزيد', 'Show more');
  });

  return { start, leave, relatedFor, relatedHTML };
})();

/* ============================================================================
 * Reader11 — page reading and local extractive summarization.
 *   readPage(url): Jina Reader (text/plain, markdown; 20 requests/minute queue,
 *   per-URL cache) → extract-webpage@1.2.478 from esm.sh as the automatic fallback.
 *   summarize(text, n): pure in-page JavaScript (no API, no limits).
 *   A full reading view (#/read?u=…) with a back button, formatted text,
 *   shortened links and the summary block; the same functions feed the agent.
 * ============================================================================ */
