/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Unified Daily Observances, Special Yogas, Tomorrow's Alert, Live Muhurat Pill
 * & Share Card Text Payload — Single Source of Truth across #hub, Dainik Panchang & Share Card.
 */
(function (global) {
  'use strict';

  const _obsCache = new Map();
  const CACHE_LIMIT = 40;
  const CHALDEAN_HORA_ORDER = [
    { en: 'Sun',     hi: 'सूर्य होरा',   sa: 'सूर्यहोरा' },
    { en: 'Venus',   hi: 'शुक्र होरा',   sa: 'शुक्रहोरा' },
    { en: 'Mercury', hi: 'बुध होरा',    sa: 'बुधहोरा' },
    { en: 'Moon',    hi: 'चन्द्र होरा',  sa: 'चन्द्रहोरा' },
    { en: 'Saturn',  hi: 'शनि होरा',    sa: 'शनिहोरा' },
    { en: 'Jupiter', hi: 'गुरु होरा',   sa: 'गुरुहोरा' },
    { en: 'Mars',    hi: 'मंगल होरा',   sa: 'भौमहोरा' }
  ];
  // Weekday 0=Sun..6=Sat -> starting planet index in CHALDEAN_HORA_ORDER
  const WEEKDAY_HORA_START = [0, 3, 6, 2, 5, 1, 4];

  function toIso(y, m0, d) {
    return `${y}-${String(m0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function shiftDate(y, m0, d, deltaDays) {
    const dt = new Date(Date.UTC(y, m0, d + deltaDays));
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth(), day: dt.getUTCDate() };
  }

  function resolveCategoryBadge(ev, lang) {
    const cats = ev.categories || [ev.type];
    const id = String(ev.id || '').toLowerCase();
    if (ev.eclipse || id.includes('grahan') || ev.type === 'eclipse') {
      return { id: 'grahan', cls: 'obs-grahan', label: lang === 'en' ? 'Eclipse' : (lang === 'sa' ? 'ग्रहणम्' : 'ग्रहण') };
    }
    if (cats.includes('ekadashi') || ev.type === 'ekadashi' || id.includes('ekadashi')) {
      return { id: 'ekadashi', cls: 'obs-ekadashi', label: lang === 'en' ? 'Ekadashi' : (lang === 'sa' ? 'एकादशी' : 'एकादशी') };
    }
    if (cats.includes('pradosh') || ev.type === 'pradosh') {
      return { id: 'pradosh', cls: 'obs-vrat', label: lang === 'en' ? 'Pradosh' : (lang === 'sa' ? 'प्रदोषः' : 'प्रदोष') };
    }
    if (cats.includes('sankranti_grahan') || id.includes('sankranti')) {
      return { id: 'parva', cls: 'obs-parva', label: lang === 'en' ? 'Parva' : (lang === 'sa' ? 'पर्व' : 'पर्व') };
    }
    if (ev.isMajor || cats.includes('major')) {
      return { id: 'festival', cls: 'obs-festival', label: lang === 'en' ? 'Festival' : (lang === 'sa' ? 'उत्सवः' : 'त्योहार') };
    }
    return { id: 'vrat', cls: 'obs-vrat', label: lang === 'en' ? 'Vrat' : (lang === 'sa' ? 'व्रतम्' : 'व्रत') };
  }

  function extractSpecialYogas(year, month0, day, city, dpOpt) {
    const yogas = [];
    const dp = dpOpt || (global.SP && global.SP.PanchangDeep
      ? global.SP.PanchangDeep.computeDeepPanchang(year, month0, day, city.lat, city.lon, city.tz)
      : null);
    if (!dp) return yogas;
    const sh = dp.shubha || {};
    const ash = dp.ashubha || {};
    const wd = dp.civil ? dp.civil.weekday : new Date(Date.UTC(year, month0, day)).getUTCDay();
    const nakIdx = dp.base && dp.base.nakshatra ? dp.base.nakshatra.idx : -1;

    if (sh.sarvarthaSiddhi) yogas.push({ id: 'sarvarthaSiddhi', status: 'good', title: { hi: 'सर्वार्थ सिद्धि योग', en: 'Sarvartha Siddhi Yoga', sa: 'सर्वार्थसिद्धियोगः' } });
    if (sh.amritSiddhi) yogas.push({ id: 'amritSiddhi', status: 'good', title: { hi: 'अमृत सिद्धि योग', en: 'Amrit Siddhi Yoga', sa: 'अमृतसिद्धियोगः' } });
    if (wd === 0 && nakIdx === 7) yogas.push({ id: 'raviPushya', status: 'good', title: { hi: 'रवि पुष्य योग', en: 'Ravi Pushya Yoga', sa: 'रविपुष्ययोगः' } });
    if (wd === 4 && nakIdx === 7) yogas.push({ id: 'guruPushya', status: 'good', title: { hi: 'गुरु पुष्य योग', en: 'Guru Pushya Yoga', sa: 'गुरुपुष्ययोगः' } });
    if (sh.raviYoga) yogas.push({ id: 'raviYoga', status: 'good', title: { hi: 'रवि योग', en: 'Ravi Yoga', sa: 'रवियोगः' } });
    if (sh.tripushkara) yogas.push({ id: 'tripushkara', status: 'good', title: { hi: 'त्रिपुष्कर योग', en: 'Tripushkara Yoga', sa: 'त्रिपुष्करयोगः' } });
    if (sh.dwipushkara) yogas.push({ id: 'dwipushkara', status: 'good', title: { hi: 'द्विपुष्कर योग', en: 'Dwipushkara Yoga', sa: 'द्विपुष्करयोगः' } });
    if (ash.panchak) yogas.push({ id: 'panchak', status: 'warn', title: { hi: 'पञ्चक प्रभावी', en: 'Panchak Active', sa: 'पञ्चकम्' } });
    if (ash.bhadra || (dp.base && dp.base.hasBhadra)) yogas.push({ id: 'bhadra', status: 'warn', title: { hi: 'भद्रा प्रभावी', en: 'Bhadra Active', sa: 'भद्रा' } });
    return yogas;
  }

  function isImportantTomorrowEvent(ev) {
    if (!ev) return false;
    if (ev.isMajor) return true;
    if (ev.eclipse && ev.sutakApplies !== false) return true;
    const cats = ev.categories || [ev.type];
    return cats.some((c) => ['ekadashi', 'pradosh', 'purnima_amavasya', 'navratri', 'shivaratri_ashtami', 'major', 'sankranti_grahan'].includes(c));
  }

  function resolveDailyObservances(year, month0, day, city, opts) {
    const o = opts || {};
    const lat = Number(city?.lat ?? 27.4924);
    const lon = Number(city?.lon ?? 77.6737);
    const tz = Number(city?.tz ?? 5.5);
    const dateIso = toIso(year, month0, day);
    const cacheKey = `${dateIso}|${lat.toFixed(4)}|${lon.toFixed(4)}|${tz}`;
    if (!o.skipCache && !o.deepPanchang && _obsCache.has(cacheKey)) {
      return _obsCache.get(cacheKey);
    }

    const F = global.SP && global.SP.Festivals;
    const G = global.SP && global.SP.Grahan;

    const rawToday = F ? F.computeComprehensiveFestivals(year, month0, day, lat, lon, tz, 1) : [];
    const observances = rawToday.filter((ev) => !ev.dateIso || ev.dateIso === dateIso).map((ev) => ({ ...ev }));

    // Ensure every local-date Grahan is included exactly once
    const grahanToday = G && G.getEclipsesOnDate ? G.getEclipsesOnDate(dateIso, lat, lon, tz) : [];
    for (const ec of grahanToday) {
      const exists = observances.some((ev) => ev.eclipse || String(ev.id || '').includes('grahan'));
      if (!exists) {
        const isSolar = ec.kind === 'solar';
        observances.push({
          id: `grahan-${ec.id}`,
          type: 'sankranti_grahan',
          categories: ['sankranti_grahan', 'major'],
          date: { year, month: month0, day },
          dateIso,
          weekday: new Date(Date.UTC(year, month0, day)).getUTCDay(),
          eclipse: ec,
          sutakApplies: ec.sutakApplies,
          isMajor: true,
          icon: isSolar ? 'sun' : 'moon',
          title: {
            hi: `${isSolar ? 'सूर्य ग्रहण' : 'चन्द्र ग्रहण'} (${ec.type === 'total' ? 'पूर्ण' : (ec.type === 'annular' ? 'वलयाकार' : (ec.type === 'penumbral' ? 'उपच्छाया' : 'आंशिक'))})`,
            en: `${isSolar ? 'Solar Eclipse' : 'Lunar Eclipse'} (${ec.type})`,
            sa: isSolar ? 'सूर्यग्रहणम्' : 'चन्द्रग्रहणम्'
          }
        });
      }
    }

    const specialYogas = extractSpecialYogas(year, month0, day, { lat, lon, tz }, o.deepPanchang);

    // Tomorrow preview strip
    let tomorrowPreview = null;
    if (o.includeTomorrow !== false && F) {
      const tom = shiftDate(year, month0, day, 1);
      const tomList = F.computeComprehensiveFestivals(tom.year, tom.month, tom.day, lat, lon, tz, 1);
      const tomImportant = tomList.filter(isImportantTomorrowEvent);
      if (tomImportant.length) {
        tomorrowPreview = {
          date: tom,
          dateIso: toIso(tom.year, tom.month, tom.day),
          events: tomImportant
        };
      }
    }

    // Next upcoming Vrat when today has no observances
    let nextUpcomingVrat = null;
    if (observances.length === 0 && o.includeNextWhenEmpty !== false && F) {
      const tom = shiftDate(year, month0, day, 1);
      const ahead = F.computeComprehensiveFestivals(tom.year, tom.month, tom.day, lat, lon, tz, 30);
      if (ahead.length) {
        const first = ahead[0];
        nextUpcomingVrat = {
          event: first,
          daysAway: (first.daysFromStart || 0) + 1
        };
      }
    }

    const result = {
      date: { year, month: month0, day },
      dateIso,
      observances,
      specialYogas,
      grahanToday,
      tomorrowPreview,
      nextUpcomingVrat
    };

    if (!o.skipCache && !o.deepPanchang) {
      if (_obsCache.size >= CACHE_LIMIT) {
        const firstKey = _obsCache.keys().next().value;
        _obsCache.delete(firstKey);
      }
      _obsCache.set(cacheKey, result);
    }
    return result;
  }

  function getLiveMuhuratStatus(nowMs, p, lang) {
    if (!p || !p.dayChoghadiya || !p.nightChoghadiya) return null;
    const D = global.SP && global.SP.Data;
    const N = D && D.NAMES;
    const allSlots = [...p.dayChoghadiya, ...p.nightChoghadiya];
    const activeChog = allSlots.find((s) => nowMs >= s.startMs && nowMs < s.endMs) || null;
    const toLoc = (v) => (lang === 'en' || !D ? String(v) : D.toDevaNum(v));

    // Active Chaldean Hora
    let activeHora = null;
    if (nowMs >= p.sunriseMs && nowMs < p.nextSunriseMs) {
      const isDay = nowMs < p.sunsetMs;
      const startPlanet = WEEKDAY_HORA_START[p.weekday] || 0;
      if (isDay) {
        const dur = (p.sunsetMs - p.sunriseMs) / 12;
        const idx = Math.min(11, Math.max(0, Math.floor((nowMs - p.sunriseMs) / dur)));
        activeHora = CHALDEAN_HORA_ORDER[(startPlanet + idx) % 7];
      } else {
        const dur = (p.nextSunriseMs - p.sunsetMs) / 12;
        const idx = Math.min(11, Math.max(0, Math.floor((nowMs - p.sunsetMs) / dur)));
        activeHora = CHALDEAN_HORA_ORDER[(startPlanet + 12 + idx) % 7];
      }
    }

    const alerts = [];
    if (p.abhijit && !p.abhijit.isWednesday && nowMs >= p.abhijit.startMs && nowMs < p.abhijit.endMs) {
      alerts.push({ id: 'abhijit', tone: 'good', label: lang === 'en' ? 'Abhijit Muhurta Active' : (lang === 'sa' ? 'अभिजिन्मुहूर्तः सक्रियः' : 'अभिजित् मुहूर्त अभी सक्रिय') });
    }
    if (p.rahuKaal && nowMs >= p.rahuKaal.startMs && nowMs < p.rahuKaal.endMs) {
      alerts.push({ id: 'rahu', tone: 'bad', label: lang === 'en' ? 'Rahu Kaal Active' : (lang === 'sa' ? 'राहुकालः सक्रियः' : 'राहु काल अभी सक्रिय') });
    }
    if (p.yamaganda && nowMs >= p.yamaganda.startMs && nowMs < p.yamaganda.endMs) {
      alerts.push({ id: 'yamaganda', tone: 'bad', label: lang === 'en' ? 'Yamaganda Active' : (lang === 'sa' ? 'यमगण्डः सक्रियः' : 'यमगण्ड अभी सक्रिय') });
    }

    if (!activeChog) return { activeChog: null, activeHora, alerts, minsLeft: 0, text: '' };
    const minsLeft = Math.max(1, Math.ceil((activeChog.endMs - nowMs) / 60000));
    const q = N && N.chogQuality ? N.chogQuality[activeChog.chogIdx] : { code: 'neutral', hi: '', en: '', sa: '' };
    const cName = N && N.choghadiya ? N.choghadiya[lang][activeChog.chogIdx] : '';
    const horaText = activeHora ? (activeHora[lang] || activeHora.en) : '';
    const tone = (alerts.some((a) => a.tone === 'bad')) ? 'bad' : ((q.code === 'best' || q.code === 'good') ? 'good' : (q.code === 'bad' ? 'bad' : 'neutral'));
    const leftTxt = lang === 'en' ? `${minsLeft}m left` : (lang === 'sa' ? `${toLoc(minsLeft)} नि. शेषाः` : `${toLoc(minsLeft)} मि. शेष`);
    const prefix = lang === 'en' ? 'Now:' : (lang === 'sa' ? 'सम्प्रति:' : 'अभी:');
    const text = `${prefix} ${cName}${horaText ? ` • ${horaText}` : ''} (${leftTxt}) • ${q[lang] || q.en}`;
    return { activeChog, quality: q.code, activeHora, minsLeft, tone, alerts, text };
  }

  function formatObservanceTiming(ev, tzHours, use24h, lang) {
    const A = global.SP && global.SP.Astronomy;
    if (!A || !ev) return '';
    const fmt = (ms) => A.formatTimeInTZ(ms, tzHours, use24h);
    const parts = [];
    if (ev.eclipse) {
      parts.push(`${lang === 'en' ? 'Eclipse' : (lang === 'sa' ? 'ग्रहणम्' : 'ग्रहण')}: ${fmt(ev.eclipse.sparshaMs)}–${fmt(ev.eclipse.mokshaMs)}`);
    }
    if (ev.parana && ev.parana.startMs) {
      parts.push(`${lang === 'en' ? 'Parana' : (lang === 'sa' ? 'पारणम्' : 'पारण')}: ${fmt(ev.parana.startMs)}–${fmt(ev.parana.endMs || ev.parana.startMs)}`);
    }
    if (ev.pradosh && ev.pradosh.startMs) {
      parts.push(`${lang === 'en' ? 'Pradosh' : (lang === 'sa' ? 'प्रदोषकालः' : 'प्रदोष काल')}: ${fmt(ev.pradosh.startMs)}–${fmt(ev.pradosh.endMs)}`);
    }
    if (ev.nishita && ev.nishita.startMs) {
      parts.push(`${lang === 'en' ? 'Nishita' : (lang === 'sa' ? 'निशीथकालः' : 'निशीथ काल')}: ${fmt(ev.nishita.startMs)}–${fmt(ev.nishita.endMs)}`);
    }
    if (ev.moonriseMs) {
      parts.push(`${lang === 'en' ? 'Moonrise' : (lang === 'sa' ? 'चन्द्रोदयः' : 'चन्द्रोदय')}: ${fmt(ev.moonriseMs)}`);
    }
    return parts.join(' • ');
  }

  function buildShareTextPayload(p, obs, options) {
    const D = global.SP.Data;
    const A = global.SP.Astronomy;
    const N = D.NAMES;
    const o = options || {};
    const lang = o.lang || 'hi';
    const t = D.I18N[lang] || D.I18N.hi;
    const city = o.city || { lat: 27.4924, lon: 77.6737, tz: 5.5, name: { hi: 'वृन्दावन', en: 'Vrindavan', sa: 'वृन्दावनम्' } };
    const tz = city.tz;
    const use24h = Boolean(o.use24h);
    const convention = o.convention || 'purnimanta';
    const toLoc = (v) => (lang === 'en' ? String(v) : D.toDevaNum(v));
    const fmtT = (ms) => A.formatTimeInTZ(ms, tz, use24h);
    const greet = lang === 'en' ? 'Jai Shriradhakrishna' : (lang === 'sa' ? 'जय श्रीराधाकृष्णः' : 'जय श्रीराधाकृष्ण');
    const cityName = city.custom ? city.label : (city.name[lang] || city.name.en);
    const dateStr = `${N.vara[lang][p.weekday]}, ${toLoc(p.date.day)} ${N.gregMonths[lang][p.date.month]} ${toLoc(p.date.year)}`;
    const masaIdx = convention === 'amanta' ? p.cal.amantaIdx : p.cal.purnimantaIdx;
    const masaName = (p.cal.isAdhika ? t.adhikaPrefix + ' ' : '') + N.masa[lang][masaIdx];
    const pakshaName = N.paksha[lang][p.tithi.paksha];
    const tithiName = p.tithi.idx === 29 ? N.amavasya[lang] : N.tithi15[lang][p.tithi.idx % 15];
    const tithiEnd = A.formatEndTimeWithDay(p.tithi.endMs, p.date, tz, t.nextDayShort, use24h);
    const nakName = N.nakshatra[lang][p.nakshatra.idx];
    const yogaName = N.yoga[lang][p.yoga.idx];
    const karName = N.karana[lang][p.karana.idx];
    const abhijitStr = p.abhijit.isWednesday ? t.cautionTag : `${fmtT(p.abhijit.startMs)}–${fmtT(p.abhijit.endMs)}`;

    const lines = [
      greet,
      `${t.appTitle}`,
      `${cityName} • ${dateStr}`,
      `${t.vikramSamvat} ${toLoc(p.cal.vikramSamvat)} • ${masaName}, ${pakshaName}`
    ];

    const festTitles = (obs && Array.isArray(obs.observances) ? obs.observances : []).map((ev) => {
      const ttl = (ev.title && (ev.title[lang] || ev.title.hi || ev.title.en)) || String(ev.title || '');
      const timing = formatObservanceTiming(ev, tz, use24h, lang);
      return timing ? `${ttl} (${timing})` : ttl;
    });
    if (festTitles.length) {
      const label = lang === 'en' ? 'Vrat & Festivals' : (lang === 'sa' ? 'व्रतम् उत्सवाश्च' : 'व्रत एवं त्योहार');
      lines.push(`${label}: ${festTitles.join(' • ')}`);
    }

    const yogaTitles = (obs && Array.isArray(obs.specialYogas) ? obs.specialYogas : []).map((y) => y.title[lang] || y.title.en);
    if (yogaTitles.length) {
      const yLabel = lang === 'en' ? 'Special Yogas' : (lang === 'sa' ? 'विशेषयोगाः' : 'विशेष योग');
      lines.push(`${yLabel}: ${yogaTitles.join(' • ')}`);
    }

    lines.push(
      `${t.tithi}: ${pakshaName} ${tithiName} (${t.until} ${tithiEnd})`,
      `${t.nakshatra}: ${nakName} (${t.pada} ${toLoc(p.nakshatra.pada)})`,
      `${t.yoga}: ${yogaName} • ${t.karana}: ${karName}`,
      `${t.sunrise}: ${fmtT(p.sunriseMs)} • ${t.sunset}: ${fmtT(p.sunsetMs)}`,
      `${t.abhijitMuhurta}: ${abhijitStr} • ${t.rahuKaal}: ${fmtT(p.rahuKaal.startMs)}–${fmtT(p.rahuKaal.endMs)}`,
      '',
      'Shriradhakrishnasharnam Informatics',
      'https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-panchangam/'
    );
    return lines.join('\n');
  }

  global.SP = global.SP || {};
  global.SP.DailyObservances = {
    resolveDailyObservances,
    resolveCategoryBadge,
    extractSpecialYogas,
    getLiveMuhuratStatus,
    formatObservanceTiming,
    buildShareTextPayload
  };
})(window);
