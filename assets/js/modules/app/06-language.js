/* --- modules/app/06-language.js --- */
const RTL_LANGS = new Set(['ar', 'ur', 'fa']);
const isRtlLang = (c = lang) => RTL_LANGS.has(c);
let lang = store.get(
  'lang',
  String(navigator.language || 'en')
    .toLowerCase()
    .split('-')[0],
);
if (!Locale11.codes.includes(lang)) lang = 'en';
function applyLang() {
  const t = T[lang] || T.en;
  document.documentElement.lang = lang;
  $$('[data-i]').forEach((e) => {
    if (e.dataset.coreAvatarActive === '1') return;
    if (t[e.dataset.i] !== undefined) e.textContent = t[e.dataset.i];
  });
  $('#q').placeholder = $('#lq').placeholder = t.ph;
  const labels =
    lang === 'ar'
      ? {
          q: 'بحث',
          deepBtn: 'Core AI · البحث العميق',
          imgBtn: 'رفع صورة',
          micBtn: 'البحث الصوتي',
          goBtn: 'بحث',
        }
      : {
          q: 'Search',
          deepBtn: 'Core AI · Deep search',
          imgBtn: 'Upload image',
          micBtn: 'Voice search',
          goBtn: 'Search',
        };
  if (0)
    $('#home-directory').innerHTML =
      AtlasUI.I('layers') + '<span>' + esc(Hub.L('التصنيفات', 'Categories')) + '</span>';
  Aids10.labels();
  Region10.update();
  for (const [k, v] of Object.entries(labels)) {
    const el = document.getElementById(k);
    el.setAttribute('aria-label', v);
    if (el.tagName === 'BUTTON') el.title = v;
  }
  CoreAI.changeLanguage();
  $('#l1').textContent = lang.toUpperCase();
  $('#l2').textContent = LANGS.find((x) => x.c === lang).n;
  $('#langBtn').setAttribute('aria-label', X11('Language'));
  $('#gridBtn').setAttribute('aria-label', X11('Apps'));
  $('#imgBtn').title = X11('Visual search');
  $('#imgBtn').setAttribute('aria-label', $('#imgBtn').title);
  $('#micBtn').title = X11('Voice search');
  $('#micBtn').setAttribute('aria-label', $('#micBtn').title);
  $('#goBtn').title = X11('Search');
  $('#goBtn').setAttribute('aria-label', $('#goBtn').title);
  $('#q').setAttribute('aria-label', X11('Search'));
  $('#lq').setAttribute('aria-label', X11('Search'));
  $('#langBtn').setAttribute('aria-expanded', 'false');
  $$('#lmenu button').forEach((b) => b.classList.toggle('on', b.dataset.c === lang));
  const nfEl = $('#v-notfound');
  if (nfEl) nfEl.dir = isRtlLang() ? 'rtl' : 'ltr';
  if (window.CoreFooter) window.CoreFooter.renderAll(lang, T[lang] || T.en);
  if (typeof Trace11 !== 'undefined' && typeof Trace11.route === 'function') Trace11.route();
  if (typeof Research11 !== 'undefined' && typeof Research11.rerender === 'function')
    Research11.rerender();
  if (typeof refresh === 'function' && typeof sm !== 'undefined' && sm) refresh();
  const lmore = $('#lmenu [data-open-lang-prefs]');
  if (lmore)
    lmore.textContent = isRtlLang() ? 'كل اللغات والمنطقة (22)…' : 'All languages & region (22)…';
  if (typeof CorePage !== 'undefined' && CorePage.syncTitle) CorePage.syncTitle();
  window.dispatchEvent(new CustomEvent('core-lang-change', { detail: { lang, rtl: isRtlLang() } }));
}
LANGS.forEach((l) => {
  const b = document.createElement('button');
  b.dataset.c = l.c;
  b.innerHTML = `<span>${l.n}</span><span>✓</span>`;
  b.onclick = () => {
    lang = l.c;
    store.set('lang', lang);
    store.set('core:lang:manual', '1');
    applyLang();
    route();
    $('#lmenu').classList.remove('open');
  };
  $('#lmenu').append(b);
});
(() => {
  const m = document.createElement('button');
  m.type = 'button';
  m.className = 'lmenu-more';
  m.dataset.openLangPrefs = '1';
  m.textContent = isRtlLang() ? 'كل اللغات والمنطقة (22)…' : 'All languages & region (22)…';
  m.onclick = () => {
    $('#lmenu').classList.remove('open');
    CoreRoute.hash = '#/preferences';
  };
  $('#lmenu').append(m);
})();
window.CoreLang = Object.freeze({
  get: () => lang,
  set: (c) => {
    if (!Locale11.codes.includes(c)) return false;
    lang = c;
    store.set('lang', lang);
    store.set('core:lang:manual', '1');
    applyLang();
    route();
    return true;
  },
  list: () => LANGS.slice(),
  isRtl: () => isRtlLang(),
});
$('#langBtn').onclick = (e) => {
  e.stopPropagation();
  const o = $('#lmenu').classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', o);
};
document.addEventListener('click', (e) => {
  if (!e.target.closest('.lw')) $('#lmenu').classList.remove('open');
});

/* ===== search mode ===== */
const TREND = {
  en: [
    'AI news today',
    'Weather this week',
    'Football scores',
    'New phones 2026',
    'Best laptops',
    'Stock market today',
  ],
  ar: [
    'أخبار الذكاء الاصطناعي',
    'حالة الطقس',
    'نتائج المباريات',
    'أسعار الذهب اليوم',
    'أفضل الهواتف',
    'أسعار الدولار',
  ],
};
Object.assign(TREND, {
  fr: ['Actualités de l’IA', 'Météo cette semaine', 'Résultats sportifs', 'Photos de la nature'],
  es: ['Noticias de IA', 'Tiempo de esta semana', 'Resultados de fútbol', 'Fotos de la naturaleza'],
  de: ['KI-Nachrichten', 'Wetter diese Woche', 'Fußballergebnisse', 'Bilder der Natur'],
  it: ['Notizie di IA', 'Meteo della settimana', 'Risultati di calcio', 'Immagini della natura'],
  pt: ['Notícias de IA', 'Clima da semana', 'Resultados de futebol', 'Fotos da natureza'],
  tr: ['Yapay zekâ haberleri', 'Haftalık hava durumu', 'Futbol sonuçları', 'Doğa fotoğrafları'],
  ja: ['AI ニュース', '今週の天気', 'サッカーの結果', '自然の写真'],
  zh: ['人工智能新闻', '本周天气', '足球比分', '自然风景图片'],
  ru: ['Новости ИИ', 'Погода на неделю', 'Футбол сегодня', 'Космос и наука'],
  hi: ['एआई समाचार', 'इस सप्ताह का मौसम', 'क्रिकेट स्कोर', 'अंतरिक्ष विज्ञान'],
  ur: ['مصنوعی ذہانت کی خبریں', 'ہفتے کا موسم', 'کھیلوں کے نتائج', 'خلائی سائنس'],
  fa: ['اخبار هوش مصنوعی', 'وضعیت آب‌وهوا', 'نتایج فوتبال', 'فناوری روز'],
  id: ['Berita AI hari ini', 'Prakiraan cuaca', 'Skor sepak bola', 'Teknologi terbaru'],
  ms: ['Berita AI hari ini', 'Cuaca minggu ini', 'Keputusan bola sepak', 'Teknologi baharu'],
  bn: ['এআই সংবাদ', 'সপ্তাহের আবহাওয়া', 'ফুটবল ফলাফল', 'বিজ্ঞান ও প্রযুক্তি'],
  ko: ['오늘의 AI 뉴스', '이번 주 날씨', '축구 경기 결과', '우주 과학'],
  nl: ['AI-nieuws vandaag', 'Weer deze week', 'Voetbaluitslagen', 'Natuurfotografie'],
  pl: ['Wiadomości AI', 'Pogoda w tym tygodniu', 'Wyniki meczów', 'Nauka i technika'],
  sv: ['AI-nyheter idag', 'Vädret i veckan', 'Fotbollsresultat', 'Teknik och vetenskap'],
  sw: ['Habari za AI leo', 'Hali ya hewa wiki hii', 'Matokeo ya soka', 'Sayansi na teknolojia'],
});
