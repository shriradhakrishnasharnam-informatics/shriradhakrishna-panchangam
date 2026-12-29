/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam v4.0.0 — 16-Module Home Hub & Deep Views Controller */

(function (global) {
  'use strict';

  const suiteState = {
    view: 'hub', // 'hub' or one of the 16 module IDs
    muhurtaSub: 'choghadiya',
    jyotishSub: 'kundali',
    utilSub: 'prashnavali',
    prashnavaliSub: 'ram',
    calendarTradition: 'hindu',
    timeFormat: '12h', // '12h' | '24h' | '24h+'
    ayanamsha: 'lahiri',
    chartStyle: 'north',
    bhaktiCat: 'all',
    bhaktiId: 'aarti-kunjbihari',
    bhaktiQuery: '',
    bhaktiFontPx: 19,
    compassHeading: 0,
    dateOffsetDays: 0,
    liveTimer: null,
    selectedBirth: { name: 'Jaatak', year: 1995, month1: 8, day: 15, hour: 6, minute: 30, lat: 27.4924, lon: 77.6737, tzHours: 5.5 }
  };

  const HUB_MODULES = [
    { id: 'calendar',     icon: '🗓', hi: 'हिन्दू कैलेण्डर',   en: 'Hindu Calendar',    subHi: 'मासिक ग्रिड व तिथि', subEn: 'Monthly Grid' },
    { id: 'deepPanchang', icon: '☀', hi: 'दैनिक पञ्चाङ्ग',    en: 'Daily Panchang',    subHi: 'संवत्, मंत्रिमण्डल, योग', subEn: 'Deep Almanac' },
    { id: 'festivals',    icon: '🪔', hi: 'भारतीय त्यौहार',   en: 'Indian Festivals',  subHi: 'वार्षिक पर्व सूची', subEn: 'Annual Feed' },
    { id: 'muhurta11',    icon: '⏳', hi: 'दैनिक मुहूर्त',     en: 'Daily Muhurat (11)', subHi: 'चौघड़िया, होरा, लग्न', subEn: '11 Live Views' },
    { id: 'kundali',      icon: '📜', hi: 'कुण्डली',           en: 'Kundali (D1/D9)',   subHi: 'उत्तर/दक्षिण/पूर्व व दशा', subEn: 'Charts & Dasha' },
    { id: 'jyotish',      icon: '✨', hi: 'ज्योतिष',           en: 'Jyotish Suite',     subHi: 'मिलान, ग्रह स्थिति, तिजोरी', subEn: 'Milan & Vault' },
    { id: 'utilities',    icon: '🧭', hi: 'उपयोगिता व प्रश्नावली', en: 'Utilities & Oracles', subHi: 'राम शलाका, दिशा, गणक', subEn: '4 Oracles & Tools' },
    { id: 'rashifal',     icon: '☽', hi: 'वैदिक राशिफल',     en: 'Vedic Rashifal',    subHi: 'गोचर दैनिक व मासिक', subEn: 'Gochar Transit' },
    { id: 'bhakti',       icon: '🎵', hi: 'भक्ति गीतिकाव्य',   en: 'Bhakti Gitikavya',  subHi: 'आरती, चालीसा, स्तोत्र', subEn: '9 Categories' },
    { id: 'utsav',        icon: '🌺', hi: 'उत्सव संग्रह',      en: 'Utsav Sangrah',     subHi: '१२ महापर्व केंद्र', subEn: '12 Festival Hubs' },
    { id: 'vrat',         icon: '🪷', hi: 'व्रत संग्रह',       en: 'Vrat Sangrah',      subHi: '१८+ व्रत श्रेणियाँ', subEn: '18+ Vrat Trackers' },
    { id: 'myTithi',      icon: '📌', hi: 'मेरी तिथि',         en: 'My Tithi Vault',    subHi: 'निजी जन्मदिन/पुण्यतिथि', subEn: 'Custom Dates' },
    { id: 'vedicTime',    icon: '🕰', hi: 'वैदिक समय',         en: 'Live Vedic Time',   subHi: 'घटि : पल : विपल', subEn: 'Ishtakal Clock' },
    { id: 'settings',     icon: '⚙', hi: 'सेटिंग्स',          en: 'Settings',          subHi: 'अयनांश, प्रारूप, बैकअप', subEn: 'Preferences' },
    { id: 'regional13',   icon: '🌐', hi: 'क्षेत्रीय कैलेण्डर', en: 'Regional Calendars', subHi: '१३ परम्पराएँ', subEn: '13 Traditions' },
    { id: 'encyclopedia', icon: '📖', hi: 'पञ्चाङ्ग जानकारी',  en: 'Encyclopedia',      subHi: '५ अङ्ग व गणनाएँ', subEn: 'Reference Guide' }
  ];

  const WD_SHORT = [
    { hi: 'रवि', en: 'Sun' }, { hi: 'सोम', en: 'Mon' }, { hi: 'मंगल', en: 'Tue' },
    { hi: 'बुध', en: 'Wed' }, { hi: 'गुरु', en: 'Thu' }, { hi: 'शुक्र', en: 'Fri' }, { hi: 'शनि', en: 'Sat' }
  ];

  function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getCtx() {
    const appCtx = global.SP && global.SP.AppContext;
    const lang = appCtx && appCtx.getLang ? appCtx.getLang() : 'hi';
    const city = appCtx && appCtx.getCity ? appCtx.getCity() : { lat: 27.4924, lon: 77.6737, tz: 5.5, nameHi: 'वृन्दावन', nameEn: 'Vrindavan' };
    const raw = appCtx && appCtx.getDate ? appCtx.getDate() : null;
    let baseY, baseM, baseD;
    if (raw && typeof raw.year === 'number') {
      baseY = raw.year; baseM = raw.month; baseD = raw.day;
    } else if (raw instanceof Date) {
      baseY = raw.getFullYear(); baseM = raw.getMonth(); baseD = raw.getDate();
    } else {
      const now = new Date();
      baseY = now.getFullYear(); baseM = now.getMonth(); baseD = now.getDate();
    }
    const dt = new Date(baseY, baseM, baseD + suiteState.dateOffsetDays);
    return {
      lang,
      isEn: lang === 'en',
      city: {
        lat: city.lat ?? 27.4924,
        lon: city.lon ?? 77.6737,
        tz: city.tz ?? city.tzHours ?? 5.5,
        nameHi: (city.name && city.name.hi) || city.nameHi || city.id || 'वृन्दावन',
        nameEn: (city.name && city.name.en) || city.nameEn || city.id || 'Vrindavan'
      },
      dt,
      year: dt.getFullYear(),
      month0: dt.getMonth(),
      day: dt.getDate()
    };
  }

  function pick(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.hi || obj.en || obj.sa || '';
  }

  function badge(status, text) {
    const cls = status === 'good' ? 'good' : (status === 'bad' ? 'bad' : 'neutral');
    const sym = status === 'good' ? '✓' : (status === 'bad' ? '⚠' : '•');
    return `<span class="suite-badge ${cls}">${sym} ${esc(text)}</span>`;
  }

  function stopLiveTimer() {
    if (suiteState.liveTimer) {
      clearInterval(suiteState.liveTimer);
      suiteState.liveTimer = null;
    }
  }

  function getDeep() {
    const c = getCtx();
    return global.SP.PanchangDeep.computeDeepPanchang(c.year, c.month0, c.day, c.city.lat, c.city.lon, c.city.tz, { ayanamsha: suiteState.ayanamsha });
  }

  function fmt(ms, deepP) {
    return global.SP.MuhurtaDeep.formatSlotTime(ms, deepP.civil, getCtx().city.tz, suiteState.timeFormat);
  }

  function renderSubHeader(titleText) {
    const { isEn } = getCtx();
    return `<div class="suite-subhead">
      <button type="button" class="suite-back-btn" data-suite-go="hub">← ${isEn ? 'Home Hub' : 'मुख्यपृष्ठम्'}</button>
      <strong style="font-family:var(--font-serif);font-size:1.1rem;">${esc(titleText)}</strong>
      <div style="display:flex;gap:0.35rem;">
        <button type="button" class="suite-fmt-btn ${suiteState.timeFormat === '12h' ? 'active' : ''}" data-suite-fmt="12h">12h</button>
        <button type="button" class="suite-fmt-btn ${suiteState.timeFormat === '24h' ? 'active' : ''}" data-suite-fmt="24h">24h</button>
        <button type="button" class="suite-fmt-btn ${suiteState.timeFormat === '24h+' ? 'active' : ''}" data-suite-fmt="24h+">24h+</button>
      </div>
    </div>`;
  }

  function renderDateToolbar(dp) {
    const c = getCtx();
    const curWd = dp.civil.weekday;
    const iso = `${dp.civil.year}-${String(dp.civil.month1).padStart(2, '0')}-${String(dp.civil.day).padStart(2, '0')}`;
    return `<div class="suite-toolbar">
      <button type="button" class="suite-chip" data-suite-day="-1">‹ ${c.isEn ? 'Prev' : 'पिछला'}</button>
      <strong style="min-width:110px;text-align:center;">${iso}</strong>
      <button type="button" class="suite-chip" data-suite-day="0">${c.isEn ? 'Today' : 'आज'}</button>
      <button type="button" class="suite-chip" data-suite-day="1">${c.isEn ? 'Next' : 'अगला'} ›</button>
      <div class="suite-weekday-strip">
        ${WD_SHORT.map((w, i) => `<button type="button" class="suite-wd-btn ${i === curWd ? 'active' : ''}" data-suite-wd="${i}">${c.isEn ? w.en : w.hi}</button>`).join('')}
      </div>
    </div>`;
  }

  // ---- VIEW RENDERERS ----
  function renderHubView() {
    const c = getCtx();
    const dp = getDeep();
    const vt = global.SP.PanchangDeep.computeVedicTime(Date.now(), dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
    const greet = c.lang === 'en' ? 'Jai Shriradhakrishna' : (c.lang === 'sa' ? 'जय श्रीराधाकृष्णः' : 'जय श्रीराधाकृष्ण');
    const cityLabel = c.isEn ? (c.city.nameEn || 'Vrindavan') : (c.city.nameHi || 'वृन्दावन');
    const tithiNum = (dp.base.tithi ? dp.base.tithi.idx % 15 : 0) + 1;
    const paksha = dp.base.tithi && dp.base.tithi.idx < 15 ? (c.isEn ? 'Shukla' : 'शुक्ल') : (c.isEn ? 'Krishna' : 'कृष्ण');

    return `
      <div class="hub-hero-strip">
        <div class="hub-hero-main">
          <div class="hub-hero-greeting">${greet}</div>
          <div class="hub-hero-tithi">${paksha} ${c.isEn ? 'Tithi' : 'तिथि'} ${tithiNum} • VS ${dp.epochs.vikramSamvat}</div>
          <div style="font-size:0.84rem;color:var(--text-muted);">📍 ${esc(cityLabel)} • ${c.isEn ? 'Sunrise' : 'सूर्योदय'} ${fmt(dp.sunTimes.sunriseMs, dp)} • ${c.isEn ? 'Sunset' : 'सूर्यास्त'} ${fmt(dp.sunTimes.sunsetMs, dp)}</div>
        </div>
        <div class="hub-hero-clock">
          <div style="font-size:0.75rem;color:var(--text-muted);">${c.isEn ? 'Vedic Time (Ghati:Pala:Vipala)' : 'वैदिक समय (घटि : पल : विपल)'}</div>
          <div class="hub-vedic-readout" id="hubLiveVedicClock">${vt.formatted}</div>
        </div>
      </div>

      <div class="hub-grid-16">
        ${HUB_MODULES.map((m) => `
          <button type="button" class="hub-tile" data-suite-go="${m.id}">
            <span class="hub-tile-icon" aria-hidden="true">${m.icon}</span>
            <span class="hub-tile-title">${c.isEn ? m.en : m.hi}</span>
            <span class="hub-tile-sub">${c.isEn ? m.subEn : m.subHi}</span>
          </button>
        `).join('')}
      </div>

      <div class="suite-card" style="margin-top:0.9rem;display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;justify-content:space-between;">
        <strong>${c.isEn ? 'Quick Companions:' : 'त्वरित साथी मॉड्यूल:'}</strong>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="suite-chip" data-jump-tab="sadhana">📿 ${c.isEn ? 'Shriradhakrishna Sadhana' : 'श्रीराधाकृष्ण साधना'}</button>
          <button type="button" class="suite-chip" data-jump-tab="sankalpa">ॐ ${c.isEn ? '1-Tap Sankalpa' : 'सङ्कल्प'}</button>
          <button type="button" class="suite-chip" data-jump-tab="share">▤ ${c.isEn ? 'Share Card PNG' : 'शेयर कार्ड'}</button>
          <button type="button" class="suite-chip" data-jump-tab="dashboard">☀ ${c.isEn ? 'Classic Dashboard' : 'दैनिक सार'}</button>
        </div>
      </div>
    `;
  }

  function renderDeepPanchangView() {
    const c = getCtx();
    const dp = getDeep();
    const ep = dp.epochs;
    const sh = dp.shubha;
    const ash = dp.ashubha;
    const nv = dp.nivasShool;
    return `
      ${renderSubHeader(c.isEn ? 'Deep Daily Panchang' : 'विस्तृत दैनिक पञ्चाङ्ग')}
      ${renderDateToolbar(dp)}
      <div class="suite-card">
        <h3>${c.isEn ? 'Samvats, Months & Eras' : 'संवत्, मास एवं युग'}</h3>
        <div class="suite-kv-grid">
          <div class="suite-kv"><div class="suite-kv-k">Vikram Samvat / गुजराती</div><div class="suite-kv-v">${ep.vikramSamvat} / ${ep.gujaratiSamvat}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Shaka (Nirayana / Civil)</div><div class="suite-kv-v">${ep.sakaNirayana} / ${ep.sakaCivil.year} (${ep.sakaCivil.day} ${pick(ep.sakaCivil.month, c.lang)})</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Brihaspati Samvatsara</div><div class="suite-kv-v">${pick(ep.brihaspatiSamvatsara, c.lang)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Pravishte / Gate</div><div class="suite-kv-v">${ep.pravishte}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Kaliyuga / Ahargana</div><div class="suite-kv-v">${ep.kaliyuga} / ${ep.kaliAhargana}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">JD (00 UT) / MJD / Rata Die</div><div class="suite-kv-v">${ep.jd0} / ${ep.mjd0} / ${ep.rataDie}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Ayanamsha (${ep.ayanamshaSystem.toUpperCase()})</div><div class="suite-kv-v">${ep.ayanamshaDeg}° (${ep.ayanamshaDMS})</div></div>
          <div class="suite-kv"><div class="suite-kv-k">${c.isEn ? 'Dinamana / Ratrimana' : 'दिनमान / रात्रिमान'}</div><div class="suite-kv-v">${dp.sunTimes.dinamanaHMS} / ${dp.sunTimes.ratrimanaHMS}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Drik / Vedic Ritu</div><div class="suite-kv-v">${pick(dp.seasons.rituDrik, c.lang)} / ${pick(dp.seasons.rituVedic, c.lang)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Ayana / Solar Noon</div><div class="suite-kv-v">${pick(dp.seasons.ayanaDrik, c.lang)} • ${fmt(dp.sunTimes.solarNoonMs, dp)}</div></div>
        </div>
      </div>

      <div class="suite-card">
        <h3>${c.isEn ? 'Shubha Samay (Auspicious)' : 'शुभ समय'}</h3>
        <div class="suite-kv-grid">
          <div class="suite-kv"><div class="suite-kv-k">Abhijit Muhurta</div><div class="suite-kv-v">${fmt(sh.abhijit.startMs, dp)} – ${fmt(sh.abhijit.endMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Amrit Kaal</div><div class="suite-kv-v">${fmt(sh.amritKaal.startMs, dp)} – ${fmt(sh.amritKaal.endMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Brahma Muhurta</div><div class="suite-kv-v">${fmt(sh.brahmaMuhurta.startMs, dp)} – ${fmt(sh.brahmaMuhurta.endMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Pratah Sandhya</div><div class="suite-kv-v">${fmt(sh.pratahSandhya.startMs, dp)} – ${fmt(sh.pratahSandhya.endMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Vijaya Muhurta</div><div class="suite-kv-v">${fmt(sh.vijayaMuhurta.startMs, dp)} – ${fmt(sh.vijayaMuhurta.endMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Godhuli / Sayahna Sandhya</div><div class="suite-kv-v">${fmt(sh.godhuliMuhurta.startMs, dp)} – ${fmt(sh.sayahnaSandhya.endMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Nishita Muhurta</div><div class="suite-kv-v">${fmt(sh.nishitaMuhurta.startMs, dp)} – ${fmt(sh.nishitaMuhurta.endMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Special Yogas</div><div class="suite-kv-v">${[sh.sarvarthaSiddhi && 'Sarvartha Siddhi', sh.amritSiddhi && 'Amrit Siddhi', sh.raviYoga && 'Ravi Yoga', sh.tripushkara && 'Tripushkara', sh.dwipushkara && 'Dwipushkara'].filter(Boolean).join(', ') || (c.isEn ? 'Standard' : 'सामान्य')}</div></div>
        </div>
      </div>

      <div class="suite-card">
        <h3>${c.isEn ? 'Ashubha Samay & Shool / Nivas' : 'अशुभ समय, निवास और शूल'}</h3>
        <div class="suite-kv-grid">
          <div class="suite-kv"><div class="suite-kv-k">Rahu Kaal</div><div class="suite-kv-v">${ash.rahuKaal ? `${fmt(ash.rahuKaal.startMs, dp)} – ${fmt(ash.rahuKaal.endMs, dp)}` : '—'}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Yamaganda / Gulika</div><div class="suite-kv-v">${ash.yamaganda ? fmt(ash.yamaganda.startMs, dp) : '—'} / ${ash.gulika ? fmt(ash.gulika.startMs, dp) : '—'}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Durmuhurta / Varjyam</div><div class="suite-kv-v">${ash.durmuhurtas.map((d) => `${fmt(d.startMs, dp)}–${fmt(d.endMs, dp)}`).join('; ')} • ${fmt(ash.varjyam.startMs, dp)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Bhadra / Bana</div><div class="suite-kv-v">${ash.bhadra ? `${fmt(ash.bhadra.startMs, dp)}–${fmt(ash.bhadra.endMs, dp)}` : (c.isEn ? 'None' : 'नहीं')} • ${pick(ash.bana, c.lang)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Anandadi / Tamil Yoga</div><div class="suite-kv-v">${pick(dp.yogas.anandadi, c.lang)} / ${pick(dp.yogas.tamil, c.lang)} (${dp.yogas.jeevanam.value} / ${dp.yogas.netram.value})</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Dishashool / Nak Shool</div><div class="suite-kv-v">${pick(nv.dishashool, c.lang)} / ${pick(nv.nakshatraShool, c.lang)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Rahu / Chandra Vas</div><div class="suite-kv-v">${pick(nv.rahuKaalVas, c.lang)} / ${pick(nv.chandraVas, c.lang)}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Agnivas / Shivavas / Bhadravas</div><div class="suite-kv-v">${pick(nv.agnivas, c.lang)} • ${pick(nv.shivavas, c.lang)}</div></div>
        </div>
      </div>

      <div class="suite-card">
        <h3>${c.isEn ? '10-Portfolio Samvat Planetary Cabinet' : 'संवत्सर दशाङ्ग मन्त्रिमण्डल'} (VS ${ep.vikramSamvat})</h3>
        <div class="suite-kv-grid">
          ${dp.cabinet.map((p) => `<div class="suite-kv"><div class="suite-kv-k">${pick(p.title, c.lang)}</div><div class="suite-kv-v">${pick(p.lord, c.lang)}</div></div>`).join('')}
        </div>
      </div>

      <div class="suite-card">
        <h3>${c.isEn ? 'Intraday Moon Pada Transitions' : 'दैनिक चन्द्र नक्षत्र-पाद परिवर्तन'}</h3>
        <div class="suite-table-wrap"><table class="suite-table">
          <thead><tr><th>#</th><th>Nakshatra</th><th>Pada</th><th>Window</th></tr></thead>
          <tbody>
            ${dp.moonPadas.map((mp, idx) => `<tr><td>${idx + 1}</td><td>${global.SP.MuhurtaDeep.NAKSHATRAS_27[mp.nakIdx][c.isEn ? 0 : 1]}</td><td>${mp.pada}</td><td>${fmt(mp.startMs, dp)} – ${fmt(mp.endMs, dp)}</td></tr>`).join('')}
          </tbody>
        </table></div>
      </div>
    `;
  }

  function renderMuhurta11View() {
    const c = getCtx();
    const dp = getDeep();
    const all = global.SP.MuhurtaDeep.computeAll11Muhurtas(dp, c.city.lat, c.city.lon, { nowMs: Date.now(), ayanamsha: suiteState.ayanamsha });
    const subs = [
      ['choghadiya', c.isEn ? 'Choghadiya' : 'चौघड़िया'],
      ['gauri', c.isEn ? 'Gauri' : 'गौरी पञ्चाङ्ग'],
      ['hora', c.isEn ? 'Hora' : 'होरा'],
      ['lagna', c.isEn ? 'Udaya Lagna' : 'उदय लग्न'],
      ['chandrabalam', c.isEn ? 'Chandrabalam' : 'चन्द्रबलम्'],
      ['tarabalam', c.isEn ? 'Tarabalam' : 'ताराबलम्'],
      ['panchak', c.isEn ? 'Panchak Rahit' : 'पञ्चक रहित'],
      ['doghati', c.isEn ? 'Do Ghati (30)' : 'दो घटी (३०)'],
      ['panjika', c.isEn ? 'Panjika Yoga' : 'पञ्जिका योग'],
      ['jain', c.isEn ? 'Jain' : 'जैन पच्चक्खाण'],
      ['pakshi', c.isEn ? 'Panch Pakshi' : 'पञ्च पक्षी']
    ];
    let body = '';
    const sub = suiteState.muhurtaSub;
    if (sub === 'choghadiya') {
      const act = all.choghadiya.active;
      const warnLabels = { rahu: 'राहुकाल', vaarVela: 'वारवेला', kaalVela: 'कालवेला', kaalRatri: 'कालरात्रि' };
      const tbl = (rows, title) => `<div class="suite-card"><h3>${title}</h3><div class="suite-table-wrap"><table class="suite-table">
        <thead><tr><th>Slot</th><th>Time</th><th>Quality</th><th>Overlaps</th></tr></thead>
        <tbody>${rows.map((s) => `<tr class="${s.active ? 'active-slot' : ''}"><td><strong>${pick(s, c.lang)}</strong></td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td><td>${badge(s.quality, pick(s.rating, c.lang))}</td><td>${s.warnings.map((w) => badge('bad', warnLabels[w] || w)).join(' ')}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
      body = `${act ? `<div class="suite-countdown-banner"><div><strong>${c.isEn ? 'Active Choghadiya:' : 'वर्तमान चौघड़िया:'}</strong> ${pick(act, c.lang)}</div><div class="suite-countdown-timer" id="muhurtaCountdown" data-end-ms="${act.endMs}">${global.SP.MuhurtaDeep.formatCountdown(act.remainingMs)}</div></div>` : ''}
        ${tbl(all.choghadiya.day, c.isEn ? 'Day Choghadiya (8 Slots)' : 'दिन का चौघड़िया (८)')}
        ${tbl(all.choghadiya.night, c.isEn ? 'Night Choghadiya (8 Slots)' : 'रात्रि का चौघड़िया (८)')}`;
    } else if (sub === 'gauri') {
      const tbl = (rows, title) => `<div class="suite-card"><h3>${title}</h3><div class="suite-table-wrap"><table class="suite-table"><tbody>${rows.map((s) => `<tr class="${s.active ? 'active-slot' : ''}"><td><strong>${pick(s, c.lang)}</strong></td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td><td>${badge(s.quality, s.quality === 'good' ? (c.isEn ? 'Good' : 'शुभ') : (c.isEn ? 'Avoid' : 'अशुभ'))}</td></tr>`).join('')}</tbody></table></div></div>`;
      body = tbl(all.gauri.day, c.isEn ? 'Day Gauri (8)' : 'दिन गौरी (८)') + tbl(all.gauri.night, c.isEn ? 'Night Gauri (8)' : 'रात्रि गौरी (८)');
    } else if (sub === 'hora') {
      const act = all.hora.active;
      body = `${act ? `<div class="suite-countdown-banner"><div><strong>${c.isEn ? 'Active Hora:' : 'वर्तमान होरा:'}</strong> ${pick(act, c.lang)}</div><div class="suite-countdown-timer" id="muhurtaCountdown" data-end-ms="${act.endMs}">${global.SP.MuhurtaDeep.formatCountdown(act.remainingMs)}</div></div>` : ''}
      <div class="suite-card"><h3>${c.isEn ? '24 Planetary Horas (Chaldean Order)' : '२४ ग्रह होरा'}</h3><div class="suite-table-wrap"><table class="suite-table">
        <thead><tr><th>#</th><th>Lord</th><th>Time</th><th>Temperament</th></tr></thead>
        <tbody>${all.hora.slots.map((s) => `<tr class="${s.active ? 'active-slot' : ''}"><td>${s.index}</td><td><strong>${pick(s, c.lang)}</strong></td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td><td>${badge(s.quality, pick(s.temp, c.lang))}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
    } else if (sub === 'lagna') {
      const act = all.udayaLagna.active;
      body = `${act ? `<div class="suite-countdown-banner"><div><strong>${c.isEn ? 'Active Lagna:' : 'वर्तमान लग्न:'}</strong> ${act.sym} ${pick(act, c.lang)}</div><div class="suite-countdown-timer" id="muhurtaCountdown" data-end-ms="${act.endMs}">${global.SP.MuhurtaDeep.formatCountdown(act.remainingMs)}</div></div>` : ''}
      <div class="suite-card"><h3>${c.isEn ? 'Udaya Lagna (Sunrise to Next Sunrise)' : 'उदय लग्न समय सारणी'}</h3><div class="suite-table-wrap"><table class="suite-table">
        <thead><tr><th>Sign</th><th>Time</th></tr></thead>
        <tbody>${all.udayaLagna.slots.map((s) => `<tr class="${s.active ? 'active-slot' : ''}"><td><strong>${s.sym} ${pick(s, c.lang)}</strong></td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
    } else if (sub === 'chandrabalam') {
      const tbl = (list, heading) => `<div class="suite-card"><h3>${heading}</h3><div class="suite-kv-grid">${list.map((r) => `<div class="suite-kv"><div class="suite-kv-k">${r.sym} ${pick(r, c.lang)} (House ${r.house})</div><div class="suite-kv-v">${badge(r.status, pick(r.label, c.lang))}</div></div>`).join('')}</div></div>`;
      body = tbl(all.chandrabalam.beforeList, `${c.isEn ? 'Moon in' : 'चन्द्र राशि'} ${pick(all.chandrabalam.beforeSign, c.lang)}${all.chandrabalam.transitionMs ? ` (${c.isEn ? 'till' : 'तक'} ${fmt(all.chandrabalam.transitionMs, dp)})` : ''}`);
      if (all.chandrabalam.afterList) body += tbl(all.chandrabalam.afterList, `${c.isEn ? 'After Transition:' : 'परिवर्तन उपरान्त:'} ${pick(all.chandrabalam.afterSign, c.lang)}`);
    } else if (sub === 'tarabalam') {
      const tbl = (list, heading) => `<div class="suite-card"><h3>${heading}</h3><div class="suite-kv-grid">${list.map((r) => `<div class="suite-kv"><div class="suite-kv-k">${c.isEn ? r.en : r.hi}</div><div class="suite-kv-v">${badge(r.tara.status, `${r.tara.num}. ${c.isEn ? r.tara.en : r.tara.hi}`)}</div></div>`).join('')}</div></div>`;
      body = tbl(all.tarabalam.beforeList, `${c.isEn ? 'Day Nakshatra:' : 'आज नक्षत्र:'} ${c.isEn ? all.tarabalam.beforeNak.en : all.tarabalam.beforeNak.hi}${all.tarabalam.transitionMs ? ` (${fmt(all.tarabalam.transitionMs, dp)})` : ''}`);
      if (all.tarabalam.afterList) body += tbl(all.tarabalam.afterList, `${c.isEn ? 'After Transition:' : 'परिवर्तन उपरान्त:'} ${c.isEn ? all.tarabalam.afterNak.en : all.tarabalam.afterNak.hi}`);
    } else if (sub === 'panchak') {
      body = `<div class="suite-card"><h3>${c.isEn ? 'Panchak Rahit Lagna Windows' : 'पञ्चक रहित मुहूर्त'}</h3><div class="suite-table-wrap"><table class="suite-table"><tbody>${all.panchakRahit.map((s) => `<tr><td>${s.sym} ${pick(s, c.lang)}</td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td><td>${badge(s.panchak.status, pick(s.panchak, c.lang))}</td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (sub === 'doghati') {
      const rows = [...all.doGhati.day, ...all.doGhati.night];
      body = `<div class="suite-card"><h3>${c.isEn ? '30 Do Ghati Vedic Muhurtas' : '३० दो घटी वैदिक मुहूर्त'}</h3><div class="suite-table-wrap"><table class="suite-table"><tbody>${rows.map((r) => `<tr class="${r.active ? 'active-slot' : ''}"><td>${r.index}</td><td>${pick(r, c.lang)}</td><td>${fmt(r.startMs, dp)} – ${fmt(r.endMs, dp)}</td><td>${badge(r.status, r.status === 'good' ? (c.isEn ? 'Good' : 'शुभ') : (c.isEn ? 'Avoid' : 'वर्ज्य'))}</td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (sub === 'panjika') {
      body = `<div class="suite-card"><h3>${c.isEn ? 'Panjika Auspicious Yogas' : 'पञ्जिका विशेष योग'}</h3><div style="display:flex;flex-wrap:wrap;gap:0.5rem;">${all.panjikaYoga.map((y) => badge(y.status, pick(y, c.lang))).join('')}</div></div>`;
    } else if (sub === 'jain') {
      body = `<div class="suite-card"><h3>${c.isEn ? 'Jain Pachchakkhan Timings' : 'जैन पच्चक्खाण समय'}</h3><div class="suite-kv-grid">${all.jainPachchakkhan.map((j) => `<div class="suite-kv"><div class="suite-kv-k">${pick(j, c.lang)} — ${pick(j.desc, c.lang)}</div><div class="suite-kv-v">${fmt(j.timeMs, dp)}</div></div>`).join('')}</div></div>`;
    } else {
      body = `<div class="suite-card"><h3>${c.isEn ? 'Panch Pakshi' : 'पञ्च पक्षी'} — ${pick(all.panchPakshi.bird, c.lang)}</h3><div class="suite-kv-grid">${all.panchPakshi.day.map((y) => `<div class="suite-kv"><div class="suite-kv-k">Day Yama ${y.yama}: ${fmt(y.startMs, dp)}–${fmt(y.endMs, dp)}</div><div class="suite-kv-v">${badge(y.state.status, pick(y.state, c.lang))}</div></div>`).join('')}</div></div>`;
    }

    return `${renderSubHeader(c.isEn ? 'Daily Muhurat (11 Modules)' : 'दैनिक मुहूर्त (११ विभाग)')}${renderDateToolbar(dp)}
      <div class="suite-toolbar">${subs.map(([k, lbl]) => `<button type="button" class="suite-chip ${sub === k ? 'active' : ''}" data-muh-sub="${k}">${lbl}</button>`).join('')}</div>${body}`;
  }

  function renderCalendarView(forceTradition) {
    const c = getCtx();
    const tid = forceTradition || suiteState.calendarTradition;
    const grid = global.SP.Calendars13.buildAnnotatedMonthGrid(c.year, c.month0, c.city.lat, c.city.lon, c.city.tz, tid);
    const traditionsBar = forceTradition !== undefined || suiteState.view === 'regional13'
      ? `<div class="suite-toolbar">${global.SP.Calendars13.TRADITIONS.map((t) => `<button type="button" class="suite-chip ${tid === t.id ? 'active' : ''}" data-cal-trad="${t.id}">${pick(t.name, c.lang)}</button>`).join('')}</div>`
      : '';
    return `${renderSubHeader(suiteState.view === 'regional13' ? (c.isEn ? '13 Regional Calendars' : '१३ क्षेत्रीय कैलेण्डर') : (c.isEn ? 'Hindu Monthly Calendar' : 'मासिक हिन्दू कैलेण्डर'))}
      ${traditionsBar}
      <div class="suite-card">
        <h3>${c.year}-${String(c.month0 + 1).padStart(2, '0')} • ${esc(pick(global.SP.Calendars13.TRADITIONS.find((t) => t.id === tid)?.name || {}, c.lang))}</h3>
        <div class="cal-grid-7">${WD_SHORT.map((w) => `<div class="cal-dow">${c.isEn ? w.en : w.hi}</div>`).join('')}
          ${grid.cells.map((cell) => cell.empty ? `<div class="cal-cell empty"></div>` : `
            <div class="cal-cell ${cell.day === c.day ? 'today' : ''}">
              <div class="cal-cell-top"><span>${cell.day}</span><span class="cal-cell-icons">${cell.microIcons.join('')}</span></div>
              <div class="cal-cell-tithi">${cell.isShukla ? 'शु.' : 'कृ.'}${cell.tithiNum}${cell.nextTithiNum ? `/${cell.nextTithiNum}` : ''}${cell.isKshaya ? ' (क्षय)' : ''}</div>
              <div style="font-size:0.65rem;color:var(--text-muted);">${esc(pick(cell.tradition.month, c.lang))} ${cell.tradition.day}</div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function renderJyotishOrKundaliView(defaultTab) {
    const c = getCtx();
    const sub = defaultTab === 'kundali' ? 'kundali' : suiteState.jyotishSub;
    const b = suiteState.selectedBirth;
    const k = global.SP.Jyotish.computeKundali({ ...b, ayanSys: suiteState.ayanamsha });
    const tabs = [['kundali', 'कुण्डली (D1/D9)'], ['milan', 'अष्टकूट मिलान (३६)'], ['ephemeris', 'ग्रह स्थिति'], ['vault', 'सुरक्षित कुण्डलियाँ']];
    let body = '';
    if (sub === 'kundali') {
      body = `<div class="suite-toolbar">
        ${['north','south','east'].map((st) => `<button type="button" class="suite-chip ${suiteState.chartStyle === st ? 'active' : ''}" data-chart-style="${st}">${st.toUpperCase()}</button>`).join('')}
        <button type="button" class="suite-chip" id="saveCurrentKundaliBtn">💾 ${c.isEn ? 'Save to Vault' : 'तिजोरी में सहेजें'}</button>
        <button type="button" class="suite-chip" id="printReportBtn">🖨 ${c.isEn ? 'Print A4' : 'प्रिन्ट A4'}</button>
      </div>
      <div class="kundali-grid">
        <div class="suite-card"><h3>D1 Lagna</h3>${global.SP.Jyotish.renderChartSVG(suiteState.chartStyle, k.ascSign, k.planets, c.lang, false)}</div>
        <div class="suite-card"><h3>D9 Navamsa</h3>${global.SP.Jyotish.renderChartSVG(suiteState.chartStyle, k.ascNavSign, k.planets, c.lang, true)}</div>
      </div>
      <div class="suite-card"><h3>${c.isEn ? 'Vimshottari Mahadasha (120 Yrs)' : 'विंशोत्तरी महादशा (१२० वर्ष)'}</h3><div class="suite-kv-grid">${k.vimshottari.map((m) => `<div class="suite-kv"><div class="suite-kv-k">${c.isEn ? m.en : m.hi} (${m.years} yrs)</div><div class="suite-kv-v">${m.startIso} → ${m.endIso}</div></div>`).join('')}</div></div>
      <div class="print-org-footer"><img src="./assets/icons/org-logo-128.png" width="36" height="36" alt=""><span>Shriradhakrishna Panchangam • Shriradhakrishnasharnam Informatics • © 2026</span></div>`;
    } else if (sub === 'milan') {
      const m = global.SP.Jyotish.computeAshtakoota({ rashiIdx: 0, nakIdx: 0 }, { rashiIdx: 4, nakIdx: 10 });
      body = `<div class="suite-card"><h3>${c.isEn ? 'Ashtakoota 36-Guna Milan' : 'अष्टकूट ३६ गुण मिलान'}: ${m.total} / 36 (${pick(m.verdict, c.lang)})</h3>
        <div class="suite-kv-grid">${m.kootas.map((q) => `<div class="suite-kv"><div class="suite-kv-k">${c.isEn ? q.en : q.hi}</div><div class="suite-kv-v">${q.score} / ${q.max}</div></div>`).join('')}</div>
      </div>`;
    } else if (sub === 'ephemeris') {
      body = `<div class="suite-card"><h3>${c.isEn ? 'Planetary Ephemeris (Meeus Approx.)' : 'ग्रह स्थिति सारणी'}</h3><div class="suite-table-wrap"><table class="suite-table">
        <thead><tr><th>Graha</th><th>Rashi / Deg</th><th>Nak / Pada</th><th>Speed</th><th>Dignity</th></tr></thead>
        <tbody>${k.allBodies.map((p) => `<tr><td><strong>${c.isEn ? p.en : p.hi}${p.retro ? ' (R)' : ''}${p.combust ? ' (C)' : ''}</strong></td><td>${pick(p.rashi, c.lang)} ${p.degInSign}°</td><td>${p.nakshatra[c.isEn ? 0 : 1]} P${p.pada}</td><td>${p.speed}°/d</td><td>${p.dignity.code} ${c.isEn ? p.dignity.en : p.dignity.hi}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
    } else {
      const saved = global.SP.Jyotish.listSavedCharts();
      body = `<div class="suite-card"><h3>${c.isEn ? 'Saved Charts Vault' : 'सुरक्षित कुण्डली तिजोरी'} (${saved.length})</h3>${saved.length ? saved.map((s) => `<div class="suite-kv" style="margin-bottom:0.4rem;display:flex;justify-content:space-between;"><span><strong>${esc(s.name)}</strong> (${s.year}-${s.month1}-${s.day})</span><button type="button" class="suite-chip" data-del-chart="${esc(s.id)}">✕</button></div>`).join('') : `<p>${c.isEn ? 'No charts saved yet.' : 'अभी कोई कुण्डली सुरक्षित नहीं है।'}</p>`}</div>`;
    }
    return `${renderSubHeader(c.isEn ? 'Jyotish & Kundali Suite' : 'ज्योतिष एवं कुण्डली')}<div class="suite-toolbar">${tabs.map(([id, lbl]) => `<button type="button" class="suite-chip ${sub === id ? 'active' : ''}" data-jyo-sub="${id}">${lbl}</button>`).join('')}</div>${body}`;
  }

  function renderUtilitiesView() {
    const c = getCtx();
    const dp = getDeep();
    const sub = suiteState.utilSub;
    const tabs = [['prashnavali', 'प्रश्नावली (४)'], ['compass', 'दिशा यन्त्र'], ['calcs', 'ज्योतिष गणक']];
    let body = '';
    if (sub === 'prashnavali') {
      const ps = suiteState.prashnavaliSub;
      let inner = '';
      if (ps === 'ram') {
        inner = `<div class="shalaka-grid">${global.SP.Prashnavali.SHALAKA_GRID_15.map((row, r) => row.map((ch, col) => `<button type="button" class="shalaka-cell" data-ram-r="${r}" data-ram-c="${col}">${ch}</button>`).join('')).join('')}</div>`;
      } else if (ps === 'ganesh') {
        inner = `<div class="ganesh-grid">${Array.from({ length: 64 }, (_, i) => `<button type="button" class="ganesh-cell" data-ganesh-n="${i + 1}">${i + 1}</button>`).join('')}</div>`;
      } else if (ps === 'durga') {
        inner = `<div style="display:flex;flex-wrap:wrap;gap:0.45rem;justify-content:center;">${Array.from({ length: 15 }, (_, i) => `<button type="button" class="suite-chip" data-durga-n="${i + 1}">${i + 1}</button>`).join('')}</div>`;
      } else {
        inner = global.SP.Prashnavali.renderHanumanTrikonaSVG();
      }
      body = `<div class="suite-toolbar">
        ${[['ram','श्रीराम शलाका (15×15)'],['ganesh','गणेश (8×8)'],['durga','दुर्गा (15)'],['hanuman','हनुमान त्रिकोण']].map(([k, l]) => `<button type="button" class="suite-chip ${ps === k ? 'active' : ''}" data-pra-sub="${k}">${l}</button>`).join('')}
        <button type="button" class="suite-chip" id="praRandomBtn">🎲 ${c.isEn ? 'Random Pick' : 'यादृच्छिक चयन'}</button>
      </div>
      <div class="suite-card"><p style="text-align:center;color:var(--text-muted);">${c.isEn ? 'Pause, contemplate your question calmly, then tap a cell.' : 'शान्त मन से प्रभु का स्मरण करें और किसी एक कोष्ठक का चयन करें।'}</p>${inner}<div id="praResultHost" style="margin-top:0.9rem;"></div></div>`;
    } else if (sub === 'compass') {
      body = `<div class="suite-card" style="text-align:center;"><h3>${c.isEn ? 'Disha Yantra Compass' : 'दिशा यन्त्र'}</h3>
        ${global.SP.Utilities.renderDishaCompassSVG(suiteState.compassHeading, `${c.isEn ? 'Dishashool' : 'दिशाशूल'}: ${pick(dp.nivasShool.dishashool, c.lang)}`)}
        <div style="margin-top:0.75rem;"><label>${c.isEn ? 'Manual Angle' : 'मैनुअल कोण'}: <input type="range" min="0" max="359" value="${suiteState.compassHeading}" id="compassSlider"></label></div>
      </div>`;
    } else {
      body = `<div class="suite-card"><h3>${c.isEn ? 'JD / Ayanamsha / Kaliyuga Viewer' : 'खगोलीय गणक'}</h3>
        <div class="suite-kv-grid">
          <div class="suite-kv"><div class="suite-kv-k">JD (00 UT)</div><div class="suite-kv-v">${dp.epochs.jd0}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Ayanamsha</div><div class="suite-kv-v">${dp.epochs.ayanamshaDMS}</div></div>
          <div class="suite-kv"><div class="suite-kv-k">Rata Die</div><div class="suite-kv-v">${dp.epochs.rataDie}</div></div>
        </div>
      </div>`;
    }
    return `${renderSubHeader(c.isEn ? 'Utilities & 4 Prashnavalis' : 'उपयोगिता एवं प्रश्नावली')}<div class="suite-toolbar">${tabs.map(([k, l]) => `<button type="button" class="suite-chip ${sub === k ? 'active' : ''}" data-util-sub="${k}">${l}</button>`).join('')}</div>${body}`;
  }

  function renderBhaktiView() {
    const c = getCtx();
    const lib = global.SP.BhaktiLibrary;
    const all = lib.getAllTexts().filter((t) => suiteState.bhaktiCat === 'all' || t.category === suiteState.bhaktiCat);
    const active = all.find((x) => x.id === suiteState.bhaktiId) || all[0];
    return `${renderSubHeader(c.isEn ? 'Bhakti Gitikavya (9 Categories)' : 'भक्ति गीतिकाव्य (९ श्रेणियाँ)')}
      <div class="suite-toolbar">
        <button type="button" class="suite-chip ${suiteState.bhaktiCat === 'all' ? 'active' : ''}" data-bk-cat="all">${c.isEn ? 'All' : 'सभी'}</button>
        ${lib.CATEGORIES.map((cat) => `<button type="button" class="suite-chip ${suiteState.bhaktiCat === cat.id ? 'active' : ''}" data-bk-cat="${cat.id}">${c.isEn ? cat.en : cat.hi}</button>`).join('')}
      </div>
      <div class="suite-card">
        <div class="suite-form-row">
          <label style="flex:1;">${c.isEn ? 'Select Text' : 'पाठ चुनें'}<select id="bhaktiSelect">${all.map((t) => `<option value="${esc(t.id)}" ${active && active.id === t.id ? 'selected' : ''}>${esc(pick(t.title, c.lang))}</option>`).join('')}</select></label>
          <button type="button" class="suite-chip" id="bkFontMinus">A-</button>
          <button type="button" class="suite-chip" id="bkFontPlus">A+</button>
          <button type="button" class="suite-chip" id="bkExportBtn">⬇ JSON</button>
        </div>
        ${active ? `<h3>${esc(pick(active.title, c.lang))}</h3><div class="bhakti-reader-body" style="font-size:${suiteState.bhaktiFontPx}px;">${esc(active.text)}</div>` : ''}
      </div>`;
  }

  function renderSimpleModule(view) {
    const c = getCtx();
    const dp = getDeep();
    if (view === 'festivals') {
      const fList = (global.SP.Festivals && global.SP.Festivals.computeComprehensiveFestivals(c.year, 0, 1, c.city.lat, c.city.lon, c.city.tz, 365, 'purnimanta')) || [];
      return `${renderSubHeader(c.isEn ? 'Annual Indian Festivals' : 'वार्षिक भारतीय त्यौहार')}<div class="suite-card"><h3>${c.year} (${fList.length} ${c.isEn ? 'events' : 'पर्व'})</h3>
        <div class="suite-table-wrap"><table class="suite-table"><tbody>${fList.slice(0, 80).map((e) => `<tr><td>${esc(e.dateIso || e.date)}</td><td><strong>${esc(pick(e.name || e.title, c.lang) || e.key)}</strong></td><td>${badge('good', e.category || 'festival')}</td></tr>`).join('')}</tbody></table></div></div>`;
    }
    if (view === 'rashifal') {
      const list = global.SP.Jyotish.computeGocharRashifal(Date.now());
      return `${renderSubHeader(c.isEn ? 'Vedic Gochar Rashifal' : 'वैदिक गोचर राशिफल')}<div class="suite-kv-grid">${list.map((r) => `<div class="suite-card"><h3>${r.sym} ${pick(r, c.lang)} ${badge(r.tone, `H${r.moonHouse}`)}</h3><p style="margin:0.3rem 0;">${pick(r.dailyNote, c.lang)}</p><small style="color:var(--text-muted);">${pick(r.monthlyNote, c.lang)}</small></div>`).join('')}</div>`;
    }
    if (view === 'utsav') {
      return `${renderSubHeader(c.isEn ? 'Utsav Sangrah (12 Hubs)' : 'उत्सव संग्रह (१२ महापर्व)')}<div class="suite-kv-grid">${global.SP.Utilities.UTSAV_HUBS.map((u) => `<div class="suite-card"><h3>${u.icon} ${c.isEn ? u.en : u.hi}</h3><ul style="margin:0;padding-left:1.1rem;">${u.days.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    }
    if (view === 'vrat') {
      return `${renderSubHeader(c.isEn ? 'Vrat Sangrah (18+ Categories)' : 'व्रत संग्रह (१८+ श्रेणियाँ)')}<div class="suite-kv-grid">${global.SP.Utilities.VRAT_CATEGORIES.map((v) => `<div class="suite-kv"><div class="suite-kv-k">${v.icon}</div><div class="suite-kv-v">${c.isEn ? v.en : v.hi}</div></div>`).join('')}</div>`;
    }
    if (view === 'myTithi') {
      const list = global.SP.Utilities.loadMyTithis();
      return `${renderSubHeader(c.isEn ? 'My Tithi Vault' : 'मेरी तिथि तिजोरी')}
        <div class="suite-card"><div class="suite-form-row">
          <label>${c.isEn ? 'Title' : 'नाम'}<input id="mtTitle" placeholder="जन्मदिन / पुण्यतिथि"></label>
          <label>${c.isEn ? 'Type' : 'प्रकार'}<select id="mtType"><option value="lunar">Hindu Tithi</option><option value="gregorian">Gregorian</option></select></label>
          <label>${c.isEn ? 'Date' : 'तिथि/दिनांक'}<input id="mtDate" type="date"></label>
          <button type="button" class="suite-chip active" id="mtAddBtn">+ ${c.isEn ? 'Save' : 'सहेजें'}</button>
        </div>
        ${list.length ? list.map((x) => `<div class="suite-kv" style="margin-bottom:0.4rem;display:flex;justify-content:space-between;align-items:center;"><span><strong>${esc(x.title)}</strong> (${x.anchorType} ${esc(x.gregDate)})</span><button type="button" class="suite-chip" data-mt-del="${esc(x.id)}">✕</button></div>`).join('') : `<p>${c.isEn ? 'Add personal birthdays or annual shraddha dates.' : 'अपनी निजी तिथियाँ एवं स्मरण यहाँ जोड़ें।'}</p>`}</div>`;
    }
    if (view === 'vedicTime') {
      const vt = global.SP.PanchangDeep.computeVedicTime(Date.now(), dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
      return `${renderSubHeader(c.isEn ? 'Live Vedic Time (Ishtakal)' : 'वैदिक समय (इष्टकाल)')}
        <div class="suite-card" style="text-align:center;">
          <div style="font-size:0.9rem;color:var(--text-muted);">${c.isEn ? 'Ghati : Pala : Vipala since local Sunrise' : 'स्थानीय सूर्योदय से घटि : पल : विपल'}</div>
          <div class="hub-vedic-readout" id="liveVedicBig" style="font-size:2.4rem;margin:0.5rem 0;">${vt.formatted}</div>
          <div style="font-size:1.1rem;" id="liveGregBig">${new Date().toLocaleTimeString()}</div>
        </div>`;
    }
    if (view === 'settings') {
      return `${renderSubHeader(c.isEn ? 'Settings' : 'सेटिंग्स')}
        <div class="suite-card"><div class="suite-form-row">
          <label>Ayanamsha<select id="suiteAyanSel"><option value="lahiri" ${suiteState.ayanamsha === 'lahiri' ? 'selected' : ''}>Lahiri / Chitrapaksha</option><option value="kp" ${suiteState.ayanamsha === 'kp' ? 'selected' : ''}>KP</option><option value="raman" ${suiteState.ayanamsha === 'raman' ? 'selected' : ''}>Raman</option></select></label>
          <label>Time Format<select id="suiteFmtSel"><option value="12h" ${suiteState.timeFormat === '12h' ? 'selected' : ''}>12h</option><option value="24h" ${suiteState.timeFormat === '24h' ? 'selected' : ''}>24h</option><option value="24h+" ${suiteState.timeFormat === '24h+' ? 'selected' : ''}>24h+</option></select></label>
        </div></div>`;
    }
    if (view === 'encyclopedia') {
      return `${renderSubHeader(c.isEn ? 'Panchang Encyclopedia' : 'पञ्चाङ्ग जानकारी')}${global.SP.Utilities.ENCYCLOPEDIA.map((e) => `<div class="suite-card"><h3>${pick(e.title, c.lang)}</h3><p style="margin:0;line-height:1.7;">${pick(e.body, c.lang)}</p></div>`).join('')}`;
    }
    return renderHubView();
  }

  function render() {
    const host = document.getElementById('panel-hub');
    if (!host) return;
    stopLiveTimer();
    const v = suiteState.view;
    let html = '';
    if (v === 'hub') html = renderHubView();
    else if (v === 'deepPanchang') html = renderDeepPanchangView();
    else if (v === 'muhurta11') html = renderMuhurta11View();
    else if (v === 'calendar') html = renderCalendarView(suiteState.calendarTradition);
    else if (v === 'regional13') html = renderCalendarView(suiteState.calendarTradition);
    else if (v === 'kundali') html = renderJyotishOrKundaliView('kundali');
    else if (v === 'jyotish') html = renderJyotishOrKundaliView('jyotish');
    else if (v === 'utilities') html = renderUtilitiesView();
    else if (v === 'bhakti') html = renderBhaktiView();
    else html = renderSimpleModule(v);

    host.innerHTML = html;
    bindEvents(host);

    // Live 1-second timer (Vedic clock + active muhurta countdown)
    if (v === 'hub' || v === 'vedicTime' || v === 'muhurta11') {
      suiteState.liveTimer = setInterval(() => {
        const dp = getDeep();
        const vt = global.SP.PanchangDeep.computeVedicTime(Date.now(), dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
        const hClock = document.getElementById('hubLiveVedicClock');
        if (hClock) hClock.textContent = vt.formatted;
        const vBig = document.getElementById('liveVedicBig');
        if (vBig) vBig.textContent = vt.formatted;
        const gBig = document.getElementById('liveGregBig');
        if (gBig) gBig.textContent = new Date().toLocaleTimeString();
        const mc = document.getElementById('muhurtaCountdown');
        if (mc && mc.dataset.endMs) {
          mc.textContent = global.SP.MuhurtaDeep.formatCountdown(Number(mc.dataset.endMs) - Date.now());
        }
      }, 1000);
    }
  }

  function bindEvents(host) {
    host.querySelectorAll('[data-suite-go]').forEach((el) => el.addEventListener('click', () => {
      suiteState.view = el.dataset.suiteGo;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    host.querySelectorAll('[data-jump-tab]').forEach((el) => el.addEventListener('click', () => {
      if (global.SP.AppContext && global.SP.AppContext.switchTab) global.SP.AppContext.switchTab(el.dataset.jumpTab);
    }));
    host.querySelectorAll('[data-suite-fmt]').forEach((el) => el.addEventListener('click', () => {
      suiteState.timeFormat = el.dataset.suiteFmt;
      render();
    }));
    host.querySelectorAll('[data-suite-day]').forEach((el) => el.addEventListener('click', () => {
      const d = Number(el.dataset.suiteDay);
      suiteState.dateOffsetDays = d === 0 ? 0 : suiteState.dateOffsetDays + d;
      render();
    }));
    host.querySelectorAll('[data-suite-wd]').forEach((el) => el.addEventListener('click', () => {
      const targetWd = Number(el.dataset.suiteWd);
      const curWd = getDeep().civil.weekday;
      suiteState.dateOffsetDays += (targetWd - curWd);
      render();
    }));
    host.querySelectorAll('[data-muh-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.muhurtaSub = el.dataset.muhSub; render(); }));
    host.querySelectorAll('[data-cal-trad]').forEach((el) => el.addEventListener('click', () => { suiteState.calendarTradition = el.dataset.calTrad; render(); }));
    host.querySelectorAll('[data-jyo-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.jyotishSub = el.dataset.jyoSub; render(); }));
    host.querySelectorAll('[data-chart-style]').forEach((el) => el.addEventListener('click', () => { suiteState.chartStyle = el.dataset.chartStyle; render(); }));
    host.querySelectorAll('[data-util-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.utilSub = el.dataset.utilSub; render(); }));
    host.querySelectorAll('[data-pra-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.prashnavaliSub = el.dataset.praSub; render(); }));
    host.querySelectorAll('[data-bk-cat]').forEach((el) => el.addEventListener('click', () => { suiteState.bhaktiCat = el.dataset.bkCat; render(); }));

    const bkSel = document.getElementById('bhaktiSelect');
    if (bkSel) bkSel.addEventListener('change', () => { suiteState.bhaktiId = bkSel.value; render(); });
    const bkMinus = document.getElementById('bkFontMinus');
    if (bkMinus) bkMinus.addEventListener('click', () => { suiteState.bhaktiFontPx = Math.max(14, suiteState.bhaktiFontPx - 2); render(); });
    const bkPlus = document.getElementById('bkFontPlus');
    if (bkPlus) bkPlus.addEventListener('click', () => { suiteState.bhaktiFontPx = Math.min(34, suiteState.bhaktiFontPx + 2); render(); });
    const bkExp = document.getElementById('bkExportBtn');
    if (bkExp) bkExp.addEventListener('click', () => {
      const blob = new Blob([global.SP.BhaktiLibrary.exportCustomJSON()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bhakti-library.json'; a.click();
    });

    const showPra = (html) => { const r = document.getElementById('praResultHost'); if (r) r.innerHTML = html; };
    const lang = getCtx().lang;
    host.querySelectorAll('[data-ram-r]').forEach((el) => el.addEventListener('click', () => {
      const res = global.SP.Prashnavali.resolveRamShalaka(Number(el.dataset.ramR), Number(el.dataset.ramC));
      showPra(`<div class="suite-card"><strong>${esc(res.outcome.chaupai)}</strong><p>${esc(pick(res.outcome, lang))}</p></div>`);
    }));
    host.querySelectorAll('[data-ganesh-n]').forEach((el) => el.addEventListener('click', () => {
      const res = global.SP.Prashnavali.resolveGanesh(Number(el.dataset.ganeshN));
      showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`);
    }));
    host.querySelectorAll('[data-durga-n]').forEach((el) => el.addEventListener('click', () => {
      const res = global.SP.Prashnavali.resolveDurga(Number(el.dataset.durgaN));
      showPra(`<div class="suite-card"><strong>${esc(res.mantra)}</strong><p>${esc(pick(res, lang))}</p></div>`);
    }));
    host.querySelectorAll('[data-hanuman-cell]').forEach((el) => el.addEventListener('click', () => {
      const res = global.SP.Prashnavali.resolveHanuman(Number(el.dataset.hanumanCell));
      showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`);
    }));
    const rBtn = document.getElementById('praRandomBtn');
    if (rBtn) rBtn.addEventListener('click', () => {
      const ps = suiteState.prashnavaliSub;
      if (ps === 'ram') {
        const res = global.SP.Prashnavali.resolveRamShalaka(Math.floor(Math.random() * 15), Math.floor(Math.random() * 15));
        showPra(`<div class="suite-card"><strong>${esc(res.outcome.chaupai)}</strong><p>${esc(pick(res.outcome, lang))}</p></div>`);
      } else if (ps === 'ganesh') {
        const res = global.SP.Prashnavali.resolveGanesh(1 + Math.floor(Math.random() * 64));
        showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`);
      } else if (ps === 'durga') {
        const res = global.SP.Prashnavali.resolveDurga(1 + Math.floor(Math.random() * 15));
        showPra(`<div class="suite-card"><strong>${esc(res.mantra)}</strong><p>${esc(pick(res, lang))}</p></div>`);
      } else {
        const res = global.SP.Prashnavali.resolveHanuman(1 + Math.floor(Math.random() * 9));
        showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`);
      }
    });

    const cs = document.getElementById('compassSlider');
    if (cs) cs.addEventListener('input', () => { suiteState.compassHeading = Number(cs.value); render(); });
    const aySel = document.getElementById('suiteAyanSel');
    if (aySel) aySel.addEventListener('change', () => { suiteState.ayanamsha = aySel.value; render(); });
    const fmtSel = document.getElementById('suiteFmtSel');
    if (fmtSel) fmtSel.addEventListener('change', () => { suiteState.timeFormat = fmtSel.value; render(); });
    const saveK = document.getElementById('saveCurrentKundaliBtn');
    if (saveK) saveK.addEventListener('click', () => { global.SP.Jyotish.saveChartToVault(suiteState.selectedBirth); render(); });
    const printBtn = document.getElementById('printReportBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
    host.querySelectorAll('[data-del-chart]').forEach((el) => el.addEventListener('click', () => { global.SP.Jyotish.deleteChartFromVault(el.dataset.delChart); render(); }));
    const mtAdd = document.getElementById('mtAddBtn');
    if (mtAdd) mtAdd.addEventListener('click', () => {
      const title = document.getElementById('mtTitle').value.trim();
      if (!title) return;
      global.SP.Utilities.saveMyTithi({ title, anchorType: document.getElementById('mtType').value, gregDate: document.getElementById('mtDate').value });
      render();
    });
    host.querySelectorAll('[data-mt-del]').forEach((el) => el.addEventListener('click', () => { global.SP.Utilities.deleteMyTithi(el.dataset.mtDel); render(); }));
  }

  function initSuiteFloatingPill() {
    if (document.getElementById('suiteScrollPill')) return;
    const pill = document.createElement('div');
    pill.id = 'suiteScrollPill';
    pill.className = 'suite-scroll-pill';
    pill.innerHTML = `<button type="button" id="scrollTopBtn" aria-label="Scroll top">↑</button><button type="button" id="scrollBotBtn" aria-label="Scroll bottom">↓</button>`;
    document.body.appendChild(pill);
    document.getElementById('scrollTopBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.getElementById('scrollBotBtn').addEventListener('click', () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));
  }

  global.SP = global.SP || {};
  global.SP.HubUI = { render, openModule: (id) => { suiteState.view = id; render(); }, stopLiveTimer };

  document.addEventListener('DOMContentLoaded', () => {
    initSuiteFloatingPill();
    const hubTab = document.getElementById('tabBtn-hub');
    if (hubTab) {
      hubTab.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => { b.setAttribute('aria-selected', b === hubTab ? 'true' : 'false'); });
        document.querySelectorAll('.tab-panel').forEach((p) => { p.classList.toggle('active', p.id === 'panel-hub'); });
        render();
      });
    }
    document.querySelectorAll('.tab-btn:not(#tabBtn-hub)').forEach((b) => b.addEventListener('click', stopLiveTimer));
    render();
  });
})(window);
