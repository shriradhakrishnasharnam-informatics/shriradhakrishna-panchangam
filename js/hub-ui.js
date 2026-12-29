/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam v5.0.0 — 16-Module Home Hub, Zero-Emoji SVG Badges & 24h Ahoratra Timeline */

(function (global) {
  'use strict';

  const suiteState = {
    view: 'hub',
    muhurtaSub: 'choghadiya',
    jyotishSub: 'kundali',
    utilSub: 'prashnavali',
    prashnavaliSub: 'ram',
    calendarTradition: 'hindu',
    timeFormat: '12h',
    ayanamsha: 'lahiri',
    chartStyle: 'north',
    bhaktiCat: 'all',
    bhaktiId: 'aarti-kunjbihari',
    bhaktiQuery: '',
    bhaktiFontPx: 19,
    vratCat: null,
    vratRangeDays: 365,
    vratYear: new Date().getFullYear(),
    compassHeading: 0,
    dateOffsetDays: 0,
    liveTimer: null,
    selectedBirth: { name: 'Jaatak', year: 1995, month1: 8, day: 15, hour: 6, minute: 30, lat: 27.4924, lon: 77.6737, tzHours: 5.5 }
  };

  const HUB_MODULES = [
    { id: 'calendar',     hi: 'हिन्दू कैलेण्डर',        en: 'Hindu Calendar',       subHi: 'मासिक ग्रिड व तिथि',      subEn: 'Annotated Monthly Grid' },
    { id: 'deepPanchang', hi: 'दैनिक पञ्चाङ्ग',         en: 'Daily Panchang',       subHi: 'अहोरात्र, संवत्, योग',   subEn: 'Timeline & Deep Almanac' },
    { id: 'festivals',    hi: 'भारतीय त्यौहार',        en: 'Indian Festivals',     subHi: 'वार्षिक पर्व सूची',       subEn: 'Annual Feed & Filters' },
    { id: 'muhurta11',    hi: 'दैनिक मुहूर्त',          en: 'Daily Muhurat',        subHi: 'चौघड़िया, होरा, लग्न (११)', subEn: '11 Live Muhurta Views' },
    { id: 'kundali',      hi: 'कुण्डली',                en: 'Kundali (D1/D9)',      subHi: 'उत्तर/दक्षिण/पूर्व व दशा', subEn: 'Charts & Vimshottari' },
    { id: 'jyotish',      hi: 'ज्योतिष',                en: 'Jyotish Suite',        subHi: 'मिलान, ग्रह स्थिति, तिजोरी', subEn: 'Milan, Ephemeris & Vault' },
    { id: 'utilities',    hi: 'उपयोगिता व प्रश्नावली',  en: 'Utilities & Oracles',  subHi: 'राम शलाका, दिशा, गणक',    subEn: '4 Oracles & Tools' },
    { id: 'rashifal',     hi: 'वैदिक राशिफल',          en: 'Vedic Rashifal',       subHi: 'गोचर दैनिक व मासिक',     subEn: 'Gochar Transits' },
    { id: 'bhakti',       hi: 'भक्ति गीतिकाव्य',        en: 'Bhakti Gitikavya',     subHi: 'आरती, चालीसा, स्तोत्र',   subEn: '9 Devotional Categories' },
    { id: 'utsav',        hi: 'उत्सव संग्रह',           en: 'Utsav Sangrah',        subHi: '१२ महापर्व केंद्र',       subEn: '12 Multi-Day Hubs' },
    { id: 'vrat',         hi: 'व्रत संग्रह',            en: 'Vrat Sangrah',         subHi: '१८+ व्रत श्रेणियाँ',      subEn: '18+ Vrat Trackers' },
    { id: 'myTithi',      hi: 'मेरी तिथि',              en: 'My Tithi Vault',       subHi: 'निजी जन्मदिन/पुण्यतिथि',  subEn: 'Custom Lunar/Civil Dates' },
    { id: 'vedicTime',    hi: 'वैदिक समय',              en: 'Live Vedic Time',      subHi: 'घटि : पल : विपल',         subEn: 'Ishtakal Dual Clock' },
    { id: 'settings',     hi: 'सेटिंग्स',               en: 'Settings',             subHi: 'अयनांश, प्रारूप, बैकअप',  subEn: 'Ayanamsha & Preferences' },
    { id: 'regional13',   hi: 'क्षेत्रीय कैलेण्डर',      en: 'Regional Calendars',   subHi: '१३ परम्पराएँ',            subEn: '13 Regional Traditions' },
    { id: 'encyclopedia', hi: 'पञ्चाङ्ग जानकारी',       en: 'Encyclopedia',         subHi: '५ अङ्ग व गणनाएँ',         subEn: 'Trilingual Reference' }
  ];

  const WD_SHORT = [
    { hi: 'रवि', en: 'Sun', fullHi: 'रविवार', fullEn: 'Sunday' },
    { hi: 'सोम', en: 'Mon', fullHi: 'सोमवार', fullEn: 'Monday' },
    { hi: 'मंगल', en: 'Tue', fullHi: 'मंगलवार', fullEn: 'Tuesday' },
    { hi: 'बुध', en: 'Wed', fullHi: 'बुधवार', fullEn: 'Wednesday' },
    { hi: 'गुरु', en: 'Thu', fullHi: 'गुरुवार', fullEn: 'Thursday' },
    { hi: 'शुक्र', en: 'Fri', fullHi: 'शुक्रवार', fullEn: 'Friday' },
    { hi: 'शनि', en: 'Sat', fullHi: 'शनिवार', fullEn: 'Saturday' }
  ];

  const TITHI_HI = ['प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पञ्चमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','पूर्णिमा','प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पञ्चमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','अमावस्या'];
  const TITHI_EN = ['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Purnima','Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi','Amavasya'];
  const YOGA_HI = ['विष्कम्भ','प्रीति','आयुष्मान्','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान्','परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','इन्द्र','वैधृति'];
  const YOGA_EN = ['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyan','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'];
  const KARANA_HI = ['बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि (भद्रा)','शकुनि','चतुष्पाद','नाग','किंस्तुघ्न'];
  const KARANA_EN = ['Bava','Balava','Kaulava','Taitila','Gara','Vanija','Vishti (Bhadra)','Shakuni','Chatushpada','Naga','Kimstughna'];

  function icon(name, size) { return global.SP.Icons ? global.SP.Icons.inlineSVG(name, size || 18) : ''; }
  function badgeIcon(name, size) { return global.SP.Icons ? global.SP.Icons.badgeSVG(name, size || 42) : ''; }
  function moonDisc(idx, size) { return global.SP.Icons ? global.SP.Icons.moonDiscSVG(idx, size || 22) : ''; }
  function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function karanaNameFromHalfTithi(ht, isEn) {
    let idx;
    if (ht === 0) idx = 10;
    else if (ht >= 57) idx = ht - 50; // 57->7(Shakuni), 58->8(Chatushpada), 59->9(Naga)
    else idx = (ht - 1) % 7;
    return { name: isEn ? KARANA_EN[idx] : KARANA_HI[idx], isBhadra: idx === 6 };
  }

  function getCtx() {
    const appCtx = global.SP && global.SP.AppContext;
    const lang = appCtx && appCtx.getLang ? appCtx.getLang() : 'hi';
    const city = appCtx && appCtx.getCity ? appCtx.getCity() : { lat: 27.4924, lon: 77.6737, tz: 5.5, nameHi: 'वृन्दावन', nameEn: 'Vrindavan' };
    const raw = appCtx && appCtx.getDate ? appCtx.getDate() : null;
    let baseY, baseM, baseD;
    if (raw && typeof raw.year === 'number') { baseY = raw.year; baseM = raw.month; baseD = raw.day; }
    else if (raw instanceof Date) { baseY = raw.getFullYear(); baseM = raw.getMonth(); baseD = raw.getDate(); }
    else { const n = new Date(); baseY = n.getFullYear(); baseM = n.getMonth(); baseD = n.getDate(); }
    const dt = new Date(baseY, baseM, baseD + suiteState.dateOffsetDays);
    return {
      lang, isEn: lang === 'en',
      city: {
        lat: city.lat ?? 27.4924, lon: city.lon ?? 77.6737, tz: city.tz ?? city.tzHours ?? 5.5,
        nameHi: (city.name && city.name.hi) || city.nameHi || city.id || 'वृन्दावन',
        nameEn: (city.name && city.name.en) || city.nameEn || city.id || 'Vrindavan'
      },
      dt, year: dt.getFullYear(), month0: dt.getMonth(), day: dt.getDate()
    };
  }

  function pick(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.hi || obj.en || obj.sa || '';
  }

  function badge(status, text) {
    const cls = status === 'good' ? 'good' : (status === 'bad' ? 'bad' : 'neutral');
    const sym = status === 'good' ? icon('check', 13) : (status === 'bad' ? icon('warning', 13) : '');
    return `<span class="suite-badge ${cls}">${sym} ${esc(text)}</span>`;
  }

  function stopLiveTimer() {
    if (suiteState.liveTimer) { clearInterval(suiteState.liveTimer); suiteState.liveTimer = null; }
  }

  function getDeep() {
    const c = getCtx();
    return global.SP.PanchangDeep.computeDeepPanchang(c.year, c.month0, c.day, c.city.lat, c.city.lon, c.city.tz, { ayanamsha: suiteState.ayanamsha });
  }

  function fmt(ms, deepP) {
    return global.SP.MuhurtaDeep.formatSlotTime(ms, deepP.civil, getCtx().city.tz, suiteState.timeFormat);
  }

  // Exact intraday transitions for any limb (Tithi, Nakshatra, Yoga, Karana) spanning Sunrise -> Next Sunrise
  function computeLimbSegments(sunriseMs, nextSunriseMs, valueFn, labelFn) {
    const segs = [];
    let curVal = valueFn(sunriseMs);
    segs.push({ val: curVal, startMs: sunriseMs, endMs: nextSunriseMs, ...labelFn(curVal) });
    const step = 12 * 60000;
    for (let t = sunriseMs + step; t <= nextSunriseMs; t += step) {
      const v = valueFn(t);
      if (v !== curVal) {
        let lo = t - step, hi = t;
        for (let i = 0; i < 16; i++) {
          const mid = 0.5 * (lo + hi);
          if (valueFn(mid) === curVal) lo = mid;
          else hi = mid;
        }
        const xMs = 0.5 * (lo + hi);
        segs[segs.length - 1].endMs = xMs;
        curVal = v;
        segs.push({ val: curVal, startMs: xMs, endMs: nextSunriseMs, ...labelFn(curVal) });
      }
    }
    segs[segs.length - 1].endMs = nextSunriseMs;
    return segs;
  }

  // Build pure responsive 24-Hour Visual Ahoratra Timeline Bar SVG
  function renderAhoratraTimelineSVG(dp, tracks, c) {
    const { sunriseMs, sunsetMs, nextSunriseMs } = dp.sunTimes;
    const span = Math.max(60000, nextSunriseMs - sunriseMs);
    const W = 820, LEFT = 78, RIGHT = 20, TRACK_W = W - LEFT - RIGHT;
    const xOf = (ms) => LEFT + Math.max(0, Math.min(1, (ms - sunriseMs) / span)) * TRACK_W;
    const sunsetX = xOf(sunsetMs);

    const rowColors = ['#C85A17', '#1D5B79', '#0F6B5B', '#8E2430'];
    const rowLabels = c.isEn ? ['Tithi', 'Nakshatra', 'Yoga', 'Karana'] : ['तिथि', 'नक्षत्र', 'योग', 'करण'];
    const nowMs = Date.now();
    const showNow = nowMs >= sunriseMs && nowMs <= nextSunriseMs;

    // Hourly ticks across 24h from sunrise
    let ticks = '';
    for (let h = 0; h <= 24; h += 2) {
      const tMs = sunriseMs + h * 3600000;
      if (tMs > nextSunriseMs + 60000) continue;
      const x = xOf(tMs);
      const localDt = new Date(tMs + c.city.tz * 3600000);
      const hrLabel = String(localDt.getUTCHours()).padStart(2, '0');
      ticks += `<line x1="${x.toFixed(1)}" y1="26" x2="${x.toFixed(1)}" y2="178" stroke="var(--border)" stroke-width="0.8" stroke-dasharray="2 3"/>`;
      ticks += `<text x="${x.toFixed(1)}" y="18" text-anchor="middle" font-size="10" fill="var(--text-muted)">${hrLabel}</text>`;
    }

    let bars = '';
    tracks.forEach((segs, ri) => {
      const y = 42 + ri * 34;
      const fillBase = rowColors[ri % rowColors.length];
      bars += `<text x="${LEFT - 8}" y="${y + 15}" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--text)">${rowLabels[ri]}</text>`;
      segs.forEach((seg, si) => {
        const x1 = xOf(seg.startMs);
        const x2 = xOf(seg.endMs);
        const w = Math.max(2, x2 - x1);
        const isAlt = si % 2 === 1;
        const opacity = seg.isBhadra ? 0.95 : (isAlt ? 0.72 : 0.9);
        const barFill = seg.isBhadra ? '#9B1C1C' : fillBase;
        const labelShort = seg.label.length > 16 ? seg.label.slice(0, 15) + '…' : seg.label;
        bars += `<g><title>${esc(seg.label)} (${fmt(seg.startMs, dp)} – ${fmt(seg.endMs, dp)})</title>`;
        bars += `<rect x="${x1.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="22" rx="4" fill="${barFill}" fill-opacity="${opacity}" stroke="var(--surface)" stroke-width="1.2"/>`;
        if (w >= 64) {
          bars += `<text x="${(x1 + w / 2).toFixed(1)}" y="${y + 14.5}" text-anchor="middle" font-size="10" font-weight="600" fill="#FFFDF7">${esc(labelShort)}</text>`;
        }
        if (si > 0) {
          bars += `<polygon points="${x1.toFixed(1)},${y - 2} ${(x1 + 4).toFixed(1)},${y + 11} ${x1.toFixed(1)},${y + 24} ${(x1 - 4).toFixed(1)},${y + 11}" fill="#FFD54F" stroke="#3D1C08" stroke-width="0.9"/>`;
        }
        bars += `</g>`;
      });
    });

    const nowLine = showNow
      ? `<line x1="${xOf(nowMs).toFixed(1)}" y1="22" x2="${xOf(nowMs).toFixed(1)}" y2="184" stroke="var(--accent)" stroke-width="2"/><circle cx="${xOf(nowMs).toFixed(1)}" cy="22" r="3.5" fill="var(--accent)"/>`
      : '';

    return `<div class="ahoratra-wrap"><svg viewBox="0 0 ${W} 206" class="ahoratra-svg" role="img" aria-label="24-Hour Ahoratra Panchang Timeline">
      <rect x="${LEFT}" y="26" width="${Math.max(1, sunsetX - LEFT).toFixed(1)}" height="152" fill="var(--warn-bg)" fill-opacity="0.55" rx="4"/>
      <rect x="${sunsetX.toFixed(1)}" y="26" width="${Math.max(1, LEFT + TRACK_W - sunsetX).toFixed(1)}" height="152" fill="#1E293B" fill-opacity="0.14" rx="4"/>
      ${ticks}${bars}${nowLine}
      <text x="${LEFT}" y="198" text-anchor="start" font-size="10" font-weight="700" fill="var(--accent)">${c.isEn ? 'Sunrise' : 'सूर्योदय'} ${fmt(sunriseMs, dp)}</text>
      <text x="${sunsetX.toFixed(1)}" y="198" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-muted)">${c.isEn ? 'Sunset' : 'सूर्यास्त'} ${fmt(sunsetMs, dp)}</text>
      <text x="${LEFT + TRACK_W}" y="198" text-anchor="end" font-size="10" font-weight="700" fill="var(--text-muted)">${fmt(nextSunriseMs, dp)}</text>
    </svg></div>`;
  }

  function renderSubHeader(titleText) {
    const { isEn } = getCtx();
    return `<div class="suite-subhead">
      <button type="button" class="suite-back-btn" data-suite-go="hub">${icon('arrowLeft', 16)} ${isEn ? 'Home Hub' : 'मुख्यपृष्ठम्'}</button>
      <strong style="font-family:var(--font-serif);font-size:1.1rem;">${esc(titleText)}</strong>
      <div style="display:flex;gap:0.35rem;align-items:center;">
        ${icon('clock', 16)}
        <button type="button" class="suite-fmt-btn ${suiteState.timeFormat === '12h' ? 'active' : ''}" data-suite-fmt="12h">${isEn ? '12h' : '१२ घण्टा'}</button>
        <button type="button" class="suite-fmt-btn ${suiteState.timeFormat === '24h' ? 'active' : ''}" data-suite-fmt="24h">${isEn ? '24h' : '२४ घण्टा'}</button>
        <button type="button" class="suite-fmt-btn ${suiteState.timeFormat === '24h+' ? 'active' : ''}" data-suite-fmt="24h+">${isEn ? '24h+' : '२४ प्लस'}</button>
      </div>
    </div>`;
  }

  function renderDateToolbar(dp) {
    const c = getCtx();
    const curWd = dp.civil.weekday;
    const iso = `${dp.civil.year}-${String(dp.civil.month1).padStart(2, '0')}-${String(dp.civil.day).padStart(2, '0')}`;
    return `<div class="suite-toolbar">
      <button type="button" class="suite-chip" data-suite-day="-1">${icon('arrowLeft', 14)} ${c.isEn ? 'Prev' : 'पिछला'}</button>
      <strong style="min-width:105px;text-align:center;">${iso}</strong>
      <button type="button" class="suite-chip" data-suite-day="0">${c.isEn ? 'Today' : 'आज'}</button>
      <button type="button" class="suite-chip" data-suite-day="1">${c.isEn ? 'Next' : 'अगला'} ${icon('arrowRight', 14)}</button>
      <div class="suite-weekday-strip">
        ${WD_SHORT.map((w, i) => `<button type="button" class="suite-wd-btn ${i === curWd ? 'active' : ''}" data-suite-wd="${i}">${c.isEn ? w.en : w.hi}</button>`).join('')}
      </div>
    </div>`;
  }

  // ---- HOME HUB (16 ROUNDED-SQUARE SVG BADGE TILES — ZERO EMOJIS) ----
  function renderHubView() {
    const c = getCtx();
    const dp = getDeep();
    const vt = global.SP.PanchangDeep.computeVedicTime(Date.now(), dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
    const greet = c.lang === 'en' ? 'Jai Shriradhakrishna' : (c.lang === 'sa' ? 'जय श्रीराधाकृष्णः' : 'जय श्रीराधाकृष्ण');
    const cityLabel = c.isEn ? (c.city.nameEn || 'Vrindavan') : (c.city.nameHi || 'वृन्दावन');
    const tIdx = dp.base.tithi ? dp.base.tithi.idx : 0;
    const tithiLabel = c.isEn ? TITHI_EN[tIdx] : TITHI_HI[tIdx];
    const paksha = tIdx < 15 ? (c.isEn ? 'Shukla' : 'शुक्ल') : (c.isEn ? 'Krishna' : 'कृष्ण');

    return `
      <div class="hub-hero-strip">
        <div class="hub-hero-main" style="display:flex;align-items:center;gap:0.85rem;">
          ${moonDisc(tIdx, 46)}
          <div>
            <div class="hub-hero-greeting">${greet}</div>
            <div class="hub-hero-tithi">${paksha} ${tithiLabel} • VS ${dp.epochs.vikramSamvat}</div>
            <div style="font-size:0.84rem;color:var(--text-muted);display:flex;flex-wrap:wrap;align-items:center;gap:0.35rem;">
              ${icon('pin', 14)} ${esc(cityLabel)} • ${icon('sunrise', 14)} ${fmt(dp.sunTimes.sunriseMs, dp)} • ${icon('sunset', 14)} ${fmt(dp.sunTimes.sunsetMs, dp)}
            </div>
          </div>
        </div>
        <div class="hub-hero-clock">
          <div style="font-size:0.75rem;color:var(--text-muted);">${c.isEn ? 'Vedic Time (Ghati : Pala : Vipala)' : 'वैदिक समय (घटि : पल : विपल)'}</div>
          <div class="hub-vedic-readout" id="hubLiveVedicClock">${vt.formatted}</div>
        </div>
      </div>

      <div class="hub-grid-16">
        ${HUB_MODULES.map((m) => `
          <button type="button" class="hub-tile" data-suite-go="${m.id}">
            ${badgeIcon(m.id, 44)}
            <span class="hub-tile-body">
              <span class="hub-tile-title">${c.isEn ? m.en : m.hi}</span>
              <span class="hub-tile-sub">${c.isEn ? m.subEn : m.subHi}</span>
            </span>
          </button>
        `).join('')}
      </div>

      <div class="suite-card" style="margin-top:0.9rem;display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;justify-content:space-between;">
        <strong>${c.isEn ? 'Quick Companions:' : 'त्वरित साथी मॉड्यूल:'}</strong>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button type="button" class="suite-chip" data-jump-tab="sadhana">${icon('sadhana', 16)} ${c.isEn ? 'Shriradhakrishna Sadhana' : 'श्रीराधाकृष्ण साधना'}</button>
          <button type="button" class="suite-chip" data-jump-tab="ananya">${icon('vrat', 16)} ${c.isEn ? 'Ananya Bhakti' : 'अनन्य भक्ति'}</button>
          <button type="button" class="suite-chip" data-jump-tab="sankalpa">${icon('sankalpa', 16)} ${c.isEn ? '1-Tap Sankalpa' : 'सङ्कल्प'}</button>
          <button type="button" class="suite-chip" data-jump-tab="share">${icon('shareCard', 16)} ${c.isEn ? 'Share Card PNG' : 'शेयर कार्ड'}</button>
          <button type="button" class="suite-chip" data-suite-go="deepPanchang">${icon('deepPanchang', 16)} ${c.isEn ? 'Daily Panchang' : 'दैनिक पञ्चाङ्ग'}</button>
        </div>
      </div>
    `;
  }

  // ---- DEEP DAILY PANCHANG + RISE/SET 2x2 + 5-LIMB TABLE + 24H AHORATRA TIMELINE ----
  function renderDeepPanchangView() {
    const c = getCtx();
    const dp = getDeep();
    const astro = global.SP.Astronomy;
    const ep = dp.epochs;
    const sh = dp.shubha;
    const ash = dp.ashubha;
    const nv = dp.nivasShool;
    const wdObj = WD_SHORT[dp.civil.weekday];
    const tIdx0 = dp.base.tithi ? dp.base.tithi.idx : 0;

    // Moonrise / Moonset
    const moonriseMs = astro.getMoonriseMs ? astro.getMoonriseMs(dp.civil.year, dp.civil.month0, dp.civil.day, c.city.lat, c.city.lon, c.city.tz) : null;
    const moonsetApproxMs = moonriseMs ? moonriseMs + 12.2 * 3600000 : null;

    // Intraday 4 limbs for both table and 24-hour Ahoratra SVG Timeline
    const getSidM = (ms) => ((astro.getLunarLongitude(astro.msToJD(ms)) - ep.ayanamshaDeg) % 360 + 360) % 360;
    const getSidS = (ms) => ((astro.getSolarLongitude(astro.msToJD(ms)) - ep.ayanamshaDeg) % 360 + 360) % 360;
    const tithiSegs = computeLimbSegments(
      dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs,
      (ms) => Math.floor(((getSidM(ms) - getSidS(ms) + 360) % 360) / 12),
      (v) => ({ label: c.isEn ? TITHI_EN[v] : TITHI_HI[v], tithiIdx: v })
    );
    const nakSegs = computeLimbSegments(
      dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs,
      (ms) => Math.floor(getSidM(ms) / (360 / 27)) % 27,
      (v) => ({ label: global.SP.MuhurtaDeep.NAKSHATRAS_27[v][c.isEn ? 0 : 1] })
    );
    const yogaSegs = computeLimbSegments(
      dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs,
      (ms) => Math.floor(((getSidS(ms) + getSidM(ms)) % 360) / (360 / 27)) % 27,
      (v) => ({ label: c.isEn ? YOGA_EN[v] : YOGA_HI[v] })
    );
    const karanaSegs = computeLimbSegments(
      dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs,
      (ms) => Math.floor(((getSidM(ms) - getSidS(ms) + 360) % 360) / 6),
      (v) => { const k = karanaNameFromHalfTithi(v, c.isEn); return { label: k.name, isBhadra: k.isBhadra }; }
    );

    const fmtSegs = (segs, withMoon) => segs.map((s, i) => `
      <div class="${s.isBhadra ? 'bhadra-row' : ''}" style="display:flex;align-items:center;gap:0.4rem;padding:0.18rem 0.3rem;border-radius:6px;">
        ${withMoon ? moonDisc(s.tithiIdx, 18) : ''}
        <strong>${esc(s.label)}</strong>
        <span style="color:var(--text-muted);font-size:0.86rem;">${i < segs.length - 1 ? `${fmt(s.endMs, dp)} ${c.isEn ? 'till' : 'तक'}` : (c.isEn ? '(Full night)' : '(पूर्ण रात्रि)')}</span>
      </div>`).join('');

    return `
      ${renderSubHeader(c.isEn ? 'Deep Daily Panchang' : 'विस्तृत दैनिक पञ्चाङ्ग')}
      ${renderDateToolbar(dp)}

      <div class="moon-banner-top">
        <div class="moon-banner-left">
          ${moonDisc(tIdx0, 52)}
          <div>
            <div style="font-size:0.85rem;color:var(--text-muted);">${c.isEn ? 'Vikram Samvat' : 'विक्रम सम्वत्'} ${ep.vikramSamvat} • ${esc(c.isEn ? c.city.nameEn : c.city.nameHi)}</div>
            <div style="font-family:var(--font-serif);font-size:1.3rem;font-weight:700;">${tIdx0 < 15 ? (c.isEn ? 'Shukla' : 'शुक्ल') : (c.isEn ? 'Krishna' : 'कृष्ण')} ${c.isEn ? TITHI_EN[tIdx0] : TITHI_HI[tIdx0]}</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:1.65rem;font-weight:700;line-height:1;">${dp.civil.day}</div>
          <div style="font-size:0.86rem;color:var(--text-muted);">${c.isEn ? wdObj.fullEn : wdObj.fullHi}</div>
        </div>
      </div>

      <div class="riseset-grid-2x2">
        <div class="riseset-cell">${icon('sunrise', 24)}<div><div class="riseset-label">${c.isEn ? 'Sunrise' : 'सूर्योदय'}</div><div class="riseset-val">${fmt(dp.sunTimes.sunriseMs, dp)}</div></div></div>
        <div class="riseset-cell">${icon('sunset', 24)}<div><div class="riseset-label">${c.isEn ? 'Sunset' : 'सूर्यास्त'}</div><div class="riseset-val">${fmt(dp.sunTimes.sunsetMs, dp)}</div></div></div>
        <div class="riseset-cell">${icon('moonrise', 24)}<div><div class="riseset-label">${c.isEn ? 'Moonrise' : 'चन्द्रोदय'}</div><div class="riseset-val">${moonriseMs ? fmt(moonriseMs, dp) : '—'}</div></div></div>
        <div class="riseset-cell">${icon('moonset', 24)}<div><div class="riseset-label">${c.isEn ? 'Moonset (est.)' : 'चन्द्रास्त (लगभग)'}</div><div class="riseset-val">${moonsetApproxMs ? fmt(moonsetApproxMs, dp) : '—'}</div></div></div>
      </div>

      <div class="suite-card">
        <h3>${icon('deepPanchang', 18)} ${c.isEn ? 'Five Limbs (Panchang)' : 'पञ्चाङ्ग (५ अङ्ग)'}</h3>
        <div class="suite-table-wrap"><table class="suite-table">
          <tbody>
            <tr><th style="width:110px;">${c.isEn ? 'Tithi' : 'तिथि'}</th><td>${fmtSegs(tithiSegs, true)}</td></tr>
            <tr><th>${c.isEn ? 'Nakshatra' : 'नक्षत्र'}</th><td>${fmtSegs(nakSegs, false)}</td></tr>
            <tr><th>${c.isEn ? 'Yoga' : 'योग'}</th><td>${fmtSegs(yogaSegs, false)}</td></tr>
            <tr><th>${c.isEn ? 'Karana' : 'करण'}</th><td>${fmtSegs(karanaSegs, false)}</td></tr>
            <tr><th>${c.isEn ? 'Vara' : 'वार'}</th><td><strong>${c.isEn ? wdObj.fullEn : wdObj.fullHi}</strong></td></tr>
          </tbody>
        </table></div>
      </div>

      <div class="suite-card">
        <h3>${icon('vedicTime', 18)} ${c.isEn ? '24-Hour Visual Ahoratra Timeline' : '२४-घण्टा दृश्य अहोरात्र समय-रेखा'}</h3>
        ${renderAhoratraTimelineSVG(dp, [tithiSegs, nakSegs, yogaSegs, karanaSegs], c)}
      </div>

      <div class="suite-card">
        <h3>${c.isEn ? 'Samvats, Months & Eras' : 'चन्द्र मास, सम्वत् एवं बृहस्पति संवत्सर'}</h3>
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
        <div class="quick-jump-row">
          <button type="button" class="suite-chip" data-jump-muh="chandrabalam">${icon('rashifal', 14)} ${c.isEn ? 'Go to Chandrabalam' : 'चन्द्रबलम जायें'}</button>
          <button type="button" class="suite-chip" data-jump-muh="tarabalam">${icon('star', 14)} ${c.isEn ? 'Go to Tarabalam' : 'ताराबलम जायें'}</button>
          <button type="button" class="suite-chip" data-jump-muh="choghadiya">${icon('muhurta11', 14)} ${c.isEn ? 'Go to Choghadiya' : 'चौघड़िया जायें'}</button>
          <button type="button" class="suite-chip" data-jump-muh="lagna">${icon('jyotish', 14)} ${c.isEn ? 'Go to Lagna' : 'लग्न जायें'}</button>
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
        <h3>${c.isEn ? 'Ashubha Samay & Shool / Nivas' : 'अशुभ समय, आनन्दादि, निवास और शूल'}</h3>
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
        <h3>${c.isEn ? 'Vikram Samvat 10-Portfolio Cabinet' : 'विक्रम सम्वत् का मन्त्री मण्डल'} (VS ${ep.vikramSamvat})</h3>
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
      const warnLabels = { rahu: 'राहु काल', vaarVela: 'वार वेला', kaalVela: 'काल वेला', kaalRatri: 'काल रात्रि' };
      const tbl = (rows, title) => `<div class="suite-card"><h3>${title}</h3><div class="suite-table-wrap"><table class="suite-table">
        <thead><tr><th>Slot</th><th>Time</th><th>Quality</th><th>Overlaps</th></tr></thead>
        <tbody>${rows.map((s) => `<tr class="${s.active ? 'active-slot' : ''}"><td>${s.active ? icon('muhurta11', 15) + ' ' : ''}<strong>${pick(s, c.lang)}</strong></td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td><td>${badge(s.quality, pick(s.rating, c.lang))}</td><td>${s.warnings.map((w) => badge('bad', warnLabels[w] || w)).join(' ')}</td></tr>`).join('')}</tbody>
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
        <tbody>${all.hora.slots.map((s) => `<tr class="${s.active ? 'active-slot' : ''}"><td>${s.index}</td><td>${s.active ? icon('muhurta11', 14) + ' ' : ''}<strong>${pick(s, c.lang)}</strong></td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td><td>${badge(s.quality, pick(s.temp, c.lang))}</td></tr>`).join('')}</tbody>
      </table></div></div>`;
    } else if (sub === 'lagna') {
      const act = all.udayaLagna.active;
      body = `${act ? `<div class="suite-countdown-banner"><div><strong>${c.isEn ? 'Active Lagna:' : 'वर्तमान लग्न:'}</strong> ${act.sym} ${pick(act, c.lang)}</div><div class="suite-countdown-timer" id="muhurtaCountdown" data-end-ms="${act.endMs}">${global.SP.MuhurtaDeep.formatCountdown(act.remainingMs)}</div></div>` : ''}
      <div class="suite-card"><h3>${c.isEn ? 'Udaya Lagna (Sunrise to Next Sunrise)' : 'उदय लग्न समय सारणी'}</h3><div class="suite-table-wrap"><table class="suite-table">
        <thead><tr><th>Sign</th><th>Time</th></tr></thead>
        <tbody>${all.udayaLagna.slots.map((s) => `<tr class="${s.active ? 'active-slot' : ''}"><td>${s.active ? icon('muhurta11', 14) + ' ' : ''}<strong>${s.sym} ${pick(s, c.lang)}</strong></td><td>${fmt(s.startMs, dp)} – ${fmt(s.endMs, dp)}</td></tr>`).join('')}</tbody>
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
      ? `<div class="suite-toolbar">${global.SP.Calendars13.TRADITIONS.map((t) => `<button type="button" class="suite-chip ${tid === t.id ? 'active' : ''}" data-cal-trad="${t.id}">${icon('regional13', 14)} ${pick(t.name, c.lang)}</button>`).join('')}</div>`
      : '';
    const cellMicroSVG = (cell) => {
      const bits = [];
      if (cell.isPurnima || cell.isAmavasya) bits.push(moonDisc(cell.tithiIdx, 14));
      if (cell.isEkadashi) bits.push(icon('vrat', 13));
      if (cell.isSankranti) bits.push(icon('sun', 13));
      if (cell.events && cell.events.some((e) => e.category === 'major')) bits.push(icon('festivals', 13));
      return bits.join('');
    };
    return `${renderSubHeader(suiteState.view === 'regional13' ? (c.isEn ? '13 Regional Calendars' : '१३ क्षेत्रीय कैलेण्डर') : (c.isEn ? 'Hindu Monthly Calendar' : 'मासिक हिन्दू कैलेण्डर'))}
      ${traditionsBar}
      <div class="suite-card">
        <h3>${c.year}-${String(c.month0 + 1).padStart(2, '0')} • ${esc(pick(global.SP.Calendars13.TRADITIONS.find((t) => t.id === tid)?.name || {}, c.lang))}</h3>
        <div class="cal-grid-7">${WD_SHORT.map((w) => `<div class="cal-dow">${c.isEn ? w.en : w.hi}</div>`).join('')}
          ${grid.cells.map((cell) => cell.empty ? `<div class="cal-cell empty"></div>` : `
            <div class="cal-cell ${cell.day === c.day ? 'today' : ''}">
              <div class="cal-cell-top"><span>${cell.day}</span><span class="cal-cell-icons" style="display:flex;gap:2px;align-items:center;">${cellMicroSVG(cell)}</span></div>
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
        <button type="button" class="suite-chip" id="saveCurrentKundaliBtn">${icon('save', 15)} ${c.isEn ? 'Save to Vault' : 'तिजोरी में सहेजें'}</button>
        <button type="button" class="suite-chip" id="printReportBtn">${icon('print', 15)} ${c.isEn ? 'Print A4' : 'प्रिन्ट A4'}</button>
      </div>
      <div class="kundali-grid">
        <div class="suite-card"><h3>D1 Lagna</h3>${global.SP.Jyotish.renderChartSVG(suiteState.chartStyle, k.ascSign, k.planets, c.lang, false)}</div>
        <div class="suite-card"><h3>D9 Navamsa</h3>${global.SP.Jyotish.renderChartSVG(suiteState.chartStyle, k.ascNavSign, k.planets, c.lang, true)}</div>
      </div>
      <div class="suite-card"><h3>${c.isEn ? 'Vimshottari Mahadasha (120 Yrs)' : 'विंशोत्तरी महादशा (१२० वर्ष)'}</h3><div class="suite-kv-grid">${k.vimshottari.map((m) => `<div class="suite-kv"><div class="suite-kv-k">${c.isEn ? m.en : m.hi} (${m.years} yrs)</div><div class="suite-kv-v">${m.startIso} → ${m.endIso}</div></div>`).join('')}</div></div>
      <div class="print-org-footer"><img class="org-logo-seamless" src="./assets/org/shriradhakrishnasharnam-informatics-logo-light.svg" width="44" height="44" alt="Shriradhakrishnasharnam Informatics"><span>Shriradhakrishna Panchangam • Shriradhakrishnasharnam Informatics • © 2026</span></div>`;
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
      if (ps === 'ram') inner = `<div class="shalaka-grid">${global.SP.Prashnavali.SHALAKA_GRID_15.map((row, r) => row.map((ch, col) => `<button type="button" class="shalaka-cell" data-ram-r="${r}" data-ram-c="${col}">${ch}</button>`).join('')).join('')}</div>`;
      else if (ps === 'ganesh') inner = `<div class="ganesh-grid">${Array.from({ length: 64 }, (_, i) => `<button type="button" class="ganesh-cell" data-ganesh-n="${i + 1}">${i + 1}</button>`).join('')}</div>`;
      else if (ps === 'durga') inner = `<div style="display:flex;flex-wrap:wrap;gap:0.45rem;justify-content:center;">${Array.from({ length: 15 }, (_, i) => `<button type="button" class="suite-chip" data-durga-n="${i + 1}">${i + 1}</button>`).join('')}</div>`;
      else inner = global.SP.Prashnavali.renderHanumanTrikonaSVG();
      body = `<div class="suite-toolbar">
        ${[['ram','श्रीराम शलाका (15×15)'],['ganesh','गणेश (8×8)'],['durga','दुर्गा (15)'],['hanuman','हनुमान त्रिकोण']].map(([k, l]) => `<button type="button" class="suite-chip ${ps === k ? 'active' : ''}" data-pra-sub="${k}">${l}</button>`).join('')}
        <button type="button" class="suite-chip" id="praRandomBtn">${icon('dice', 15)} ${c.isEn ? 'Random Pick' : 'यादृच्छिक चयन'}</button>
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
        ${lib.CATEGORIES.map((cat) => `<button type="button" class="suite-chip ${suiteState.bhaktiCat === cat.id ? 'active' : ''}" data-bk-cat="${cat.id}">${icon('bhakti', 13)} ${c.isEn ? cat.en : cat.hi}</button>`).join('')}
      </div>
      <div class="suite-card">
        <div class="suite-form-row">
          <label style="flex:1;">${c.isEn ? 'Select Text' : 'पाठ चुनें'}<select id="bhaktiSelect">${all.map((t) => `<option value="${esc(t.id)}" ${active && active.id === t.id ? 'selected' : ''}>${esc(pick(t.title, c.lang))}</option>`).join('')}</select></label>
          <button type="button" class="suite-chip" id="bkFontMinus">A-</button>
          <button type="button" class="suite-chip" id="bkFontPlus">A+</button>
          <button type="button" class="suite-chip" id="bkExportBtn">${icon('download', 14)} JSON</button>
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
      return `${renderSubHeader(c.isEn ? 'Utsav Sangrah (12 Hubs)' : 'उत्सव संग्रह (१२ महापर्व)')}<div class="suite-kv-grid">${global.SP.Utilities.UTSAV_HUBS.map((u) => `<div class="suite-card"><div style="display:flex;align-items:center;gap:0.65rem;margin-bottom:0.5rem;">${badgeIcon('utsav', 38)}<h3 style="margin:0;">${c.isEn ? u.en : u.hi}</h3></div><ul style="margin:0;padding-left:1.1rem;">${u.days.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>`).join('')}</div>`;
    }
    if (view === 'vrat') {
      const cats = global.SP.Utilities.VRAT_CATEGORIES || [];
      if (!suiteState.vratCat) {
        return `${renderSubHeader(c.isEn ? 'Vrat Sangrah (18+ Categories)' : 'व्रत संग्रह (१८+ श्रेणियाँ)')}<div class="hub-grid-16">${cats.map((v) => `<button type="button" class="hub-tile" data-vrat-cat="${esc(v.id)}">${badgeIcon(v.iconKey || 'vrat', 38)}<span class="hub-tile-body"><span class="hub-tile-title">${esc(c.isEn ? v.en : v.hi)}</span></span></button>`).join('')}</div>`;
      }
      const catMeta = cats.find((x) => x.id === suiteState.vratCat) || { id: suiteState.vratCat, hi: suiteState.vratCat, en: suiteState.vratCat };
      const yr = suiteState.vratYear || c.year;
      const range = suiteState.vratRangeDays || 365;
      const items = getVratOccurrences(suiteState.vratCat, yr, range, c);
      const todayKey = `${c.year}-${String(c.month0 + 1).padStart(2, '0')}-${String(c.day).padStart(2, '0')}`;
      const todayUtc = Date.UTC(c.year, c.month0, c.day);
      const fmtWd = (iso) => {
        const [y, m, d] = iso.split('-').map(Number);
        const dt = new Date(Date.UTC(y, m - 1, d));
        const w = WD_SHORT[dt.getUTCDay()];
        return `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y} (${c.isEn ? w.fullEn : w.fullHi})`;
      };
      const fmtCountdown = (iso) => {
        const [y, m, d] = iso.split('-').map(Number);
        const diff = Math.round((Date.UTC(y, m - 1, d) - todayUtc) / 86400000);
        if (diff === 0) return c.isEn ? 'Today' : 'आज';
        if (diff > 0) return c.isEn ? `In ${diff}d` : `${diff} दिन बाद`;
        return c.isEn ? `${Math.abs(diff)}d ago` : `${Math.abs(diff)} दिन पूर्व`;
      };
      const fmtClock = (ms) => {
        if (!ms) return '';
        const local = new Date(ms + c.city.tz * 3600000);
        let h = local.getUTCHours();
        const min = String(local.getUTCMinutes()).padStart(2, '0');
        const ap = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${h}:${min} ${ap}`;
      };
      const masaArr = (global.SP.Data && global.SP.Data.MASAS && (c.isEn ? global.SP.Data.MASAS.en : global.SP.Data.MASAS.hi)) || [];
      return `
        ${renderSubHeader(c.isEn ? catMeta.en : catMeta.hi)}
        <div class="suite-card" style="margin-bottom:0.85rem;display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;justify-content:space-between;">
          <button type="button" class="suite-chip" id="vratBackBtn">← ${c.isEn ? 'All Vrat Categories' : 'सभी व्रत श्रेणियाँ'}</button>
          <div style="display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;">
            <button type="button" class="suite-chip" id="vratYearPrev" aria-label="Previous year">&lt;</button>
            <strong style="min-width:46px;text-align:center;">${yr}</strong>
            <button type="button" class="suite-chip" id="vratYearNext" aria-label="Next year">&gt;</button>
            <button type="button" class="suite-chip ${range === 60 ? 'active' : ''}" data-vrat-range="60">${c.isEn ? '60d' : '60 दिन'}</button>
            <button type="button" class="suite-chip ${range === 90 ? 'active' : ''}" data-vrat-range="90">${c.isEn ? '90d' : '90 दिन'}</button>
            <button type="button" class="suite-chip ${range === 365 ? 'active' : ''}" data-vrat-range="365">${c.isEn ? 'Full Year' : 'पूर्ण वर्ष'}</button>
          </div>
        </div>
        <p style="margin:0 0 0.7rem;color:var(--text-muted);font-size:0.9rem;">${c.isEn ? `${items.length} date(s) found for ${yr}` : `${yr} में कुल ${items.length} तिथियाँ`}</p>
        <div class="suite-kv-grid" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr));">
          ${items.map((ev, idx) => {
            const title = (ev.title && (ev.title[c.lang] || ev.title.hi || ev.title.en)) || '';
            const masa = masaArr[ev.purnimantaIdx] || '';
            const paksha = ev.paksha === 0 ? (c.isEn ? 'Shukla' : 'शुक्ल पक्ष') : (ev.paksha === 1 ? (c.isEn ? 'Krishna' : 'कृष्ण पक्ष') : '');
            const extraParts = [];
            if (ev.endMs) extraParts.push(`${c.isEn ? 'Ends' : 'तिथि समाप्त'}: ${fmtClock(ev.endMs)}`);
            if (ev.pradosh && ev.pradosh.startMs) extraParts.push(`${c.isEn ? 'Pradosh' : 'प्रदोष काल'}: ${fmtClock(ev.pradosh.startMs)}–${fmtClock(ev.pradosh.endMs)}`);
            if (ev.nishita && ev.nishita.startMs) extraParts.push(`${c.isEn ? 'Nishita' : 'निशिथ काल'}: ${fmtClock(ev.nishita.startMs)}–${fmtClock(ev.nishita.endMs)}`);
            if (ev.parana && ev.parana.startMs) extraParts.push(`${c.isEn ? 'Parana' : 'पारण'}: ${fmtClock(ev.parana.startMs)}–${fmtClock(ev.parana.endMs)}`);
            const isToday = ev.dateIso === todayKey;
            return `<div class="suite-card" style="${isToday ? 'border:1.5px solid var(--accent);' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
                <strong style="font-size:1rem;">${esc(title)}</strong>
                ${badge(isToday ? 'auspicious' : 'info', fmtCountdown(ev.dateIso))}
              </div>
              <div style="margin-top:0.35rem;font-size:0.9rem;font-weight:600;">${esc(fmtWd(ev.dateIso))}</div>
              <div style="margin-top:0.2rem;font-size:0.84rem;color:var(--text-muted);">${esc([masa, paksha].filter(Boolean).join(' • '))}</div>
              ${extraParts.length ? `<div style="margin-top:0.25rem;font-size:0.82rem;color:var(--text-muted);">${esc(extraParts.join(' | '))}</div>` : ''}
              <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.65rem;">
                <button type="button" class="suite-chip" data-vrat-open-day="${esc(ev.dateIso)}">${c.isEn ? 'View Panchang' : 'पञ्चाङ्ग देखें'}</button>
                <button type="button" class="suite-chip" data-vrat-note-day="${esc(ev.dateIso)}" data-vrat-title="${esc(title)}">${c.isEn ? 'Add Note' : 'नोट जोड़ें'}</button>
                <button type="button" class="suite-chip" data-vrat-ics="${idx}">${c.isEn ? '.ics Reminder' : '.ics रिमाइंडर'}</button>
                ${ev.type === 'ekadashi' ? `<button type="button" class="suite-chip" data-vrat-katha="1">${c.isEn ? 'Katha' : 'कथा'}</button>` : ''}
              </div>
            </div>`;
          }).join('') || `<div class="suite-card"><p style="margin:0;color:var(--text-muted);">${c.isEn ? 'No dates in selected window.' : 'इस अवधि में कोई तिथि नहीं मिली।'}</p></div>`}
        </div>`;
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
          <div style="font-size:0.86rem;color:var(--text-muted);">${c.isEn ? 'Sunrise 00:00:00 • Sunset ~30:00:00' : 'सूर्योदय ००:००:०० • सूर्यास्त ~३०:००:००'}</div>
          <div style="font-size:1.15rem;margin-top:0.4rem;" id="liveGregBig">${new Date().toLocaleTimeString()}</div>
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
      return `${renderSubHeader(c.isEn ? 'Panchang Encyclopedia' : 'पञ्चाङ्ग जानकारी')}${global.SP.Utilities.ENCYCLOPEDIA.map((e) => `<div class="suite-card"><h3>${icon('encyclopedia', 18)} ${pick(e.title, c.lang)}</h3><p style="margin:0;line-height:1.7;">${pick(e.body, c.lang)}</p></div>`).join('')}`;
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
    else if (v === 'calendar' || v === 'regional13') html = renderCalendarView(suiteState.calendarTradition);
    else if (v === 'kundali') html = renderJyotishOrKundaliView('kundali');
    else if (v === 'jyotish') html = renderJyotishOrKundaliView('jyotish');
    else if (v === 'utilities') html = renderUtilitiesView();
    else if (v === 'bhakti') html = renderBhaktiView();
    else html = renderSimpleModule(v);

    host.innerHTML = html;
    bindEvents(host);

    if (v === 'hub' || v === 'vedicTime' || v === 'muhurta11') {
      suiteState.liveTimer = setInterval(() => {
        const dp = getDeep();
        const vt = global.SP.PanchangDeep.computeVedicTime(Date.now(), dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
        const hClock = document.getElementById('hubLiveVedicClock'); if (hClock) hClock.textContent = vt.formatted;
        const vBig = document.getElementById('liveVedicBig'); if (vBig) vBig.textContent = vt.formatted;
        const gBig = document.getElementById('liveGregBig'); if (gBig) gBig.textContent = new Date().toLocaleTimeString();
        const mc = document.getElementById('muhurtaCountdown');
        if (mc && mc.dataset.endMs) mc.textContent = global.SP.MuhurtaDeep.formatCountdown(Number(mc.dataset.endMs) - Date.now());
      }, 1000);
    }
  }

  function bindEvents(host) {
    host.querySelectorAll('[data-suite-go]').forEach((el) => el.addEventListener('click', () => { suiteState.view = el.dataset.suiteGo; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
    host.querySelectorAll('[data-jump-muh]').forEach((el) => el.addEventListener('click', () => { suiteState.view = 'muhurta11'; suiteState.muhurtaSub = el.dataset.jumpMuh; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
    host.querySelectorAll('[data-jump-tab]').forEach((el) => el.addEventListener('click', () => { if (global.SP.AppContext && global.SP.AppContext.switchTab) global.SP.AppContext.switchTab(el.dataset.jumpTab); }));
    host.querySelectorAll('[data-suite-fmt]').forEach((el) => el.addEventListener('click', () => { suiteState.timeFormat = el.dataset.suiteFmt; render(); }));
    host.querySelectorAll('[data-suite-day]').forEach((el) => el.addEventListener('click', () => { const d = Number(el.dataset.suiteDay); suiteState.dateOffsetDays = d === 0 ? 0 : suiteState.dateOffsetDays + d; render(); }));
    host.querySelectorAll('[data-suite-wd]').forEach((el) => el.addEventListener('click', () => { suiteState.dateOffsetDays += (Number(el.dataset.suiteWd) - getDeep().civil.weekday); render(); }));
    host.querySelectorAll('[data-muh-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.muhurtaSub = el.dataset.muhSub; render(); }));
    host.querySelectorAll('[data-cal-trad]').forEach((el) => el.addEventListener('click', () => { suiteState.calendarTradition = el.dataset.calTrad; render(); }));
    host.querySelectorAll('[data-jyo-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.jyotishSub = el.dataset.jyoSub; render(); }));
    host.querySelectorAll('[data-chart-style]').forEach((el) => el.addEventListener('click', () => { suiteState.chartStyle = el.dataset.chartStyle; render(); }));
    host.querySelectorAll('[data-util-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.utilSub = el.dataset.utilSub; render(); }));
    host.querySelectorAll('[data-pra-sub]').forEach((el) => el.addEventListener('click', () => { suiteState.prashnavaliSub = el.dataset.praSub; render(); }));
    host.querySelectorAll('[data-bk-cat]').forEach((el) => el.addEventListener('click', () => { suiteState.bhaktiCat = el.dataset.bkCat; render(); }));

    const bkSel = document.getElementById('bhaktiSelect'); if (bkSel) bkSel.addEventListener('change', () => { suiteState.bhaktiId = bkSel.value; render(); });
    const bkMinus = document.getElementById('bkFontMinus'); if (bkMinus) bkMinus.addEventListener('click', () => { suiteState.bhaktiFontPx = Math.max(14, suiteState.bhaktiFontPx - 2); render(); });
    const bkPlus = document.getElementById('bkFontPlus'); if (bkPlus) bkPlus.addEventListener('click', () => { suiteState.bhaktiFontPx = Math.min(34, suiteState.bhaktiFontPx + 2); render(); });
    const bkExp = document.getElementById('bkExportBtn'); if (bkExp) bkExp.addEventListener('click', () => { const blob = new Blob([global.SP.BhaktiLibrary.exportCustomJSON()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bhakti-library.json'; a.click(); });

    const showPra = (html) => { const r = document.getElementById('praResultHost'); if (r) r.innerHTML = html; };
    const lang = getCtx().lang;
    host.querySelectorAll('[data-ram-r]').forEach((el) => el.addEventListener('click', () => { const res = global.SP.Prashnavali.resolveRamShalaka(Number(el.dataset.ramR), Number(el.dataset.ramC)); showPra(`<div class="suite-card"><strong>${esc(res.outcome.chaupai)}</strong><p>${esc(pick(res.outcome, lang))}</p></div>`); }));
    host.querySelectorAll('[data-ganesh-n]').forEach((el) => el.addEventListener('click', () => { const res = global.SP.Prashnavali.resolveGanesh(Number(el.dataset.ganeshN)); showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`); }));
    host.querySelectorAll('[data-durga-n]').forEach((el) => el.addEventListener('click', () => { const res = global.SP.Prashnavali.resolveDurga(Number(el.dataset.durgaN)); showPra(`<div class="suite-card"><strong>${esc(res.mantra)}</strong><p>${esc(pick(res, lang))}</p></div>`); }));
    host.querySelectorAll('[data-hanuman-cell]').forEach((el) => el.addEventListener('click', () => { const res = global.SP.Prashnavali.resolveHanuman(Number(el.dataset.hanumanCell)); showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`); }));
    const rBtn = document.getElementById('praRandomBtn');
    if (rBtn) rBtn.addEventListener('click', () => {
      const ps = suiteState.prashnavaliSub;
      if (ps === 'ram') { const res = global.SP.Prashnavali.resolveRamShalaka(Math.floor(Math.random() * 15), Math.floor(Math.random() * 15)); showPra(`<div class="suite-card"><strong>${esc(res.outcome.chaupai)}</strong><p>${esc(pick(res.outcome, lang))}</p></div>`); }
      else if (ps === 'ganesh') { const res = global.SP.Prashnavali.resolveGanesh(1 + Math.floor(Math.random() * 64)); showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`); }
      else if (ps === 'durga') { const res = global.SP.Prashnavali.resolveDurga(1 + Math.floor(Math.random() * 15)); showPra(`<div class="suite-card"><strong>${esc(res.mantra)}</strong><p>${esc(pick(res, lang))}</p></div>`); }
      else { const res = global.SP.Prashnavali.resolveHanuman(1 + Math.floor(Math.random() * 9)); showPra(`<div class="suite-card">${badge(res.tone, `#${res.number}`)} <p>${esc(pick(res, lang))}</p></div>`); }
    });

    const cs = document.getElementById('compassSlider'); if (cs) cs.addEventListener('input', () => { suiteState.compassHeading = Number(cs.value); render(); });
    const aySel = document.getElementById('suiteAyanSel'); if (aySel) aySel.addEventListener('change', () => { suiteState.ayanamsha = aySel.value; render(); });
    const fmtSel = document.getElementById('suiteFmtSel'); if (fmtSel) fmtSel.addEventListener('change', () => { suiteState.timeFormat = fmtSel.value; render(); });
    const saveK = document.getElementById('saveCurrentKundaliBtn'); if (saveK) saveK.addEventListener('click', () => { global.SP.Jyotish.saveChartToVault(suiteState.selectedBirth); render(); });
    const printBtn = document.getElementById('printReportBtn'); if (printBtn) printBtn.addEventListener('click', () => window.print());
    host.querySelectorAll('[data-del-chart]').forEach((el) => el.addEventListener('click', () => { global.SP.Jyotish.deleteChartFromVault(el.dataset.delChart); render(); }));
    const mtAdd = document.getElementById('mtAddBtn');
    if (mtAdd) mtAdd.addEventListener('click', () => { const title = document.getElementById('mtTitle').value.trim(); if (!title) return; global.SP.Utilities.saveMyTithi({ title, anchorType: document.getElementById('mtType').value, gregDate: document.getElementById('mtDate').value }); render(); });
    host.querySelectorAll('[data-mt-del]').forEach((el) => el.addEventListener('click', () => { global.SP.Utilities.deleteMyTithi(el.dataset.mtDel); render(); }));

    // Vrat Sangrah interactive category drill-down & actions
    host.querySelectorAll('[data-vrat-cat]').forEach((el) => el.addEventListener('click', () => {
      suiteState.vratCat = el.dataset.vratCat;
      suiteState.vratYear = getCtx().year;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    const vb = document.getElementById('vratBackBtn');
    if (vb) vb.addEventListener('click', () => { suiteState.vratCat = null; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    const vp = document.getElementById('vratYearPrev');
    if (vp) vp.addEventListener('click', () => { suiteState.vratYear = (suiteState.vratYear || getCtx().year) - 1; render(); });
    const vn = document.getElementById('vratYearNext');
    if (vn) vn.addEventListener('click', () => { suiteState.vratYear = (suiteState.vratYear || getCtx().year) + 1; render(); });
    host.querySelectorAll('[data-vrat-range]').forEach((el) => el.addEventListener('click', () => {
      suiteState.vratRangeDays = Number(el.dataset.vratRange) || 365;
      render();
    }));
    host.querySelectorAll('[data-vrat-open-day]').forEach((el) => el.addEventListener('click', () => {
      const [y, m, d] = el.dataset.vratOpenDay.split('-').map(Number);
      if (global.SP.AppContext) {
        if (global.SP.AppContext.setDate) global.SP.AppContext.setDate(y, m - 1, d);
        if (global.SP.AppContext.switchTab) global.SP.AppContext.switchTab('dashboard');
      }
    }));
    host.querySelectorAll('[data-vrat-note-day]').forEach((el) => el.addEventListener('click', () => {
      const iso = el.dataset.vratNoteDay;
      const ttl = el.dataset.vratTitle || '';
      if (global.SP.AppContext && global.SP.AppContext.switchTab) global.SP.AppContext.switchTab('notes');
      const dEl = document.getElementById('noteDateInput');
      const tEl = document.getElementById('noteTitleInput');
      if (dEl) dEl.value = iso;
      if (tEl && !tEl.value) tEl.value = ttl;
    }));
    host.querySelectorAll('[data-vrat-ics]').forEach((el) => el.addEventListener('click', () => {
      const c = getCtx();
      const items = getVratOccurrences(suiteState.vratCat, suiteState.vratYear || c.year, suiteState.vratRangeDays || 365, c);
      const ev = items[Number(el.dataset.vratIcs)];
      if (ev && global.SP.Festivals && global.SP.Festivals.downloadSingleICS) {
        global.SP.Festivals.downloadSingleICS(ev, c.lang, c.isEn ? c.city.nameEn : c.city.nameHi);
      }
    }));
    host.querySelectorAll('[data-vrat-katha]').forEach((el) => el.addEventListener('click', () => {
      if (global.SP.AppContext && global.SP.AppContext.switchTab) global.SP.AppContext.switchTab('sadhana');
      if (global.SP.SadhanaUI && global.SP.SadhanaUI.setSubTab) global.SP.SadhanaUI.setSubTab('ekadashi');
    }));
  }

  // Memoized per-year Vrat Sangrah computation cache
  const vratYearCache = new Map();
  function getYearEvents(year, city) {
    const key = `${year}_${city.lat.toFixed(2)}_${city.lon.toFixed(2)}_${city.tz}`;
    if (vratYearCache.has(key)) return vratYearCache.get(key);
    const list = (global.SP.Festivals && global.SP.Festivals.computeComprehensiveFestivals)
      ? global.SP.Festivals.computeComprehensiveFestivals(year, 0, 1, city.lat, city.lon, city.tz, 366)
      : [];
    const filtered = list.filter((e) => e.date && e.date.year === year);
    vratYearCache.set(key, filtered);
    if (vratYearCache.size > 12) vratYearCache.delete(vratYearCache.keys().next().value);
    return filtered;
  }

  function matchVratCategory(ev, catId) {
    if (!ev || !catId || catId === 'all') return true;
    const cats = ev.categories || [];
    const id = String(ev.id || '').toLowerCase();
    const titleText = `${(ev.title && ev.title.en) || ''} ${(ev.title && ev.title.hi) || ''}`.toLowerCase();
    const idTitle = `${id} ${titleText}`;
    if (catId === 'ekadashi') return ev.type === 'ekadashi' || cats.includes('ekadashi');
    if (catId === 'pradosh') return ev.type === 'pradosh' || cats.includes('pradosh');
    if (catId === 'purnima') return /purnima|पूर्णिमा/.test(titleText) || id.startsWith('purnima-');
    if (catId === 'amavasya') return /amavasya|अमावस्या/.test(titleText) || id.startsWith('amavasya-');
    if (catId === 'chaturthi') return ev.type === 'chaturthi' || cats.includes('chaturthi');
    if (catId === 'karwa') return /karwa|karva|करवा/.test(idTitle);
    if (catId === 'navratri') return ev.type === 'navratri' || cats.includes('navratri');
    if (catId === 'shivaratri') return /shivaratri|शिवरात्रि/.test(idTitle);
    if (catId === 'ashtami') return /ashtami|अष्टमी/.test(idTitle) && !/shivaratri|शिवरात्रि/.test(idTitle);
    if (catId === 'sankranti') return /sankranti|संक्रान्ति/.test(idTitle);
    if (catId === 'eclipse') return /grahan|eclipse|ग्रहण/.test(idTitle);
    if (catId === 'satyanarayan') return /satyanarayan|सत्यनारायण/.test(idTitle) || /purnima|पूर्णिमा/.test(titleText);
    if (catId === 'rohinivrat') return /rohini|रोहिणी/.test(idTitle) || /purnima|पूर्णिमा/.test(titleText);
    if (catId === 'somvar') return ev.weekday === 1;
    if (catId === 'mangalwar') return ev.weekday === 2;
    if (catId === 'guruwar') return ev.weekday === 4;
    if (catId === 'shaniwar') return ev.weekday === 6;
    return cats.includes(catId) || ev.type === catId;
  }

  function buildWeekdayVratchronology(year, targetWeekday, meta) {
    const out = [];
    const cur = new Date(Date.UTC(year, 0, 1));
    while (cur.getUTCFullYear() === year) {
      if (cur.getUTCDay() === targetWeekday) {
        const y = cur.getUTCFullYear();
        const m = cur.getUTCMonth();
        const d = cur.getUTCDate();
        out.push({
          id: `${meta.id}-${y}-${m + 1}-${d}`,
          type: meta.id,
          categories: [meta.id],
          date: { year: y, month: m, day: d },
          dateIso: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
          weekday: targetWeekday,
          purnimantaIdx: m,
          paksha: -1,
          title: { hi: meta.hi, en: meta.en, sa: meta.sa }
        });
      }
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return out;
  }

  function getVratOccurrences(catId, year, rangeDays, c) {
    const wdMap = {
      somvar:    { wd: 1, id: 'somvar',    hi: 'सोमवार व्रत',         en: 'Somvar Vrat',    sa: 'सोमवारव्रतम्' },
      mangalwar: { wd: 2, id: 'mangalwar', hi: 'मंगलवार / गौरी व्रत', en: 'Mangalwar Vrat', sa: 'भौमवारव्रतम्' },
      guruwar:   { wd: 4, id: 'guruwar',   hi: 'बृहस्पतिवार व्रत',    en: 'Guruwar Vrat',   sa: 'गुरुवारव्रतम्' },
      shaniwar:  { wd: 6, id: 'shaniwar',  hi: 'शनिवार व्रत',         en: 'Shaniwar Vrat',  sa: 'शनिवारव्रतम्' }
    };
    const city = (c && c.city) || { lat: 27.4924, lon: 77.6737, tz: 5.5 };
    let list;
    if (wdMap[catId]) {
      list = buildWeekdayVratchronology(year, wdMap[catId].wd, wdMap[catId]);
    } else if (catId === 'eclipse' && global.SP.Grahan && global.SP.Grahan.getAllEclipses) {
      const ecl = global.SP.Grahan.getAllEclipses(city.lat, city.lon) || [];
      list = ecl.filter((g) => String(g.maxUtc || '').startsWith(`${year}-`)).map((g) => {
        const iso = String(g.maxUtc).slice(0, 10);
        const [y, m, d] = iso.split('-').map(Number);
        const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
        const isSolar = g.kind === 'solar';
        return {
          id: g.id || `grahan-${iso}`,
          type: 'eclipse',
          categories: ['sankranti_grahan'],
          date: { year: y, month: m - 1, day: d },
          dateIso: iso,
          weekday: wd,
          purnimantaIdx: m - 1,
          paksha: isSolar ? 1 : 0,
          endMs: g.mokshaMs || 0,
          title: {
            hi: `${isSolar ? 'सूर्य ग्रहण' : 'चन्द्र ग्रहण'} (${g.type === 'total' ? 'खग्रास / पूर्ण' : (g.type === 'annular' ? 'वलयाकार' : 'आंशिक')})`,
            en: `${isSolar ? 'Solar Eclipse' : 'Lunar Eclipse'} (${g.type})`,
            sa: isSolar ? 'सूर्यग्रहणम्' : 'चन्द्रग्रहणम्'
          }
        };
      });
    } else {
      const all = getYearEvents(year, city);
      list = all.filter((ev) => matchVratCategory(ev, catId));
      if (catId === 'karwa' && list.length === 0) {
        list = all.filter((ev) => ev.type === 'chaturthi' && ev.paksha === 1 && ev.date && ev.date.month >= 9 && ev.date.month <= 10);
      }
    }
    if (rangeDays && rangeDays < 365 && c) {
      const startMs = Date.UTC(c.year, c.month0, c.day);
      const endMs = startMs + rangeDays * 86400000;
      const windowed = list.filter((ev) => {
        const ms = Date.UTC(ev.date.year, ev.date.month, ev.date.day);
        return ms >= startMs && ms <= endMs;
      });
      if (windowed.length > 0 || year === c.year) return windowed;
    }
    return list;
  }

  // Dynamic theme-matched organization logo sync (footer & About modal)
  function syncThemeOrgLogos() {
    const theme = document.documentElement.getAttribute('data-theme') || 'light';
    const file = theme === 'dark' ? 'dark' : (theme === 'grayscale' ? 'mono' : (theme === 'parchment' ? 'parchment' : 'light'));
    const src = `./assets/org/shriradhakrishnasharnam-informatics-logo-${file}.svg?v=5`;
    document.querySelectorAll('.footer-org-logo, [data-org-logo="true"]').forEach((img) => {
      img.classList.add('org-logo-seamless');
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
  }

  function initSuiteFloatingPill() {
    if (document.getElementById('suiteScrollPill')) return;
    const pill = document.createElement('div');
    pill.id = 'suiteScrollPill';
    pill.className = 'suite-scroll-pill';
    pill.innerHTML = `<button type="button" id="scrollTopBtn" aria-label="Scroll top">${icon('arrowUp', 20)}</button><button type="button" id="scrollBotBtn" aria-label="Scroll bottom">${icon('arrowDown', 20)}</button>`;
    document.body.appendChild(pill);
    document.getElementById('scrollTopBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.getElementById('scrollBotBtn').addEventListener('click', () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }));
  }

  global.SP = global.SP || {};
  global.SP.HubUI = { render, openModule: (id) => { suiteState.view = id; render(); }, stopLiveTimer, syncThemeOrgLogos, matchVratCategory, getVratOccurrences };

  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('DOMContentLoaded', () => {
    initSuiteFloatingPill();
    syncThemeOrgLogos();
    // Watch data-theme changes to swap org logo variant instantaneously!
    new MutationObserver(syncThemeOrgLogos).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const hubTab = document.getElementById('tabBtn-hub');
    if (hubTab) {
      hubTab.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.setAttribute('aria-selected', b === hubTab ? 'true' : 'false'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-hub'));
        render();
      });
    }
    document.querySelectorAll('.tab-btn:not(#tabBtn-hub)').forEach((b) => b.addEventListener('click', stopLiveTimer));
    render();
    });
  }
})(window);
