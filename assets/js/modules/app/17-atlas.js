/* --- modules/app/17-atlas.js --- */
const AtlasUI = (() => {
  'use strict';
  const { L, fmt, finite } = Hub,
    E = (x) => esc(x ?? '');
  let serial = 0;
  const shapes = {
    globe:
      '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    book: '<path d="M3 5c4-1 6-.6 9 1.4C15 4.4 17 4 21 5v14c-4-1-6-.6-9 1.2C9 18.4 7 18 3 19zM12 6.5V20"/>',
    science:
      '<path d="M8 3h8m-6 0v6L4 18a1.6 1.6 0 0 0 1.4 2.5h13.2A1.6 1.6 0 0 0 20 18l-6-9V3M7 15h10"/>',
    code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
    money: '<path d="M3 17V7m0 10h18M6 13l4-4 4 2 6-7m-5 0h5v5"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h5v4H7zm8 0h3m-3 4h3M7 16h11"/>',
    sport:
      '<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.5 4h-5L8 11zm0-5v5m4 3 4.5-1.5M15 15l2.5 4M9 15l-2.5 4M8 11l-5-1.5"/>',
    sky: '<path d="M5 18.8a4.5 4.5 0 0 1 0-9c.6-4.6 7.4-5.7 9.5-.8a4.9 4.9 0 1 1 3 9.8z"/><path d="M18.5 2v2m3 1 1-1"/>',
    loc: '<path d="M19.4 10.5c0 5.3-7.4 11-7.4 11s-7.4-5.7-7.4-11a7.4 7.4 0 1 1 14.8 0z"/><circle cx="12" cy="10" r="2.5"/>',
    gps: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
    search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    drop: '<path d="M12 2s7 7.5 7 13a7 7 0 0 1-14 0c0-5.5 7-13 7-13z"/>',
    wind: '<path d="M2.5 9h11a3 3 0 1 0-3-3M2 13h16a3 3 0 1 0-1-5.8M5 17h7a2.8 2.8 0 1 1-2.8 2.8"/>',
    levels: '<path d="M4 16v4m5-8v8m5-12v12m5-16v16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    switch: '<path d="M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4"/>',
    spark:
      '<path d="M12 2c1.5 6.3 3.7 8.5 10 10-6.3 1.5-8.5 3.7-10 10C10.5 15.7 8.3 13.5 2 12c6.3-1.5 8.5-3.7 10-10Z"/>',
  };
  const I = (k) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[k] || shapes.layers}</svg>`;
  function glyph(t) {
    const sun =
        '<g stroke="#ffcf65" stroke-width="3.4" stroke-linecap="round"><path d="M34 4v4m0 30v4M15 23h4m30 0h4M20 9l3 3m22 22 3 3M20 37l3-3M45 12l3-3"/></g><circle cx="34" cy="23" r="11" fill="#ffc04a"/><circle cx="31.5" cy="20.5" r="7.8" fill="#ffd978"/>',
      cloud =
        '<path d="M16 48a10 10 0 0 1-1.2-20 14.5 14.5 0 0 1 27.8-2.8A11.7 11.7 0 1 1 45 48Z" fill="#aacbe5"/><path d="M15 44a8.6 8.6 0 0 1-1-17.1 13 13 0 0 1 25.1-2.2A9.7 9.7 0 1 1 42 44Z" fill="#f3f9ff"/>';
    let shape =
      t === 'sun'
        ? `<g transform="translate(-10 -2) scale(1.25)">${sun}</g>`
        : t === 'night'
          ? '<path d="M44 12a21 21 0 1 1-24 32A22.5 22.5 0 0 0 44 12z" fill="#ffda82"/><path d="m21 8 1.7 5.2L28 15l-5.3 1.7L21 22l-1.7-5.3L14 15l5.3-1.8z" fill="#ddeaff"/>'
          : (t === 'partly' ? '<g transform="translate(11 -1) scale(.84)">' + sun + '</g>' : '') +
            cloud +
            (t === 'rain'
              ? '<path d="m21 51-3 5m13-5-3 5m13-5-3 5" stroke="#5cace8" stroke-width="3.8" stroke-linecap="round"/>'
              : t === 'storm'
                ? '<path d="m30 40-7 12h7l-2 8 11-14h-8l4-6z" fill="#ffca5b"/>'
                : t === 'snow'
                  ? '<g fill="#b6efff"><circle cx="22" cy="53" r="2.5"/><circle cx="34" cy="56" r="2.5"/><circle cx="43" cy="51" r="2.5"/></g>'
                  : '');
    return `<svg class="at-glyph" viewBox="0 0 64 64" aria-hidden="true">${shape}</svg>`;
  }
  const label = (k, f) =>
    ({
      goldmarket: L('ذهب السوق المحلي', 'Local gold market'),
      goldref: L('المرجع العالمي المحوّل', 'Converted spot reference'),
      marketlinks: L('مواقع تسعير السوق', 'Market pricing sites'),
      localnews: L('أخبار السوق والمنطقة', 'Regional news'),
      fixtures: L('المباريات والنتائج', 'Fixtures & results'),
      phonespec: L('مواصفات من المصنّع', 'Manufacturer specifications'),
      phonereviews: L('مراجعات وأدلة شراء', 'Reviews & buying guides'),
      phonenews: L('جديد الهواتف', 'Handset news'),
      phonebench: L('اختبارات الشاشة والبطارية', 'Display & battery tests'),
      phonerepair: L('الصيانة وقابلية الإصلاح', 'Repair & service'),
      phonelocal: L('خيارات من سوقك', 'Local buying options'),
      forecast: L('التوقعات الجوية', 'Weather forecast'),
      air: L('جودة الهواء', 'Air quality'),
      sunrise: L('الشروق والغروب', 'Sunrise & sunset'),
      sensor: L('محطات رصد قريبة', 'Nearby monitoring stations'),
      marine: L('حالة البحر', 'Sea conditions'),
      flood: L('تصريف الأنهار', 'River discharge'),
      usgs: L('الزلازل المسجّلة', 'Recorded earthquakes'),
      eonet: L('الأحداث البيئية', 'Environmental events'),
      metalunits: L('العيارات ووحدات الوزن', 'Purity & weight equivalents'),
      fxbasket: L('العملات المقابلة', 'Cross rates'),
      cryptohistory: L('إغلاقات يومية بالدولار', 'Daily closes in USD'),
      historyfx: L('حركة سعر الصرف', 'Exchange-rate history'),
      frankfurter: L('سعر الصرف المرجعي', 'Reference exchange rate'),
      currency: L('مرجع صرف إضافي', 'Additional reference rate'),
      erapi: L('أسعار الصرف', 'Exchange rates'),
      coinbase: L('السعر الفوري', 'Spot quote'),
      kraken: L('التداول وحركة السعر', 'Trading & price movement'),
      metal: L('مرجع المعادن العالمي', 'Global metals reference'),
      openlibrary: L('الكتب والمؤلفون', 'Books & authors'),
      openalex: L('أوراق علمية', 'Scholarly works'),
      crossref: L('مراجع ومنشورات', 'References & publications'),
      wikidata: L('سجلات معرفية', 'Knowledge records'),
      wikipedia: L('مقالات موسوعية', 'Encyclopedia articles'),
      wikivoyage: L('أدلة السفر', 'Travel guides'),
      wikibooks: L('كتب تعليمية', 'Educational books'),
      wikisource: L('نصوص ووثائق', 'Texts & documents'),
      archive: L('مواد مؤرشفة', 'Archived texts'),
      hn: L('نقاشات التقنية', 'Technology discussions'),
      hn_top: L('الأعلى على Hacker News', 'Top stories on Hacker News'),
      gdelt: L('تغطية إخبارية', 'News coverage'),
      worldrss: L('أخبار العالم', 'World news'),
      quran: L('الآيات والتفاسير', 'Verses & commentary'),
      fawazquran: L('النص القرآني', 'Quranic text'),
      hadith: L('نصوص الأحاديث', 'Hadith texts'),
      github: L('مستودعات برمجية', 'Software repositories'),
      worldbank: L('سلسلة المؤشرات', 'Indicator series'),
    })[k] ||
    f ||
    Hub.tools[k]?.name ||
    '';
  const btn = (cmd, text, icon, k = '', extra = '') =>
      `<button class="at-btn ${extra}" type="button" data-at="${E(cmd)}" ${k ? 'data-key="' + E(k) + '"' : ''}>${icon ? I(icon) : ''}<span>${E(text)}</span></button>`,
    goAI = () =>
      `<button class="at-continue" type="button" data-at="continue" title="${E(L('متابعة في Core AI', 'Continue in Core AI'))}" aria-label="${E(L('متابعة في Core AI', 'Continue in Core AI'))}">${I('spark')}</button>`,
    stamp = (s) =>
      E(
        String(s || '')
          .replace('T', ' ')
          .replace(/\.\d{3}Z$/, ' UTC')
          .replace(/Z$/, ' UTC'),
      ),
    clock = (t) =>
      String(t || '').match(/(?:T|\s)(\d{2}:\d{2})/)?.[1] || String(t || '').slice(0, 5),
    day = (t) => {
      if (!t) return '';
      try {
        return new Intl.DateTimeFormat(lang, {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          timeZone: 'UTC',
        }).format(new Date(t.slice(0, 10) + 'T12:00Z'));
      } catch {
        return t;
      }
    };
  function cap(title, sub, icon) {
    return `<div class="at-cap"><div><i>${I(icon || 'layers')}</i><h3>${E(title)}</h3></div>${sub ? `<small dir="auto">${E(sub)}</small>` : ''}</div>`;
  }
  const certainBox = (b) => b?.type === 'weather' || b?.type === 'metric' || b?.type === 'finance';
  function wxHero(b, app = false) {
    const forecast = b.offset && b.days[b.offset],
      night = !forecast && b.day === 0,
      icon = Hub.wxType(forecast ? forecast.code : b.code, night ? 0 : 1);
    const hi = forecast || b.days[0],
      title = forecast ? day(forecast.date) : L('الآن', 'Now'),
      desc = forecast ? forecast.desc || L('التوقع اليومي', 'Daily forecast') : b.desc;
    return `<section class="at-weather ${app ? 'at-full' : ''} ${night ? 'at-night' : ''}" aria-label="${E(L('الطقس', 'Weather'))}"><div class="at-skyart" aria-hidden="true"><i></i><i></i><i></i></div><div class="at-wxmain"><div class="at-wxhead"><span class="at-eyebrow">${I('sky')}<bdi>Core Weather</bdi></span>${!app ? btn('openwx', L('التوقعات كاملة', 'Full forecast'), 'diagonal', '', 'at-glass') : ''}</div><div class="at-wxbody"><div><h2>${E(b.place.name)}</h2><span class="at-subplace">${E([b.place.admin1 !== b.place.name ? b.place.admin1 : '', b.place.country].filter(Boolean).join(' · '))}</span><div class="at-temps"><strong dir="ltr">${E(fmt(forecast ? forecast.hi : b.temp, 0))}<sup>°C</sup></strong><div><b>${E(desc)}</b><small>${E(title)}${finite(hi?.hi) && finite(hi?.lo) ? ' · ' + L('ع', 'H') + ' ' + E(fmt(hi.hi, 0)) + '° / ' + L('ص', 'L') + ' ' + E(fmt(hi.lo, 0)) + '°' : ''}</small></div></div></div><div class="at-sceneicon">${glyph(icon)}</div></div><div class="at-obstime"><span>${I('clock')}<bdi>${stamp(b.time)} · ${E(b.tz || '')}</bdi></span><bdi>${E(b.brand)}</bdi></div></div>${
      app
        ? ''
        : `<div class="at-wxside">${[
            [L('الرطوبة', 'Humidity'), b.humidity, '%', 'drop'],
            [L('الرياح', 'Wind'), b.wind, 'km/h', 'wind'],
            [L('الضغط', 'Pressure'), b.pressure, 'hPa', 'levels'],
          ]
            .filter((v) => finite(v[1]))
            .map(
              ([n, v, u, i]) =>
                `<div>${I(i)}<span>${E(n)}</span><b dir="ltr">${E(fmt(v))} <small>${E(u)}</small></b></div>`,
            )
            .join('')}</div>`
    }</section>`;
  }
  function hours(b) {
    if (!b.hours.length) return '';
    return `<section class="at-module at-hourmod">${cap(L('ساعة بساعة', 'Hourly forecast'), b.tz, 'clock')}<div class="at-hourrail" tabindex="0" aria-label="${E(L('التوقعات بالساعة', 'Hourly temperatures'))}">${b.hours
      .slice(0, 36)
      .map(
        (h) =>
          `<div class="at-hour"><time dir="ltr" title="${E(h.time)}">${E(clock(h.time))}</time>${glyph(Hub.wxType(h.code, /^(?:0[0-5]|1[89]|2[0-3]):/.test(clock(h.time)) ? 0 : 1))}<b dir="ltr">${E(fmt(h.temp, 0))}°</b>${finite(h.rain) ? `<small dir="ltr">${E(fmt(h.rain, 0))}%</small>` : ''}</div>`,
      )
      .join('')}</div></section>`;
  }
  function days(b) {
    if (!b.days.length) return '';
    const lo = Math.min(...b.days.map((d) => +d.lo)),
      hi = Math.max(...b.days.map((d) => +d.hi)),
      pct = (n) => Math.max(0, Math.min(100, (100 * (n - lo)) / (hi - lo || 1)));
    return `<section class="at-module">${cap(L('التوقعات اليومية', 'Daily forecast'), L('الصغرى / العظمى', 'Low / high') + ' · °C', 'cal')}<div class="at-week">${b.days
      .slice(0, 8)
      .map(
        (d, i) =>
          `<div class="at-day"><strong>${E(day(d.date))}</strong><span class="at-daysky">${glyph(Hub.wxType(d.code))}<small>${E(d.desc || '')}</small></span><div class="at-range" dir="ltr"><b>${E(fmt(d.lo, 0))}°</b><i><span style="left:${pct(+d.lo).toFixed(1)}%;width:${Math.max(3, pct(+d.hi) - pct(+d.lo)).toFixed(1)}%"></span></i><b>${E(fmt(d.hi, 0))}°</b></div></div>`,
      )
      .join('')}</div></section>`;
  }
  function wxDetails(b) {
    const d = b.days[0],
      m = [
        [L('الحرارة المحسوسة', 'Feels like'), b.feels, '°C', 'sun'],
        [L('الرطوبة', 'Humidity'), b.humidity, '%', 'drop'],
        [L('سرعة الرياح', 'Wind speed'), b.wind, 'km/h', 'wind'],
        [L('الضغط الجوي', 'Air pressure'), b.pressure, 'hPa', 'levels'],
      ].filter((x) => finite(x[1]));
    return `<section class="at-module">${cap(L('الظروف الحالية', 'Current conditions'), b.brand, 'sky')}<div class="at-metrics">${m.map(([n, v, u, k]) => `<div>${I(k)}<small>${E(n)}</small><b dir="ltr">${E(fmt(v))} <em>${u}</em></b></div>`).join('')}</div></section>`;
  }
  function gView10(b) {
    const r = b.active,
      dealer = b.kind === 'dealer',
      date = (t) =>
        String(t || '')
          .replace('T', ' ')
          .replace(/(\.\d+)?Z$/, ' UTC'),
      currency = b.m[1],
      chart = () => {
        const n = r.points || [];
        if (n.length < 2) return '';
        const lo = Math.min(...n),
          hi = Math.max(...n),
          coords = n
            .map((v, i) =>
              [2 + (i * 96) / (n.length - 1), 32 - ((v - lo) / (hi - lo || 1)) * 27].join(','),
            )
            .join(' ');
        return `<svg class="g-chart" viewBox="0 0 100 36" role="img" aria-label="${E(L('اتجاه سعر شراء الغرام', 'Customer buy price trend'))}"><polyline points="${coords}" stroke="currentColor" stroke-width="2.3" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
      };
    return `<section class="g10" data-gold10="${E(b.kind)}"><div class="g-head"><div><span class="g-type">${E(dealer ? L('عروض الصاغة · سوق محلي', 'Dealer offers · local market') : L('مرجع عالمي · ليس سعر الصاغة', 'Global reference · not a dealer quote'))}</span><h2>${E(L('الذهب · ', 'Gold · ') + L(b.m[2], b.m[3]))}</h2></div>${goAI()}</div><p class="g-mark">${E(L('عيار ' + r.k, r.k + 'K') + ' · ' + (dealer ? L('تشتري الغرام', 'You buy one gram') : L('قيمة الغرام', 'Reference per gram')))}</p><div class="g-value"><div><b class="g-stat" dir="auto">${E(fmt(r.pay, 2))}</b> <bdi class="g-unit">${E(b.unit)}</bdi></div>${chart()}</div><p class="g-move">${finite(r.delta) ? E((r.delta > 0 ? L('ارتفاع ', 'Up ') : r.delta < 0 ? L('انخفاض ', 'Down ') : L('دون تغيّر ', 'Unchanged ')) + fmt(Math.abs(r.delta), 2) + ' ' + b.unit + ' · ' + L('مقارنة بـ ', 'versus ') + date(r.prior).slice(0, 10)) : E(L('لا تتوفر حركة قابلة للمقارنة من هذا المصدر.', 'No comparable movement from this source.'))}</p><table class="g-table"><thead><tr><th>${E(L('العيار', 'Karat'))}</th><th>${E(dealer ? L('تشتري من التاجر', 'Customer pays') : L('قيمة الغرام', 'Per gram'))}</th>${dealer ? `<th>${E(L('تبيع للتاجر', 'Customer receives'))}</th>` : ''}</tr></thead><tbody>${b.table.map((v) => `<tr><th scope="row"><bdi>${E(v.k)}K</bdi></th><td>${E(fmt(v.pay, 2))}</td>${dealer ? `<td>${E(fmt(v.receive, 2))}</td>` : ''}</tr>`).join('')}</tbody></table>${r.vendor ? `<p class="g-source">${E(L('أفضل عرض شراء للمستخدم: ', 'Lowest customer buy offer: ') + r.vendor + ' · ' + L('أعلى إعادة بيع: ', 'Highest resale offer: ') + r.backVendor)}</p>` : ''}<p class="g-source"><a href="${E(b.link)}" target="_blank" rel="noopener noreferrer">${E(b.brand)}</a> · <bdi>${E(date(r.time))}</bdi> ${r.stale ? E(L('· قراءة قديمة', '· older observation')) : ''}</p>${b.fx ? `<p class="g-source">FX · ${E(b.fx)}</p>` : ''}<p class="g-note">${E(b.note)}</p></section>`;
  }

  function metric(b, stream = false) {
    const it = (b.items || []).filter((v) => v[1] !== '' && v[1] != null),
      isF = b.type === 'finance',
      title = b.place?.name || b.title,
      value =
        typeof b.value === 'number'
          ? fmt(b.value, isF ? (Math.abs(b.value) < 1 ? 6 : 2) : 2)
          : b.value;
    return `<section class="at-metric ${isF ? 'at-finance' : b.tone === 'amber' ? 'at-amber' : 'at-aqua'}"><div class="at-methead"><span class="at-eyebrow">${I(isF ? 'money' : b.tone === 'amber' ? 'sun' : 'levels')}${E(b.title)}</span><bdi>${E(b.brand)}</bdi></div><div class="at-metbody"><div>${b.place ? `<h3>${E(Hub.placeName(b.place))}</h3>` : b.kind === 'fx' ? `<h3 dir="ltr">${E(fmt(b.amount, 4))} ${E(b.base)} <span>→</span> ${E(b.quote)}</h3>` : ''}<div class="at-number"><bdi>${E(value)}</bdi><small>${E(b.unit)}</small></div>${b.time ? `<p><bdi>${stamp(b.time)}</bdi></p>` : ''}</div><div class="at-miniitems">${it
      .slice(0, 4)
      .map((v) => `<div><span dir="auto">${E(v[0])}</span><bdi>${E(v[1])} ${E(v[2])}</bdi></div>`)
      .join(
        '',
      )}</div></div>${b.note ? `<p class="at-metnote">${E(b.note)}</p>` : ''}${b.kind === 'fx' && !stream ? btn('convert', L('تعديل التحويل', 'Edit conversion'), 'switch', '', 'at-flat') : ''}</section>`;
  }
  function trend(b) {
    if (b.points.length < 2) return '';
    const vs = b.points.map((x) => +x.value),
      mn = Math.min(...vs),
      mx = Math.max(...vs),
      h = 82,
      w = 720,
      y = (v) => 9 + (mx === mn ? 0.5 : (mx - v) / (mx - mn)) * (h - 18),
      points = vs
        .map((v, i) => ((i * w) / (vs.length - 1)).toFixed(1) + ',' + y(v).toFixed(1))
        .join(' '),
      delta = 100 * (vs.at(-1) / vs[0] - 1),
      up = delta >= 0,
      id = 'at-spark-' + ++serial;
    return `<div class="at-trend"><div><bdi>${E(b.label)}</bdi><strong dir="ltr">${up ? '+' : ''}${E(fmt(delta, 3))}%</strong></div><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#31836a" stop-opacity=".22"/><stop offset="1" stop-color="#31836a" stop-opacity="0"/></linearGradient></defs><polygon points="0,${h} ${points} ${w},${h}" fill="url(#${id})"/><polyline points="${points}" fill="none" stroke="#31896c" stroke-linejoin="round" stroke-width="2.3" vector-effect="non-scaling-stroke"/></svg><div dir="ltr"><time>${E(b.points[0].name)}</time><time>${E(b.points.at(-1).name)}</time></div></div>`;
  }
  function hit(v) {
    return `<article class="at-hit"><a target="_blank" rel="noopener noreferrer" href="${E(v.url)}" dir="auto">${E(v.title)}</a>${v.snippet ? `<p dir="auto">${E(v.snippet)}</p>` : ''}${v.stamp ? `<small dir="auto">${stamp(v.stamp)}</small>` : ''}</article>`;
  }
  const loading = () =>
      `<div class="at-wait" role="status"><i></i>${E(L('جارٍ تحميل البيانات…', 'Loading data…'))}</div>`,
    choose = () => btn('place', L('تحديد المكان', 'Choose location'), 'loc'),
    empty = (p, z) =>
      `<div class="at-status"><p>${E(z?.caption || (z?.state === 'failed' ? L('تعذّر الوصول إلى هذا المصدر.', 'This source could not be reached.') : L('لا توجد سجلات مطابقة.', 'No matching records.')))}</p>${z?.id === 'localnews' && z.box?.newsLink ? `<a class="at-btn" target="_blank" rel="noopener noreferrer" href="${E(z.box.newsLink)}">${E(L('افتح البحث في الأخبار', 'Open news search'))} ↗</a>` : ''}${z?.box?.type === 'place' ? choose() : z?.state === 'failed' ? btn('retry', L('إعادة المحاولة', 'Try again'), 'switch', z.id) : ''}</div>`;
  function top(p) {
    const primary = p.sections.get(p.primary),
      z =
        primary?.state === 'failed' || (primary?.state === 'empty' && !primary.box)
          ? [...p.sections.values()].find((v) => v.state === 'ok') || primary
          : primary,
      kind = Hub.groups[Hub.groupOf(p.id)][2],
      b = z?.box;
    const badge = `<div class="at-topichead"><span>${I(kind)}${E(Hub.nameOf(p.id))}</span>${goAI()}</div>`;
    if (p.busyClass) return `<div class="at-topflat">${loading()}</div>`;
    if (!z || z.state === 'loading') return `<div class="at-topflat">${badge}${loading()}</div>`;
    if (b?.type === 'gold10') return gView10(b);
    if (b?.type === 'weather') return wxHero(b);
    if (certainBox(b)) return metric(b);
    const r = z.rows[0];
    return `<div class="at-topflat">${badge}${r ? `<div class="at-feature"><a target="_blank" rel="noopener noreferrer" dir="auto" href="${E(r.url)}">${E(r.title)}</a><p dir="auto">${E(r.snippet || '')}</p></div>` : empty(p, z)}</div>`;
  }
  function section(p, z, skip = new Set()) {
    const b = z.box;
    if (b?.type === 'gold10')
      return z.id === p.primary
        ? ''
        : `<section class="at-module" data-section="${E(z.id)}">${gView10(b)}</section>`;
    if (b?.type === 'weather') return hours(b) + days(b) + wxDetails(b);
    if (z.id.startsWith('phone') && z.state !== 'ok' && z.id !== p.primary) return '';
    const title = label(z.id, z.brand),
      icon = Hub.groups[Hub.groupOf(p.id)][2];
    let rows = z.rows.filter((r) => !skip.has(r.url));
    if (z.state === 'ok' && z.id === 'wikipedia' && !rows.length) return '';
    const limit = p.folds[z.id] || 8;
    const block = `<section class="at-module" data-section="${E(z.id)}">${cap(title, z.brand === title ? '' : z.brand, icon)}${z.caption && z.state === 'ok' ? `<p class="at-secnote" dir="auto">${E(z.caption)}</p>` : ''}${z.state === 'loading' ? loading() : b?.type === 'trend' ? trend(b) : b && certainBox(b) && p.primary !== z.id ? metric(b, true) : ''}${z.state === 'ok' && (!certainBox(b) || z.rows.length > 1) ? `<div class="at-hits">${rows.slice(0, limit).map(hit).join('')}</div>${rows.length > limit ? btn('moreRows', L('نتائج أكثر', 'More results'), 'down', z.id) : ''}` : z.state === 'ok' && certainBox(b) && p.primary === z.id ? `<div class="at-hits">${z.rows.slice(0, 1).map(hit).join('')}</div>` : z.state !== 'loading' && z.state !== 'ok' ? empty(p, z) : ''}</section>`;
    return block;
  }
  function stream(p, skip = [], app = false) {
    if (!p.primary || p.busyClass) return '';
    const seen = new Set(skip);
    const parts = [];
    for (const z of p.sections.values()) {
      if (app && z.id === p.primary && z.state !== 'ok') continue;
      const html = section(p, z, seen);
      if (html) parts.push(html);
      z.rows.forEach((r) => seen.add(r.url));
    }
    const opts = (Hub.related[p.id] || []).filter((k) => Hub.tools[k] && !p.sections.has(k));
    return `<div class="at-streamgrid">${parts.join('')}</div>${!app && opts.length ? `<div class="at-related"><h3>${E(L('استكشف أيضًا', 'Explore further'))}</h3><div>${opts.map((id) => btn('source', label(id), null, id)).join('')}</div></div>` : ''}`;
  }
  function apply(container, html) {
    if (container._atlas !== html) {
      container._atlas = html;
      container.innerHTML = html;
    }
  }
  return {
    I,
    L,
    E,
    glyph,
    cap,
    btn,
    choose,
    top,
    stream,
    apply,
    wxHero,
    label,
    loading,
    empty,
    stamp,
  };
})();

/* Directory is presentation/navigation, deliberately separate from Hub's internal intents. */
const Directory10 = (() => {
  const groups = [
    [
      [
        ['ai', 'الذكاء الاصطناعي', 'Core AI', 'intelligence'],
        ['all', 'البحث العام', 'General Search', 'discovery'],
      ],
      [
        ['images', 'الصور', 'Images', 'images'],
        ['videos', 'الفيديو', 'Videos', 'video'],
        ['audio', 'الصوتيات', 'Audio', 'audio'],
      ],
      [['islam', 'البحث الإسلامي', 'Islamic Search', 'islamic']],
      [
        ['science', 'الأبحاث والعلوم', 'Research & Science', 'research'],
        ['files', 'الملفات والمستندات', 'Files & Documents', 'documents'],
      ],
      [['maps', 'الخرائط والأماكن', 'Maps & Places', 'cartography']],
      [
        ['finance', 'المال والأسواق', 'Money & Markets', 'money'],
        ['news', 'الأخبار', 'News', 'news'],
        ['weather', 'الطقس والمناخ', 'Weather & Climate', 'climate'],
      ],
    ],
    [
      [
        ['shopping', 'التسوّق والمنتجات', 'Shopping & Products', 'shopping'],
        ['travel', 'السفر والسياحة', 'Travel & Tourism', 'travel'],
      ],
      [['education', 'التعليم والتعلّم', 'Education & Learning', 'education']],
      [
        ['sports', 'الرياضة', 'Sports', 'sport'],
        ['tech', 'التقنية والبرمجة', 'Technology & Programming', 'code'],
        ['outings', 'الخروج والترفيه', 'Going Out & Entertainment', 'outings'],
      ],
    ],
    [
      [
        ['jobs', 'الوظائف والعمل', 'Jobs & Work', 'jobs'],
        ['estate', 'العقارات', 'Real Estate', 'estate'],
      ],
      [['books', 'الكتب', 'Books', 'books']],
      [
        ['cars', 'السيارات', 'Cars', 'cars'],
        ['aviation', 'الطيران والنقل', 'Aviation & Transport', 'flight'],
        ['events', 'الفعاليات', 'Events', 'events'],
      ],
      [
        ['law', 'القانون والحكومة', 'Law & Government', 'law'],
        ['communities', 'المجتمعات والنقاشات', 'Communities & Discussions', 'community'],
      ],
    ],
  ];
  const flat = groups.flat(2),
    by = (id) => flat.find((x) => x[0] === id),
    titles = [
      null,
      ['الخدمات والاكتشاف', 'Services & Discovery'],
      ['تصنيفات إضافية', 'More Categories'],
    ];
  function contents(link) {
    let i = 0;
    return (
      `<header class="dr-head"><div><span class="dr-kicker" lang="en" dir="ltr"><i></i>CORE DIRECTORY</span><h1>${esc(Hub.L('التصنيفات', 'Categories'))}</h1></div><span class="dr-counter"><b dir="ltr">26</b><i></i>${esc(Hub.L('مجالًا', 'fields'))}</span></header>` +
      groups
        .map(
          (rows, gi) =>
            `<section class="dr-group" ${gi ? 'aria-labelledby="dr-group-' + gi + '"' : ''}>${gi ? `<div class="dr-sep"><h2 id="dr-group-${gi}">${esc(Hub.L(...titles[gi]))}</h2><i></i></div>` : ''}${rows.map((row) => `<div class="dr-row dr-${row.length}">${row.map(([id, ar, en, img]) => `<a class="dr-card dr-art-${img}" data-category="${id}" href="${esc(link(id))}" aria-label="${esc(ar + ' · ' + en)}"><span class="dr-photo" aria-hidden="true"></span><span class="dr-caption"><strong lang="ar" dir="rtl">${ar}</strong><small lang="en" dir="ltr">${en}</small></span></a>`).join('')}</div>`).join('')}</section>`,
        )
        .join('')
    );
  }
  function dormant(id, up, all, shortcut = '') {
    const a = by(id);
    return `<div class="dr-crumb"><a href="${esc(up)}">${esc(Hub.L('التصنيفات', 'Categories'))}</a><span>/</span>${esc(Hub.L(a[1], a[2]))}</div><div class="dr-cover dr-art-${a[3]}"><span class="dr-photo"></span><div class="dr-caption"><h1 lang="ar">${a[1]}</h1><small lang="en" dir="ltr">${a[2]}</small></div></div><div class="dr-status"><span class="dr-kicker" dir="ltr"><i></i>CORE DIRECTORY</span><p>${shortcut ? esc(Hub.L('يمكنك البحث في مصادر هذا المجال ضمن نتائج «الكل».', 'You can explore sources in this field in All.')) : esc(Hub.L('هذا القسم قيد التجهيز. يمكنك متابعة بحثك في «الكل».', 'This section is not available yet. You can continue your search in All.'))}</p>${shortcut ? `<a href="${esc(shortcut)}">${esc(Hub.L('ابحث في هذا المجال', 'Search this field'))} ${AtlasUI.I('arrow')}</a> · ` : ''}<a href="${esc(all)}">${esc(Hub.L('البحث العام', 'General search'))} ${AtlasUI.I('arrow')}</a></div>`;
  }
  return { by, contents, dormant };
})();

/* Coarse region: consent precedes either network lookup. No raw IP, coordinates in a
   search term, inferred chat history or precise GPS are stored or fanned out. */
const Region10 = (() => {
  let seq = 0,
    ctl = null,
    working = false,
    status = '';
  const KEY = 'core:area:choice:v10',
    choice = () => store.get(KEY, '');
  const L = (a, b) => Hub.L(a, b),
    box = $('#rg10');
  function discard() {
    seq++;
    ctl?.abort();
    working = false;
    status = '';
  }
  function manual(p) {
    discard();
    Hub.savePlace(p ? { ...p, via: 'manual' } : null);
    store.set(KEY, p ? 'manual' : 'off');
    update();
    dispatchEvent(new Event('core-region'));
  }
  /* No region question. The network estimate runs silently at startup (Geo11); this card appears only
    inside search results when the active service genuinely needs a location (weather and the like)
    and none could be determined. */
  let lastCard = '';
  function needed() {
    const all = !$('#v-search').hidden && !$('#cs-all').hidden;
    if (!all || Hub.getPref()) return false;
    const intent = $('#at-top').dataset.intent || '';
    return !!intent && Hub.groupOf(intent) === 'environment';
  }
  function update() {
    const all = !$('#v-search').hidden && !$('#cs-all').hidden,
      host = all ? $('#cs-all') : null;
    if (host && box.parentNode !== host) host.insertBefore(box, $('#at-top'));
    const active = host && (working || status || needed());
    box.hidden = !active;
    box.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (box.hidden) {
      lastCard = '';
      return;
    }
    const html = working
      ? `<p role="status">${esc(L('جارٍ تحديد الموقع التقريبي…', 'Finding your approximate location…'))}</p><button data-rg="off">${esc(L('إلغاء', 'Cancel'))}</button>`
      : `<b>${esc(L('هذه الخدمة تحتاج إلى موقعك', 'This service needs your location'))}</b><p>${esc(status || L('لم نتمكن من تقدير موقعك من الشبكة. حدّد موقع الجهاز أو اكتب مدينة لعرض هذه النتائج.', 'Your location could not be estimated from the network. Use the device location or enter a city to show these results.'))}</p><div><button data-rg="device">${esc(L('استخدم موقعي', 'Use my location'))}</button><button data-rg="manual">${esc(L('أدخل مدينة', 'Enter a city'))}</button></div>`;
    if (html !== lastCard) {
      lastCard = html;
      box.innerHTML = html;
    }
  }
  async function network(s) {
    const r = await fetch('https://get.geojs.io/v1/ip/geo.json', {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: s,
    });
    if (!r.ok) throw Error('region');
    const v = await r.json(),
      cc = String(v.country_code || '').toUpperCase(),
      lat = Number(v.latitude),
      lon = Number(v.longitude);
    if (
      !/^[A-Z]{2}$/.test(cc) ||
      !Number.isFinite(lat + lon) ||
      Math.abs(lat) > 90 ||
      Math.abs(lon) > 180
    )
      throw Error('region');
    return {
      cc,
      lat: Math.round(lat * 10) / 10,
      lon: Math.round(lon * 10) / 10,
      country: String(v.country || cc),
      name: String(v.city || v.region || v.country || cc),
      admin1: String(v.region || ''),
      tz: String(v.timezone || ''),
      via: 'ip',
    };
  }
  async function start(k) {
    discard();
    const t = seq;
    ctl = new AbortController();
    const c = ctl;
    working = true;
    update();
    try {
      let p = null;
      if (k === 'device')
        try {
          p = await Hub.locate(c.signal);
          if (!p?.cc) p = null;
          else p = { ...p, via: 'device' };
        } catch {}
      if (!p && !c.signal.aborted) {
        const tm = setTimeout(() => c.abort(), 4200);
        try {
          p = await network(c.signal);
        } finally {
          clearTimeout(tm);
        }
      }
      if (!p || c.signal.aborted || seq !== t) throw Error();
      Hub.savePlace({ ...p, lat: Math.round(p.lat * 10) / 10, lon: Math.round(p.lon * 10) / 10 });
      store.set(KEY, p.via);
      status = '';
      dispatchEvent(new Event('core-region'));
    } catch {
      if (seq === t)
        status = L(
          'تعذّر تحديد المنطقة. اكتب مدينة أو تابع من دون تخصيص.',
          'Could not determine a region. Enter a city or continue without personalization.',
        );
    } finally {
      if (t === seq) {
        working = false;
        update();
      }
    }
  }
  box.onclick = (e) => {
    const k = e.target.closest('[data-rg]')?.dataset.rg;
    if (!k) return;
    if (k === 'off') {
      manual(null);
      return;
    }
    if (k === 'manual') {
      AtlasDesk.place(manual, { pref: true });
      return;
    }
    void start(k);
  };
  function setup() {
    update(); /* The first-visit choice is non-blocking, including in an opaque file preview. */
  }
  return { update, manual, setup, estimate: () => start('ip') };
})();
window.CoreRegion = Object.freeze({
  getPlace: () => Hub.getPref(),
  setPlace: (p) => Region10.manual(p),
  openPicker: (cb) =>
    AtlasDesk.place(
      (p) => {
        Region10.manual(p);
        cb?.(p);
      },
      { pref: true },
    ),
  estimate: () => Region10.estimate(),
  nameOf: (p) => (p ? Hub.placeName(p) : ''),
});

/* Geo11 — automatic country and language at startup. One GeoJS lookup, no question asked:
   the interface language follows the country (a language the user picked by hand always wins,
   and an unsupported country language falls back to the primary language, English), and the
   approximate location is kept silently for search. Nothing precise is stored. */
const Geo11 = (() => {
  'use strict';
  const BY_LANG = {
    ar: 'AE BH DZ EG IQ JO KW LB LY MA MR OM PS QA SA SD SO SY TN YE KM DJ',
    fr: 'FR BE LU MC SN CI ML BF NE TG BJ GA CG CD CM GN TD MG BI RW HT',
    es: 'ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY GQ PR',
    de: 'DE AT LI',
    it: 'IT SM VA',
    pt: 'PT BR AO MZ CV GW ST TL',
    tr: 'TR AZ',
    ja: 'JP',
    zh: 'CN TW HK MO SG',
    ru: 'RU BY KZ KG',
    hi: 'IN',
    ur: 'PK',
    fa: 'IR AF TJ',
    id: 'ID',
    ms: 'MY BN',
    bn: 'BD',
    ko: 'KR',
    nl: 'NL SR',
    pl: 'PL',
    sv: 'SE',
    sw: 'KE TZ UG',
  };
  const langFor = (cc) =>
    Object.keys(BY_LANG).find((k) => BY_LANG[k].split(' ').includes(cc)) || 'en';
  let lookup = null;
  function fetchGeo() {
    if (lookup) return lookup;
    const c = new AbortController(),
      tm = setTimeout(() => c.abort(), 6500);
    lookup = fetch('https://get.geojs.io/v1/ip/geo.json', {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: c.signal,
    })
      .then((r) => {
        if (!r.ok) throw Error('geo');
        return r.json();
      })
      .then((v) => {
        const cc = String(v.country_code || '').toUpperCase(),
          lat = Number(v.latitude),
          lon = Number(v.longitude);
        if (!/^[A-Z]{2}$/.test(cc)) throw Error('geo');
        return {
          cc,
          lat,
          lon,
          country: String(v.country || cc),
          name: String(v.city || v.region || v.country || cc),
          admin1: String(v.region || ''),
          tz: String(v.timezone || ''),
          via: 'ip',
        };
      })
      .finally(() => clearTimeout(tm));
    return lookup;
  }
  async function start() {
    let g;
    try {
      g = await fetchGeo();
    } catch {
      return;
    }
    if (!store.get('core:lang:manual', '')) {
      const l = langFor(g.cc);
      if (l !== lang && Locale11.codes.includes(l)) {
        lang = l;
        store.set('lang', lang);
        applyLang();
        route();
      }
    }
    if (
      !Hub.getPref() &&
      Number.isFinite(g.lat + g.lon) &&
      Math.abs(g.lat) <= 90 &&
      Math.abs(g.lon) <= 180
    ) {
      Hub.savePlace({ ...g, lat: Math.round(g.lat * 10) / 10, lon: Math.round(g.lon * 10) / 10 });
      store.set('core:area:choice:v10', 'ip');
      Region10.update();
      dispatchEvent(new Event('core-region'));
      if (!$('#v-weather').hidden && !$('#wa-q').value.trim()) route();
    }
  }
  return { start, fetchGeo, langFor };
})();

const AtlasDesk = (() => {
  'use strict';
  const { I, L, E, btn } = AtlasUI,
    d = $('#at-dialog'),
    area = $('#at-dialog-body'),
    hd = $('#at-dialog-title'),
    note = () => area.querySelector('.at-formnote');
  let ticket = 0,
    ctl = null,
    st = null;
  function close() {
    if (d.open) d.close();
    ticket++;
    ctl?.abort();
    st = null;
  }
  d.addEventListener('close', () => {
    if (d.open) return;
    ticket++;
    ctl?.abort();
    st = null;
  });
  $('#at-close').onclick = close;
  d.addEventListener('click', (e) => {
    if (e.target === d) close();
  });
  function mount(kind, p, cb, title) {
    if (d.open) close();
    ticket++;
    ctl = new AbortController();
    st = { kind, p, cb, seq: ticket };
    d.dir = lang === 'ar' ? 'rtl' : 'ltr';
    hd.textContent = title;
    $('#at-close').innerHTML = I('close');
    $('#at-close').setAttribute('aria-label', L('إغلاق', 'Close'));
    area.replaceChildren();
    d.showModal();
    return st;
  }
  function cats(p, cb) {
    mount('cats', p, cb, L('التصنيفات', 'Categories'));
    area.innerHTML = `<div class="at-catgrid">${Object.entries(Hub.groups)
      .map(
        ([k, group]) =>
          `<section><h3>${I(group[2])}${E(L(group[0], group[1]))}</h3><div>${Hub.catalog
            .filter((c) => c.group === k)
            .map(
              (c) =>
                `<button type="button" data-cat="${c.id}" aria-pressed="${p.id === c.id}">${E(Hub.names(c))}${p.id === c.id ? I('check') : ''}</button>`,
            )
            .join('')}</div></section>`,
      )
      .join('')}</div>`;
    area.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
  }
  function commit(x) {
    const cb = st?.cb;
    close();
    cb?.(x);
  }
  area.addEventListener('click', (e) => {
    if (!st) return;
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.cat) {
      commit(b.dataset.cat);
      return;
    }
    if (b.dataset.placeindex !== undefined) commit(st.places?.[Number(b.dataset.placeindex)]);
    if (b.matches('[data-geo]')) void geo();
    if (b.matches('[data-netarea]')) {
      close();
      void Region10.estimate();
    }
    if (b.matches('[data-swap]')) {
      const a = $('#at-from'),
        b = $('#at-to');
      [a.value, b.value] = [b.value, a.value];
    }
    if (b.matches('[data-unset]')) commit(null);
  });
  function place(cb, { pref = false, initial = '' } = {}) {
    mount(
      'place',
      null,
      cb,
      L(pref ? 'موقع نتائج البحث' : 'حدّد المكان', pref ? 'Search location' : 'Choose a place'),
    );
    area.innerHTML = `<form class="at-placeform" id="at-pform"><label for="at-placeq">${E(L('مدينة أو عنوان', 'City or address'))}</label><div class="at-field">${I('search')}<input id="at-placeq" maxlength="170" dir="auto" required autocomplete="off" placeholder="${E(L('اكتب اسم المكان', 'Enter a place name'))}" value="${E(initial)}"><button type="submit">${E(L('بحث', 'Search'))}</button></div></form><p role="status" class="at-formnote"></p><div class="at-places"></div><div class="at-georow"><button type="button" data-geo>${I('gps')}${E(L('استخدم موقعي الحالي', 'Use my current location'))}</button>${pref ? `<button type="button" data-netarea>${E(L('تقدير من الشبكة · GeoJS', 'Network estimate · GeoJS'))}</button>` : ''}${pref && Hub.getPref() ? `<button type="button" data-unset>${E(L('إزالة الموقع', 'Remove location'))}</button>` : ''}</div>`;
    $('#at-pform').onsubmit = async (ev) => {
      ev.preventDefault();
      const t = $('#at-placeq').value.trim();
      if (!t) return;
      const local = ++ticket;
      ctl?.abort();
      ctl = new AbortController();
      note().textContent = L('جارٍ البحث عن المكان…', 'Finding places…');
      area.querySelector('.at-places').replaceChildren();
      try {
        const ps = await Hub.findPlaces(t, ctl.signal);
        if (local !== ticket || !st) return;
        st.places = ps;
        note().textContent = ps.length
          ? L('اختر المكان المطابق:', 'Select the matching place:')
          : L(
              'لم نجد هذا المكان. جرّب اسم مدينة أو منطقة أقرب.',
              'No matches. Try a nearby city or district.',
            );
        area.querySelector('.at-places').innerHTML = ps
          .map(
            (p, i) =>
              `<button type="button" data-placeindex="${i}">${I('loc')}<span>${E(Hub.placeName(p))}</span></button>`,
          )
          .join('');
      } catch {
        if (local === ticket)
          note().textContent = L(
            'تعذّر الوصول إلى دليل الأماكن.',
            'The place directory is unavailable.',
          );
      }
    };
    $('#at-placeq').focus();
  }
  async function geo() {
    const local = ++ticket;
    ctl?.abort();
    ctl = new AbortController();
    note().textContent = L('بانتظار إذن الموقع…', 'Waiting for location permission…');
    try {
      const p = await Hub.locate(ctl.signal);
      if (local === ticket && st) commit(p);
    } catch (e) {
      if (local === ticket && st)
        note().textContent =
          e.code === 1
            ? L(
                'لم يُمنح إذن الموقع. يمكنك كتابة مدينة.',
                'Location permission was not granted. Enter a city instead.',
              )
            : L(
                'تعذّر تحديد الموقع. اكتب مدينة أو أعد المحاولة.',
                'Could not locate this device. Enter a city or try again.',
              );
    }
  }
  function convert(p, cb) {
    mount('fx', p, cb, L('تحويل العملات', 'Currency conversion'));
    const a = p.fx || Hub.fxArgs(p.q),
      opts = (selected) =>
        Object.keys(Hub.units)
          .map((k) => `<option ${k === selected ? 'selected' : ''}>${k}</option>`)
          .join('');
    area.innerHTML = `<form id="at-fin-form" class="at-fin-form"><label>${E(L('المبلغ', 'Amount'))}<input id="at-amount" type="number" step="any" min="0" max="1000000000000000" required value="${E(a.amount)}"></label><div><label>${E(L('من', 'From'))}<select id="at-from" dir="ltr">${opts(a.base)}</select></label><button type="button" data-swap aria-label="${E(L('عكس', 'Swap'))}">${I('switch')}</button><label>${E(L('إلى', 'To'))}<select id="at-to" dir="ltr">${opts(a.quote)}</select></label></div><p role="status" class="at-formnote"></p><button type="submit" class="at-primary">${E(L('تحويل', 'Convert'))}</button></form>`;
    $('#at-fin-form').onsubmit = (e) => {
      e.preventDefault();
      const base = $('#at-from').value,
        quote = $('#at-to').value,
        amount = +$('#at-amount').value;
      if (base === quote) {
        note().textContent = L('اختر عملتين مختلفتين.', 'Choose two different currencies.');
        return;
      }
      if (Number.isFinite(amount) && amount >= 0) commit({ base, quote, amount });
    };
  }
  return { cats, place, convert, close };
})();
const CoreWeather = (() => {
  'use strict';
  const U = AtlasUI,
    { I, L, E, btn } = U,
    screen = $('#v-weather');
  let packet = null,
    nextPlace = null,
    seq = 0,
    ctrl = null,
    options = [],
    lastPlace = null,
    requested = '';
  const dir = () => (lang === 'ar' ? 'rtl' : 'ltr');
  function load(place, query) {
    if (!place) return;
    Hub.dispose(packet);
    seq++;
    ctrl?.abort();
    lastPlace = place;
    $('#wa-choices').replaceChildren();
    $('#wa-feedback').textContent = '';
    $('#wa-q').value = place.name;
    packet = Hub.newApp(query || place.name, place);
    draw();
  }
  function bridge(p) {
    if (!p) return;
    nextPlace = p;
    const h = '#/weather?city=' + encodeURIComponent(p.name);
    if (CoreRoute.hash === h) route();
    else CoreRoute.hash = h;
  }
  function cancel() {
    seq++;
    ctrl?.abort();
    Hub.dispose(packet);
    packet = null;
    options = [];
    requested = '';
  }
  function labels() {
    screen.dir = dir();
    $('#wa-back').innerHTML = I('arrow') + '<bdi>Core</bdi>';
    $('#wa-back').setAttribute('aria-label', L('الرئيسية', 'Core home'));
    $('#wa-brandmark').innerHTML =
      '<img class="wx10icon" src="https://ik.imagekit.io/1lbs7ykk4/core_asset_29_RO1D4p6z5.webp" alt="">';
    $('#wa-search-icon').innerHTML = I('search');
    $('#wa-q').placeholder = L('ابحث عن مدينة أو عنوان', 'Search for a city or address');
    $('#wa-q').setAttribute('aria-label', $('#wa-q').placeholder);
    $('#wa-submit').textContent = L('بحث', 'Search');
    $('#wa-locate').innerHTML = I('gps') + `<span>${E(L('موقعي', 'My location'))}</span>`;
    $('#wa-note').textContent = L(
      'التوقيت والوحدات كما يحددهما المصدر لكل مكان.',
      'Times and units are shown for each location and source.',
    );
  }
  function draw() {
    if (screen.hidden) return;
    const out = $('#wa-output');
    if (!packet) {
      U.apply(
        out,
        `<section class="wa-welcome"><div class="wa-land" aria-hidden="true"><i></i><i></i><i></i>${U.glyph('partly')}</div><div><h2>${E(L('الطقس في أيّ مدينة؟', 'Where would you like a forecast?'))}</h2><p>${E(L('اكتب اسم مكان أو اختر موقعك لعرض الطقس ساعة بساعة وتوقعات الأسبوع.', 'Choose a place for current conditions, the hourly outlook and the week ahead.'))}</p><div class="wa-presets">${[
          ['القاهرة', 'Cairo'],
          ['الرياض', 'Riyadh'],
          ['لندن', 'London'],
        ]
          .map((n) => btn('preset', L(...n), 'loc', n[1]))
          .join('')}</div></div></section>`,
      );
      return;
    }
    const z = packet.sections.get(packet.primary),
      b = z?.box;
    U.apply(
      out,
      `<div class="wa-current">${b?.type === 'weather' ? U.wxHero(b, true) : z?.state === 'loading' || !z ? `<div class="wa-wait"><h2>${E(packet.place?.name)}</h2>${U.loading()}</div>` : `<div class="wa-wait"><h2>${E(packet.place?.name)}</h2>${U.empty(packet, z)}</div>`}</div><div class="wa-stream">${U.stream(packet, [], true)}</div>`,
    );
  }
  function open(params) {
    labels();
    document.title = CorePage.title('Core Weather');
    const q = (params.get('city') || '').slice(0, 170),
      pl =
        nextPlace ||
        Hub.namedCity(q, true) ||
        (q && lastPlace?.name === q ? lastPlace : null) ||
        (!q ? lastPlace || Hub.getPref() : null);
    nextPlace = null;
    $('#wa-feedback').textContent = '';
    $('#wa-choices').replaceChildren();
    if (pl) {
      if (!packet || packet.place?.lat !== pl.lat || packet.place?.lon !== pl.lon) load(pl, q);
      else draw();
    } else if (q) {
      if (requested !== q) {
        requested = q;
        $('#wa-q').value = q;
        void lookup(q);
      }
      draw();
    } else draw();
  }
  async function lookup(t) {
    const cur = ++seq;
    ctrl?.abort();
    ctrl = new AbortController();
    options = [];
    $('#wa-feedback').textContent = L('جارٍ البحث عن المكان…', 'Finding places…');
    $('#wa-choices').replaceChildren();
    try {
      const a = await Hub.findPlaces(t, ctrl.signal);
      if (cur !== seq || screen.hidden) return;
      if (a.length === 1) {
        load(a[0]);
        return;
      }
      options = a;
      $('#wa-feedback').textContent = a.length
        ? L('اختر المكان:', 'Choose a place:')
        : L('لا توجد أماكن مطابقة. جرّب مدينة قريبة.', 'No matching places. Try a nearby city.');
      $('#wa-choices').innerHTML = a
        .map((p, i) => btn('pick', Hub.placeName(p), 'loc', String(i)))
        .join('');
    } catch {
      if (cur === seq)
        $('#wa-feedback').textContent = L(
          'تعذّر جلب الأماكن. أعد المحاولة.',
          'Could not load places. Try again.',
        );
    }
  }
  async function gps() {
    const cur = ++seq;
    ctrl?.abort();
    ctrl = new AbortController();
    $('#wa-feedback').textContent = L('بانتظار إذن الموقع…', 'Waiting for location permission…');
    try {
      const p = await Hub.locate(ctrl.signal);
      if (cur === seq && !screen.hidden) load(p);
    } catch (e) {
      if (cur === seq)
        $('#wa-feedback').textContent =
          e.code === 1
            ? L(
                'لم يُمنح إذن الموقع. اكتب اسم مدينة بدلًا منه.',
                'Location access was not granted. Enter a city instead.',
              )
            : L(
                'تعذّر تحديد موقعك. جرّب البحث باسم المكان.',
                'Could not locate this device. Search by city instead.',
              );
    }
  }
  $('#wa-form').onsubmit = (e) => {
    e.preventDefault();
    const t = $('#wa-q').value.trim();
    if (t) void lookup(t);
  };
  $('#wa-q').oninput = () => {
    seq++;
    ctrl?.abort();
    $('#wa-feedback').textContent = '';
    $('#wa-choices').replaceChildren();
  };
  $('#wa-locate').onclick = gps;
  screen.onclick = (e) => {
    const b = e.target.closest('[data-at]');
    if (!b) return;
    const k = b.dataset.key;
    switch (b.dataset.at) {
      case 'pick':
        load(options[Number(k)]);
        break;
      case 'preset':
        load(Hub.namedCity(k, true));
        break;
      case 'retry':
        if (packet) Hub.fetchSection(packet, k, true).catch(() => {});
        break;
      case 'place':
        AtlasDesk.place((p) => load(p));
        break;
      case 'moreRows':
        packet.folds[k] = (packet.folds[k] || 8) + 12;
        draw();
        break;
    }
  };
  Hub.on((p) => {
    if (p === packet) draw();
  });
  return { open, cancel, bridge };
})();

/* Core Search: progressive real results, no automatically generated answer in All. */
/* CORE IMAGE • public, keyless, direct browser adapters. Never relay upload bytes, bypass
   a challenge, or substitute a random photo as a query match. Continuations belong to their adapter. */
