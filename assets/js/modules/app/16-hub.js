/* --- modules/app/16-hub.js --- */
const Hub = (() => {
  'use strict';
  const L = (ar, en) => (lang === 'ar' ? ar : X11(en)),
    isAr = (s) => /[\u0600-\u06ff]/u.test(s),
    digits = (s) =>
      String(s ?? '')
        .replace(/[٠-٩۰-۹]/g, (x) =>
          String('٠١٢٣٤٥٦٧٨٩'.includes(x) ? '٠١٢٣٤٥٦٧٨٩'.indexOf(x) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(x)),
        )
        .replace(/٫/g, '.')
        .replace(/٬/g, ''),
    norm = (s) =>
      digits(s)
        .toLowerCase()
        .normalize('NFKD')
        .replace(/\p{M}|ـ/gu, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
        .trim()
        .replace(/\s+/g, ' '),
    safe = (u) => {
      try {
        const h = new URL(u);
        return /^https?:$/.test(h.protocol) && !h.username && !h.password ? h.href : '';
      } catch {
        return '';
      }
    },
    txt = (s) =>
      String(s ?? '')
        .replace(/<[^>]{0,450}>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&nbsp;|&#160;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    dateOnly = (s) => String(s || '').slice(0, 10),
    finite = (x) => x !== null && x !== '' && Number.isFinite(Number(x)),
    fmt = (v, k = 1) =>
      finite(v) ? Number(v).toLocaleString(lang, { maximumFractionDigits: k }) : '—',
    url = (a, p = {}) => {
      const u = new URL(a);
      for (const [k, v] of Object.entries(p))
        if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
      return u.href;
    },
    enc = encodeURIComponent;
  const groups = {
    environment: ['الطقس والبيئة', 'Weather & environment', 'sky'],
    news: ['الأخبار', 'News', 'news'],
    tech: ['التقنية والبرمجة', 'Technology & code', 'code'],
    science: ['العلوم والبيانات', 'Research & data', 'science'],
    islam: ['المكتبة الإسلامية', 'Islamic library', 'book'],
    money: ['الأموال والأسعار', 'Money & markets', 'money'],
    world: ['الأماكن والسفر', 'Places & travel', 'globe'],
    sports: ['الرياضة', 'Sport', 'sport'],
    library: ['الكتب والمعرفة', 'Books & knowledge', 'book'],
  };
  const defs = [
    [
      'weather',
      'environment',
      'الطقس والتوقعات',
      'Weather forecast',
      'forecast metno wttr',
      'طقس|الطقس|الجو|درجة الحرارة|درجات الحرارة|حالة الجو|احوال الطقس|النشرة الجوية|الحرارة كام|هتمطر|مطر|امطار|رياح|رطوبة|حرارة الجو|الجو حر|الجو برد|weather|forecast|temperature|rain|humidity|wind speed|will it rain|how hot|how cold',
    ],
    [
      'air',
      'environment',
      'جودة الهواء',
      'Air quality',
      'air sensor',
      'جودة الهواء|تلوث الهواء|الغبار|غبار|جسيمات دقيقة|جسيمات عالقة|تلوث جوي|مؤشر التلوث|تركيز الاوزون|اتربة عالقة|عاصفة ترابية|هواء ملوث|air quality|pollution|particulate matter|pm2 5|pm10|aqi|dust level|smog|fine particles|air pollution|dust storm',
    ],
    [
      'water',
      'environment',
      'البحر والأنهار',
      'Marine & rivers',
      'marine flood',
      'الطقس البحري|ارتفاع الموج|حالة البحر|امواج البحر|امواج|حرارة البحر|تيار بحري|اتجاه الموج|مد البحر|تصريف النهر|تدفق النهر|تدفق الانهار|فيضان|فيضانات|marine weather|wave height|sea temperature|swell|sea state|ocean current|river discharge|flood|river flow|wave period',
    ],
    [
      'sun',
      'environment',
      'الشروق والغروب',
      'Sunrise & sunset',
      'sunrise',
      'موعد الشروق|وقت الشروق|شروق الشمس|غروب الشمس|الشروق|الغروب|الشفق المدني|طول النهار|بداية الفجر المدني|نهاية الشفق|تشرق الشمس|تغرب الشمس|sunrise|sunset|day length|civil twilight|golden hour|sun comes up|sun goes down|solar noon|dawn time|dusk time',
    ],
    [
      'events',
      'environment',
      'الزلازل والأحداث البيئية',
      'Earthquakes & natural events',
      'usgs eonet',
      'زلزال|زلازل|هزة ارضية|هزات ارضية|مركز الزلزال|قوة الزلزال|ريختر|نشاط زلزالي|بركان|براكين|حرائق الغابات|كوارث طبيعية|earthquake|quakes|seismic|tremor|epicenter|volcano|wildfire|natural disasters|wildfires|earthquakes',
    ],
    [
      'headlines',
      'news',
      'الأخبار والأحداث',
      'Headlines & events',
      'gdelt ahram worldrss',
      'اخبار|الاخبار|اخر اخبار|عاجل|عناوين اليوم|احدث الاخبار|تطورات|اخر التطورات|انبا‌‌ء|نشرة الاخبار|سياسة|سياسية|خبر|حرب|news|headlines|breaking|latest news|world events|political news|current affairs|coverage|press reports',
    ],
    [
      'technews',
      'news',
      'أخبار التقنية',
      'Technology news',
      'hn hn_top gdelt',
      'اخبار التقنية|اخبار تكنولوجيا|اخبار الذكاء الاصطناعي|اخبار التكنولوجيا|اخبار الشركات الناشئة|جديد التقنية|اخر اخبار ابل|هاكر نيوز|اخبار البرمجة|تقنيات ناشئة|technology news|tech news|hacker news|startup news|ai news|latest tech|latest gadgets|tech headlines|technology headlines|silicon valley news|startup funding',
    ],
    [
      'space',
      'news',
      'أخبار الفضاء',
      'Space news',
      'spaceflight gdelt',
      'اخبار الفضاء|اخبار ناسا|رحلات الفضاء|اخبار الفلك|اطلاق صاروخ|اطلاق فضائي|مهمة فضائية|بعثة فضائية|احدث البعثات|سبيس اكس|وكالة الفضاء|space news|spaceflight|launch news|rocket launch|nasa news|spacex|space mission|artemis mission|satellite launch|space agency news|space exploration news',
    ],
    [
      'repos',
      'tech',
      'المشاريع المفتوحة',
      'Software repositories',
      'github',
      'مستودع|مستودعات|مشروع برمجي|مشاريع مفتوحة|مفتوح المصدر|مشاريع برمجية|جيت هاب|جيتهاب|كود مصدري|مستودع برمجي|سورس كود|github|repository|repositories|open source|git repo|source code|coding projects|open-source tools|opensource|github projects|github stars',
    ],
    [
      'devqa',
      'tech',
      'أسئلة المطوّرين',
      'Developer questions',
      'stack',
      'برمجة|سؤال برمجي|حل خطأ|خطأ برمجي|رسالة خطأ|مشكلة في الكود|تصحيح الكود|ستاك اوفرفلو|بايثون|جافاسكريبت|كيف ابرمج|stackoverflow|stack overflow|debugging|programming question|javascript error|python error|how to code|typescript|syntax error|compiler error|traceback|programming',
    ],
    [
      'packages',
      'tech',
      'الحزم والمكتبات',
      'Package registries',
      'npm pypi crates',
      'مكتبة بايثون|حزمة بايثون|حزم بايثون|مكتبة جافاسكريبت|حزمة جافاسكريبت|حزمة رست|حزم برمجية|مكتبة برمجية|اصدار الحزمة|حزمة برمجية|حزم npm|npm|pypi|crates|pip install|npm install|python package|javascript package|rust crate|crate version|package version|package registry',
    ],
    [
      'papers',
      'science',
      'الأوراق والمراجع العلمية',
      'Scholarly works',
      'openalex crossref doaj',
      'بحث علمي|ابحاث علمية|اريد ابحاث|ورقة علمية|اوراق علمية|دراسة علمية|دراسات علمية|مجلة محكمة|دورية علمية|مراجع علمية|ابحاث عن|مقالات علمية|research paper|scientific study|journal article|open access|research papers|scholarly|crossref|openalex|doi|bibliography|systematic review',
    ],
    [
      'medicine',
      'science',
      'الأبحاث الطبية',
      'Biomedical literature',
      'europepmc crossref',
      'بحث طبي|دراسة طبية|ابحاث طبية|طب|سرطان|مرض|اعراض|تجربة سريرية|صحة|دراسات سريرية|بحث سريري|بيولوجيا|clinical trial|medical research|medicine|biomedical|pubmed|europe pmc|cancer|diabetes|clinical study|medical journal',
    ],
    [
      'statistics',
      'science',
      'مؤشرات التنمية',
      'Development indicators',
      'worldbank',
      'عدد السكان|تعداد السكان|الناتج المحلي|نصيب الفرد|نسبة البطالة|معدل التضخم|احصاءات|مؤشرات التنمية|البنك الدولي|نمو السكان|كثافة السكان|تعداد سكاني|population|world bank|gdp|unemployment rate|inflation rate|economic indicator|population growth|gdp per capita|development data|national statistics',
    ],
    [
      'quran',
      'islam',
      'القرآن الكريم',
      'Quran',
      'quran fawazquran',
      'القران|قرآن|اية|ايات|سورة|سوره|في المصحف|المصحف|الاية|سور القران|رقم الاية|ايات عن|quran|koran|quranic|surah|ayah|ayat|quran verse|holy quran|quran verses|quran chapter|surat',
    ],
    [
      'hadith',
      'islam',
      'الحديث الشريف',
      'Hadith',
      'hadith',
      'حديث شريف|حديث نبوي|الحديث الشريف|صحيح البخاري|صحيح مسلم|سنن الترمذي|سنن ابي داود|رواه البخاري|رواه مسلم|احاديث|الاربعين النووية|حديث عن|hadith|hadeeth|sahih bukhari|sahih muslim|nawawi|abu dawud|tirmidhi|prophetic tradition|hadith number|hadith collection',
    ],
    [
      'islamlib',
      'islam',
      'الفقه والتراث',
      'Islamic texts',
      'wikisource archive wikibooks',
      'فقه|الفقه|اصول الفقه|كتب اسلامية|مخطوطات اسلامية|تراث اسلامي|علوم شرعية|السيرة النبوية|فقه العبادات|مكتبة اسلامية|كتب التفسير|اسلامي|islamic books|fiqh|islamic law|islamic manuscripts|islamic library|tafsir|islamic heritage|islamic texts|seerah|jurisprudence islam',
    ],
    [
      'fx',
      'money',
      'تحويل العملات',
      'Exchange rates',
      'frankfurter erapi currency',
      'سعر الدولار|سعر الصرف|اسعار العملات|عملة|عملات|دولار|جنيه|يورو|ريال|درهم|دينار|تحويل عملة|بكام جنيه|مقابل الدولار|exchange rate|currency conversion|convert currency|dollars|euros|usd|egp|sar|eur|gbp|aed|usd to',
    ],
    [
      'metals',
      'money',
      'الذهب والمعادن',
      'Gold & metals',
      'metal',
      'سعر الذهب|اسعار الذهب|ذهب|دهب|الدهب|الذهب|سعر الفضة|سعر البلاتين|سعر البلاديوم|سعر النحاس|جرام ذهب|عيار|اونصة|اوقية|gold price|gold spot|silver price|platinum price|palladium price|copper price|troy ounce|karat|xau|xag|bullion price',
    ],
    [
      'crypto',
      'money',
      'العملات الرقمية',
      'Crypto prices',
      'coinbase kraken',
      'العملات الرقمية|بيتكوين|بتكوين|البيتكوين|ايثريوم|اثيريوم|سعر سولانا|دوجكوين|لايتكوين|عملات مشفرة|كريبتو|سعر البتكوين|bitcoin|ethereum|crypto|btc|eth|solana|dogecoin|cryptocurrency|litecoin|xbt|crypto prices',
    ],
    [
      'places',
      'world',
      'الدول والأماكن',
      'Countries & places',
      'countries wikidata photon',
      'دولة|دول|مدينة|عاصمة|عاصمه|عواصم|عملة دولة|لغات دولة|اين تقع|موقع مدينة|معلومات عن دولة|شوارع|عنوان|شارع|capital of|country information|countries|capital city|official language|country code|where is|address|street address|city of',
    ],
    [
      'travel',
      'world',
      'السفر والسياحة',
      'Travel guides',
      'wikivoyage wikipedia',
      'سفر|السفر|سياحة|السياحة|معالم سياحية|وجهة سياحية|دليل السفر|زيارة|برنامج سياحي|رحلة سياحية|اماكن سياحية|معالم|travel|tourism|travel guide|visit|tourist attractions|itinerary|city break|destination|things to do|sightseeing',
    ],
    [
      'route',
      'world',
      'المسارات والمسافات',
      'Routes & distances',
      'osrm valhalla',
      'طريق من|مسار من|المسافة بين|المسافة من|اتجاهات من|ازاي اروح|ازاي اوصل|وقت القيادة|بالعربية من|بالسيارة من|اقصر طريق|خط السير|directions from|route from|drive from|driving distance|distance between|how to get from|driving time|road route|distance from|driving directions',
    ],
    [
      'football',
      'sports',
      'كرة القدم',
      'Football',
      'openliga',
      'مباراة|مباريات|ماتش|ماتشات|كرة القدم|نتيجة مباراة|ترتيب الدوري|الدوري الالماني|بوندسليغا|بوندسليجا|ترتيب الفرق|البوندسليغا|football|soccer|bundesliga|football score|league table|match result|football fixtures|football league|football match|soccer scores',
    ],
    [
      'baseball',
      'sports',
      'البيسبول',
      'Baseball',
      'mlb',
      'بيسبول|البيسبول|كرة القاعدة|بيز بول|دوري البيسبول|كرة البيسبول|نتائج البيسبول|مباريات البيسبول|فرق البيسبول|فريق يانكيز|مباراة بيسبول|baseball|mlb|major league baseball|yankees|dodgers|red sox|baseball games|baseball scores|mlb schedule|baseball teams',
    ],
    [
      'f1',
      'sports',
      'فورمولا 1',
      'Formula One',
      'openf1 jolpica',
      'فورمولا|فورميولا|فورملا|فورمولا وان|سباق الجائزة الكبرى|جائزة كبرى|سباقات السيارات|ترتيب السائقين|نتيجة السباق|سباق الحلبة|فورمولا 1|f1|formula 1|formula one|grand prix|qualifying session|race standings|f1 drivers|openf1|f1 results|f1 calendar|race weekend',
    ],
    [
      'nfl',
      'sports',
      'كرة القدم الأمريكية',
      'American football',
      'espn',
      'كرة القدم الامريكية|دوري كرة القدم الامريكية|الدوري الامريكي لكرة القدم الامريكية|سوبر بول|السوبر بول|مباراة سوبر بول|نتائج nfl|سوبر باول|ان اف ال|امريكان فوتبول|nfl|american football|super bowl|superbowl|touchdown|nfl scoreboard|nfl scores|nfl teams|nfl game|nfl schedule|quarterback',
    ],
    [
      'books',
      'library',
      'الكتب والمؤلفون',
      'Books & authors',
      'openlibrary archive',
      'كتاب|كتب|مؤلف|مؤلفين|رواية|روايات|مؤلف الكتاب|مكتبة|رقم الكتاب|طبعة|مؤلفات|الكتب|book|books|author|authors|novel|isbn|bibliography of|editions|library catalogue|open library',
    ],
    [
      'entity',
      'library',
      'الأشخاص والتواريخ',
      'People & facts',
      'wikidata wikipedia',
      'من هو|من هي|مواليد|تاريخ ميلاد|متى ولد|تاريخ وفاة|متى توفي|سيرة ذاتية|جنسية|شخصية تاريخية|تاريخ تأسيس|ويكيداتا|who is|who was|date of birth|born in|date of death|birthplace|biography|nationality|founding date|wikidata',
    ],
    [
      'general',
      'library',
      'المقالات والمعرفة العامة',
      'Articles & general knowledge',
      'wikipedia wikidata web',
      'ما هو|ما هي|تعريف|ماذا يعني|معنى|اشرح|معلومات عن|مقال|مقالة|ويكيبيديا|معرفة|نبذة عن|what is|what are|definition|explain|meaning of|encyclopedia|article about|wikipedia|introduction to|information about',
    ],
  ];
  const cats = Object.fromEntries(
    defs.map(([id, group, ar, en, tools, keys]) => [
      id,
      { id, group, ar, en, tools: tools.split(' '), keys: keys.split('|').map(norm) },
    ]),
  );
  const form = (s) =>
      norm(s)
        .split(' ')
        .map((w) => w.replace(/^وال(?=.{2})/, '').replace(/^ال(?=.{3})/, ''))
        .join(' '),
    catalog = Object.values(cats);
  function classify(q) {
    const words = ' ' + form(q) + ' ',
      score = Object.fromEntries(catalog.map((c) => [c.id, 0]));
    for (const c of catalog) {
      const found = new Set();
      for (const k of c.keys) {
        const v = form(k);
        if (!v || found.has(v) || !words.includes(' ' + v + ' ')) continue;
        found.add(v);
        score[c.id] += v.includes(' ') ? 6 : v.length > 3 ? 3.5 : 2.5;
      }
    }
    const n = norm(q);
    if (/(?:\b(?:price|rate|convert)\b|سعر|اسعار|بكام)/.test(n))
      for (const k of ['fx', 'metals', 'crypto']) if (score[k]) score[k] += 3;
    if (score.metals && score.fx) score.metals += 6;
    if (score.crypto && score.fx) score.crypto += 7;
    if (score.air || score.water || score.sun || score.events) score.weather *= 0.58;
    if (/^((ابحث|اريد|عايز) (عن )?)?(كتاب|روايه|books? on|books? about) /.test(n))
      score.books += 12;
    if (/(?:^| )(دراسه علميه|بحث علمي|ابحاث علميه|research papers?|clinical trials?) /.test(n))
      score.papers += 7;
    if (/(?:^| )(اخبار|news about|latest news|breaking news)(?: |$)/.test(n))
      score[score.space ? 'space' : score.technews ? 'technews' : 'headlines'] += 7;
    if (
      /(?:مقال(?:ه)? عن|article about|تاريخ (?:الذهب|العملات)|what is (?:gold|bitcoin)|ما هو الذهب)/.test(
        n,
      ) &&
      !/(سعر|اسعار|price)/.test(n)
    )
      score.general += 14;
    if (/(?:\bnpm\b|\bpypi\b|\bcrates\b)/.test(n)) score.packages += 7;
    if (score.nfl) score.football = 0;
    if (score.repos) score.devqa *= 0.65;
    if (/(?:^| )(?:books?|كتب|كتاب|روايات) (?:on|about|عن|حول|في)/.test(n)) score.books += 12;
    if (/(?:ابحاث (?:عن|حول)|literature review|published studies)/.test(n)) score.papers += 7;
    if (/(?:عدد سكان|تعداد سكان|كم عدد سكان|population of)/.test(n)) score.statistics += 10;
    if (/(?:في حديث|حديث رقم|hadith number)/.test(n)) score.hadith += 7;
    if (/(?:بالجنيه|بالدولار|دولارات|دولارين|currency rate)/.test(n)) score.fx += 3;
    if (
      /(?:اريد|عايز|محتاج|want|looking for).{0,30}(?:كتب|كتاب|books?) (?:عن|بتتكلم|حول|في|on|about)/.test(
        n,
      )
    )
      score.books += 6;
    if (/معني مصطلح|تعريف مصطلح|what does .{1,38} mean|definition of|what is meant by/.test(n))
      score.general += 21;
    if (/تجربه سريريه|تجارب سريريه|clinical trials?|clinical studies|biomedical literature/.test(n))
      score.medicine += 16;
    if (phoneQuery(q) && /افضل|احسن|مقارنه|ارخص|best|top|compare|budget/.test(n) && !score.papers)
      return { id: 'technews', certain: true, score: 20 };
    const sorted = catalog.slice().sort((a, b) => score[b.id] - score[a.id]);
    const first = sorted[0];
    return {
      id: score[first.id] ? first.id : 'general',
      certain: score[first.id] >= 2.5 && score[first.id] - score[sorted[1].id] >= 1,
      score: score[first.id],
    };
  }
  const names = (c) => L(c.ar, c.en),
    language = (q) => Locale11.detect(q);
  const pause10 = new Map(),
    netCache = new Map(),
    fetchedAt = new WeakMap();
  const observedAt = (d) => new Date(fetchedAt.get(d) || Date.now()).toISOString();
  async function get(
    u,
    signal,
    { ttl = 300000, ms = 7800, body, format = 'json', headers = {}, cache = true } = {},
  ) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const key = u + '|' + (body ? JSON.stringify(body) : '') + '|' + format,
      hit = cache && netCache.get(key);
    if (hit && hit.exp > Date.now()) return hit.val;
    if ((pause10.get(new URL(u).origin) || 0) > Date.now()) throw Error('HTTP 429 cooldown');
    const ctrl = new AbortController(),
      abort = () => ctrl.abort(),
      tm = setTimeout(abort, ms);
    signal?.addEventListener('abort', abort, { once: true });
    try {
      const r = await fetch(u, {
        method: body ? 'POST' : 'GET',
        body: body ? JSON.stringify(body) : undefined,
        headers: body ? { 'Content-Type': 'application/json', ...headers } : headers,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: ctrl.signal,
      });
      if (!r.ok) {
        if (r.status === 429 || (r.status === 503 && r.headers.get('Retry-After'))) {
          const h = r.headers.get('Retry-After'),
            wait =
              h && /^\d+$/.test(h)
                ? Number(h) * 1000
                : h && Number.isFinite(Date.parse(h))
                  ? Date.parse(h) - Date.now()
                  : 60000;
          pause10.set(new URL(u).origin, Date.now() + Math.max(30000, wait));
        }
        throw Error('HTTP ' + r.status);
      }
      const v = format === 'text' ? await r.text() : await r.json();
      if (v && typeof v === 'object') fetchedAt.set(v, Date.now());
      if (cache) {
        if (netCache.size >= 100) netCache.delete(netCache.keys().next().value);
        netCache.set(key, { exp: Date.now() + ttl, val: v });
      }
      return v;
    } finally {
      clearTimeout(tm);
      signal?.removeEventListener('abort', abort);
    }
  }
  async function remote(q, signal) {
    const labels = catalog.map((c) => c.en);
    try {
      const d = await get('https://classifier.dev/v1/classify', signal, {
        body: { input: q.slice(0, 4000), labels },
        ms: 3600,
        ttl: 1800000,
      });
      const r = d.results?.[0],
        c = catalog.find((x) => x.en === r?.label);
      return Number(r?.confidence) >= 0.66 && c ? c.id : 'general';
    } catch {
      return 'general';
    }
  }
  const safeRows = (xs, via) => {
    const seen = new Set();
    return (Array.isArray(xs) ? xs : []).flatMap((v) => {
      const u = safe(v?.url);
      if (!u || !CoreAI.publicLink(u) || seen.has(u) || !txt(v?.title)) return [];
      seen.add(u);
      return [
        {
          url: u,
          title: txt(v.title).slice(0, 360),
          snippet: txt(v.snippet).slice(0, 1300),
          via: txt(v.via || via).slice(0, 100),
          stamp: txt(v.stamp).slice(0, 100),
          structured: !!v.structured,
        },
      ];
    });
  };
  const row = (title, url, snippet = '', stamp = '', structured = false) => ({
    title,
    url,
    snippet,
    stamp,
    structured,
  });
  const result = (rows, box = null, caption = '') => ({ rows, box, caption });
  const tools = {};
  function reg(id, name, fn) {
    tools[id] = { id, name, fn };
  }
  function langWiki(q) {
    return language(q);
  }

  const simpleSubject = (q) =>
    String(q || '')
      .replace(
        /^\s*(?:please\s+|ابحث\s+لي\s+|ابحث\s+|عايز\s+|هات\s+)?(?:عن\s+)?(?:(?:آخر|اخر|أحدث|احدث|latest|recent)\s+)?(?:(?:اخبار|أخبار|كتب|كتاب|روايات|أبحاث علمية|ابحاث علمية|أبحاث|دراسات علمية|مقالات|مقالة|مقال|معلومات|نتائج البحث|مشاريع مفتوحة المصدر|مشاريع برمجية|مستودعات|مكتبات برمجية|حزم|مخطوطات|آيات|ايات|أحاديث|احاديث|حديث|تعريف|research papers?|scholarly works?|books?|articles?|repositories|news|information|papers?|studies|hadiths?|verses|packages)\s+)(?:(?:بخصوص|حول|عن|في|on|about|for|of)\s+)?/iu,
        '',
      )
      .trim() || String(q || '').trim();
  function subject(q) {
    const raw = String(q || '')
      .replace(
        /^[\s،]*(?:(?:ممكن|لو سمحت|من فضلك|انا|أنا|كنت|بعد اذنك|عايز|عاوز|أريد|اريد|محتاج|اعرف|أعرف|تجيبلي|تجبلي|هاتلي|please|can you|could you|find me|show me|i want|i need|i am looking for|i’m looking for)\s+)+/iu,
        '',
      )
      .trim();
    const t = simpleSubject(raw)
      .replace(
        /\s+(?:وياريت|وأريد روابط|واريد روابط|ولو ممكن|من فضلك|لو سمحت|and (?:please|include (?:links|references)|give me the links)|preferably with)\s*.*$/iu,
        '',
      )
      .replace(/(?:[؟?]+|\s+please)[.!؟?]*$/iu, '')
      .trim();
    return (t || raw || String(q || '')).slice(0, 420);
  }
  const mediaHeaders = { 'Api-User-Agent': 'CoreSearch/0.9 (interactive browser search client)' };
  async function wm(site, q, signal, limit = 12) {
    const ui = langWiki(q),
      host = site === 'wikivoyage' && ui === 'ar' ? 'en.wikivoyage.org' : ui + '.' + site + '.org';
    const term =
      site === 'wikivoyage' && ui === 'ar' ? namedCity(q)?.enName || countryFor(q)?.[0] || q : q;
    const u = url('https://' + host + '/w/api.php', {
      action: 'query',
      list: 'search',
      srsearch: term,
      srlimit: limit,
      srprop: 'snippet|timestamp',
      format: 'json',
      origin: '*',
    });
    const d = await get(u, signal, { headers: mediaHeaders });
    if (!Array.isArray(d.query?.search)) throw Error('MediaWiki');
    return d.query.search.map((v) =>
      row(v.title, 'https://' + host + '/wiki/' + enc(v.title.replace(/ /g, '_')), v.snippet, ''),
    );
  }
  reg('wikipedia', 'Wikipedia', async (q, s) => {
    const term = subject(q),
      ui = langWiki(q);
    if (typeof CORE_SERVICE_ADAPTERS !== 'undefined' && CORE_SERVICE_ADAPTERS.wikipedia) {
      const r = await CORE_SERVICE_ADAPTERS.wikipedia.run({ query: term, locale: ui, signal: s });
      if (r.ok && Array.isArray(r.data))
        return result(r.data.map((v) => row(v.title, v.url, v.snippet, v.stamp || '')));
      if (r.cancelled) throw new DOMException('Aborted', 'AbortError');
      throw Error('MediaWiki');
    }
    return result(await wm('wikipedia', term, s));
  });
  for (const [id, brand] of [
    ['wikivoyage', 'Wikivoyage'],
    ['wikisource', 'Wikisource'],
    ['wikibooks', 'Wikibooks'],
  ])
    reg(id, brand, async (q, s) => result(await wm(id, subject(q), s)));
  reg('wikidata', 'Wikidata', async (q, s) => {
    const term = subject(q).replace(
      /^(من (?:هو|هي)|متى ولد|تاريخ ميلاد|who (?:is|was)|biography of|capital of|عاصمة)\s+/i,
      '',
    );
    const l = langWiki(q),
      d = await get(
        url('https://www.wikidata.org/w/api.php', {
          action: 'wbsearchentities',
          search: term,
          language: l,
          uselang: l,
          limit: 8,
          format: 'json',
          origin: '*',
        }),
        s,
        { headers: mediaHeaders },
      );
    const hits = (d.search || []).filter((x) => /^Q\d+$/.test(x.id));
    let facts = {};
    if (hits[0])
      try {
        const g = await get(
          url('https://www.wikidata.org/w/api.php', {
            action: 'wbgetentities',
            ids: hits[0].id,
            props: 'claims',
            format: 'json',
            origin: '*',
          }),
          s,
          { headers: mediaHeaders, ms: 4000 },
        );
        const cl = g.entities?.[hits[0].id]?.claims || {},
          val = (k) => cl[k]?.find((x) => x.rank !== 'deprecated')?.mainsnak?.datavalue?.value,
          parts = [];
        for (const [k, a, e] of [
          ['P569', 'الميلاد', 'Born'],
          ['P570', 'الوفاة', 'Died'],
          ['P571', 'التأسيس', 'Inception'],
        ]) {
          const v = val(k);
          if (v?.time) {
            const time = v.time.replace(/^\+/, '');
            parts.push(
              L(a, e) + ': ' + (v.precision >= 11 ? time.slice(0, 10) : time.split('-')[0]),
            );
          }
        }
        const cc = val('P625');
        if (finite(cc?.latitude))
          parts.push(
            Number(cc.latitude).toFixed(3) + '°, ' + Number(cc.longitude).toFixed(3) + '°',
          );
        facts[hits[0].id] = parts.join(' · ');
      } catch {}
    return result(
      hits.map((x) =>
        row(
          x.label,
          'https://www.wikidata.org/wiki/' + x.id,
          [x.description, facts[x.id]].filter(Boolean).join(' · '),
          '',
          true,
        ),
      ),
    );
  });
  reg('openlibrary', 'Open Library', async (q, s) => {
    const a = /(?:^|\s)(?:author|authors|مؤلف|المؤلفين|مؤلفين|الكاتب)(?:\s|$)/i.test(q),
      t = subject(q).replace(/^(?:مؤلف|الكاتب|author)\s+/i, '');
    const d = await get(
      url('https://openlibrary.org/' + (a ? 'search/authors.json' : 'search.json'), {
        q: t,
        limit: 14,
        fields: a ? undefined : 'key,title,author_name,first_publish_year,edition_count',
      }),
      s,
    );
    return result(
      (d.docs || []).map((v) =>
        a
          ? row(
              v.name,
              'https://openlibrary.org/authors/' + enc(v.key),
              [v.top_work, v.birth_date].filter(Boolean).join(' · '),
            )
          : row(
              v.title,
              'https://openlibrary.org' + v.key,
              [
                v.author_name?.slice(0, 3).join('، '),
                v.first_publish_year,
                L('طبعات', 'Editions') + ': ' + v.edition_count,
              ]
                .filter(Boolean)
                .join(' · '),
            ),
      ),
    );
  });
  reg('archive', 'Internet Archive', async (q, s) => {
    const u = new URL('https://archive.org/advancedsearch.php');
    u.searchParams.set(
      'q',
      'mediatype:texts AND (' +
        subject(q)
          .replace(/[()\[\]{}:"*\\]/g, ' ')
          .slice(0, 280) +
        ')',
    );
    for (const k of ['identifier', 'title', 'creator', 'description', 'year'])
      u.searchParams.append('fl[]', k);
    u.searchParams.set('output', 'json');
    u.searchParams.set('rows', '12');
    const d = await get(u.href, s);
    return result(
      (d.response?.docs || []).map((x) =>
        row(
          x.title,
          'https://archive.org/details/' + enc(x.identifier),
          [x.creator, x.year, txt(x.description).slice(0, 260)].filter(Boolean).join(' · '),
        ),
      ),
    );
  });
  reg('openalex', 'OpenAlex', async (q, s) => {
    const d = await get(
      url('https://api.openalex.org/works', {
        search: subject(q),
        per_page: 12,
        select: 'id,display_name,doi,publication_year,authorships,primary_location,cited_by_count',
      }),
      s,
    );
    return result(
      (d.results || []).map((v) =>
        row(
          v.display_name,
          v.doi || v.id,
          [
            v.authorships
              ?.slice(0, 3)
              .map((a) => a.author?.display_name)
              .join(', '),
            v.primary_location?.source?.display_name,
            v.publication_year,
          ]
            .filter(Boolean)
            .join(' · '),
          String(v.publication_year || ''),
        ),
      ),
    );
  });
  reg('crossref', 'Crossref', async (q, s) => {
    const d = await get(
      url('https://api.crossref.org/works', {
        query: subject(q),
        rows: 12,
        select: 'title,DOI,URL,author,published,container-title,type',
      }),
      s,
    );
    return result(
      (d.message?.items || []).map((v) =>
        row(
          v.title?.[0],
          v.URL || 'https://doi.org/' + v.DOI,
          [
            v.author
              ?.slice(0, 3)
              .map((a) => [a.given, a.family].filter(Boolean).join(' '))
              .join(', '),
            v['container-title']?.[0],
            v.type,
          ]
            .filter(Boolean)
            .join(' · '),
          (v.published?.['date-parts']?.[0] || []).join('-'),
        ),
      ),
    );
  });
  reg('europepmc', 'NCBI PubMed', async (q, s) => {
    const term = subject(q) || q;
    const sr = await get(
      url('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi', {
        db: 'pubmed',
        term,
        retmode: 'json',
        retmax: 8,
        sort: 'relevance',
      }),
      s,
      { ms: 6500 },
    );
    const ids = sr?.esearchresult?.idlist || [];
    if (!ids.length) return result([]);
    const sm = await get(
      url('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi', {
        db: 'pubmed',
        id: ids.join(','),
        retmode: 'json',
      }),
      s,
      { ms: 6500 },
    );
    return result(
      ids
        .map((id) => {
          const w = sm?.result?.[id];
          return w?.title
            ? row(
                w.title,
                'https://pubmed.ncbi.nlm.nih.gov/' + enc(id) + '/',
                [
                  (w.authors || [])
                    .slice(0, 3)
                    .map((a) => a.name)
                    .join(', '),
                  w.fulljournalname || w.source,
                  w.pubdate,
                ]
                  .filter(Boolean)
                  .join(' · '),
                w.pubdate,
              )
            : null;
        })
        .filter(Boolean),
    );
  });
  reg('doaj', 'DOAJ', async (q, s) => {
    const d = await get(
      url('https://doaj.org/api/search/articles/' + enc(subject(q)), { pageSize: 10 }),
      s,
    );
    return result(
      (d.results || []).map((v) =>
        row(
          v.bibjson?.title,
          v.bibjson?.link?.[0]?.url || 'https://doaj.org/article/' + enc(v.id),
          [v.bibjson?.journal?.title, txt(v.bibjson?.abstract).slice(0, 260)]
            .filter(Boolean)
            .join(' · '),
          v.bibjson?.year,
        ),
      ),
    );
  });
  const countriesMap = [
    ['Egypt', 'EGY', 'EG', 'مصر|egypt'],
    ['Saudi Arabia', 'SAU', 'SA', 'السعودية|السعوديه|saudi'],
    ['United Arab Emirates', 'ARE', 'AE', 'الامارات|إمارات|emirates|uae'],
    ['United States', 'USA', 'US', 'الولايات المتحدة|امريكا|united states|usa'],
    ['United Kingdom', 'GBR', 'GB', 'بريطانيا|المملكة المتحدة|united kingdom|britain'],
    ['Germany', 'DEU', 'DE', 'المانيا|germany'],
    ['France', 'FRA', 'FR', 'فرنسا|france'],
    ['Palestine', 'PSE', 'PS', 'فلسطين|palestine'],
    ['Italy', 'ITA', 'IT', 'ايطاليا|italy'],
    ['Japan', 'JPN', 'JP', 'اليابان|japan'],
    ['Morocco', 'MAR', 'MA', 'المغرب|morocco'],
    ['India', 'IND', 'IN', 'الهند|india'],
    ['Qatar', 'QAT', 'QA', 'قطر|qatar'],
    ['Jordan', 'JOR', 'JO', 'الاردن|jordan'],
    ['Iraq', 'IRQ', 'IQ', 'العراق|iraq'],
    ['Algeria', 'DZA', 'DZ', 'الجزائر|algeria'],
    ['China', 'CHN', 'CN', 'الصين|china'],
  ];
  const countryFor = (q) =>
    countriesMap.find((v) =>
      v[3].split('|').some((k) => (' ' + form(q) + ' ').includes(' ' + form(k) + ' ')),
    );
  reg('worldbank', 'World Bank Data', async (q, s) => {
    const c = countryFor(q),
      m = norm(q);
    let code = c?.[1] || (/(?:world|العالم)/.test(m) ? 'WLD' : '');
    if (!code) {
      const n = subject(q).replace(/^(?:.*?\b(?:of|in)\s+|.*?\sفي\s+|(?:عدد سكان|سكان)\s+)/i, '');
      const list = await get('https://api.worldbank.org/v2/country?format=json&per_page=350', s);
      code = list?.[1]?.find((x) => norm(x.name) === norm(n) || x.id === n.toUpperCase())?.id;
    }
    if (!code)
      return result([], null, L('حدّد اسم الدولة للمؤشر.', 'Include a country for this indicator.'));
    const id = /unemploy|بطاله/.test(m)
      ? 'SL.UEM.TOTL.ZS'
      : /inflation|تضخم/.test(m)
        ? 'FP.CPI.TOTL.ZG'
        : /capita|نصيب الفرد/.test(m)
          ? 'NY.GDP.PCAP.CD'
          : /gdp|الناتج/.test(m)
            ? 'NY.GDP.MKTP.CD'
            : /density|كثافه/.test(m)
              ? 'EN.POP.DNST'
              : /growth|نمو/.test(m)
                ? 'SP.POP.GROW'
                : 'SP.POP.TOTL';
    const d = await get(
      url('https://api.worldbank.org/v2/country/' + code + '/indicator/' + id, {
        format: 'json',
        per_page: 15,
      }),
      s,
    );
    return result(
      (d?.[1] || [])
        .filter((v) => finite(v.value))
        .slice(0, 10)
        .map((v) =>
          row(
            v.country.value + ' · ' + v.date,
            'https://data.worldbank.org/indicator/' +
              id +
              '?locations=' +
              (c?.[2] || code) +
              '&start=' +
              v.date +
              '&end=' +
              v.date,
            v.indicator.value + ': ' + fmt(v.value, 3),
            v.date,
            true,
          ),
        ),
    );
  });
  function newsSubject(q) {
    const x = subject(q)
      .replace(/(?:^|\s)(?:اليوم|الان|today|latest|now|headlines)(?=\s|$)/gi, ' ')
      .trim();
    return /^(?:news|اخبار|الأخبار|عاجل)$/i.test(x) ? '' : x;
  }
  function newsDate(z) {
    return /^\d{8}T/.test(z || '')
      ? z.slice(0, 4) +
          '-' +
          z.slice(4, 6) +
          '-' +
          z.slice(6, 8) +
          ' ' +
          z.slice(9, 11) +
          ':' +
          z.slice(11, 13) +
          ' UTC'
      : z || '';
  }
  reg('gdelt', 'Live News Feeds', async (q, s) => {
    const term = newsSubject(q) || subject(q) || q;
    const ar = isAr(q) || /بالعربي|arabic/i.test(norm(q));
    const feedUrl = ar
      ? 'https://www.aljazeera.net/aljazeerarss/a7c186be-1baa-4bd4-9d80-a84db769f779/73d0e1b4-532f-45ef-b135-bfdff8b8cab9'
      : 'https://feeds.bbci.co.uk/news/world/rss.xml';
    const d = await get(url('https://api.rss2json.com/v1/api.json', { rss_url: feedUrl }), s, {
      ms: 6500,
    });
    const items = (d.items || []).map((it) =>
      row(it.title, it.link, S_plain_rss(it.description || d.feed?.title || ''), it.pubDate),
    );
    const matched = items.filter((r) => relevance(term, r) > 0);
    return result((matched.length ? matched : items).slice(0, 10));
  });
  function S_plain_rss(x) {
    return String(x || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 220);
  }
  reg('ahram', 'الصحافة العربية · BBC & الجزيرة', async (q, s) => {
    const t = newsSubject(q) || q;
    const d = await get(
      url('https://api.rss2json.com/v1/api.json', {
        rss_url: 'https://feeds.bbci.co.uk/arabic/rss.xml',
      }),
      s,
      { ms: 6500 },
    );
    const items = (d.items || []).map((v) =>
      row(v.title, v.link, S_plain_rss(v.description || ''), v.pubDate),
    );
    const matched = items.filter((r) => relevance(t, r) > 0);
    return result((matched.length ? matched : items).slice(0, 10));
  });
  reg('worldrss', 'The New York Times · RSS', async (q, s) => {
    const target = 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
      xml = await get(url('https://web-gateway-42.val.run/proxy', { url: target }), s, {
        format: 'text',
        ttl: 240000,
      });
    const d = new DOMParser().parseFromString(xml, 'application/xml');
    if (!d.querySelector('rss')) throw Error('Feed');
    const kw = newsSubject(q)
      .toLowerCase()
      .split(/\s+/)
      .filter((k) => k.length > 2 && !['world', 'اخبار', 'العالم', 'news', 'أخبار'].includes(k));
    return result(
      [...d.querySelectorAll('item')]
        .map((i) => {
          const v = (k) => i.querySelector(k)?.textContent;
          return row(v('title'), v('link'), v('description'), v('pubDate'));
        })
        .filter(
          (v) =>
            !kw.length || kw.some((k) => (v.title + ' ' + v.snippet).toLowerCase().includes(k)),
        )
        .slice(0, 18),
    );
  });
  reg('spaceflight', 'Spaceflight News', async (q, s) => {
    let t = newsSubject(q).replace(/^(?:الفضاء|اخبار الفضاء|space news|spaceflight news)$/i, '');
    if (/^(?:الفضاء|space|spaceflight)$/i.test(t)) t = '';
    const d = await get(
      url('https://api.spaceflightnewsapi.net/v4/articles/', { limit: 18, search: t || undefined }),
      s,
    );
    return result(
      (d.results || []).map((v) =>
        row(v.title, v.url, [v.news_site, v.summary].filter(Boolean).join(' · '), v.published_at),
      ),
    );
  });
  reg('hn', 'Hacker News · Algolia', async (q, s) => {
    const t = newsSubject(q)
        .replace(/(?:اخبار التقنية|التقنية|التكنولوجيا|technology news|tech news)/gi, '')
        .trim(),
      d = await get(
        url('https://hn.algolia.com/api/v1/search_by_date', {
          query: t,
          tags: 'story',
          hitsPerPage: 18,
        }),
        s,
      );
    return result(
      (d.hits || []).map((v) =>
        row(
          v.title,
          v.url || 'https://news.ycombinator.com/item?id=' + v.objectID,
          [v.author, v.points + ' points', v.num_comments + ' comments'].join(' · '),
          v.created_at,
        ),
      ),
    );
  });
  reg('hn_top', 'Hacker News · Top', async (q, s) => {
    const a = await get('https://hacker-news.firebaseio.com/v0/topstories.json', s);
    const v = await Promise.allSettled(
      a
        .slice(0, 7)
        .map((id) => get('https://hacker-news.firebaseio.com/v0/item/' + id + '.json', s)),
    );
    return result(
      v
        .filter((x) => x.status === 'fulfilled' && x.value)
        .map(({ value: x }) =>
          row(
            x.title,
            x.url || 'https://news.ycombinator.com/item?id=' + x.id,
            x.by + ' · ' + x.score + ' points',
            new Date(x.time * 1000).toISOString(),
          ),
        ),
    );
  });
  const termTech = (q) =>
    subject(q)
      .replace(
        /(?:github|stack overflow|stackoverflow|projects? on|مستودعات|جيت هاب|مكتبة|حزمة|حزم|\bnpm(?: install)?\b|\bpypi\b|pip install|crates(?:\.io)?|rust crate|python package|js package)/gi,
        ' ',
      )
      .trim() || subject(q);
  reg('github', 'GitHub', async (q, s) => {
    const d = await get(
      url('https://api.github.com/search/repositories', { q: termTech(q), per_page: 15 }),
      s,
    );
    return result(
      (d.items || []).map((v) =>
        row(
          v.full_name,
          v.html_url,
          [v.description, v.language, '★ ' + fmt(v.stargazers_count, 0)]
            .filter(Boolean)
            .join(' · '),
          dateOnly(v.pushed_at),
        ),
      ),
    );
  });
  reg('stack', 'Stack Overflow', async (q, s) => {
    const d = await get(
      url('https://api.stackexchange.com/2.3/search/advanced', {
        order: 'desc',
        sort: 'relevance',
        q: termTech(q),
        site: 'stackoverflow',
        pagesize: 15,
      }),
      s,
    );
    return result(
      (d.items || []).map((v) =>
        row(
          v.title,
          v.link,
          [v.tags?.join(' · '), L('إجابات', 'Answers') + ': ' + v.answer_count].join(' / '),
          new Date(v.creation_date * 1000).toISOString(),
        ),
      ),
    );
  });
  reg('npm', 'npm Registry', async (q, s) => {
    const d = await get(
      url('https://registry.npmjs.org/-/v1/search', { text: termTech(q), size: 12 }),
      s,
    );
    return result(
      (d.objects || []).map(({ package: v }) =>
        row(
          v.name,
          'https://www.npmjs.com/package/' + v.name,
          [v.version, v.description].join(' · '),
          v.date,
        ),
      ),
    );
  });
  reg('pypi', 'PyPI', async (q, s) => {
    const p = termTech(q)
      .match(/(?:^|\s)([a-z0-9][a-z0-9_.-]{0,110})(?:\s|$)/gi)
      ?.map((x) => x.trim())
      .filter(
        (x) =>
          !['python', 'package', 'latest', 'version', 'library', 'for', 'install'].includes(
            x.toLowerCase(),
          ),
      )
      .at(-1);
    if (!p) return result([], null, L('ابحث باسم حزمة Python.', 'Search by Python package name.'));
    const v = (await get('https://pypi.org/pypi/' + enc(p) + '/json', s)).info;
    return result([
      row(
        v.name,
        v.package_url || 'https://pypi.org/project/' + enc(v.name),
        [v.version, v.summary, v.requires_python].filter(Boolean).join(' · '),
      ),
    ]);
  });
  reg('crates', 'Cargo · deps.dev', async (q, s) => {
    const name = termTech(q).toLowerCase().trim().split(/\s+/)[0] || 'serde';
    const d = await get('https://api.deps.dev/v3alpha/systems/cargo/packages/' + enc(name), s, {
      ms: 6000,
    });
    const vers = (d.versions || []).slice(-6).reverse();
    return result(
      vers.map((v) =>
        row(
          `${d.packageKey?.name || name} v${v.versionKey?.version || ''}`,
          'https://crates.io/crates/' + enc(d.packageKey?.name || name),
          `Cargo crate · ${v.isDefault ? 'Default release' : 'Release'}`,
          v.publishedAt || '',
        ),
      ),
    );
  });

  const cityBook = [
    ['القاهرة', 'Cairo', 30.0626, 31.2497, 'EG', 'مصر', 'Egypt', 'Africa/Cairo'],
    [
      'الفيوم',
      'Faiyum',
      29.3099,
      30.8418,
      'EG',
      'مصر',
      'Egypt',
      'Africa/Cairo',
      'fayoum|fayum|faiyoum|fayyum',
    ],
    ['طامية', 'Tamiya', 29.4764, 30.9612, 'EG', 'مصر', 'Egypt', 'Africa/Cairo', 'tamiyah|طاميه'],
    ['الإسكندرية', 'Alexandria', 31.2001, 29.9187, 'EG', 'مصر', 'Egypt', 'Africa/Cairo'],
    ['الجيزة', 'Giza', 30.0131, 31.2089, 'EG', 'مصر', 'Egypt', 'Africa/Cairo'],
    ['الأقصر', 'Luxor', 25.6872, 32.6396, 'EG', 'مصر', 'Egypt', 'Africa/Cairo'],
    ['أسوان', 'Aswan', 24.09, 32.9, 'EG', 'مصر', 'Egypt', 'Africa/Cairo'],
    ['الرياض', 'Riyadh', 24.7136, 46.6753, 'SA', 'السعودية', 'Saudi Arabia', 'Asia/Riyadh'],
    ['جدة', 'Jeddah', 21.4858, 39.1925, 'SA', 'السعودية', 'Saudi Arabia', 'Asia/Riyadh'],
    ['مكة', 'Mecca', 21.4225, 39.8262, 'SA', 'السعودية', 'Saudi Arabia', 'Asia/Riyadh', 'makkah'],
    ['دبي', 'Dubai', 25.2048, 55.2708, 'AE', 'الإمارات', 'United Arab Emirates', 'Asia/Dubai'],
    [
      'أبو ظبي',
      'Abu Dhabi',
      24.4539,
      54.3773,
      'AE',
      'الإمارات',
      'United Arab Emirates',
      'Asia/Dubai',
    ],
    [
      'لندن',
      'London',
      51.5072,
      -0.1276,
      'GB',
      'المملكة المتحدة',
      'United Kingdom',
      'Europe/London',
    ],
    ['باريس', 'Paris', 48.8566, 2.3522, 'FR', 'فرنسا', 'France', 'Europe/Paris'],
    [
      'نيويورك',
      'New York',
      40.7128,
      -74.006,
      'US',
      'الولايات المتحدة',
      'United States',
      'America/New_York',
    ],
  ];
  let pref = null;
  try {
    const x = JSON.parse(store.get('core:region:v1', 'null'));
    if (x && finite(x.lat) && finite(x.lon) && Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180)
      pref = x;
  } catch {}
  function savePlace(p) {
    pref = p ? { ...p, lat: +p.lat.toFixed(2), lon: +p.lon.toFixed(2) } : null;
    store.set('core:region:v1', JSON.stringify(pref));
  }
  const placeName = (p) =>
    [p?.name, p?.admin1 && p.admin1 !== p.name ? p.admin1 : '', p?.country]
      .filter((s, i, a) => s && a.indexOf(s) === i)
      .join(' · ');
  function namedCity(q, exact = false) {
    const n = ' ' + form(q) + ' ';
    const c = cityBook.find((c) =>
      [c[0], c[1], ...(c[8] || '').split('|')]
        .filter(Boolean)
        .some((s) => (exact ? n.trim() === form(s) : n.includes(' ' + form(s) + ' '))),
    );
    return c
      ? {
          name: L(c[0], c[1]),
          enName: c[1],
          lat: c[2],
          lon: c[3],
          cc: c[4],
          country: L(c[5], c[6]),
          tz: c[7],
        }
      : null;
  }
  function placeString(q) {
    let t = digits(q).trim(),
      direct = t.match(
        /(?:^|\s)(?:in|near|for the city of|at|في|فى|قرب|بمدينة|بمحافظة|بمنطقة)\s+([^؟?!.,،؛\n]+)/iu,
      );
    if (direct) t = direct[1];
    else
      t = t.replace(
        /(?:النشرة الجوية|حالة الجو|درجة الحرارة|درجات الحرارة|جودة الهواء|شروق الشمس|غروب الشمس|موعد الشروق|موعد الغروب|ارتفاع الموج|حالة البحر|حالة الطقس|درجه الحراره|تدفق النهر|توقعات الطقس|weather forecast|air quality|wave height|river discharge|temperature|forecast|weather|sunrise|sunset|earthquakes?|floods?|الطقس|طقس|الجو|المطر|امطار|أمطار|زلزال|زلازل|شروق|غروب|رياح|الرطوبة|التلوث|الغبار)/giu,
        ' ',
      );
    t = t
      .replace(/^\s*(?:مدينة|مدينه|محافظة|منطقة|city of|the city of|for|in|near)\s+/iu, '')
      .replace(
        /(?:\s|^)(?:الأسبوع|الاسبوع|خلال|لليوم|غدًا|غدا|بكرة|بكره|اليوم|دلوقتي|النهارده|النهاردة|الآن|بعد غد|بعد بكر[هة]|حاليا|tomorrow|today|this week|next week|right now|next |tonight|in the morning|on (?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)|and |with |لو |ومحتاج|وعايز|من فضلك|لو سمحت).*$/iu,
        '',
      )
      .replace(/[؟?!،]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return t;
  }
  async function findPlaces(q, s) {
    if (!q.trim()) return [];
    const fixed = namedCity(q, true);
    if (fixed) return [fixed];
    try {
      const d = await get(
        url('https://geocoding-api.open-meteo.com/v1/search', {
          name: q,
          count: 6,
          language: lang,
          format: 'json',
        }),
        s,
        { ms: 4800, ttl: 3600000 },
      );
      if (d.results?.length)
        return d.results.map((v) => ({
          name: v.name,
          lat: v.latitude,
          lon: v.longitude,
          cc: v.country_code,
          country: v.country,
          admin1: v.admin1,
          tz: v.timezone,
        }));
    } catch {}
    if (s?.aborted) throw Error('abort');
    const d = await get(
      url('https://photon.komoot.io/api/', { q, limit: 5, lat: pref?.lat, lon: pref?.lon }),
      s,
      { ms: 4200 },
    );
    return (d.features || []).map((v) => ({
      name: v.properties.name,
      lat: v.geometry.coordinates[1],
      lon: v.geometry.coordinates[0],
      country: v.properties.country,
      admin1: v.properties.state,
      cc: v.properties.countrycode,
    }));
  }
  async function resolvePlace(q, s, override) {
    if (override) return override;
    const via = namedCity(q);
    const t = placeString(q),
      specific =
        /(?:القاهرة الجديدة|new cairo|new york mills|new london|london ontario|london, ontario)/i.test(
          q,
        );
    const explicit = /(?:^|\s)(?:in|near|at|في|فى|قرب)\s+/iu.test(q);
    if (via && !specific && (!explicit || namedCity(t, true)))
      return explicit ? namedCity(t, true) : via;
    if (
      !t ||
      /(?:near me|my location|my city|موقعي|عندي|عندنا)/iu.test(q) ||
      /^(?:here|local|my city|near me|موقعي|هنا|بالقرب مني|محلي|عندنا|عندي)$/iu.test(t)
    )
      return pref ? { ...pref, fromPref: true } : null;
    try {
      return (await findPlaces(t, s))[0] || null;
    } catch {
      return null;
    }
  }
  async function locate(s) {
    if (!navigator.geolocation) throw Error('geo');
    const p = await new Promise((res, rej) =>
      navigator.geolocation.getCurrentPosition(res, rej, {
        enableHighAccuracy: false,
        timeout: 7500,
        maximumAge: 300000,
      }),
    );
    if (s?.aborted) throw Error('abort');
    const lat = Math.round(p.coords.latitude * 10) / 10,
      lon = Math.round(p.coords.longitude * 10) / 10;
    let out = { lat, lon, name: L('الموقع الحالي', 'Current location'), cc: '', country: '' };
    try {
      const z = (await get(url('https://photon.komoot.io/reverse', { lat, lon }), s, { ms: 2600 }))
        .features?.[0]?.properties;
      if (z)
        out = {
          ...out,
          name: z.city || z.district || z.county || out.name,
          admin1: z.state,
          country: z.country,
          cc: z.countrycode,
        };
    } catch {}
    if (!out.country && !s?.aborted)
      try {
        const v = await get(
          url('https://api.bigdatacloud.net/data/reverse-geocode-client', {
            latitude: lat,
            longitude: lon,
            localityLanguage: lang,
          }),
          s,
          { ms: 3700, ttl: 1200000 },
        );
        if (v.countryName)
          out = {
            ...out,
            name: v.city || v.locality || out.name,
            admin1: v.principalSubdivision,
            country: v.countryName,
            cc: v.countryCode,
          };
      } catch {}
    return out;
  }
  const wdesc = (c) => {
    if (!finite(c)) return L('حالة الطقس', 'Weather');
    const i = +c;
    return i === 0
      ? L('سماء صافية', 'Clear sky')
      : i === 1
        ? L('صحو غالبًا', 'Mainly clear')
        : i === 2
          ? L('غائم جزئيًا', 'Partly cloudy')
          : i === 3
            ? L('غائم', 'Overcast')
            : i <= 48
              ? L('ضباب', 'Fog')
              : i <= 57
                ? L('رذاذ', 'Drizzle')
                : i <= 67
                  ? L('أمطار', 'Rain')
                  : i <= 77
                    ? L('ثلوج', 'Snow')
                    : i <= 82
                      ? L('زخات مطر', 'Rain showers')
                      : i <= 86
                        ? L('زخات ثلج', 'Snow showers')
                        : L('عواصف رعدية', 'Thunderstorms');
  };
  const wxType = (code, day = 1) =>
    !finite(code)
      ? 'cloud'
      : code <= 1
        ? day === 0
          ? 'night'
          : 'sun'
        : code === 2
          ? 'partly'
          : code <= 48
            ? 'cloud'
            : code >= 95
              ? 'storm'
              : (code >= 71 && code <= 77) || (code >= 85 && code <= 86)
                ? 'snow'
                : 'rain';
  const locUrl = (p) => 'https://open-meteo.com/en/docs#latitude=' + p.lat + '&longitude=' + p.lon;
  function wxRows(b) {
    const tm = b.time || '',
      t = L('درجة الحرارة', 'Temperature'),
      r = [
        row(
          placeName(b.place) + ' · ' + (b.desc || t),
          b.link,
          [
            fmt(b.temp) + ' °C',
            finite(b.feels) ? L('المحسوسة', 'Feels like') + ' ' + fmt(b.feels) + ' °C' : '',
            finite(b.wind) ? L('الرياح', 'Wind') + ' ' + fmt(b.wind) + ' km/h' : '',
            tm,
            b.tz,
          ]
            .filter(Boolean)
            .join(' · '),
          tm,
          true,
        ),
      ];
    for (const v of b.days.slice(0, 7))
      r.push(
        row(
          b.place.name + ' · ' + v.date,
          b.link + (b.link.includes('#') ? '&' : '#') + 'date=' + v.date,
          [
            v.desc,
            fmt(v.lo) + '–' + fmt(v.hi) + ' °C',
            finite(v.rain) ? L('احتمال هطول', 'Rain chance') + ' ' + fmt(v.rain) + '%' : '',
          ]
            .filter(Boolean)
            .join(' · '),
          v.date,
          true,
        ),
      );
    return r;
  }
  function metCode(x) {
    const n = String(x || '').toLowerCase();
    return /thunder/.test(n)
      ? 95
      : /snow|sleet/.test(n)
        ? 71
        : /rain/.test(n)
          ? 61
          : /fog/.test(n)
            ? 45
            : /partlycloudy/.test(n)
              ? 2
              : /fair/.test(n)
                ? 1
                : /cloudy/.test(n)
                  ? 3
                  : /clearsky/.test(n)
                    ? 0
                    : null;
  }
  function localISO(t, tz) {
    if (!tz) return t;
    try {
      const f = new Intl.DateTimeFormat('sv-SE', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      });
      return f.format(new Date(t)).replace(' ', 'T');
    } catch {
      return t;
    }
  }
  const op = {
    forecast: [
      'Open-Meteo',
      async (p, s) => {
        const u = url('https://api.open-meteo.com/v1/forecast', {
          latitude: p.lat,
          longitude: p.lon,
          current:
            'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,surface_pressure',
          hourly: 'temperature_2m,precipitation_probability,weather_code',
          daily:
            'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max',
          timezone: 'auto',
          forecast_days: 7,
        });
        const d = await get(u, s, { ttl: 600000, ms: 6500 }),
          c = d.current,
          h = d.hourly,
          a = d.daily;
        if (!finite(c?.temperature_2m)) throw Error('weather');
        return {
          temp: c.temperature_2m,
          feels: c.apparent_temperature,
          humidity: c.relative_humidity_2m,
          wind: c.wind_speed_10m,
          pressure: c.surface_pressure,
          code: c.weather_code,
          day: c.is_day,
          time: c.time,
          tz: d.timezone,
          desc: wdesc(c.weather_code),
          link: locUrl(p),
          hours: (h?.time || [])
            .map((time, i) => ({
              time,
              temp: h.temperature_2m[i],
              rain: h.precipitation_probability[i],
              code: h.weather_code[i],
            }))
            .filter((v) => v.time >= c.time.slice(0, 13) + ':00')
            .slice(0, 48),
          days: (a?.time || []).map((date, i) => ({
            date,
            hi: a.temperature_2m_max[i],
            lo: a.temperature_2m_min[i],
            rain: a.precipitation_probability_max[i],
            rise: a.sunrise[i],
            set: a.sunset[i],
            code: a.weather_code[i],
            desc: wdesc(a.weather_code[i]),
          })),
        };
      },
    ],
    metno: [
      'MET Norway',
      async (p, s) => {
        const u = url('https://api.met.no/weatherapi/locationforecast/2.0/compact', {
            lat: p.lat,
            lon: p.lon,
          }),
          d = (await get(u, s, { ms: 5600, ttl: 600000 })).properties;
        const arr = d.timeseries;
        if (!arr.length) throw Error('forecast');
        const hours = arr.map((z) => ({
            time: localISO(z.time, p.tz),
            temp: z.data.instant.details.air_temperature,
            code: metCode(
              z.data.next_1_hours?.summary?.symbol_code ||
                z.data.next_6_hours?.summary?.symbol_code,
            ),
            symbol:
              z.data.next_1_hours?.summary?.symbol_code ||
              z.data.next_6_hours?.summary?.symbol_code ||
              '',
          })),
          c = arr[0].data.instant.details,
          by = {};
        for (const h of hours) {
          const date = dateOnly(h.time);
          if (!finite(h.temp)) continue;
          const v = (by[date] ??= {
            date,
            hi: h.temp,
            lo: h.temp,
            code: h.code,
            desc: wdesc(h.code),
          });
          v.hi = Math.max(v.hi, h.temp);
          v.lo = Math.min(v.lo, h.temp);
        }
        return {
          temp: c.air_temperature,
          humidity: c.relative_humidity,
          wind: finite(c.wind_speed) ? c.wind_speed * 3.6 : null,
          pressure: c.air_pressure_at_sea_level,
          time: hours[0].time,
          tz: p.tz || 'UTC',
          code: hours[0].code,
          day: /night|polartwilight/.test(hours[0].symbol) ? 0 : 1,
          desc: wdesc(hours[0].code),
          link: u,
          hours: hours.slice(0, 48),
          days: Object.values(by).slice(0, 7),
        };
      },
    ],
    wttr: [
      'wttr.in',
      async (p, s) => {
        const u = url('https://wttr.in/' + p.lat + ',' + p.lon, { format: 'j1' }),
          d = await get(u, s, { ms: 5200, ttl: 600000 }),
          c = d.current_condition?.[0];
        if (!finite(c?.temp_C)) throw Error('forecast');
        return {
          temp: +c.temp_C,
          humidity: c.humidity,
          wind: c.windspeedKmph,
          feels: c.FeelsLikeC,
          pressure: c.pressure,
          time: c.localObsDateTime || c.observation_time,
          tz: p.tz || '',
          desc: c.weatherDesc?.[0]?.value || '',
          link: 'https://wttr.in/' + p.lat + ',' + p.lon,
          hours: (d.weather || [])
            .flatMap((z) =>
              (z.hourly || []).map((h) => ({
                time:
                  z.date +
                  'T' +
                  String(h.time || 0)
                    .padStart(4, '0')
                    .slice(0, 2) +
                  ':00',
                temp: h.tempC,
                rain: h.chanceofrain,
              })),
            )
            .filter(
              (h) =>
                !p.tz || h.time >= localISO(new Date().toISOString(), p.tz).slice(0, 13) + ':00',
            )
            .slice(0, 32),
          days: (d.weather || []).map((z) => ({
            date: z.date,
            hi: z.maxtempC,
            lo: z.mintempC,
            desc: z.hourly?.[4]?.weatherDesc?.[0]?.value,
          })),
        };
      },
    ],
  };
  function weatherDay(q) {
    return /بعد (?:غد|بكر)|day after tomorrow/i.test(q)
      ? 2
      : /غد|بكر[هة]|tomorrow/i.test(q)
        ? 1
        : 0;
  }
  for (const id of Object.keys(op))
    reg(id, op[id][0], async (q, s, opt = {}) => {
      const p = await resolvePlace(q, s, opt.place);
      if (!p)
        return result(
          [],
          { type: 'place', wanted: true },
          L('حدّد مدينة أو استخدم موقعك.', 'Choose a city or use your location.'),
        );
      if (
        id === 'forecast' &&
        typeof CORE_SERVICE_ADAPTERS !== 'undefined' &&
        CORE_SERVICE_ADAPTERS.weather
      ) {
        const r = await CORE_SERVICE_ADAPTERS.weather.run({
          query: `${p.lat},${p.lon}`,
          locale: typeof lang !== 'undefined' ? lang : 'en',
          signal: s,
          place: p,
          providers: op,
        });
        if (r.ok && r.data) {
          const b = { ...r.data, type: 'weather', place: p, offset: weatherDay(q) };
          return result(wxRows(b), b);
        }
        if (r.cancelled) throw new DOMException('Aborted', 'AbortError');
        throw Error(r.error || 'forecast');
      }
      let error;
      for (const provider of id === 'forecast' ? ['forecast', 'metno', 'wttr'] : [id]) {
        try {
          if (s?.aborted) throw Error('abort');
          const b = {
            ...(await op[provider][1](p, s)),
            type: 'weather',
            place: p,
            brand: op[provider][0],
            offset: weatherDay(q),
          };
          return result(wxRows(b), b);
        } catch (e) {
          error = e;
          if (s?.aborted) throw e;
        }
      }
      throw error;
    });
  function placeTool(id, brand, fn) {
    reg(id, brand, async (q, s, opt = {}) => {
      const p = await resolvePlace(q, s, opt.place);
      if (!p)
        return result(
          [],
          { type: 'place' },
          L('حدّد المدينة أو الموقع.', 'Select a city or a location.'),
        );
      return fn(p, s, q);
    });
  }
  placeTool('air', 'Open-Meteo · CAMS', async (p, s) => {
    const u = url('https://air-quality-api.open-meteo.com/v1/air-quality', {
        latitude: p.lat,
        longitude: p.lon,
        current: 'us_aqi,european_aqi,pm2_5,pm10,dust,nitrogen_dioxide,ozone',
        timezone: 'auto',
      }),
      d = await get(u, s, { ttl: 900000 }),
      c = d.current;
    if (!c || !finite(c.us_aqi)) throw Error('air');
    const b = {
      type: 'metric',
      tone: 'aqua',
      title: L('جودة الهواء', 'Air quality'),
      place: p,
      value: c.us_aqi,
      unit: 'US AQI',
      time: c.time + ' · ' + d.timezone,
      brand: 'Open-Meteo · CAMS',
      items: [
        ['PM2.5', c.pm2_5, 'µg/m³'],
        ['PM10', c.pm10, 'µg/m³'],
        [L('الغبار', 'Dust'), c.dust, 'µg/m³'],
        ['O₃', c.ozone, 'µg/m³'],
      ],
    };
    return result(
      [
        row(
          b.title + ' · ' + p.name,
          u,
          [
            'US AQI: ' + c.us_aqi,
            ...b.items.filter((v) => finite(v[1])).map((v) => v.join(' ')),
          ].join(' · '),
          b.time,
          true,
        ),
      ],
      b,
    );
  });
  placeTool('sunrise', 'Sunrise-Sunset', async (p, s, q) => {
    const d8 = new Date();
    d8.setUTCDate(d8.getUTCDate() + weatherDay(q));
    const u = url('https://api.sunrise-sunset.org/json', {
        lat: p.lat,
        lng: p.lon,
        formatted: 0,
        date: dateOnly(d8.toISOString()),
        tzid: p.tz || 'UTC',
      }),
      d = await get(u, s),
      z = d.results;
    if (d.status !== 'OK' || !z?.sunrise) throw Error('sun');
    const tm = (v) => String(v).split('T')[1]?.slice(0, 5) || '—',
      b = {
        type: 'metric',
        tone: 'amber',
        title: L('الشروق والغروب', 'Sunrise & sunset'),
        place: p,
        value: tm(z.sunrise),
        unit: L('شروق', 'Sunrise'),
        brand: 'Sunrise-Sunset',
        time: dateOnly(z.sunrise) + ' · ' + (d.tzid || p.tz || 'UTC'),
        items: [
          [L('الغروب', 'Sunset'), tm(z.sunset), ''],
          [L('الظهر الشمسي', 'Solar noon'), tm(z.solar_noon), ''],
          [L('طول النهار', 'Day length'), fmt(z.day_length / 3600, 2), L('ساعة', 'h')],
        ],
      };
    return result(
      [row(b.title + ' · ' + p.name, u, z.sunrise + ' / ' + z.sunset, b.time, true)],
      b,
    );
  });
  for (const [id, brand, field, domain, unit, label] of [
    [
      'marine',
      'Open-Meteo Marine',
      'wave_height',
      'marine-api.open-meteo.com/v1/marine',
      'm',
      ['ارتفاع الموج', 'Wave height'],
    ],
    [
      'flood',
      'Open-Meteo Flood · GloFAS',
      'river_discharge',
      'flood-api.open-meteo.com/v1/flood',
      'm³/s',
      ['تصريف النهر المتوقع', 'Modelled river discharge'],
    ],
  ])
    placeTool(id, brand, async (p, s, q) => {
      let fld = field,
        un = unit,
        lab = label;
      if (id === 'marine') {
        const n = norm(q);
        const fields = [
          [
            /حراره|temperature/,
            'sea_surface_temperature',
            '°C',
            ['حرارة سطح البحر', 'Sea surface temperature'],
          ],
          [/اتجاه|direction/, 'wave_direction', '°', ['اتجاه الموج', 'Wave direction']],
          [/فتره الموج|period/, 'wave_period', 's', ['فترة الموج', 'Wave period']],
          [/تيار|current/, 'ocean_current_velocity', 'km/h', ['سرعة التيار', 'Current velocity']],
        ];
        const t = fields.find((v) => v[0].test(n));
        if (t) [, fld, un, lab] = t;
      }
      const key = id === 'marine' ? 'hourly' : 'daily',
        u = url('https://' + domain, {
          latitude: p.lat,
          longitude: p.lon,
          [key]: fld,
          timezone: 'auto',
          forecast_days: 3,
          ...(id === 'marine' ? { cell_selection: 'nearest' } : {}),
        }),
        d = await get(u, s),
        v = d[key];
      if (!v?.time) throw Error('water');
      const latDiff = Math.abs(p.lat - d.latitude),
        lonDiff = Math.abs(p.lon - d.longitude);
      if (latDiff > 0.5 || lonDiff > 0.7)
        return result(
          [],
          null,
          L('بعيد عن نقطة بيانات مائية قريبة.', 'No nearby water grid point.'),
        );
      const records = v.time
        .map((t, i) => ({ t, val: v[fld][i] }))
        .filter(
          (x) =>
            finite(x.val) &&
            (key !== 'hourly' ||
              x.t >= localISO(new Date().toISOString(), d.timezone || 'UTC').slice(0, 13) + ':00'),
        );
      if (!records.length) return result([]);
      const b = {
        type: 'metric',
        tone: 'aqua',
        title: L(...lab),
        place: p,
        value: records[0].val,
        unit: un,
        time: records[0].t + ' · ' + (d.timezone || 'UTC'),
        brand,
        items: records.slice(1, 4).map((x) => [x.t, fmt(x.val, 2), un]),
      };
      return result(
        records
          .slice(0, 16)
          .map((x) =>
            row(b.title + ' · ' + p.name, u + '#' + x.t, fmt(x.val, 2) + ' ' + un, x.t, true),
          ),
        b,
      );
    });
  reg('sensor', 'Sensor.Community', async (q, s, o = {}) => {
    const p = await resolvePlace(q, s, o.place);
    if (!p) return result([], { type: 'place' });
    const u = 'https://data.sensor.community/airrohr/v1/filter/area=' + p.lat + ',' + p.lon + ',8',
      a = await get(u, s, { ms: 5000 });
    return result(
      (Array.isArray(a) ? a : []).slice(0, 10).map((v) =>
        row(
          'Sensor ' + v.sensor.id,
          'https://api.sensor.community/v1/sensor/' + v.sensor.id + '/',
          (v.sensordatavalues || [])
            .map((x) => {
              const m = {
                P1: ['PM10', 'µg/m³'],
                P2: ['PM2.5', 'µg/m³'],
                temperature: [L('الحرارة', 'Temperature'), '°C'],
                humidity: [L('الرطوبة', 'Humidity'), '%'],
                pressure: [L('الضغط', 'Pressure'), 'Pa'],
              }[x.value_type];
              return m ? m[0] + ': ' + x.value + ' ' + m[1] : '';
            })
            .filter(Boolean)
            .join(' · '),
          v.timestamp + ' UTC',
          true,
        ),
      ),
    );
  });
  reg('usgs', 'USGS Earthquakes', async (q, s, o = {}) => {
    const p = o.place || namedCity(q),
      start = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10),
      u = url('https://earthquake.usgs.gov/fdsnws/event/1/query', {
        format: 'geojson',
        starttime: start,
        orderby: 'time',
        limit: 16,
        ...(p ? { latitude: p.lat, longitude: p.lon, maxradiuskm: 400 } : { minmagnitude: 4 }),
      }),
      d = await get(u, s);
    return result(
      (d.features || []).map((v) =>
        row(
          v.properties.title,
          v.properties.url,
          L('العمق', 'Depth') + ': ' + v.geometry.coordinates[2] + ' km',
          new Date(v.properties.time).toISOString(),
          true,
        ),
      ),
      null,
      p
        ? L('خلال ٧ أيام · في نطاق ٤٠٠ كم', 'Last 7 days · within 400 km')
        : L('عالمي · خلال ٧ أيام · M4+', 'Worldwide · last 7 days · M4+'),
    );
  });
  reg('eonet', 'NASA EONET', async (q, s) => {
    const u = url('https://eonet.gsfc.nasa.gov/api/v3/events', {
        status: 'open',
        limit: 18,
        category: /حريق|حرائق|wildfire/i.test(q)
          ? 'wildfires'
          : /بركان|براكين|volcan/i.test(q)
            ? 'volcanoes'
            : undefined,
      }),
      d = await get(u, s);
    return result(
      (d.events || []).map((v) =>
        row(
          v.title,
          v.sources?.[0]?.url || v.link,
          v.categories?.map((x) => x.title).join(' · '),
          v.geometry?.at(-1)?.date,
          true,
        ),
      ),
      null,
      L('ظواهر بيئية مفتوحة حول العالم', 'Open environmental events worldwide'),
    );
  });

  const units = {
    USD: 'usd|dollars?|us dollar|دولار(?:ات)?|الدولار|امريكي',
    EGP: 'egp|egyptian pounds?|جني[هة](?:ات)?|الجني[هة]|مصري',
    EUR: 'eur|euros?|يورو|اليورو',
    SAR: 'sar|saudi riyals?|(?:ال)?ريال (?:ال)?سعودي|ريال(?:ات)?|الريال',
    AED: 'aed|dirhams?|درهم|دراهم|الدرهم',
    GBP: 'gbp|british pounds?|pounds? sterling|sterling|(?:ال)?جني[هة] (?:ال)?استرليني|استرليني',
    KWD: 'kwd|kuwaiti dinars?|دينار كويتي',
    JOD: 'jod|jordanian dinars?|دينار اردني',
    JPY: 'jpy|yen|ين ياباني',
    CAD: 'cad|canadian dollars?|(?:ال)?دولار (?:ال)?كندي',
    AUD: 'aud|australian dollars?|(?:ال)?دولار (?:ال)?استرالي',
    CHF: 'chf|swiss franc|فرنك سويسري',
    CNY: 'cny|yuan|يوان',
    TRY: 'try|turkish lira|ليره تركيه|ليرة تركية',
    QAR: 'qar|qatari riyals?|(?:ال)?ريال (?:ال)?قطري',
    MAD: 'mad|moroccan dirham|درهم مغربي',
    INR: 'inr|rupee|روبيه',
    BHD: 'bhd|bahraini dinar|دينار بحريني',
    OMR: 'omr|omani rial|ريال عماني',
  };
  function currencies(q) {
    const n =
        ' ' +
        digits(q)
          .toLowerCase()
          .replace(/[أإ]/g, 'ا')
          .replace(/(?:بال|لل)(?=دولار|جنيه|يورو|ريال|درهم|دينار)/g, 'ال') +
        ' ',
      all = [];
    for (const [id, pat] of Object.entries(units)) {
      const rx = new RegExp('(?:^|[^\\p{L}])(' + pat + ')(?=$|[^\\p{L}])', 'giu');
      for (const m of n.matchAll(rx))
        all.push({ id, idx: m.index + m[0].indexOf(m[1]), len: m[1].length });
    }
    all.sort((a, b) => a.idx - b.idx || b.len - a.len);
    const keep = [];
    let end = -1;
    for (const x of all)
      if (x.idx >= end) {
        end = x.idx + x.len;
        if (!keep.includes(x.id)) keep.push(x.id);
      }
    return keep;
  }
  function fxArgs(q) {
    const raw = digits(q)
        .replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, '')
        .replace(/\b20\d{2}-\d\d-\d\d\b/g, ' '),
      c = currencies(raw);
    let base = c[0] || 'USD',
      amount = 1;
    for (const m of raw.matchAll(/(?:^|[^\p{L}\d])(-?\d+(?:\.\d+)?)/gu)) {
      const before = raw.slice(0, m.index).trim().split(/\s+/).slice(-3).join(' '),
        after = raw.slice(m.index + m[0].length).trim(),
        leading = after.split(/\s+/).slice(0, 3).join(' '),
        next = currencies(leading)[0],
        prev = currencies(before).at(-1);
      if (/\b20\d{2}\b/.test(m[1]) && !next && !prev) continue;
      if (next && !/^(?:إلى|الى|مقابل|to|in|of)\s+/i.test(leading)) {
        base = next;
        amount = +m[1];
        break;
      }
      if (prev || c.length) {
        if (prev) base = prev;
        amount = +m[1];
        break;
      }
    }
    const local =
        (namedMarket(q) ||
          marketList.find((a) => a[0] === String(pref?.cc || '').toUpperCase()))?.[1] || 'EGP',
      quote =
        c.find((v) => v !== base) || (local !== base ? local : base === 'USD' ? 'EUR' : 'USD');
    return { base, quote, amount };
  }
  const fxCalls = {
    frankfurter: [
      'Frankfurter',
      async (b, k, s) => {
        const u = 'https://api.frankfurter.dev/v2/rate/' + b + '/' + k,
          z = await get(u, s, { ms: 5000 });
        if (
          z.base?.toUpperCase() !== b ||
          z.quote?.toUpperCase() !== k ||
          !finite(z.rate) ||
          z.rate <= 0
        )
          throw Error('rate');
        return { rate: +z.rate, time: z.date, link: u };
      },
    ],
    erapi: [
      'ExchangeRate-API',
      async (b, k, s) => {
        const u = 'https://open.er-api.com/v6/latest/' + b,
          z = await get(u, s, { ms: 4500 });
        if (z.result !== 'success' || !(z.rates?.[k] > 0)) throw Error('rate');
        return { rate: z.rates[k], time: z.time_last_update_utc, link: u };
      },
    ],
    currency: [
      'Fawaz Currency',
      async (b, k, s) => {
        const a = b.toLowerCase(),
          u =
            'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/' +
            a +
            '.json',
          z = await get(u, s, { ms: 4500 });
        if (!(z[a]?.[k.toLowerCase()] > 0)) throw Error('rate');
        return { rate: z[a][k.toLowerCase()], time: z.date, link: u };
      },
    ],
  };
  async function rate(b, k, s, order = Object.keys(fxCalls)) {
    for (const id of order) {
      if (s?.aborted) throw Error('abort');
      try {
        return { ...(await fxCalls[id][1](b, k, s)), brand: fxCalls[id][0] };
      } catch {}
    }
    throw Error('rate');
  }
  for (const [id, [brand]] of Object.entries(fxCalls))
    reg(id, brand, async (q, s, o = {}) => {
      const { base, quote, amount } = o.fx || fxArgs(q),
        z = await rate(base, quote, s, id === 'frankfurter' ? Object.keys(fxCalls) : [id]),
        b = {
          type: 'finance',
          kind: 'fx',
          title: L('تحويل العملات', 'Currency conversion'),
          value: amount * z.rate,
          unit: quote,
          base,
          quote,
          amount,
          rate: z.rate,
          brand: z.brand,
          time: z.time,
          link: z.link,
          items: [
            ['1 ' + base, fmt(z.rate, 5), quote],
            ['1 ' + quote, fmt(1 / z.rate, 5), base],
          ],
        };
      return result(
        [
          row(
            amount + ' ' + base + ' → ' + quote,
            z.link,
            fmt(b.value, 5) + ' ' + quote + ' · 1 ' + base + ' = ' + fmt(z.rate, 6) + ' ' + quote,
            z.time,
            true,
          ),
        ],
        b,
      );
    });
  reg('historyfx', 'Frankfurter · History', async (q, s, o = {}) => {
    const { base, quote } = o.fx || fxArgs(q),
      u = url('https://api.frankfurter.dev/v2/rates', {
        base,
        quotes: quote,
        from: new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10),
      }),
      d = await get(u, s);
    const a = (Array.isArray(d) ? d : [])
      .filter((v) => String(v.quote).toUpperCase() === quote && v.rate > 0)
      .sort((a, b) => a.date.localeCompare(b.date));
    return result(
      a
        .slice(-10)
        .reverse()
        .map((v) =>
          row(
            base + ' / ' + quote + ' · ' + v.date,
            u + '#' + v.date,
            fmt(v.rate, 6) + ' ' + quote,
            v.date,
            true,
          ),
        ),
      a.length >= 2
        ? {
            type: 'trend',
            label: base + ' / ' + quote,
            points: a.slice(-12).map((v) => ({ name: v.date, value: v.rate })),
            brand: 'Frankfurter',
          }
        : null,
    );
  });
  reg('metal', 'Gold-API', async (q, s) => {
    if (/نحاس|copper/i.test(q))
      return result(
        [],
        null,
        L(
          'لا يتوفر سعر نحاس بوحدة مؤكدة في هذا المصدر.',
          'No verified copper quote and unit from this source.',
        ),
      );
    const n = norm(q),
      symbol = /فضه|silver|xag/.test(n)
        ? 'XAG'
        : /بلاتين|platinum|xpt/.test(n)
          ? 'XPT'
          : /بلاديوم|palladium|xpd/.test(n)
            ? 'XPD'
            : /نحاس|copper/.test(n)
              ? 'HG'
              : 'XAU',
      u = 'https://api.gold-api.com/price/' + symbol,
      z = await get(u, s, { ttl: 65000 });
    if (!(z.price > 0) || z.symbol !== symbol) throw Error('metal');
    const cu = currencies(q)[0] || market(q)[1],
      original = z.currency || 'USD',
      fx = cu !== original ? await rate(original, cu, s) : null,
      ref = z.price * (fx?.rate || 1),
      karat = +(
        digits(q)
          .match(/(?:عيار\s*|karat\s*)(24|22|21|18|14|12|10|9)|\b(24|22|21|18|14|12|10|9)\s*k\b/i)
          ?.slice(1)
          .find(Boolean) || 24
      ),
      gram = symbol === 'XAU' && /جرام|غرام|عيار|gram|karat|\d\s*k\b/i.test(digits(q)),
      value = gram ? (ref / 31.1034768) * (karat / 24) : ref,
      unit =
        cu +
        (gram
          ? L(' / غرام', ' / g')
          : symbol === 'HG'
            ? L(' / وحدة التسعير', ' / quoted unit')
            : L(' / أونصة تروي', ' / troy oz')),
      b = {
        type: 'finance',
        kind: 'metal',
        rawPrice: z.price,
        refPrice: ref,
        title: gram
          ? L('ذهب عيار ', 'Gold · ') + karat + L('', 'K')
          : L('السعر العالمي', 'Global spot price') + ' · ' + symbol,
        value,
        unit,
        time: z.updatedAt || '',
        brand: 'Gold-API' + (fx ? ' + ' + fx.brand : ''),
        link: u,
        note: L(
          'سعر مرجعي عالمي، لا يشمل المصنعية أو الضرائب.',
          'Indicative global price, excluding local premiums and taxes.',
        ),
        items: [
          [symbol, fmt(z.price, 3), original],
          ...(fx ? [[original + ' / ' + cu, fmt(fx.rate, 5), fx.time]] : []),
        ],
      };
    return result([row(b.title, u, fmt(value, 3) + ' ' + unit + ' · ' + b.note, b.time, true)], b);
  });
  const assetFor = (q) =>
    /eth|اثريوم|ايثريوم|اثيريوم|ايثيريوم/.test(norm(q))
      ? 'ETH'
      : /solana|سولانا|\bsol\b/.test(norm(q))
        ? 'SOL'
        : /doge|دوج/.test(norm(q))
          ? 'DOGE'
          : /litecoin|لايتكوين/.test(norm(q))
            ? 'LTC'
            : 'BTC';
  for (const [id, brand] of [
    ['coinbase', 'Coinbase'],
    ['kraken', 'Kraken'],
  ])
    reg(id, brand, async (q, s) => {
      const a = assetFor(q),
        k = currencies(q)[0] || 'USD';
      let v,
        link,
        at,
        extra = [],
        used = brand;
      if (id === 'coinbase') {
        link = 'https://api.coinbase.com/v2/prices/' + a + '-' + k + '/spot';
        const z = await get(link, s, { ttl: 45000 });
        at = observedAt(z);
        v = Number(z.data?.amount);
        if (z.data?.currency !== k) throw Error('quote');
      } else {
        link = url('https://api.kraken.com/0/public/Ticker', {
          pair: (a === 'BTC' ? 'XBT' : a) + 'USD',
        });
        const z = await get(link, s, { ttl: 45000 }),
          ticker = Object.values(z.result || {})[0],
          raw = ticker?.c?.[0];
        at = observedAt(z);
        v = Number(raw);
        if (ticker?.o > 0)
          extra = [
            [
              L('من افتتاح اليوم (UTC)', 'Since daily open (UTC)'),
              fmt(100 * (v / ticker.o - 1), 3),
              '%',
            ],
            [L('أعلى 24 ساعة', '24 h high'), fmt(ticker.h?.[1], 3), 'USD'],
            [L('أدنى 24 ساعة', '24 h low'), fmt(ticker.l?.[1], 3), 'USD'],
          ];
        if (k !== 'USD') {
          const fx = await rate('USD', k, s);
          v *= fx.rate;
          used += ' + ' + fx.brand;
        }
      }
      if (!(v > 0)) throw Error('spot');
      const stamp = L('وقت الجلب: ', 'Retrieved: ') + at,
        b = {
          type: 'finance',
          kind: 'crypto',
          title: a + ' / ' + k,
          value: v,
          unit: k,
          time: stamp,
          brand: used,
          link,
          items: [['1 ' + a, fmt(v, 5), k], ...extra],
        };
      return result([row(b.title, link, '1 ' + a + ' = ' + fmt(v, 6) + ' ' + k, stamp, true)], b);
    });
  reg('metalunits', 'Gold-API · Reference units', async (q, s) => {
    const m = await tools.metal.fn(q, s),
      b = m.box;
    if (!b) return m;
    const symbol = b.items?.[0]?.[0],
      usd = Number(b.rawPrice || 0);
    if (!usd) return result([]);
    const cu = b.unit.split(' ')[0],
      price = b.refPrice,
      unit = cu + ' / g',
      list =
        symbol === 'XAU'
          ? [24, 22, 21, 18, 14].map((k) => [
              L('ذهب عيار ', 'Gold · ') + k + L('', 'K'),
              ((price / 31.1034768) * k) / 24,
              unit,
              'karat-' + k,
            ])
          : [[L('الغرام', 'Gram'), price / 31.1034768, unit, 'gram']];
    list.push(
      [L('الأونصة التروي', 'Troy ounce'), price, cu + ' / oz t', 'ounce'],
      [L('الكيلوغرام النقي', 'Pure kilogram'), (price / 31.1034768) * 1000, cu + ' / kg', 'kg'],
    );
    return result(
      list.map(([name, v, u, key]) =>
        row(name, b.link + '#' + key, fmt(v, 4) + ' ' + u + ' · ' + b.note, b.time, true),
      ),
      null,
      L(
        'قيم محسوبة من السعر العالمي، وليست عروض متاجر.',
        'Converted global reference values, not retail quotes.',
      ),
    );
  });
  reg('fxbasket', 'ExchangeRate-API · Cross rates', async (q, s, o = {}) => {
    const { base, quote } = o.fx || fxArgs(q),
      u = 'https://open.er-api.com/v6/latest/' + base,
      d = await get(u, s);
    if (d.result !== 'success') throw Error('rates');
    const ids = [
      ...new Set([quote, 'USD', 'EUR', 'EGP', 'SAR', 'AED', 'GBP', 'JPY', 'KWD', 'CHF']),
    ].filter((k) => k !== base && d.rates?.[k] > 0);
    return result(
      ids.map((k) =>
        row(
          base + ' → ' + k,
          u + '#' + k,
          '1 ' + base + ' = ' + fmt(d.rates[k], 5) + ' ' + k,
          d.time_last_update_utc,
          true,
        ),
      ),
    );
  });
  reg('cryptohistory', 'Kraken · OHLC', async (q, s) => {
    const a = assetFor(q);
    if (!a) return result([]);
    const u = url('https://api.kraken.com/0/public/OHLC', {
        pair: (a === 'BTC' ? 'XBT' : a) + 'USD',
        interval: 1440,
        since: Math.floor(Date.now() / 1000) - 15 * 86400,
      }),
      d = await get(u, s, { ttl: 600000 });
    if (d.error?.length) throw Error('ohlc');
    const key = Object.keys(d.result || {}).find((k) => k !== 'last'),
      rows = (d.result?.[key] || [])
        .slice(0, -1)
        .slice(-14)
        .map((v) => ({
          name: dateOnly(new Date(v[0] * 1000).toISOString()),
          value: +v[4],
          hi: +v[2],
          lo: +v[3],
        }));
    return result(
      rows
        .slice()
        .reverse()
        .map((v) =>
          row(
            a + ' / USD · ' + v.name,
            u + '#' + v.name,
            L('إغلاق', 'Close') +
              ': ' +
              fmt(v.value, 4) +
              ' USD · ' +
              L('نطاق اليوم', 'Daily range') +
              ': ' +
              fmt(v.lo, 4) +
              '–' +
              fmt(v.hi, 4) +
              ' USD',
            v.name + ' UTC',
            true,
          ),
        ),
      rows.length >= 2
        ? { type: 'trend', points: rows, label: a + ' / USD', brand: 'Kraken' }
        : null,
    );
  });

  function qword(q) {
    return subject(digits(q))
      .replace(
        /(?:ابحث|بحث|عن|كلمة|لفظ|آيات|ايات|آية|اية|سورة|في القرآن الكريم|في القران الكريم|في القرآن|في القران|القرآن الكريم|القران الكريم|من القرآن|من القران|القرآن|القران|\bquran\b|\bverse[s]?\b|\bsearch\b|\babout\b|\bword\b|\bsurah\b)/giu,
        ' ',
      )
      .replace(/[«»"“”؟?]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const sLink = (a, b) => 'https://quran.com/' + a + '/' + b;
  async function surahRef(q, s) {
    const t = digits(q),
      n = norm(t);
    if (/ايه الكرسي|ayat al kursi/.test(n)) return [2, 255];
    let a = t.match(/(?:^|[^\d])(\d{1,3})\s*[:：]\s*(\d{1,3})(?:$|[^\d])/);
    if (a) return [+a[1], +a[2]];
    if (!/(?:سوره|\bsurah\b|\bchapter\b)/.test(n)) return null;
    const num = n.match(/(?:سوره|surah|chapter)\s+(\d{1,3})/),
      v = n.match(/(?:ايه|الايه|verse|ayah)\s+(\d{1,3})/);
    if (num) return [+num[1], v ? +v[1] : null];
    const names = await get('https://api.alquran.cloud/v1/surah', s, { ttl: 86400000, ms: 4700 });
    const found = (names.data || []).find((z) =>
      [z.name, z.englishName, z.englishNameTranslation].filter(Boolean).some((name) => {
        const x = norm(name).replace(/^سوره\s+/, '');
        return (' ' + n + ' ').includes(' ' + x + ' ');
      }),
    );
    return found ? [found.number, v ? +v[1] : null] : null;
  }
  reg('quran', 'AlQuran Cloud', async (q, s) => {
    const t = qword(q),
      ref = await surahRef(q, s);
    if (!t && !ref)
      return result(
        [],
        null,
        L('أدخل لفظًا أو رقم سورة وآية (٢:٢٥٥).', 'Enter a word or a reference (2:255).'),
      );
    const api = 'https://api.alquran.cloud/v1/',
      d = await get(
        ref
          ? ref[1]
            ? api + 'ayah/' + ref[0] + ':' + ref[1] + '/quran-uthmani'
            : api + 'surah/' + ref[0] + '/quran-uthmani'
          : api + 'search/' + enc(t) + '/all/' + (isAr(t) ? 'ar.muyassar' : 'en.asad'),
        s,
      );
    if (d.code !== 200) return result([]);
    const a = ref
      ? ref[1]
        ? [d.data]
        : (d.data.ayahs || []).map((v) => ({ ...v, surah: d.data }))
      : d.data?.matches || [];
    return result(
      a
        .slice(0, 50)
        .map((v) =>
          row(
            v.surah.name +
              ' · ' +
              v.surah.number +
              ':' +
              v.numberInSurah +
              (ref
                ? ''
                : ' · ' + (v.edition?.name || L('ترجمة / تفسير', 'Translation / commentary'))),
            sLink(v.surah.number, v.numberInSurah),
            v.text,
            '',
            true,
          ),
        ),
      null,
      ref
        ? L('النص العثماني', 'Uthmani text')
        : L(
            'مطابقات في التفسير أو الترجمة، لا في نص الآية الأصلي.',
            'Matches in the commentary or translation, not the original Arabic verse text.',
          ),
    );
  });
  reg('fawazquran', 'Fawaz Quran · Arabic', async (q, s) => {
    const t = norm(qword(q)),
      ref = await surahRef(q, s);
    if (!t && !ref) return result([]);
    const root = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quransimple',
      d = await get(root + (ref ? '/' + ref[0] + (ref[1] ? '/' + ref[1] : '') : '') + '.json', s, {
        ttl: 86400000,
        ms: 10500,
      });
    const a = Array.isArray(d.chapter) ? d.chapter : d.chapter && d.verse ? [d] : d.quran || [];
    return result(
      a
        .filter((x) => ref || norm(x.text).includes(t))
        .slice(0, 50)
        .map((x) =>
          row(
            L('القرآن الكريم', 'Quran') + ' · ' + x.chapter + ':' + x.verse,
            sLink(x.chapter, x.verse),
            x.text,
            '',
            true,
          ),
        ),
    );
  });
  reg('hadith', 'Fawaz Hadith', async (q, s) => {
    const m = norm(q),
      en = !isAr(q),
      bk = /بخاري|bukhari/.test(m)
        ? 'bukhari'
        : /مسلم|muslim/.test(m)
          ? 'muslim'
          : /داود|dawud/.test(m)
            ? 'abudawud'
            : /ترمذي|tirmidhi/.test(m)
              ? 'tirmidhi'
              : 'nawawi',
      slug = (en ? 'eng' : 'ara') + '-' + bk,
      root = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/' + slug,
      n =
        digits(q).match(/(?:رقم|number|hadith|حديث)\s*[#:]?\s*(\d{1,6})/i)?.[1] ||
        digits(q).match(/\s(\d{1,6})\s*$/)?.[1];
    const rest = norm(q)
      .replace(
        /(?:الاربعين النوويه|حديث شريف|الحديث الشريف|حديث نبوي|حديث|احاديث|صحيح|البخاري|بخاري|مسلم|ابو داود|ابي داود|الترمذي|النووي|عن|hadith|sahih|bukhari|muslim|nawawi|search|about)/g,
        ' ',
      )
      .replace(/\s+/g, ' ')
      .trim();
    const d = await get(root + (n ? '/' + n : '') + '.json', s, {
      ttl: 1800000,
      ms: 12500,
      cache: bk === 'nawawi' || !!n,
    });
    const base = d.metadata?.name || bk;
    return result(
      (d.hadiths || [])
        .filter((v) => n || !rest || norm(v.text).includes(rest))
        .slice(0, 18)
        .map((v) =>
          row(
            base + ' · ' + v.hadithnumber,
            root + '/' + v.hadithnumber + '.json',
            v.text,
            '',
            true,
          ),
        ),
      null,
      base,
    );
  });
  reg('countries', 'countries.dev', async (q, s) => {
    const c = countryFor(q),
      t =
        c?.[0] ||
        subject(q)
          .replace(/(?:معلومات عن|دولة|عاصمة|country of|capital of)\s*/gi, '')
          .trim(),
      u = 'https://countries.dev/name/' + enc(t),
      d = await get(u, s);
    const a = Array.isArray(d) ? d : Array.isArray(d.data) ? d.data : [d.data || d];
    return result(
      a.flatMap((v) => {
        const name = v.name?.common || v.commonName || (typeof v.name === 'string' ? v.name : null);
        if (!name) return [];
        const cap = Array.isArray(v.capital) ? v.capital.join(', ') : v.capital;
        return [
          row(
            name,
            u,
            [
              cap && L('العاصمة: ', 'Capital: ') + cap,
              v.region,
              Array.isArray(v.languages)
                ? v.languages
                    .map((x) => (typeof x === 'string' ? x : x.name || x.nativeName))
                    .filter(Boolean)
                    .join(', ')
                : typeof v.languages === 'object'
                  ? Object.values(v.languages || {})
                      .filter((x) => typeof x === 'string')
                      .join(', ')
                  : v.languages,
              Array.isArray(v.currencies)
                ? v.currencies
                    .map((x) => (typeof x === 'string' ? x : x.code || x.name))
                    .filter(Boolean)
                    .join(', ')
                : typeof v.currencies === 'object'
                  ? Object.keys(v.currencies).join(', ')
                  : '',
            ]
              .filter(Boolean)
              .join(' · '),
            '',
            true,
          ),
        ];
      }),
    );
  });
  reg('photon', 'Photon · OpenStreetMap', async (q, s) => {
    const t = subject(q).replace(/^(?:عنوان|address of|where is|اين تقع|أين تقع)\s+/i, ''),
      d = await get(
        url('https://photon.komoot.io/api/', { q: t, lat: pref?.lat, lon: pref?.lon, limit: 10 }),
        s,
      );
    return result(
      (d.features || []).map((v) => {
        const [lon, lat] = v.geometry.coordinates,
          p = v.properties;
        return row(
          p.name || p.street,
          'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lon,
          [p.street, p.city, p.state, p.country].filter(Boolean).join(' · '),
          '',
          true,
        );
      }),
    );
  });
  for (const [id, brand] of [
    ['osrm', 'OSRM · OpenStreetMap'],
    ['valhalla', 'Valhalla · OpenStreetMap'],
  ])
    reg(id, brand, async (q, s) => {
      const m = q.match(
        /(?:\bfrom\s+|\bbetween\s+|من\s+|بين\s+)(.+?)\s+(?:إلى|الى|إلي|الي|و(?:بين)?|to|and)\s*(.+)/iu,
      );
      if (!m)
        return result(
          [],
          null,
          L('مثال: مسار من القاهرة إلى الجيزة.', 'Example: route from Cairo to Giza.'),
        );
      const [a, b] = await Promise.all(
        m.slice(1, 3).map((t) => findPlaces(t.replace(/[؟?]/g, '').trim(), s).then((r) => r[0])),
      );
      if (!a || !b) return result([]);
      let km, min, u;
      if (id === 'osrm') {
        u = url(
          'https://router.project-osrm.org/route/v1/driving/' +
            a.lon +
            ',' +
            a.lat +
            ';' +
            b.lon +
            ',' +
            b.lat,
          { overview: 'false', steps: 'false' },
        );
        const d = await get(u, s);
        if (!d.routes?.[0]) return result([]);
        km = d.routes[0].distance / 1000;
        min = d.routes[0].duration / 60;
      } else {
        u = url('https://valhalla1.openstreetmap.de/route', {
          json: JSON.stringify({
            locations: [a, b].map((p) => ({ lat: p.lat, lon: p.lon })),
            costing: 'auto',
            units: 'kilometers',
          }),
        });
        const d = await get(u, s);
        if (!d.trip?.summary) return result([]);
        km = d.trip.summary.length;
        min = d.trip.summary.time / 60;
      }
      const link =
          'https://www.openstreetmap.org/directions?route=' +
          enc(a.lat + ',' + a.lon + ';' + b.lat + ',' + b.lon),
        box = {
          type: 'metric',
          tone: 'aqua',
          title: a.name + ' → ' + b.name,
          value: fmt(km),
          unit: L('كم', 'km'),
          brand,
          items: [[L('زمن قيادة تقديري', 'Estimated drive'), fmt(min, 0), L('دقيقة', 'min')]],
        };
      return result(
        [row(box.title, link, fmt(km) + ' km · ' + fmt(min, 0) + ' min', '', true)],
        box,
      );
    });
  function season(q) {
    return Number(digits(q).match(/\b(20\d{2})\b/)?.[1] || new Date().getFullYear());
  }
  reg('openliga', 'OpenLigaDB', async (q, s) => {
    const y =
        digits(q).match(/\b(20\d{2})\b/)?.[1] ||
        new Date().getFullYear() - (new Date().getMonth() < 6 ? 1 : 0),
      t = /ترتيب|جدول الدوري|standings|table/i.test(q),
      ger = /german|bundesliga|بوندس|الماني|ألماني/i.test(q);
    if (
      /الاهلي|الأهلي|الزمالك|الدوري المصري|برشلون|ريال مدريد|premier league|الدوري الانجليزي|الدوري الإنجليزي/i.test(
        q,
      ) &&
      !ger
    )
      return result(
        [],
        null,
        L(
          'هذه المسابقة غير مغطاة في مصدر الدوري الألماني.',
          'This competition is not covered by the Bundesliga source.',
        ),
      );
    const u = 'https://api.openligadb.de/' + (t ? 'getbltable' : 'getmatchdata') + '/bl1/' + y,
      d = await get(u, s);
    if (!Array.isArray(d)) return result([]);
    let a;
    if (t)
      a = d.map((v, i) =>
        row(
          i + 1 + '. ' + v.teamName,
          u + '#team-' + v.teamInfoId,
          L('النقاط', 'Points') + ': ' + v.points + ' · ' + L('لعب', 'Played') + ' ' + v.matches,
          String(y),
          true,
        ),
      );
    else {
      const name = norm(q).match(/bayern|dortmund|leipzig|leverkusen|frankfurt/i)?.[0],
        arTeam = /بايرن/.test(q) ? 'bayern' : /دورتموند/.test(q) ? 'dortmund' : '';
      const data = d.filter(
        (v) =>
          (!name && !arTeam) ||
          norm(v.team1.teamName + ' ' + v.team2.teamName).includes(name || arTeam),
      );
      a = data
        .sort(
          (x, y) =>
            Math.abs(Date.parse(x.matchDateTimeUTC) - Date.now()) -
            Math.abs(Date.parse(y.matchDateTimeUTC) - Date.now()),
        )
        .slice(0, 16)
        .map((v) => {
          const r = v.matchResults?.find((x) => x.resultTypeID === 2);
          return row(
            v.team1.teamName + ' — ' + v.team2.teamName,
            'https://www.openligadb.de/match/' + v.matchID,
            r
              ? r.pointsTeam1 + ' – ' + r.pointsTeam2
              : L('لا توجد نتيجة نهائية منشورة', 'No final score published'),
            v.matchDateTimeUTC,
            true,
          );
        });
    }
    return result(a, null, 'Bundesliga · ' + y + '/' + (+y + 1));
  });
  reg('mlb', 'MLB Stats', async (q, s) => {
    const teams = /فرق|teams/i.test(q),
      u = url(
        'https://statsapi.mlb.com/api/v1/' + (teams ? 'teams' : 'schedule'),
        teams
          ? { sportId: 1 }
          : {
              sportId: 1,
              date: digits(q).match(/\d{4}-\d{2}-\d{2}/)?.[0] || dateOnly(new Date().toISOString()),
            },
      ),
      d = await get(u, s);
    return result(
      teams
        ? (d.teams || []).map((v) =>
            row(
              v.name,
              'https://www.mlb.com/team/' + v.id,
              [v.locationName, v.venue?.name].filter(Boolean).join(' · '),
              '',
              true,
            ),
          )
        : (d.dates || [])
            .flatMap((z) => z.games || [])
            .map((v) =>
              row(
                v.teams.away.team.name + ' — ' + v.teams.home.team.name,
                'https://www.mlb.com/gameday/' + v.gamePk,
                [
                  v.status?.detailedState,
                  finite(v.teams.away.score) ? v.teams.away.score + ' – ' + v.teams.home.score : '',
                  v.venue?.name,
                ]
                  .filter(Boolean)
                  .join(' · '),
                v.gameDate,
                true,
              ),
            ),
    );
  });
  reg('openf1', 'Jolpica F1 Standings', async (q, s) => {
    const d = (
      await get('https://api.jolpi.ca/ergast/f1/current/driverStandings.json', s, { ms: 6000 })
    )?.MRData?.StandingsTable?.StandingsLists?.[0];
    const list = d?.DriverStandings || [];
    return result(
      list
        .slice(0, 8)
        .map((x) =>
          row(
            `#${x.position} ${x.Driver?.givenName || ''} ${x.Driver?.familyName || ''}`,
            x.Driver?.url || 'https://www.formula1.com/',
            `${x.Constructors?.[0]?.name || ''} · ${x.points} pts · ${x.wins} wins`,
            d?.season || '',
            true,
          ),
        ),
    );
  });
  reg('jolpica', 'Jolpica F1', async (q, s) => {
    const y = digits(q).match(/\b20\d{2}\b/)?.[0] || 'current',
      u = 'https://api.jolpi.ca/ergast/f1/' + y + '/last/results.json',
      d = await get(u, s);
    return result(
      (d.MRData?.RaceTable?.Races || []).flatMap((v) =>
        v.Results.map((z) =>
          row(
            z.position + '. ' + z.Driver.givenName + ' ' + z.Driver.familyName,
            z.Driver.url || u,
            [v.raceName, z.Constructor.name, z.status, z.points + ' points'].join(' · '),
            v.date,
            true,
          ),
        ),
      ),
    );
  });
  reg('espn', 'ESPN · NFL', async (q, s) => {
    const u = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard',
      d = await get(u, s);
    return result(
      (d.events || []).map((v) =>
        row(
          v.name,
          v.links?.[0]?.href || u + '#' + v.id,
          [
            v.status?.type?.detail,
            ...(v.competitions?.[0]?.competitors || []).map(
              (x) => x.team.abbreviation + ': ' + x.score,
            ),
          ].join(' · '),
          v.date,
          true,
        ),
      ),
    );
  });

  const searchHost = 'https://gentle-night-26b5.yhdtjkehcgns.workers.dev/';
  reg('web', 'Bing', async (q, s) => {
    const u = searchHost + q.split('///').map(enc).join('///'),
      d = await get(u, s, { ms: 17000 });
    if (d?.success === false) throw Error('search');
    const all = d.resultsByQuery ? Object.values(d.resultsByQuery) : [d];
    if (!all.some((x) => x?.success !== false && Array.isArray(x.bingResults)))
      throw Error('search');
    return result(
      all.flatMap((x) =>
        (x?.bingResults || []).map((v) => row(v.title, CoreAI.publicLink(v.url), v.snippet)),
      ),
    );
  });
  /* REGIONAL EVIDENCE. One requested market, one unit, attributed quote and observation time.
   Retail offers, converted spot, public benchmarks and historical archives are not interchangeable. */
  const marketList = [
    ['EG', 'EGP', 'مصر', 'Egypt', 'مصري|مصريه|المصرى'],
    ['SA', 'SAR', 'السعودية', 'Saudi Arabia', 'السعوديه|سعودي|السعودى|saudi|ksa'],
    ['AE', 'AED', 'الإمارات', 'United Arab Emirates', 'اماراتي|uae|emirates'],
    ['QA', 'QAR', 'قطر', 'Qatar', 'قطري'],
    ['KW', 'KWD', 'الكويت', 'Kuwait', 'كويتي'],
    ['BH', 'BHD', 'البحرين', 'Bahrain', 'بحريني'],
    ['OM', 'OMR', 'عُمان', 'Oman', 'سلطنه عمان|عماني'],
    ['JO', 'JOD', 'الأردن', 'Jordan', 'اردني|عمّان الأردن'],
    ['IQ', 'IQD', 'العراق', 'Iraq', 'عراقي'],
    ['MA', 'MAD', 'المغرب', 'Morocco', 'مغربي'],
    ['DZ', 'DZD', 'الجزائر', 'Algeria', 'جزائري'],
    ['TN', 'TND', 'تونس', 'Tunisia', 'تونسي'],
    ['LB', 'LBP', 'لبنان', 'Lebanon', 'لبناني'],
    ['LY', 'LYD', 'ليبيا', 'Libya', 'ليبي'],
    ['SD', 'SDG', 'السودان', 'Sudan', 'سوداني'],
    ['PS', 'ILS', 'فلسطين', 'Palestine', 'فلسطيني'],
    ['US', 'USD', 'الولايات المتحدة', 'United States', 'امريكا|امريكي|usa'],
    ['GB', 'GBP', 'المملكة المتحدة', 'United Kingdom', 'انجلترا|بريطانيا|uk'],
    ['DE', 'EUR', 'ألمانيا', 'Germany', ''],
    ['FR', 'EUR', 'فرنسا', 'France', ''],
    ['IN', 'INR', 'الهند', 'India', ''],
  ];
  const globalMarket = ['', 'USD', 'السوق العالمي', 'Global market', ''];
  function namedMarket(q) {
    const n = ' ' + form(q) + ' ';
    return marketList.find((a) =>
      [a[2], a[3], ...a[4].split('|')].filter(Boolean).some((v) => n.includes(' ' + form(v) + ' ')),
    );
  }
  function market(q) {
    const explicit = namedMarket(q) || marketList.find((v) => v[0] === namedCity(q)?.cc);
    return (
      explicit ||
      (/ذهب|دهب|عيار|gold|xau|metal/i.test(q)
        ? marketList.find((v) => v[1] === currencies(q)[0])
        : null) ||
      marketList.find((v) => v[0] === String(pref?.cc || '').toUpperCase()) ||
      globalMarket
    );
  }
  function mName(m) {
    return L(m[2], m[3]);
  }
  function goldRequest(q) {
    return !/فضه|silver|xag|بلاتين|platinum|xpt|بلاديوم|palladium|xpd|نحاس|copper/.test(norm(q));
  }
  function arGold(q, m) {
    return goldRequest(q) && !/اوقيه|اونصه|اونسه|كيلو|troy|ounce|\boz\b|kilo|\bkg\b/i.test(norm(q));
  }
  const OZT = 31.1034768,
    pos = (x) => finite(x) && Number(x) > 0,
    iso = (d) => (typeof d === 'string' && Number.isFinite(Date.parse(d)) ? d : ''),
    oldPrice = (d) =>
      !iso(d) ||
      Date.parse(d) > Date.now() + 6 * 3600000 ||
      Date.now() - Date.parse(d) > 96 * 3600000,
    roundMoney = (x) => Math.round(x * 100) / 100,
    chosenK = (q, m) =>
      +(
        digits(q)
          .match(
            /(?:عيار\s*|karat\s*)(24|22|21|18|14|12|10|9)|\b(24|22|21|18|14|12|10|9)\s*(?:k\b|karat)/i,
          )
          ?.slice(1)
          .find(Boolean) || (m[0] === 'EG' ? 21 : 24)
      );
  const DFEED = 'https://getdaleelak.com/api/v1/feed.json',
    WFEED =
      'https://raw.githubusercontent.com/Moazahmed117823/gold_watcher/main/data/gold_prices.csv';
  async function dealerDaleel(m, k, s) {
    const doc = await get(DFEED, s, { ms: 4200, ttl: 150000 });
    if (m[0] !== 'EG' || !Array.isArray(doc.assets)) throw Error('market');
    const table = doc.assets
      .flatMap((v) => {
        const hit = v.id?.match(/^GOLD(24|22|21|18|14)K-EGP$/);
        if (!hit || v.unit !== 'EGP/g' || !iso(v.observedAt)) return [];
        const pay = v.directions?.buy?.best,
          receive = v.directions?.sell?.best;
        if (!pos(pay?.value) || !pos(receive?.value) || +receive.value > +pay.value) return [];
        const series = (v.series || [])
          .filter((a) => iso(a.date) && pos(a.sellLo) && a.date < v.asOf)
          .sort((a, b) => a.date.localeCompare(b.date));
        const prior = series.at(-1);
        return [
          {
            k: +hit[1],
            pay: +pay.value,
            receive: +receive.value,
            vendor: pay.sellerAr || pay.seller,
            backVendor: receive.sellerAr || receive.seller,
            time: v.observedAt,
            stale: !!v.freshness?.stale || oldPrice(v.observedAt),
            prior: prior?.date,
            delta: prior ? pay.value - prior.sellLo : null,
            points: [...series.slice(-13).map((v) => +v.sellLo), +pay.value],
          },
        ];
      })
      .sort((a, b) => b.k - a.k);
    if (!table.some((x) => x.k === k)) throw Error('karat');
    return {
      kind: 'dealer',
      table,
      brand: 'Daleelak · دليلك',
      link: 'https://getdaleelak.com/',
      m,
      k,
    };
  }
  async function dealerWatcher(m, k, s) {
    if (m[0] !== 'EG') throw Error('market');
    const text = await get(WFEED, s, { format: 'text', ms: 3600, ttl: 600000 }),
      lines = text.trim().split(/\r?\n/),
      keys = lines.shift().split(','),
      rows = lines
        .slice(-360)
        .map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v]))),
      a = rows.at(-1);
    if (a?.source !== 'gold-price-today.com' || !a.timestamp_utc) throw Error('not dealer');
    const time = a.timestamp_utc.replace(' ', 'T') + 'Z',
      day = a.timestamp_cairo.slice(0, 10);
    if (!iso(time) || oldPrice(time)) throw Error('not recent');
    const prior = rows
      .filter((v) => v.source === a.source && v.timestamp_cairo.slice(0, 10) < day)
      .at(-1);
    const table = [24, 21, 18, 14].flatMap((k) => {
      const f = 'gold_' + k + 'k_',
        pay = +a[f + 'sell'],
        receive = +a[f + 'buy'];
      if (!pos(pay) || !pos(receive) || receive > pay) return [];
      return [
        {
          k,
          pay,
          receive,
          time,
          stale: false,
          prior: prior?.timestamp_cairo.slice(0, 10),
          delta: pos(prior?.[f + 'sell']) ? pay - prior[f + 'sell'] : null,
        },
      ];
    });
    if (!table.some((v) => v.k === k)) throw Error('karat');
    return {
      kind: 'dealer',
      table,
      brand: 'Gold Price Today · Egypt Gold Watcher',
      link: 'https://github.com/Moazahmed117823/gold_watcher',
      m,
      k,
    };
  }
  /* A reference adapter must validate the actual currency returned, never just the one requested. */
  const gRef = {
    aly: [
      'AlyawmGold',
      async (m, s) => {
        const u = url('https://alyawmgold.com/api/v1/spot/latest', { country: m[0] || 'USD' }),
          d = await get(u, s, { ms: 3500, ttl: 95000 }),
          g = d.metals?.gold;
        if (
          d.priceType !== 'converted_spot_reference' ||
          d.country?.currency !== m[1] ||
          g?.currency !== m[1] ||
          !pos(g.units?.gram)
        )
          throw Error('schema');
        return {
          gram: +g.units.gram,
          time: g.quoteRecordedAtUtc,
          stale: g.isQuoteStale || d.country.isExchangeRateStale,
          delta:
            g.dailyChange?.isAvailable && finite(g.dailyChange.valuePerTroyOunce)
              ? g.dailyChange.valuePerTroyOunce / OZT
              : null,
          prior: g.dailyChange?.baselineRecordedAtUtc,
          link: safe(d.country.websiteUrl) || u,
        };
      },
    ],
    xaus: [
      'XAUS',
      async (m, s) => {
        const u = url('https://xaus.com/api/v1/spot', { currency: m[1], unit: 'gram' }),
          d = await get(u, s, { ms: 3500, ttl: 100000 });
        if (d.xau?.currency !== m[1] || d.xau?.unit !== 'gram' || !pos(d.xau.price))
          throw Error('schema');
        return {
          gram: d.xau.price,
          time: d.price_as_of || d.updated_at,
          stale: d.stale || d.fx_stale,
          link: u,
        };
      },
    ],
    pulse: [
      'DahabPulse',
      async (m, s) => {
        const u = 'https://dahabpulse.com/api/widget-prices',
          d = await get(u, s, { ms: 3300, ttl: 600000 });
        if (!pos(d.currencies?.[m[1]]) || !pos(d.perGramUsd?.['24k'])) throw Error('currency');
        return {
          gram: d.perGramUsd['24k'] * d.currencies[m[1]],
          time: d.updatedAt,
          link: 'https://dahabpulse.com/gold-data',
        };
      },
    ],
    fxr: [
      'FXRatesAPI · XAU',
      async (m, s) => {
        const u = url('https://api.fxratesapi.com/latest', { base: 'XAU', currencies: m[1] }),
          d = await get(u, s, { ms: 3600, ttl: 300000 });
        if (d.base !== 'XAU' || !d.success || !pos(d.rates?.[m[1]])) throw Error('currency');
        return { gram: d.rates[m[1]] / OZT, time: d.date, link: u };
      },
    ],
    fawaz: [
      'Fawaz Currency · XAU',
      async (m, s) => {
        const u =
            'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.json',
          d = await get(u, s, { ms: 3300, ttl: 3600000 }),
          v = d.xau?.[m[1].toLowerCase()];
        if (!pos(v)) throw Error('currency');
        return { gram: v / OZT, time: d.date, link: u };
      },
    ],
    gapi: [
      'Gold-API',
      async (m, s) => {
        const u = 'https://api.gold-api.com/price/XAU',
          d = await get(u, s, { ms: 3200, ttl: 120000 });
        if (d.symbol !== 'XAU' || (d.currency || 'USD') !== 'USD' || !pos(d.price))
          throw Error('symbol');
        const fx = m[1] === 'USD' ? null : await rate('USD', m[1], s);
        return {
          gram: (d.price / OZT) * (fx?.rate || 1),
          time: d.updatedAt,
          fx: fx ? fx.brand + ' · ' + fx.time : '',
          link: u,
        };
      },
    ],
  };
  async function reference(id, m, k, s) {
    const entry = gRef[id],
      z = await entry[1](m, s);
    if (!pos(z.gram) || !iso(z.time)) throw Error('no dated quote');
    return {
      kind: 'reference',
      brand: entry[0],
      link: z.link,
      m,
      k,
      fx: z.fx || '',
      table: [...new Set([24, 22, 21, 18, 14, k])]
        .sort((a, b) => b - a)
        .map((v) => ({
          k: v,
          pay: (z.gram * v) / 24,
          time: z.time,
          stale: !!z.stale || oldPrice(z.time),
          delta: finite(z.delta) ? (z.delta * v) / 24 : null,
          prior: z.prior,
        })),
    };
  }
  function goldResult(g) {
    const m = g.m,
      k = g.k,
      r = g.table.find((v) => v.k === k),
      dealer = g.kind === 'dealer',
      u = m[1] + L(' / غرام', ' / g'),
      dt = (x) =>
        String(x || '')
          .replace('T', ' ')
          .replace(/(\.\d+)?Z$/, ' UTC'),
      note = dealer
        ? L(
            'عروض استرشادية من السوق؛ أكّد المصنعية والدمغة والضريبة والسعر النهائي مع المحل.',
            'Indicative dealer offers. Confirm making charges, taxes, fees and the final shop quote.',
          )
        : L(
            'سعر عالمي محوّل بالعملة المعروضة، وليس عرض شراء أو بيع لدى الصاغة. لا يشمل المصنعية أو الضرائب.',
            'Converted global reference, not a local dealer bid or offer. Excludes premiums, fees and taxes.',
          );
    const rows = g.table.map((v) =>
      row(
        (dealer
          ? L('سعر محلي استرشادي', 'Indicative dealer quote')
          : L('سعر مرجعي عالمي', 'Global reference')) +
          ' · ' +
          mName(m) +
          ' · ' +
          L('عيار ' + v.k, v.k + 'K'),
        g.link.replace(/#.*$/, '') + '#core-karat-' + v.k,
        [
          (dealer ? L('تشتري من التاجر: ', 'Customer pays: ') : '') + fmt(v.pay, 2) + ' ' + u,
          v.vendor || '',
          dealer
            ? L('تبيع للتاجر: ', 'Customer receives: ') +
              fmt(v.receive, 2) +
              ' ' +
              u +
              ' ' +
              (v.backVendor || '')
            : '',
          finite(v.delta)
            ? L('التغيّر مقارنة بـ ', 'Change versus ') +
              String(v.prior || '').slice(0, 10) +
              ': ' +
              (v.delta >= 0 ? '+' : '') +
              fmt(v.delta, 2) +
              ' ' +
              u
            : '',
          v.stale ? L('قراءة قديمة', 'Delayed observation') : '',
          g.fx,
          note,
        ]
          .filter(Boolean)
          .join(' · '),
        v.time,
        true,
      ),
    );
    rows.sort((a, b) => Number(b.url.endsWith('-' + k)) - Number(a.url.endsWith('-' + k)));
    const box = { type: 'gold10', ...g, unit: u, active: r, note, value: r.pay, time: r.time };
    return result(rows, box);
  }
  for (const [k, v] of Object.entries(gRef))
    reg('g_' + k, v[0], async (q, s) => {
      const m = market(q);
      return goldResult(await reference(k, m, chosenK(q, m), s));
    });
  reg('goldref', 'Converted gold reference', async (q, s) => {
    const m = market(q),
      k = chosenK(q, m);
    for (const id of ['aly', 'xaus', 'fawaz']) {
      if (s?.aborted) throw Error('abort');
      try {
        return goldResult(await reference(id, m, k, s));
      } catch {}
    }
    throw Error('no gold reference');
  });
  reg('goldmarket', 'Regional gold', async (q, s) => {
    const m = market(q),
      k = chosenK(q, m);
    if (m[0] === 'EG' && !/عالمي|مرجعي|\bspot\b|global/i.test(q)) {
      let last = null;
      for (const read of [dealerDaleel, dealerWatcher]) {
        if (s?.aborted) throw Error('abort');
        try {
          const z = await read(m, k, s),
            v = z.table.find((a) => a.k === k);
          if (!v.stale) return goldResult(z);
          if (!last || v.time > last.table.find((a) => a.k === k).time) last = z;
        } catch {}
      }
      if (last) return goldResult(last);
    }
    return tools.goldref.fn(q, s);
  });
  reg('goldarchive', 'FreeGoldAPI · historical USD', async (q, s) => {
    const u = 'https://freegoldapi.com/data/latest.json',
      d = await get(u, s, { ttl: 86400000 });
    return result(
      d
        .filter((v) => v.source === 'yahoo_finance' && iso(v.date) && pos(v.price))
        .slice(-12)
        .reverse()
        .map((v) =>
          row(
            'Gold · USD / troy oz · ' + v.date,
            u + '#' + v.date,
            fmt(v.price, 2) +
              ' USD / troy oz · ' +
              L('أرشيف تاريخي؛ ليس سعر اليوم.', 'Historical archive, not today’s quote.'),
            v.date,
            true,
          ),
        ),
    );
  });
  reg('goldnbp', 'Narodowy Bank Polski', async (q, s) => {
    const u = 'https://api.nbp.pl/api/cenyzlota/last/7/?format=json',
      d = await get(u, s, { ttl: 14400000 });
    return result(
      d
        .filter((v) => iso(v.data) && pos(v.cena))
        .reverse()
        .map((v) =>
          row(
            'NBP · ' + v.data,
            u + '#' + v.data,
            fmt(v.cena, 2) +
              ' PLN / g · ' +
              L(
                'مرجع البنك المركزي البولندي؛ ليس سعر السوق العربي.',
                'Polish central bank benchmark, not an Arab dealer quote.',
              ),
            v.data,
            true,
          ),
        ),
    );
  });

  /* WEB MATRIX • direct, public indexes; bounded fallback only. No rotating identities,
   generic scraping relay, challenge bypass, account keys or speculative location fan-out. */
  const webCooldown = new Map();
  const phoneQuery = (q) =>
    /هواتف|هاتف|موبايلات|موبايل|جوالات|جوال|سمارت ?فون|\b(?:smartphones?|phones?|iphone|pixel|galaxy)\b|ايفون/.test(
      norm(q),
    );
  function webTerm(q) {
    const m = market(q);
    if (!m[0] || namedMarket(q) || namedCity(q)) return q;
    const normQ = norm(q),
      near = /قريب مني|بالقرب مني|حولي|عندي|near me|nearby/.test(normQ);
    const regional =
      near ||
      /اسعار|سعر|بكام|دهب|الذهب|وظائف|عقارات|اسواق|شراء|تسوق|اخبار محليه|مباريات اليوم|محلات|local news|local price|gold price|buy near|jobs near|matches today/i.test(
        normQ,
      );
    return regional
      ? q +
          ' ' +
          [near ? pref?.admin1 || pref?.name : '', isAr(q) ? m[2] : m[3]].filter(Boolean).join(' ')
      : q;
  }
  function relevance(q, r) {
    let terms = form(q)
      .split(' ')
      .filter(
        (w) =>
          w.length > 1 &&
          !/^(?:the|and|for|best|from|what|is|about|of|افضل|احسن|سعر|بكام|اليوم|اخبار|نهارده|عن|في|how|to|today)$/.test(
            w,
          ),
      );
    if (phoneQuery(q))
      terms.push(
        'هاتف',
        'هواتف',
        'موبايل',
        'phone',
        'iphone',
        'pixel',
        'galaxy',
        'smartphone',
        'جوال',
      );
    if (/ذهب|دهب|\bgold\b/i.test(q)) terms.push('ذهب', 'دهب', 'عيار', 'gold', 'karat');
    const t = form(r.title),
      d = form(r.snippet);
    return [...new Set(terms)].reduce((n, w) => n + (t.includes(w) ? 3 : d.includes(w) ? 1 : 0), 0);
  }
  const mwparts = (v) =>
    Array.isArray(v) ? v.map((o) => (typeof o === 'string' ? o : o.value || '')).join('') : txt(v);
  async function mwSearch(q, s) {
    const d = await get(url('https://api.mwmbl.org/search/', { s: q }), s, {
      ms: 3100,
      ttl: 300000,
    });
    if (!Array.isArray(d)) throw Error('index');
    return d
      .slice(0, 45)
      .map((v) => ({
        ...row(mwparts(v.title), v.url, mwparts(v.extract || v.description)),
        via: 'Mwmbl',
      }))
      .filter((r) => safe(r.url) && r.title && relevance(q, r) > 0);
  }
  const bingRead = tools.web.fn;
  reg('web', 'Web', async (q, s) => {
    const wanted = market(q),
      localPrice =
        !!wanted[0] &&
        /ذهب|دهب|gold|اسعار|prices/i.test(norm(q)) &&
        !/مقارنه|قارن|compare|versus/i.test(norm(q)),
      wrong = (r) => {
        const c = localPrice && namedMarket(r.title);
        return c && c[0] !== wanted[0];
      };
    const term = webTerm(q),
      parts = term
        .split('///')
        .map((x) => x.trim())
        .filter(Boolean),
      out = [],
      seen = new Set();
    const add = (xs, brand) => {
      for (const r of xs) {
        if (!r.url || !CoreAI.publicLink(r.url) || seen.has(r.url) || wrong(r)) continue;
        seen.add(r.url);
        out.push({ ...r, via: r.via || brand });
      }
    };
    if (typeof CORE_SERVICE_ADAPTERS !== 'undefined' && CORE_SERVICE_ADAPTERS.generalSearch) {
      const routed = await CORE_SERVICE_ADAPTERS.generalSearch.run({
        query: parts[0] || q,
        fullTerm: term,
        locale: typeof lang !== 'undefined' ? lang : 'en',
        signal: s,
        mwmblExec: (sig) => mwSearch(parts[0] || q, sig),
        relayExec: async (sig) =>
          (await ProxyPool11.scrapeWeb(parts[0] || q, sig))
            .map((v) => row(v.title, v.url, v.snippet))
            .filter(Boolean),
        workerExec: async (sig) => (await bingRead(term, sig)).rows,
      });
      if (routed.cancelled) throw new DOMException('Aborted', 'AbortError');
      if (routed.ok && Array.isArray(routed.data)) add(routed.data, routed.sourceId);
      if (!out.length) throw Error('search');
      return result(out.sort((a, b) => relevance(q, b) - relevance(q, a)));
    }
    let successful = false;
    async function tryIndex(id, fn) {
      if (s?.aborted) throw Error('abort');
      if ((webCooldown.get(id) || 0) > Date.now()) return;
      try {
        add(await fn(), id);
        successful = true;
      } catch (e) {
        if (s?.aborted) throw e;
        if (/429|403/.test(e.message)) webCooldown.set(id, Date.now() + 120000);
      }
    }
    await tryIndex('Mwmbl', () => mwSearch(parts[0] || q, s));
    if (out.length < 8)
      await tryIndex('DuckDuckGo · Proxy', async () =>
        (await ProxyPool11.scrapeWeb(parts[0] || q, s))
          .map((v) => row(v.title, v.url, v.snippet))
          .filter(Boolean),
      );
    if (out.length < 8 || parts.length > 1)
      await tryIndex('Bing', async () => {
        const v = await bingRead(term, s);
        return v.rows;
      });
    if (!successful && !out.length) throw Error('search');
    return result(out.sort((a, b) => relevance(q, b) - relevance(q, a)));
  });
  /* Shared, typed specialist adapters. Page snippets remain unverified until read. */
  const feedURL = (u) => url('https://api.rss2json.com/v1/api.json', { rss_url: u }),
    newer = (v, days = 7) => {
      const t = Date.parse(v);
      return Number.isFinite(t) && t >= Date.now() - days * 86400000 && t <= Date.now() + 86400000;
    },
    plainRSS = (s) => {
      const doc = document.createElement('textarea');
      doc.innerHTML = String(s || '')
        .slice(0, 9000)
        .replace(/<[^>]*>/g, ' ');
      return (doc.value || '').replace(/\s+/g, ' ').trim().slice(0, 480);
    };
  async function headlines(feed, s) {
    const d = await get(feedURL(feed), s, { ttl: 300000, ms: 4400 });
    if (d.status !== 'ok' || !Array.isArray(d.items) || (d.feed?.url && d.feed.url !== feed))
      throw Error('feed');
    return d.items
      .filter((v) => safe(v.link) && v.title)
      .map((v) =>
        row(plainRSS(v.title), v.link, plainRSS(v.description), String(v.pubDate || '').trim()),
      );
  }
  const youm = 'https://www.youm7.com/rss/SectionRss?SectionID=297',
    gsfeed = 'https://www.gsmarena.com/rss-news-reviews.php3';
  function regionalFeed(m, q) {
    const l = isAr(q) ? 'ar' : 'en',
      cc = m[0] || 'US',
      term = String(q)
        .replace(/["\\{}]/g, ' ')
        .slice(0, 100);
    return url('https://news.google.com/rss/search', {
      q: term + ' ' + (l === 'ar' ? m[2] : m[3]) + ' when:7d',
      hl: l,
      gl: cc,
      ceid: cc + ':' + l,
    });
  }
  const egRegional = 'https://www.youm7.com/rss/SectionRss?SectionID=296',
    saLocal = 'https://www.okaz.com.sa/rssFeed/1',
    saBusiness = 'https://www.alyaum.com/rssFeed/1006';
  reg('localnews', 'Regional press', async (q, s) => {
    const m = market(q),
      gold = /ذهب|دهب|gold|عيار/i.test(q),
      fin = gold || /اقتصاد|مال|عملات|دولار|econom|finance/i.test(q),
      key = norm(newsSubject(q)),
      loc = String(pref?.admin1 || pref?.name || '').slice(0, 65),
      specific =
        !!key &&
        !/^(?:اخر )?(?:اخبار|الاخبار|news|headlines)?(?: (?:اليوم|محليه|today|الان))?$/.test(key) &&
        !namedMarket(key),
      near = /محليه|محافظتي|منطقتي|near me|local news/.test(norm(q));
    let search = gold
      ? (isAr(q) ? 'أسعار الذهب ' : 'gold prices ') + (isAr(q) ? m[2] : m[3])
      : webTerm(q) + (near && loc ? ' ' + loc : '');
    const bing = 'https://www.bing.com/news/search?q=' + enc(search) + '&format=rss',
      fixed =
        m[0] === 'EG'
          ? fin
            ? youm
            : egRegional
          : m[0] === 'SA'
            ? fin
              ? saBusiness
              : saLocal
            : '';
    const feeds = [fixed || regionalFeed(m, q), bing],
      use = (rs) =>
        rs.filter((r) => {
          if (!newer(r.stamp)) return false;
          const country = namedMarket(r.title);
          if (country && m[0] && m[0] !== country[0]) return false;
          if (gold)
            return (
              /ذهب|دهب|عيار|gold|bullion/i.test(r.title) &&
              !/كأس ذهبي|كرة ذهبية|الكرة الذهبية|gold medal/i.test(r.title)
            );
          if (near && loc) return relevance(loc, r) > 0;
          return !specific || relevance(key, r) > 0;
        });
    let a = [],
      serv = '';
    for (const f of feeds) {
      if (s?.aborted) throw Error('abort');
      try {
        a = use(await headlines(f, s));
        serv = f;
        if (a.length) break;
      } catch (e) {
        if (/429/.test(e.message)) break;
      }
    }
    const brand =
      serv === youm || serv === egRegional
        ? 'اليوم السابع'
        : serv === saBusiness
          ? 'صحيفة اليوم'
          : serv === saLocal
            ? 'عكاظ'
            : serv === bing
              ? 'Bing News RSS'
              : 'Regional press';
    a = a.map((r) => {
      const u = new URL(r.url),
        v = u.hostname.endsWith('bing.com') ? u.searchParams.get('url') : null;
      return v && safe(v) ? { ...r, url: safe(v) } : r;
    });
    return {
      ...result(
        a.slice(0, 7),
        {
          type: 'news10',
          newsLink: url('https://news.google.com/search', {
            q: search,
            hl: isAr(q) ? 'ar' : 'en',
            gl: m[0] || 'US',
            ceid: (m[0] || 'US') + ':' + (isAr(q) ? 'ar' : 'en'),
          }),
        },
        a.length
          ? L('عناوين بتاريخ النشر · ', 'Dated coverage · ') + mName(m)
          : L(
              'لم يتوفر خبر حديث مطابق لهذا البحث من التغذية.',
              'No recent matching headline was available from the feeds.',
            ),
      ),
      brand,
    };
  });
  reg('marketlinks', 'Market directories', async (q, s) => {
    const m = market(q),
      list =
        m[0] === 'EG'
          ? [
              [
                'دليلك · مقارنة عروض التجار',
                'Daleelak · dealer comparisons',
                'https://getdaleelak.com/',
              ],
              [
                'آي صاغة · سوق الذهب المصري',
                'iSagha · Egyptian gold market',
                'https://market.isagha.com/prices',
              ],
              [
                'إنستا دهب · أسعار مصر',
                'InstaDahab · Egypt',
                'https://instadahab.com/en/eg/gold-price',
              ],
            ]
          : [];
    if (m[0] === 'SA')
      list.push(['سعر الذهب السعودي', 'Saudi Gold Price', 'https://saudigoldprice.com/']);
    if (m[0])
      try {
        const d = await get(
            url('https://alyawmgold.com/api/v1/spot/latest', { country: m[0] }),
            s,
            { ms: 2400, ttl: 95000 },
          ),
          dest = safe(d.country?.websiteUrl);
        if (d.country?.code === m[0] && dest && new URL(dest).hostname === 'alyawmgold.com')
          list.push(['ذهب اليوم · ' + m[2], 'AlyawmGold · ' + m[3], dest]);
      } catch {}
    if (['SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'EG'].includes(m[0]))
      list.push([
        'دهب بالس · مرجع إقليمي',
        'DahabPulse · regional reference',
        'https://dahabpulse.com/gold-data',
      ]);
    return result(
      list.map((x) =>
        row(
          L(x[0], x[1]),
          x[2],
          L('دليل موقع، وليس تسعيرة إضافية.', 'Publisher directory, not an additional quote.'),
        ),
      ),
    );
  });
  const phoneSubject = (q) => {
    const n = norm(q);
    if (!isAr(q)) return q.slice(0, 100);
    const specific =
      q.match(
        /(?:iPhone|Galaxy|Pixel|Redmi|OnePlus|Oppo|Honor|Xiaomi|Nothing|Realme)[\w .+-]{0,26}/i,
      )?.[0] ||
      n
        .match(/(?:ايفون|سامسونج|شاومي|بيكسل)\s*\d{0,3}/)?.[0]
        ?.replace(
          /ايفون|سامسونج|شاومي|بيكسل/g,
          (x) => ({ ايفون: 'iPhone', سامسونج: 'Samsung', شاومي: 'Xiaomi', بيكسل: 'Pixel' })[x],
        );
    return specific || (/رخيص|اقتصادي|ميزانيه/.test(n) ? 'best budget phones' : 'best phones');
  };
  function domainOf(r) {
    try {
      return new URL(r.url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }
  async function focusIndex(term, filter, s) {
    let r = await mwSearch(term, s).catch(() => []);
    if (!s?.aborted && !r.some(filter)) {
      const pr = await ProxyPool11.scrapeWeb(term, s).catch(() => []);
      r = pr.map((v) => row(v.title, v.url, v.snippet)).filter(Boolean);
    }
    if (!s?.aborted && !r.some(filter)) r = (await bingRead(term, s)).rows;
    return r.filter(filter).slice(0, 6);
  }
  reg('phonereviews', 'Editorial reviews', async (q, s) => {
    const t = phoneSubject(q);
    return result(
      await focusIndex(
        t + ' reviews',
        (r) =>
          /(?:^|\.)(gsmarena\.com|tomsguide\.com|theverge\.com|cnet\.com|techradar\.com|androidauthority\.com|phonearena\.com|wirecutter\.com|nytimes\.com|mobizil\.com)$/.test(
            domainOf(r),
          ),
        s,
      ),
    );
  });
  reg('phonenews', 'GSMArena', async (q, s) => {
    const t = phoneSubject(q);
    return result(
      (await headlines(gsfeed, s))
        .filter(
          (r) =>
            newer(r.stamp, 16) &&
            (!/iphone|pixel|galaxy|redmi|xiaomi/i.test(t) || relevance(t, r) > 0) &&
            !/laptop|headphones|watch review|tablet review/i.test(r.title),
        )
        .slice(0, 5),
    );
  });
  reg('phonebench', 'Device testing', async (q, s) => {
    let a = await focusIndex(
      phoneSubject(q) + ' smartphone display battery tests',
      (r) => /notebookcheck\.net$|dxomark\.com$|nanoreview\.net$|gsmarena\.com$/.test(domainOf(r)),
      s,
    ).catch(() => []);
    if (!a.length && !s?.aborted)
      a = [
        row(
          'DXOMARK · ' + L('اختبارات الهواتف', 'Smartphone tests'),
          'https://www.dxomark.com/smartphones/',
          L(
            'فهرس اختبارات الشاشة والكاميرا والبطارية، وليس ترتيبًا من Core.',
            'Test directory, not a ranking generated by Core.',
          ),
        ),
      ];
    return result(a);
  });
  reg('phonespec', 'Official device catalogs', async (q, s) => {
    const m = market(q),
      a = await focusIndex(
        phoneSubject(q) + ' smartphone specs official',
        (r) =>
          /^(?:[a-z]+\.)?(?:apple|samsung|mi|store\.google|oneplus|oppo)\.com$/.test(domainOf(r)),
        s,
      ).catch(() => []);
    if (a.length || s?.aborted) return result(a);
    return result([
      row(
        L('Apple · مقارنة مواصفات iPhone', 'Apple · compare iPhone models'),
        'https://www.apple.com/iphone/compare/',
        L('مرجع مواصفات من الشركة المصنّعة.', 'Manufacturer comparison directory.'),
      ),
      row(
        L('Samsung · كتالوج Galaxy', 'Samsung · Galaxy catalog'),
        'https://www.samsung.com/' +
          ({ EG: 'eg', SA: 'sa', AE: 'ae', GB: 'uk' }[m[0]] || 'us') +
          '/smartphones/',
        L(
          'دليل الشركة؛ لا يُعد دليلًا على التوفر أو السعر.',
          'Manufacturer directory, not proof of stock or price.',
        ),
      ),
    ]);
  });
  reg('phonerepair', 'iFixit', async (q, s) => {
    let t = phoneSubject(q);
    if (/^best /.test(t)) t = 'smartphone';
    const d = await get(
      url('https://www.ifixit.com/api/2.0/suggest/' + enc(t), { doctypes: 'guide', limit: 6 }),
      s,
      { ms: 4500 },
    );
    return result(
      (d.results || [])
        .filter((v) => v.dataType === 'guide' && safe(v.url))
        .map((v) => row(v.title, v.url, [v.category, v.subject].filter(Boolean).join(' · '))),
    );
  });
  reg('phonelocal', 'Local buying guides', async (q, s) => {
    const m = market(q);
    if (!m[0]) return result([]);
    const matches =
      m[0] === 'EG'
        ? ['mobizil.com', 'btech.com', '2b.com.eg', 'noon.com', 'dream2000.com', 'amazon.eg']
        : m[0] === 'SA'
          ? ['jarir.com', 'extra.com', 'amazon.sa', 'noon.com']
          : m[0] === 'AE'
            ? ['amazon.ae', 'sharafdg.com', 'noon.com']
            : [];
    if (!matches.length) return result([]);
    const r = await focusIndex(
      (isAr(q) ? 'أسعار الموبايلات ' : phoneSubject(q) + ' prices ') + mName(m),
      (r) => matches.some((h) => domainOf(r) === h || domainOf(r).endsWith('.' + h)),
      s,
    );
    return result(
      r,
      null,
      L(
        'روابط شراء ومقارنة، من دون افتراض سعر أو توافر.',
        'Shopping links; price and stock are not inferred.',
      ),
    );
  });
  const teamAliases = [
    ['الاهلي المصري|الاهلي|اهلي|al ahly', 'Al Ahly', 'Egypt'],
    ['الزمالك|زمالك|zamalek', 'Zamalek', 'Egypt'],
    ['بيراميدز|pyramids', 'Pyramids', 'Egypt'],
    ['الهلال|al hilal', 'Al Hilal', 'Saudi Arabia'],
    ['النصر|al nassr', 'Al Nassr', 'Saudi Arabia'],
    ['الاتحاد السعودي|al ittihad', 'Al Ittihad', 'Saudi Arabia'],
    ['الاهلي السعودي|al ahli', 'Al Ahli', 'Saudi Arabia'],
    ['ليفربول|liverpool', 'Liverpool', 'England'],
    ['برشلونه|barcelona', 'Barcelona', 'Spain'],
    ['ريال مدريد|real madrid', 'Real Madrid', 'Spain'],
  ];
  const sportBase = 'https://www.thesportsdb.com/api/v1/json/123/';
  reg('fixtures', 'TheSportsDB', async (q, s) => {
    const m = market(q),
      n = ' ' + form(q) + ' ',
      saAhly = /اهلي/.test(n) && (m[0] === 'SA' || /سعودي/.test(n)),
      a = saAhly
        ? teamAliases[6]
        : teamAliases.find((v) => v[0].split('|').some((w) => n.includes(' ' + form(w) + ' ')));
    let ep = '',
      id = '',
      team = a?.[1];
    const past = /نتيجه|نتائج|انتهت|results?|last match|score/.test(n);
    if (team) {
      const d = await get(url(sportBase + 'searchteams.php', { t: team }), s, {
          ms: 3800,
          ttl: 86400000,
        }),
        v = (d.teams || []).find(
          (v) =>
            /soccer/i.test(v.strSport) &&
            String(v.strCountry).toLowerCase() === a[2].toLowerCase() &&
            norm(v.strTeam).includes(norm(team)),
        );
      if (!/^\d+$/.test(v?.idTeam)) return result([]);
      id = v.idTeam;
      ep = past ? 'eventslast' : 'eventsnext';
    } else {
      const league =
        /(دوري انجليزي|premier league)/.test(n) && !/مصري|egyptian|saudi/.test(n)
          ? '4328'
          : m[0] === 'EG'
            ? '4829'
            : m[0] === 'SA'
              ? '4668'
              : '';
      if (!league)
        return result([], null, L('أضف اسم فريق أو دوري.', 'Add a team or league name.'));
      id = league;
      ep = past ? 'eventspastleague' : 'eventsnextleague';
    }
    const d = await get(url(sportBase + ep + '.php', { id }), s, { ms: 4200, ttl: 240000 }),
      todayOnly = /اليوم|النهارده|today/.test(norm(q)),
      tz = { EG: 'Africa/Cairo', SA: 'Asia/Riyadh' }[m[0]] || 'UTC',
      localDate = (stamp) =>
        new Intl.DateTimeFormat('en-CA', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          timeZone: tz,
        }).format(new Date(stamp)),
      now = Date.now(),
      day = localDate(now);
    const rs = (d.results || d.events || []).flatMap((v) => {
      if (!/^\d+$/.test(v.idEvent) || !/^\d{4}-\d\d-\d\d/.test(v.dateEvent)) return [];
      const dt =
          (v.strTimestamp || v.dateEvent + 'T' + (v.strTime || '00:00:00')).replace(/Z$/, '') + 'Z',
        stamp = Date.parse(dt);
      if (
        !Number.isFinite(stamp) ||
        (todayOnly && localDate(stamp) !== day) ||
        (!past && !todayOnly && stamp < now - 3 * 3600000) ||
        (past && stamp > now)
      )
        return [];
      const score =
        v.intHomeScore != null && v.intAwayScore != null
          ? v.intHomeScore + ' – ' + v.intAwayScore
          : '';
      return [
        row(
          v.strEvent,
          'https://www.thesportsdb.com/event/' + v.idEvent,
          [v.strLeague, score, dt].filter(Boolean).join(' · '),
          dt,
          true,
        ),
      ];
    });
    return result(
      rs,
      null,
      L(
        'الأوقات بالتوقيت العالمي UTC؛ حسب التغطية المتاحة.',
        'Times in UTC; coverage varies by league.',
      ),
    );
  });

  const changed = new Set();
  function announce(p) {
    if (!p || p.dead || p._notified) return;
    p._notified = true;
    queueMicrotask(() => {
      p._notified = false;
      changed.forEach((f) => f(p));
    });
  }
  async function call(id, q, s, o = {}) {
    const t = tools[id];
    if (!t) throw Error('unknown source');
    const v = await t.fn(String(q).slice(0, 4000), s, o);
    if (s?.aborted) throw Error('abort');
    return {
      ...v,
      id,
      brand: v.box?.brand || v.brand || t.name,
      rows: qualifiedRows(safeRows(v.rows, v.box?.brand || v.brand || t.name).slice(0, 60), v.box),
    };
  }
  const related = {
    weather: ['air', 'sunrise', 'marine', 'flood'],
    air: ['forecast', 'sensor'],
    water: ['forecast', 'air'],
    sun: ['forecast'],
    events: ['forecast'],
    fx: ['metal', 'coinbase', 'erapi', 'currency'],
    metals: ['g_xaus', 'g_aly', 'g_pulse', 'g_fxr', 'g_fawaz', 'g_gapi', 'goldnbp', 'goldarchive'],
    crypto: ['frankfurter', 'metal'],
    sports: [],
    headlines: ['spaceflight', 'hn', 'worldrss'],
    books: ['wikisource', 'wikibooks'],
    papers: ['europepmc'],
    travel: ['countries', 'wikidata'],
    places: ['wikivoyage'],
    general: ['openlibrary', 'wikisource'],
    football: [],
    space: ['hn'],
    technews: ['hn_top'],
  };
  function selectTools(id, q) {
    if (phoneQuery(q) && ['general', 'technews'].includes(id))
      return ['phonereviews', 'phonenews', 'phonespec', 'phonebench', 'phonerepair', 'phonelocal'];
    switch (id) {
      case 'weather':
        return ['forecast', 'air', 'sunrise'];
      case 'water':
        return /نهر|انهار|أنهار|river|flood|فيضان|فيضانات/i.test(q) ? ['flood'] : ['marine'];
      case 'fx':
        return ['frankfurter', 'historyfx', 'fxbasket'];
      case 'metals':
        return arGold(q) ? ['goldmarket', 'localnews', 'marketlinks'] : ['metal', 'metalunits'];
      case 'football':
        return /bundesliga|بوندسلي|الالماني/i.test(norm(q))
          ? ['openliga', 'fixtures']
          : ['fixtures'];
      case 'crypto':
        return ['coinbase', 'kraken', 'cryptohistory'];
      case 'events':
        return /بركان|براكين|wildfire|حرائق|volcano/i.test(q) ? ['eonet'] : ['usgs'];
      case 'headlines':
        return market(q)[0] ? ['localnews', 'gdelt'] : ['gdelt', 'worldrss'];
      case 'technews':
        return ['hn', 'gdelt'];
      case 'packages':
        return /python|pip|بايثون/i.test(q)
          ? ['pypi']
          : /rust|crat|رست|راست/i.test(q)
            ? ['crates']
            : /npm|javascript|جافا/i.test(q)
              ? ['npm']
              : ['npm', 'pypi', 'crates'];
      case 'quran':
        return ['fawazquran', 'quran'];
      case 'places':
        return /عنوان|شارع|street|address/i.test(q)
          ? ['photon', 'wikidata']
          : ['countries', 'wikidata'];
      case 'f1':
        return /نتائج|نتيجة|results?|winner/i.test(q)
          ? ['jolpica', 'openf1']
          : ['openf1', 'jolpica'];
      case 'route':
        return ['osrm', 'valhalla'];
      case 'general':
        return ['wikipedia', 'wikidata'];
      default:
        return cats[id]?.tools || [];
    }
  }
  const nameOf = (id) => names(cats[id] || cats.general),
    groupOf = (id) => cats[id]?.group || 'library';
  function record(q, forced) {
    return {
      q,
      bing: [],
      wiki: [],
      rows: [],
      picks: [],
      general: { web: 'loading', wikipedia: 'loading' },
      id: forced || classify(q).id,
      manual: !!forced,
      sections: new Map(),
      ctrl: new AbortController(),
      gen: 0,
      dead: false,
      busyClass: false,
      place: null,
      folds: {},
      reqs: new Map(),
    };
  }
  function mix(p) {
    const unique = (a) => {
      const seen = new Set();
      return a.filter((r) => !seen.has(r.url) && seen.add(r.url));
    };
    const ks = [
      ...new Set(
        form(subject(p.q))
          .split(' ')
          .filter(
            (w) =>
              w.length > 2 &&
              !['the', 'and', 'for', 'about', 'سعر', 'اليوم', 'اخبار', 'عايز', 'please'].includes(
                w,
              ),
          ),
      ),
    ];
    const score = (r) => {
      const t = ' ' + form(r.title) + ' ',
        s = ' ' + form(r.snippet) + ' ';
      return ks.reduce(
        (n, k) => n + (t.includes(' ' + k + ' ') ? 4 : 0) + (s.includes(' ' + k + ' ') ? 1 : 0),
        0,
      );
    };
    const best = p.bing
      .filter((b) => b.url !== p.wiki[0]?.url)
      .map((r) => [r, score(r)])
      .sort((a, b) => b[1] - a[1])[0]?.[0];
    const ranked = p.bing.slice().sort((a, b) => relevance(p.q, b) - relevance(p.q, a)),
      good = ranked.filter((r) => relevance(p.q, r) > 0),
      bestWeb = good[0] || best;
    p.rows = unique([p.wiki[0], bestWeb, ...good, ...p.wiki, ...ranked].filter(Boolean));
    const w = p.wiki.slice(0, 3),
      urls = new Set(w.map((r) => r.url));
    p.picks = [...w, ...p.bing.filter((b) => !urls.has(b.url)).slice(0, 2)];
    announce(p);
  }
  async function generalSource(p, id) {
    if (p.reqs.has(id)) return p.reqs.get(id);
    const version = p.rv || 0,
      pr = (async () => {
        try {
          const z = await call(id, p.q, p.ctrl.signal);
          if (id === 'web' && version !== (p.rv || 0)) return z;
          p[id === 'web' ? 'bing' : 'wiki'] = z.rows;
          p.general[id] = 'ok';
          mix(p);
          return z;
        } catch (e) {
          if (id !== 'web' || version === (p.rv || 0)) {
            p.general[id] = 'failed';
            announce(p);
          }
          throw e;
        }
      })();
    p.reqs.set(id, pr);
    return pr;
  }
  function fetchSection(p, id, again = false) {
    if (!p.sections || !tools[id]) return Promise.reject(Error('source'));
    const prev = p.sections.get(id);
    if (!again && prev) return prev.promise;
    const gen = p.gen,
      s = p.localCtrl?.signal || p.ctrl.signal;
    const section = {
      id,
      state: 'loading',
      rows: [],
      box: null,
      caption: '',
      brand: tools[id].name,
    };
    p.sections.set(id, section);
    announce(p);
    let q = p.q;
    if (
      (p.id === 'fx' || p.id === 'metals' || p.id === 'crypto') &&
      !selectTools(p.id, p.q).includes(id)
    ) {
      if (id === 'frankfurter') q = 'USD ' + (market(p.q)[1] === 'USD' ? 'EUR' : market(p.q)[1]);
      if (id === 'coinbase') q = 'BTC USD';
      if (id === 'metal') q = 'XAU USD';
    }
    section.promise = (async () => {
      try {
        let z;
        if (id === 'wikipedia' && !p.app) {
          if (again && p.general[id] === 'failed') {
            p.reqs.delete(id);
            p.general[id] = 'loading';
          }
          z = await generalSource(p, id);
        } else z = await call(id, q, s, { place: p.place || p.foundPlace, fx: p.fx });
        if (p.dead || gen !== p.gen || s.aborted) throw Error('stale');
        Object.assign(section, z, { state: z.rows.length ? 'ok' : 'empty' });
        if (section.box?.place && !p.place) p.foundPlace = section.box.place;
        return section;
      } catch (e) {
        if (gen === p.gen) section.state = 'failed';
        throw e;
      } finally {
        announce(p);
      }
    })();
    section.promise.catch(() => {});
    return section.promise;
  }
  function activate(p, id, force = false) {
    if (!cats[id]) id = 'general';
    if (p.localCtrl && p.id === id && !force) return;
    p.localCtrl?.abort();
    p.gen++;
    p.localCtrl = new AbortController();
    p.id = id;
    p.foundPlace = null;
    p.sections.clear();
    p.folds = {};
    const list = selectTools(id, p.q);
    p.primary = list[0];
    const gen = p.gen;
    const first = fetchSection(p, p.primary);
    const followers = first
      .catch(() => null)
      .then(async (z) => {
        if (p.dead || p.gen !== gen || z?.box?.type === 'place' || list.length === 1)
          throw Error('no second source');
        const ids = list.slice(1);
        if (ids.length <= 2) return Promise.any(ids.map((t) => fetchSection(p, t)));
        let ok;
        const queue = async () => {
          while (ids.length && !p.dead && p.gen === gen) {
            const k = ids.shift();
            try {
              const z = await fetchSection(p, k);
              if (z.state === 'ok') ok = z;
            } catch {}
          }
        };
        await Promise.all([queue(), queue()]);
        return ok;
      });
    const available = Promise.any([first, followers]);
    available.catch(() => {});
    announce(p);
    return available;
  }
  function dispose(p) {
    if (!p?.ctrl) return;
    p.dead = true;
    p.localCtrl?.abort();
    p.ctrl.abort();
  }
  async function packet(q, s, forced) {
    const p = record(q, forced),
      c = classify(q),
      kill = () => dispose(p);
    if (s?.aborted) {
      kill();
      throw Error('abort');
    }
    s?.addEventListener('abort', kill, { once: true });
    const both = ['web', 'wikipedia'].map((id) => generalSource(p, id));
    p.busyClass =
      !forced &&
      (!c.certain || (c.id === 'general' && !/مقال|ويكيبيديا|article|wikipedia/i.test(q)));
    const chosen = p.busyClass ? remote(q, p.ctrl.signal) : Promise.resolve(forced || c.id);
    p.choice = chosen;
    const first = chosen.then((id) => {
      if (p.dead) throw Error('abort');
      p.busyClass = false;
      if (p.manual) id = p.id;
      let task = activate(p, id);
      announce(p);
      return task || p.sections.get(p.primary)?.promise;
    });
    try {
      await Promise.any([...both, first]);
      if (s?.aborted) throw Error('abort');
      return p;
    } catch {
      dispose(p);
      throw Error('searchError');
    }
  }
  async function seed(p, signal) {
    if (!p?.sections) return p?.picks || [];
    try {
      await p.choice;
      if (signal?.aborted) return [];
      if (p.id === 'general' && !phoneQuery(p.q)) {
        await Promise.allSettled([...p.reqs.values()]);
        return p.picks;
      }
      await p.sections.get(p.primary)?.promise?.catch(() => {});
      if (signal?.aborted) return [];
      if (p.id === 'metals' && p.primary === 'goldmarket')
        return (p.sections.get(p.primary)?.rows || []).slice(0, 5);
      if (!p.sections.get(p.primary)?.rows.length)
        await Promise.allSettled([...p.sections.values()].map((z) => z.promise));
      const seen = new Set();
      return [...p.sections.values()]
        .flatMap((z) => z.rows)
        .filter((r) => !seen.has(r.url) && seen.add(r.url))
        .slice(0, 8);
    } catch {
      return [];
    }
  }
  function useCategory(p, id) {
    if (!p?.sections || !cats[id]) return;
    p.manual = true;
    p.busyClass = false;
    activate(p, id);
  }
  function newApp(q, place) {
    const p = record(q, 'weather');
    p.app = true;
    p.place = place || null;
    activate(p, 'weather');
    return p;
  }
  // Fresh quantitative claims are special: a planner's prose is not evidence.
  // This is not an always-search rule. Respect supplied rates, transformations,
  // conversation references, general explanations, and explicit offline requests.
  function boundFact(q) {
    const n = norm(q),
      c = classify(q),
      id = c.id;
    if (!['weather', 'air', 'sun', 'fx', 'metals', 'crypto'].includes(id) || !c.certain)
      return null;
    if (
      /(?:ترجم|ترجمه|قصيده|اكتب قصه|صحح|اعاده صياغه|اعد صياغه|افترض|بافتراض|لا تبحث|بدون بحث|من غير بحث|بدون انترنت|السابق|الرقم اللي|عرفني معني|لماذا|تاريخ اسعار|كيف يعمل|اشرح لي مفهوم|\btranslate\b|\brewrite\b|\bpoem\b|\bfiction\b|\bassum(?:e|ing)\b|suppose|given (?:that|the rate)|using (?:only )?(?:the )?(?:above|previous|supplied|provided)|without (?:search|browsing)|do not search|don t search|what is meant|how (?:do|does) .*work|how (?:are|is) .*calculated|history of)/u.test(
        n,
      ) ||
      /\d\s*(?:usd|egp|دولار|جنيه|يورو)\s*[=＝]\s*\d/i.test(digits(q))
    )
      return null;
    const cc = currencies(q),
      price = /سعر|اسعار|بكام|بكم|عيار|price|spot|worth|quote|rate/.test(n),
      when = /النهارده|اليوم|حاليا|الان|غدا|بكره|today|tomorrow|current|latest|now|forecast/.test(
        n,
      );
    if (id === 'fx' && !(cc.length >= 2 || price || /convert|حول|تحويل/.test(n))) return null;
    if ((id === 'metals' || id === 'crypto') && !price && !(cc.length && when)) return null;
    if (
      id === 'weather' &&
      /\bwhat is weather\b|ما هو الطقس|تعريف الطقس|نظام الطقس|weather system/.test(n)
    )
      return null;
    return {
      id,
      query: String(q).trim().slice(0, 420),
      tool: selectTools(id, q)[0],
      allowed: new Set(
        id === 'metals' && arGold(q)
          ? ['goldmarket', 'goldref', 'g_xaus', 'g_aly', 'g_pulse', 'g_fxr', 'g_fawaz', 'g_gapi']
          : [...(cats[id]?.tools || []), ...selectTools(id, q)],
      ),
    };
  }
  function factPlan(plan, need, max) {
    if (!need) return plan;
    const specified = plan.toolCalls || [],
      n = norm(need.query),
      complex =
        /economic impact|economic causes|news coverage|background research|articles about|read the (?:articles|page)|تاثير اقتصادي|اقرا الصفحه|مقالات عن|اخبار عن/.test(
          n,
        ),
      compare = /مصدرين|مقارنه بين|قارن|compare|independent sources|two sources|cross check/.test(
        n,
      ),
      historical = /month|week|history|movement|trend|historic|امس|اسبوع|تاريخي|حركه/.test(n);
    let keep = specified.filter((c) => need.allowed.has(c.tool));
    if (complex && plan.route === 'search' && keep.length) return plan;
    if (!historical)
      keep = keep.filter(
        (c) => !['historyfx', 'cryptohistory', 'fxbasket', 'metalunits'].includes(c.tool),
      );
    const original =
      need.id === 'fx'
        ? (() => {
            const a = fxArgs(need.query);
            return a.amount + ' ' + a.base + ' to ' + a.quote;
          })()
        : need.query;
    const key =
      need.id === 'fx'
        ? ['frankfurter', 'erapi', 'currency']
        : need.id === 'weather'
          ? ['forecast', 'metno', 'wttr']
          : [need.tool];
    if (!keep.some((c) => key.includes(c.tool))) keep.unshift({ tool: need.tool, query: original });
    if (need.id === 'metals' && need.tool === 'goldmarket') {
      keep = [
        { tool: 'goldmarket', query: need.query },
        ...keep.filter((v) => v.tool !== 'goldmarket'),
      ];
    }
    if (need.id === 'fx') keep = keep.map((c) => ({ ...c, query: original }));
    const unique = new Set();
    keep = keep
      .filter((c) => !unique.has(c.tool) && unique.add(c.tool))
      .slice(0, compare || historical ? max : 1);
    return {
      ...plan,
      route: 'search',
      answer: '',
      intro: plan.route === 'reply' ? '' : plan.intro,
      queries: keep.map((c) => c.query),
      toolCalls: keep,
      verification: plan.verification || 'none',
    };
  }
  function verifyNumeric(text, src, kind) {
    const numerical = (x) => {
        const z = digits(String(x || ''))
          .replace(/https?:\/\/\S+/g, ' ')
          .replace(/\[\d{1,4}\]|^\s*\d{1,2}[.)]\s+/gm, ' ')
          .replace(/(?<=\d),(?=\d{3}(?:[^\d]|$))/g, '');
        return (z.match(/(?:\d+\.\d+|\d+)/g) || []).map(Number).filter(Number.isFinite);
      },
      available = src.flatMap((s) => numerical([s.title, s.snippet, s.stamp].join(' '))),
      claims = numerical(text);
    if (!claims.length) return kind !== 'fx';
    const close = (x, y) =>
      Math.abs(x - y) < 0.000001 ||
      Math.abs(x - y) < 0.0051 ||
      (Number.isInteger(x) && Math.round(y) === x);
    const date = src[0]?.stamp?.match(/^\d{4}-\d{2}-\d{2}/)?.[0],
      dated =
        (kind !== 'fx' && !['dealer', 'reference'].includes(src[0]?.quant?.kind)) ||
        !date ||
        digits(text).includes(date),
      typed =
        src[0]?.quant?.kind !== 'reference' || /مرجع|عالمي|فوري|reference|global|spot/i.test(text);
    return (
      dated &&
      typed &&
      claims.every((x) => available.some((y) => close(x, y))) &&
      (!src[0]?.quant || claims.some((x) => close(x, src[0].quant.value)))
    );
  }
  function qualifiedRows(rows, box) {
    if (box?.type === 'gold10' && rows[0])
      rows[0].quant = { value: roundMoney(box.value), kind: box.kind, unit: box.unit };
    if (box?.type === 'finance' && rows[0] && finite(box.value))
      rows[0].quant = {
        value: Number(box.value),
        unit: box.unit,
        kind: box.kind,
        base: box.base,
        quote: box.quote,
        amount: box.amount,
        rate: box.rate,
      };
    return rows;
  }
  function recordAnswer(rows, language = 'en') {
    const s = rows[0];
    if (!s) return '';
    const a = s.quant,
      f = (n, k = 6) => {
        try {
          return Number(n).toLocaleString(language || 'en', { maximumFractionDigits: k });
        } catch {
          return Number(n).toLocaleString('en', { maximumFractionDigits: k });
        }
      };
    if (a?.kind === 'fx')
      return `${f(a.amount)} ${a.base} = **${f(a.value, Math.abs(a.value) < 1 ? 6 : 2)} ${a.quote}** [1]\n\n1 ${a.base} = ${f(a.rate)} ${a.quote} · ${s.via} · ${s.stamp} [1]`;
    return `**${s.title}** [1]\n\n${s.snippet} [1]\n\n${[s.via, s.stamp].filter(Boolean).join(' · ')}`;
  }

  function manifest() {
    return Object.values(tools)
      .map((t) => t.id + ': ' + t.name)
      .join('; ');
  }
  function calls(raw, max) {
    return (Array.isArray(raw) ? raw : [])
      .flatMap((x) =>
        x &&
        typeof x.tool === 'string' &&
        Object.hasOwn(tools, x.tool) &&
        typeof x.query === 'string' &&
        x.query.trim()
          ? [{ tool: x.tool, query: x.query.trim().slice(0, 400) }]
          : [],
      )
      .slice(0, max);
  }
  async function agentSearch(query, asked, signal, tool) {
    const intent = classify(asked);
    if (!tool && intent.id !== 'general' && intent.certain) tool = selectTools(intent.id, asked)[0];
    if (!tool || tool === 'web') {
      const [bb, ww] = await Promise.allSettled([
        call('web', query, signal),
        call('wikipedia', query, signal),
      ]);
      if (bb.status === 'rejected' && ww.status === 'rejected') throw Error('searchError');
      return { bing: bb.value?.rows || [], wiki: ww.value?.rows || [] };
    }
    const id = Object.hasOwn(tools, tool) ? tool : 'wikipedia';
    const need = boundFact(asked),
      fx = need?.id === 'fx' && need.allowed.has(id) ? fxArgs(asked) : null;
    const term =
      need && ['metals', 'crypto'].includes(need.id) && need.allowed.has(id) ? asked : query;
    const z = await call(id, term, signal, fx ? { fx } : {});
    return { special: z.rows, caption: z.caption, provider: z.brand };
  }
  return {
    L,
    defs: cats,
    catalog,
    groups,
    tools,
    manifest,
    calls,
    seed,
    boundFact,
    factPlan,
    verifyNumeric,
    recordAnswer,
    agentSearch,
    names,
    nameOf,
    groupOf,
    selectTools,
    related,
    classify,
    packet,
    activate,
    useCategory,
    dispose,
    newApp,
    call,
    fetchSection,
    on: (f) => changed.add(f),
    regionalQuery: webTerm,
    relevance,
    refreshRegion(p) {
      if (!p?.sections || p.dead) return;
      const version = (p.rv || 0) + 1;
      p.rv = version;
      p.reqs.delete('web');
      p.general.web = 'loading';
      p.bing = [];
      mix(p);
      void generalSource(p, 'web').catch(() => {});
      activate(p, p.id, true);
    },
    getPref: () => pref,
    savePlace,
    findPlaces,
    locate,
    placeName,
    namedCity,
    fmt,
    finite,
    wxType,
    wdesc,
    fxArgs,
    units,
    language,
    norm,
    form,
    announce,
  };
})();

/* Shared display for the All tab and the standalone weather application. */
