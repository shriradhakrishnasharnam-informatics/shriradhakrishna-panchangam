/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Main UI Controller
 * Trilingual (hi | en | sa), Light/Dark, Offline-First PWA
 * A Shriradhakrishnasharnam Informatics Initiative
 */
(function () {
  'use strict';

  const D = window.SP.Data;
  const A = window.SP.Astronomy;
  const S = window.SP.Sankalpa;
  const DB = window.SP.DB;
  const SC = window.SP.ShareCard;
  const N = D.NAMES;

  const LS_LANG = 'srk_panchang_lang';
  const LS_THEME = 'srk_panchang_theme';
  const LS_CITY = 'srk_panchang_city';
  const LS_CONV = 'srk_panchang_convention';
  const LS_SANK = 'srk_panchang_sankalpa_prefs';
  const LS_TIMEFMT = 'srk_panchang_timefmt';
  const LS_MUHURTA_HORIZON = 'srk_panchang_muhurta_horizon';

  // Application state
  const nowInit = new Date();
  const state = {
    lang: loadLang(),
    theme: document.documentElement.getAttribute('data-theme') || 'light',
    use24h: localStorage.getItem(LS_TIMEFMT) === '24',
    tab: 'dashboard',
    date: { year: nowInit.getFullYear(), month: nowInit.getMonth(), day: nowInit.getDate() },
    city: loadCity(),
    convention: localStorage.getItem(LS_CONV) === 'amanta' ? 'amanta' : 'purnimanta',
    radarFilter: 'all',
    radarRange: '60', // '60' | '90' | '365' | 'month'
    radarQuery: '',
    guideQuery: '',
    muhurtaHorizon: loadMuhurtaHorizon(),
    expandedMuhurtaCats: new Set(),
    expandedAllMuhurtaCats: new Set(),
    kshaurExpandAll: false,
    sankalpa: loadSankalpaPrefs(),
    cardTheme: 'parchment',
    cardFormat: 'square',
    editingNoteId: null,
    cachedPanchang: null,
    cachedRadar: null,
    cachedRadarKey: '',
    deferredInstallPrompt: null,
    toastTimer: null
  };

  function loadMuhurtaHorizon() {
    const val = Number(localStorage.getItem(LS_MUHURTA_HORIZON));
    return [7, 30, 180, 365].includes(val) ? val : 30;
  }

  function loadLang() {
    const saved = localStorage.getItem(LS_LANG);
    return (saved === 'hi' || saved === 'en' || saved === 'sa') ? saved : 'hi';
  }

  function loadCity() {
    try {
      const raw = localStorage.getItem(LS_CITY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj.lat === 'number' && typeof obj.lon === 'number' && typeof obj.tz === 'number') {
          if (obj.custom) return obj;
          const preset = D.CITIES.find((c) => c.id === obj.id);
          if (preset) return preset;
        }
      }
    } catch (_) { /* ignore corrupt localStorage */ }
    return D.CITIES[0]; // Default: Varanasi (25.3176° N, 82.9739° E)
  }

  function loadSankalpaPrefs() {
    const defaults = { mode: 'detailed', purpose: 'daily', customPurpose: '', kshetra: '', gotra: '', name: '', suffix: 'none' };
    try {
      const raw = localStorage.getItem(LS_SANK);
      if (raw) return Object.assign(defaults, JSON.parse(raw));
    } catch (_) {}
    return defaults;
  }

  function saveSankalpaPrefs() {
    try {
      localStorage.setItem(LS_SANK, JSON.stringify(state.sankalpa));
    } catch (_) {}
  }

  function t(key) {
    const pack = D.I18N[state.lang] || D.I18N.hi;
    return pack[key] !== undefined ? pack[key] : (D.I18N.en[key] || key);
  }

  function locNum(val) {
    return state.lang === 'en' ? String(val) : D.toDevaNum(val);
  }

  function cityDisplayName(city) {
    if (!city) return '';
    return city.custom ? city.label : (city.name[state.lang] || city.name.en);
  }

  function isoDate(d) {
    return `${d.year}-${String(d.month + 1).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
  }

  function formatGregDate(d) {
    const dayStr = locNum(d.day);
    const monthStr = N.gregMonths[state.lang][d.month];
    const yearStr = locNum(d.year);
    return `${dayStr} ${monthStr} ${yearStr}`;
  }

  function formatDuration(ms) {
    const totalMin = Math.max(0, Math.round(ms / 60000));
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    if (state.lang === 'en') return `${h}h ${m}m`;
    if (state.lang === 'sa') return `${D.toDevaNum(h)} हो. ${D.toDevaNum(m)} नि.`;
    return `${D.toDevaNum(h)} घं ${D.toDevaNum(m)} मि`;
  }

  function getTithiDisplay(idx) {
    return idx === 29 ? N.amavasya[state.lang] : N.tithi15[state.lang][idx % 15];
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function showToast(msg) {
    const el = document.getElementById('toastEl');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => { el.hidden = true; }, 2900);
  }

  function getTodayLocal() {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }

  function isViewingToday() {
    const td = getTodayLocal();
    return td.year === state.date.year && td.month === state.date.month && td.day === state.date.day;
  }

  // ============ COMPUTATION ============
  function computeCurrent() {
    state.cachedPanchang = A.computePanchang(
      state.date.year, state.date.month, state.date.day,
      state.city.lat, state.city.lon, state.city.tz
    );
    return state.cachedPanchang;
  }

  function ensureRadar() {
    const days = state.radarRange === 'month' ? 365 : (Number(state.radarRange) || 60);
    const startYear = state.radarRange === 'month' ? state.date.year : state.date.year;
    const startMonth = state.radarRange === 'month' ? 0 : state.date.month;
    const startDay = state.radarRange === 'month' ? 1 : state.date.day;
    const key = `${startYear}-${startMonth}-${startDay}|${days}|${state.city.lat.toFixed(3)}|${state.city.lon.toFixed(3)}|${state.city.tz}`;
    if (state.cachedRadarKey !== key || !state.cachedRadar) {
      if (window.SP && window.SP.Festivals) {
        state.cachedRadar = window.SP.Festivals.computeComprehensiveFestivals(
          startYear, startMonth, startDay,
          state.city.lat, state.city.lon, state.city.tz, days
        );
      } else {
        state.cachedRadar = A.computeVratRadar(
          startYear, startMonth, startDay,
          state.city.lat, state.city.lon, state.city.tz, days
        );
      }
      state.cachedRadarKey = key;
    }
    return state.cachedRadar;
  }

  // ============ STATIC I18N SYNC ============
  function applyStaticI18N() {
    document.documentElement.setAttribute('lang', state.lang);
    document.title = t('docTitle');

    document.getElementById('brandTitle').textContent = t('appTitle');
    document.getElementById('brandSubtitle').textContent = t('appSubtitle');
    document.getElementById('aboutBtnLabel').textContent = t('aboutBtn');
    document.getElementById('aboutAppName').textContent = t('appTitle');
    document.getElementById('aboutBrandLine').textContent = D.BRANDING[state.lang];
    document.getElementById('footerBranding').textContent = D.BRANDING[state.lang];
    document.getElementById('activeCityLabel').textContent = cityDisplayName(state.city);

    document.getElementById('themeToggleBtn').setAttribute('title', t('themeToggle'));
    document.getElementById('themeToggleBtn').setAttribute('aria-label', t('themeToggle'));
    document.getElementById('themeIcon').innerHTML = (window.SP && window.SP.Icons) ? window.SP.Icons.inlineSVG(state.theme === 'dark' ? 'sun' : 'moon', 16) : '';

    document.getElementById('openCityBtn').setAttribute('title', t('cityLabel'));
    document.getElementById('prevDayBtn').setAttribute('aria-label', t('prevDay'));
    document.getElementById('nextDayBtn').setAttribute('aria-label', t('nextDay'));
    document.getElementById('datePickerInput').setAttribute('aria-label', t('pickDate'));

    document.getElementById('guideSearchInput').setAttribute('placeholder', t('searchPlaceholder'));
    document.getElementById('citySearchInput').setAttribute('placeholder', t('citySearchPlaceholder'));
    document.getElementById('noteTitleInput').setAttribute('placeholder', t('noteTitlePlaceholder'));
    document.getElementById('noteBodyInput').setAttribute('placeholder', t('noteBodyPlaceholder'));

    // Language pressed states
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.lang === state.lang ? 'true' : 'false');
    });

    // Generic data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });

    // Upgrade & Shriradhakrishna Sadhana data-u-i18n elements
    const uPack = (window.SP.SadhanaData && window.SP.SadhanaData.UPGRADES_I18N[state.lang]) || {};
    document.querySelectorAll('[data-u-i18n]').forEach((el) => {
      const k = el.getAttribute('data-u-i18n');
      if (k && uPack[k] !== undefined) el.textContent = uPack[k];
    });

    const f12 = document.getElementById('fmt12Btn');
    const f24 = document.getElementById('fmt24Btn');
    if (f12 && f24) {
      f12.setAttribute('aria-pressed', !state.use24h ? 'true' : 'false');
      f24.setAttribute('aria-pressed', state.use24h ? 'true' : 'false');
    }

    // Sync edit/save button label
    document.getElementById('saveNoteBtn').textContent = state.editingNoteId ? t('updateNoteBtn') : t('saveNoteBtn');

    // Sync SW status text
    updateSWStatusLabel();
  }

  function uT(key) {
    const u = window.SP.SadhanaData && window.SP.SadhanaData.UPGRADES_I18N[state.lang];
    return (u && u[key]) ? u[key] : key;
  }

  // ============ RENDER: DASHBOARD ============
  function renderDashboard() {
    const p = state.cachedPanchang;
    const tz = state.city.tz;
    const tzSign = tz >= 0 ? '+' : '';
    const use24h = state.use24h;
    const shortM = N.gregMonthsShort[state.lang];
    const devaFn = state.lang === 'en' ? null : D.toDevaNum;
    const fmtDT = (ms) => A.formatDateTimeInTZ(ms, tz, use24h, shortM, devaFn);

    document.getElementById('datePickerInput').value = isoDate(p.date);
    document.getElementById('dashDateHeading').textContent = `${N.vara[state.lang][p.weekday]}, ${formatGregDate(p.date)}`;

    const coordLat = `${Math.abs(state.city.lat).toFixed(4)}° ${state.city.lat >= 0 ? 'N' : 'S'}`;
    const coordLon = `${Math.abs(state.city.lon).toFixed(4)}° ${state.city.lon >= 0 ? 'E' : 'W'}`;
    document.getElementById('dashDateMeta').innerHTML = `
      <span>${escapeHtml(cityDisplayName(state.city))}</span>
      <span>(${coordLat}, ${coordLon}, UTC${tzSign}${tz})</span>
      <span>${t('ayanamsa')}: ${A.formatDMS(p.ayanamsaDeg)}</span>
    `;

    // Samvat / Masa / Ritu / Ayana strip
    const masaPurn = (p.cal.isAdhika ? t('adhikaPrefix') + ' ' : '') + N.masa[state.lang][p.cal.purnimantaIdx];
    const masaAman = (p.cal.isAdhika ? t('adhikaPrefix') + ' ' : '') + N.masa[state.lang][p.cal.amantaIdx];
    const samvatsara = N.samvatsara[state.lang === 'en' ? 'en' : 'sa'][p.cal.samvatsaraIdx];
    const samvatItems = [
      [t('vikramSamvat'), locNum(p.cal.vikramSamvat)],
      [t('shakaSamvat'), locNum(p.cal.shakaSamvat)],
      [t('samvatsara'), samvatsara],
      [t('masaPurnimanta'), masaPurn],
      [t('masaAmanta'), masaAman],
      [t('ayana'), N.ayana[state.lang][p.cal.ayanaIdx]],
      [t('ritu'), N.ritu[state.lang][p.cal.rituIdx]],
      [t('moonRashi'), N.rashi[state.lang][p.moonRashiIdx]]
    ];
    document.getElementById('samvatStrip').innerHTML = samvatItems.map(([lbl, val]) => `
      <div class="samvat-item">
        <span class="label">${escapeHtml(lbl)}</span>
        <span class="val">${escapeHtml(val)}</span>
      </div>
    `).join('');

    // Bhadra banner
    document.getElementById('bhadraBanner').hidden = !p.hasBhadra;

    // Unified Daily Vrat, Tyohar, Grahan & Special Yogas card
    const dashObsEl = document.getElementById('dashObservancesCard');
    if (dashObsEl && window.SP.DailyObservances && window.SP.HubUI && window.SP.HubUI.renderObservancesSection) {
      const obs = window.SP.DailyObservances.resolveDailyObservances(
        p.date.year, p.date.month, p.date.day, state.city,
        { includeTomorrow: true, includeNextWhenEmpty: true }
      );
      window.SP.HubUI.renderObservancesSection(dashObsEl, obs, {
        lang: state.lang,
        city: state.city,
        use24h: state.use24h,
        context: 'dashboard'
      });
    }

    // 5-Limb Core Panchang Cards (with exact Start & End Date/Time + Live Tithi Progress + Kshaya/Vriddhi)
    const nowMs = Date.now();
    const viewingToday = isViewingToday();
    const liveTithi = viewingToday ? A.getTithiStateAtMs(nowMs) : null;

    const dispTithiIdx = liveTithi ? liveTithi.idx : p.tithi.idx;
    const tithiName = getTithiDisplay(dispTithiIdx);
    const pakshaName = N.paksha[state.lang][dispTithiIdx < 15 ? 0 : 1];
    const tithiStartDT = fmtDT(liveTithi ? liveTithi.startMs : p.tithi.startMs);
    const tithiEndDT = fmtDT(liveTithi ? liveTithi.endMs : p.tithi.endMs);
    const nextTithiIdx = (dispTithiIdx + 1) % 30;
    const nextTithiName = `${N.paksha[state.lang][nextTithiIdx < 15 ? 0 : 1]} ${getTithiDisplay(nextTithiIdx)}`;
    const tithiPct = Math.round((liveTithi ? liveTithi.progress : p.tithi.progress) * 100);

    const tithiExtraBadges = [];
    if (p.tithi.status === 'kshaya') {
      const kName = p.tithi.kshayaIdx !== null ? getTithiDisplay(p.tithi.kshayaIdx) : '';
      tithiExtraBadges.push(`<span class="tithi-kv-badge">▲ ${escapeHtml(uT('kshayaBadge'))}${kName ? ': ' + escapeHtml(kName) : ''}</span>`);
    } else if (p.tithi.status === 'vriddhi') {
      tithiExtraBadges.push(`<span class="tithi-kv-badge">● ${escapeHtml(uT('vriddhiBadge'))}</span>`);
    }
    if (p.sankranti && p.sankranti.isToday) {
      tithiExtraBadges.push(`<span class="tithi-kv-badge">${escapeHtml(uT('sankrantiBadge'))}: ${escapeHtml(N.rashi[state.lang][p.sankranti.toRashiIdx])} (${escapeHtml(A.formatTimeInTZ(p.sankranti.ms, tz, use24h))})</span>`);
    }

    const nakName = N.nakshatra[state.lang][p.nakshatra.idx];
    const nakStartDT = fmtDT(p.nakshatra.startMs);
    const nakEndDT = fmtDT(p.nakshatra.endMs);
    const nextNakName = N.nakshatra[state.lang][p.nakshatra.nextIdx];
    const nakPct = Math.round(p.nakshatra.progress * 100);

    const yogaName = N.yoga[state.lang][p.yoga.idx];
    const yogaStartDT = fmtDT(p.yoga.startMs);
    const yogaEndDT = fmtDT(p.yoga.endMs);
    const nextYogaName = N.yoga[state.lang][p.yoga.nextIdx];

    const kar1Name = N.karana[state.lang][p.karana.idx];
    const kar1StartDT = fmtDT(p.karana.startMs);
    const kar1EndDT = fmtDT(p.karana.endMs);
    const kar2Name = N.karana[state.lang][p.karana.nextIdx];
    const kar2EndDT = fmtDT(p.karana.nextEndMs);

    document.getElementById('corePanchangGrid').innerHTML = `
      <article class="limb-card">
        <div class="limb-label">1. ${t('vara')}</div>
        <div class="limb-value">${escapeHtml(N.vara[state.lang][p.weekday])}</div>
        <div class="limb-sub">${t('sunRashi')}: ${escapeHtml(N.rashi[state.lang][p.cal.sunRashiIdx])}</div>
        <div class="limb-next">${t('moonRashi')}: ${escapeHtml(N.rashi[state.lang][p.moonRashiIdx])}</div>
      </article>
      <article class="limb-card highlight">
        <div class="limb-label">2. ${t('tithi')} ${viewingToday ? `<span class="status-tag">${t('nowBadge')}</span>` : ''}</div>
        <div class="limb-value">${escapeHtml(pakshaName)} ${escapeHtml(tithiName)}</div>
        ${tithiExtraBadges.length ? `<div class="tithi-badge-row">${tithiExtraBadges.join('')}</div>` : ''}
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(tithiStartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(tithiEndDT)}</span>
        </div>
        <div class="limb-sub">${escapeHtml(uT('liveProgress'))}: ${locNum(tithiPct)}%</div>
        <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${tithiPct}%"></div></div>
        <div class="limb-next">${t('then')}: ${escapeHtml(nextTithiName)}</div>
      </article>
      <article class="limb-card highlight">
        <div class="limb-label">3. ${t('nakshatra')}</div>
        <div class="limb-value">${escapeHtml(nakName)} (${t('pada')} ${locNum(p.nakshatra.pada)})</div>
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(nakStartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(nakEndDT)}</span>
        </div>
        <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${nakPct}%"></div></div>
        <div class="limb-next">${t('then')}: ${escapeHtml(nextNakName)}</div>
      </article>
      <article class="limb-card">
        <div class="limb-label">4. ${t('yoga')}</div>
        <div class="limb-value">${escapeHtml(yogaName)}</div>
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(yogaStartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(yogaEndDT)}</span>
        </div>
        <div class="limb-next">${t('then')}: ${escapeHtml(nextYogaName)}</div>
      </article>
      <article class="limb-card">
        <div class="limb-label">5. ${t('karana')}</div>
        <div class="limb-value">${escapeHtml(kar1Name)}</div>
        <div class="limb-times-box">
          <span><strong>${escapeHtml(uT('startsAt'))}:</strong> ${escapeHtml(kar1StartDT)}</span>
          <span><strong>${escapeHtml(uT('endsLabel'))}:</strong> ${escapeHtml(kar1EndDT)}</span>
        </div>
        <div class="limb-next">${t('then')}: ${escapeHtml(kar2Name)} (${escapeHtml(kar2EndDT)})</div>
      </article>
    `;

    // Sun & Muhurta windows
    const fmt = (ms) => A.formatTimeInTZ(ms, tz, use24h);
    const abhijitClass = p.abhijit.isWednesday ? 'warn' : 'good';
    const abhijitTag = p.abhijit.isWednesday ? `▲ ${t('cautionTag')}` : `✓ ${t('auspiciousTag')}`;
    document.getElementById('sunMuhurtaGrid').innerHTML = `
      <div class="timing-card">
        <div class="timing-head"><span>${t('sunrise')}</span><span>${t('dayLength')}: ${formatDuration(p.dayDurationMs)}</span></div>
        <div class="timing-val">${fmt(p.sunriseMs)}</div>
        <div class="timing-note">${t('solarNoon')}: ${fmt(p.solarNoonMs)}</div>
      </div>
      <div class="timing-card">
        <div class="timing-head"><span>${t('sunset')}</span></div>
        <div class="timing-val">${fmt(p.sunsetMs)}</div>
        <div class="timing-note">${t('brahmaMuhurta')}: ${fmt(p.brahmaMuhurta.startMs)} – ${fmt(p.brahmaMuhurta.endMs)}</div>
      </div>
      <div class="timing-card ${abhijitClass}">
        <div class="timing-head"><span>${t('abhijitMuhurta')}</span><span class="status-tag">${abhijitTag}</span></div>
        <div class="timing-val">${fmt(p.abhijit.startMs)} – ${fmt(p.abhijit.endMs)}</div>
        ${p.abhijit.isWednesday ? `<div class="timing-note">${escapeHtml(t('abhijitWedNote'))}</div>` : ''}
      </div>
      <div class="timing-card bad">
        <div class="timing-head"><span>${t('rahuKaal')}</span><span class="status-tag">✕ ${t('avoidTag')}</span></div>
        <div class="timing-val">${fmt(p.rahuKaal.startMs)} – ${fmt(p.rahuKaal.endMs)}</div>
      </div>
      <div class="timing-card bad">
        <div class="timing-head"><span>▲ ${t('yamaganda')}</span><span class="status-tag">✕ ${t('avoidTag')}</span></div>
        <div class="timing-val">${fmt(p.yamaganda.startMs)} – ${fmt(p.yamaganda.endMs)}</div>
      </div>
      <div class="timing-card warn">
        <div class="timing-head"><span>◐ ${t('gulikaKaal')}</span><span class="status-tag">▲ ${t('cautionTag')}</span></div>
        <div class="timing-val">${fmt(p.gulikaKaal.startMs)} – ${fmt(p.gulikaKaal.endMs)}</div>
      </div>
    `;

    // Day & Night Choghadiya
    const renderChog = (list, elId) => {
      document.getElementById(elId).innerHTML = list.map((slot) => {
        const q = N.chogQuality[slot.chogIdx];
        const qIconKey = q.code === 'best' ? 'star' : (q.code === 'good' ? 'check' : (q.code === 'bad' ? 'close' : 'pradosh'));
        const icon = (window.SP && window.SP.Icons) ? window.SP.Icons.inlineSVG(qIconKey, 13) : '';
        const isNow = viewingToday && nowMs >= slot.startMs && nowMs < slot.endMs;
        return `
          <div class="chog-row q-${q.code} ${isNow ? 'is-now' : ''}">
            <div class="chog-left">
              <span class="chog-name">${icon} ${escapeHtml(N.choghadiya[state.lang][slot.chogIdx])} ${isNow ? `<span class="status-tag">${t('nowBadge')}</span>` : ''}</span>
              <span class="chog-qual">${escapeHtml(q[state.lang])}</span>
            </div>
            <div class="chog-time">${fmt(slot.startMs)} – ${fmt(slot.endMs)}</div>
          </div>
        `;
      }).join('');
    };
    renderChog(p.dayChoghadiya, 'dayChogList');
    renderChog(p.nightChoghadiya, 'nightChogList');

    // Render upgraded Dashboard cards (Vrat banner, Grahan banner, Kshaur card, Grahan section, Weather card)
    if (window.SP.UpgradesUI) {
      window.SP.UpgradesUI.renderAllDashboardUpgrades();
    }
  }

  function setMuhurtaHorizon(days) {
    const clean = [7, 30, 180, 365].includes(Number(days)) ? Number(days) : 30;
    state.muhurtaHorizon = clean;
    state.expandedAllMuhurtaCats.clear();
    state.kshaurExpandAll = false;
    try { localStorage.setItem(LS_MUHURTA_HORIZON, String(clean)); } catch (_) {}
    if (window.SP.UpgradesUI && window.SP.UpgradesUI.renderKshaurCard) {
      window.SP.UpgradesUI.renderKshaurCard();
    }
    if (state.tab === 'muhurta') renderMuhurtaTab();
  }

  function formatRelativeOffset(daysFromStart) {
    if (daysFromStart === 0) return t('todayLabel');
    if (daysFromStart === 1) return t('tomorrowLabel');
    return `${locNum(daysFromStart)} ${t('daysAway')}`;
  }

  function formatFreqBadge(count, horizonDays) {
    const hLabel = t(`horizon${horizonDays}`);
    const timesWord = count === 1 ? t('timeSingleWord') : t('timesWord');
    if (state.lang === 'en') return `${count} ${timesWord} in ${hLabel}`;
    if (state.lang === 'sa') return `${hLabel}मध्ये ${locNum(count)} ${timesWord}`;
    return `${hLabel} में ${locNum(count)} ${timesWord}`;
  }

  const MUHURTA_SHORT_KEY = {
    kshaur: 'muhurtaShortKshaur',
    vidyarambh: 'muhurtaShortVidyarambh',
    vivah: 'muhurtaShortVivah',
    grihapravesh: 'muhurtaShortGrihapravesh',
    yatra: 'muhurtaShortYatra',
    kraya: 'muhurtaShortKraya'
  };

  // ============ RENDER: MUHURTA & 60-DAY VRAT RADAR ============
  function renderMuhurtaTab() {
    const p = state.cachedPanchang;
    const lastKshaur = window.SP.SadhanaDB ? window.SP.SadhanaDB.getLastKshaurDate() : '';
    const evals = A.evaluateMuhurtas(p, {
      lastKshaurDate: lastKshaur,
      nowMs: isViewingToday() ? Date.now() : undefined
    });
    document.getElementById('muhurtaDateChip').textContent = `${N.vara[state.lang][p.weekday]}, ${formatGregDate(p.date)}`;

    const horizonDays = [7, 30, 180, 365].includes(Number(state.muhurtaHorizon)) ? Number(state.muhurtaHorizon) : 30;
    const horizonData = A.scanMuhurtaHorizon
      ? A.scanMuhurtaHorizon(p.date.year, p.date.month, p.date.day, state.city.lat, state.city.lon, state.city.tz, {
          lastKshaurDate: lastKshaur,
          horizonDays
        })
      : { horizonDays, categories: {} };

    // Update Muhurta subnav quick-jump pills (trilingual)
    const subNavLabels = {
      muhurtaHorizonPanel: state.lang === 'en' ? 'All Muhurtas' : (state.lang === 'sa' ? 'सर्वे मुहूर्ताः' : 'सभी मुहूर्त'),
      kshaurMuhurtaSection: state.lang === 'en' ? 'Kshaur Karma' : (state.lang === 'sa' ? 'क्षौरकर्मनिर्णयः' : 'क्षौर कर्म निर्णय'),
      namakaranMuhurtaSection: state.lang === 'en' ? 'Namakaran Sanskar' : (state.lang === 'sa' ? 'नामकरणसंस्कारः' : 'नामकरण संस्कार')
    };
    document.querySelectorAll('[data-muh-jump]').forEach((b) => {
      const targetId = b.dataset.muhJump;
      if (subNavLabels[targetId]) b.textContent = subNavLabels[targetId];
      if (!b.dataset.bound) {
        b.dataset.bound = '1';
        b.addEventListener('click', () => {
          document.querySelectorAll('[data-muh-jump]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
          const sec = document.getElementById(targetId);
          if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    });

    // Exclusive Home: Kshaur Karma Shastric Verdict & Log inside Muhurta
    if (window.SP.UpgradesUI && window.SP.UpgradesUI.renderKshaurCard) {
      window.SP.UpgradesUI.renderKshaurCard();
    }

    // Namakaran Sanskar & 4-Sahasranama Sacred Name Suggester
    const nkHost = document.getElementById('namakaranPanelHost');
    if (nkHost && window.SP.Namakaran && window.SP.Namakaran.renderNamakaranPanel) {
      window.SP.Namakaran.renderNamakaranPanel(nkHost);
    }

    // Update horizon selector chip labels & active state
    document.querySelectorAll('[data-muhurta-horizon]').forEach((b) => {
      const hVal = Number(b.dataset.muhurtaHorizon);
      b.textContent = t(`horizon${hVal}`);
      b.setAttribute('aria-pressed', hVal === horizonDays ? 'true' : 'false');
    });

    // Update 6-category summary count strip
    const summaryEl = document.getElementById('muhurtaHorizonSummary');
    if (summaryEl) {
      summaryEl.innerHTML = D.MUHURTA_GUIDES.map((g) => {
        const catInfo = horizonData.categories[g.id] || { count: 0 };
        const shortLbl = t(MUHURTA_SHORT_KEY[g.id] || g.id);
        return `
          <button type="button" class="muhurta-summary-pill ${catInfo.count === 0 ? 'is-zero' : ''}" role="listitem" data-scroll-guide="${g.id}">
            <span>${escapeHtml(shortLbl)}</span>
            <span class="ms-count">${locNum(catInfo.count)}</span>
          </button>
        `;
      }).join('');
      summaryEl.querySelectorAll('[data-scroll-guide]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.scrollGuide;
          const card = document.getElementById(`guideCard-${id}`);
          if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.remove('guide-pulse');
            void card.offsetWidth;
            card.classList.add('guide-pulse');
            setTimeout(() => card.classList.remove('guide-pulse'), 1400);
          }
        });
      });
    }

    const q = state.guideQuery.trim().toLowerCase();
    const items = D.MUHURTA_GUIDES.filter((g) => {
      if (!q) return true;
      const hay = `${g.title.hi} ${g.title.en} ${g.title.sa} ${g.summary.hi} ${g.summary.en} ${g.summary.sa} ${g.keywords}`.toLowerCase();
      return hay.includes(q);
    });

    const uPack = (window.SP.SadhanaData && window.SP.SadhanaData.UPGRADES_I18N[state.lang]) || {};
    const calSvg = window.SP.Icons ? window.SP.Icons.inlineSVG('calendar', 13) : '';
    const grid = document.getElementById('muhurtaGuideGrid');
    if (items.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${escapeHtml(t('noGuideMatches'))}</div>`;
    } else {
      grid.innerHTML = items.map((g) => {
        const ev = evals[g.id] || { status: 'neutral', reasons: [] };
        const badgeIcon = ev.status === 'good' ? '✓' : (ev.status === 'avoid' ? '✕' : '◐');
        const badgeText = ev.status === 'good' ? t('statusGood') : (ev.status === 'avoid' ? t('statusAvoid') : t('statusNeutral'));
        const reasonStr = ev.reasons.map((r) => (uPack[r] || (D.REASON_TEXT[r] ? D.REASON_TEXT[r][state.lang] : r))).join(' • ');

        const catInfo = horizonData.categories[g.id] || { nextDate: null, nextAfterToday: null, dates: [], count: 0, yearCount: 0 };
        const nextItem = catInfo.nextDate;
        const nextAfter = catInfo.nextAfterToday;
        let nextHtml = `<div class="guide-next-empty">${escapeHtml(t('noneInYear'))}</div>`;
        if (nextItem) {
          const nTithi = getTithiDisplay(nextItem.tithiIdx);
          const nNak = (N.nakshatra[state.lang] && N.nakshatra[state.lang][nextItem.nakIdx]) || '';
          const nWin = nextItem.daytimeWindow
            ? ` • ${A.formatTimeInTZ(nextItem.daytimeWindow.startMs, state.city.tz, state.use24h)}–${A.formatTimeInTZ(nextItem.daytimeWindow.endMs, state.city.tz, state.use24h)}`
            : '';
          nextHtml = `
            <button type="button" class="guide-next-date-btn" data-jump-muhurta="${nextItem.dateIso}" title="${escapeHtml(t('tapToViewPanchang'))}">
              <span class="guide-next-kicker">${calSvg} ${escapeHtml(t('nextAuspiciousLabel'))}</span>
              <strong class="guide-next-main">${escapeHtml(N.vara[state.lang][nextItem.weekday])}, ${escapeHtml(formatGregDate(nextItem.date))}</strong>
              <span class="guide-next-meta">${escapeHtml(formatRelativeOffset(nextItem.daysFromStart))} • ${escapeHtml(nTithi)}${nNak ? ` • ${escapeHtml(nNak)}` : ''}${escapeHtml(nWin)}</span>
            </button>
          `;
          if (nextItem.daysFromStart === 0 && nextAfter) {
            nextHtml += `<div class="guide-next-after">${escapeHtml(t('nextAfterTodayLabel'))} <strong>${escapeHtml(N.vara[state.lang][nextAfter.weekday])}, ${escapeHtml(formatGregDate(nextAfter.date))}</strong> (${escapeHtml(formatRelativeOffset(nextAfter.daysFromStart))})</div>`;
          }
        }

        const yrMeta = horizonDays < 365
          ? `<span class="gf-yr">(${locNum(catInfo.yearCount)} / ${escapeHtml(t('yearShortWord'))})</span>`
          : '';
        const isExpanded = state.expandedMuhurtaCats.has(g.id);
        const expandAll = state.expandedAllMuhurtaCats.has(g.id);
        const visibleLimit = 48;
        const datesList = catInfo.dates || [];
        const visibleDates = expandAll ? datesList : datesList.slice(0, visibleLimit);
        const datesPanelHtml = isExpanded
          ? (datesList.length === 0
              ? `<div class="guide-next-empty">${escapeHtml(t('noneInRange'))}</div>`
              : `<div class="guide-dates-wrap">
                  <div class="kshaur-next-grid guide-dates-grid">
                    ${visibleDates.map((item) => {
                      const dTithi = getTithiDisplay(item.tithiIdx);
                      const dNak = (N.nakshatra[state.lang] && N.nakshatra[state.lang][item.nakIdx]) || '';
                      const dWin = item.daytimeWindow
                        ? ` • ${A.formatTimeInTZ(item.daytimeWindow.startMs, state.city.tz, state.use24h)}–${A.formatTimeInTZ(item.daytimeWindow.endMs, state.city.tz, state.use24h)}`
                        : '';
                      return `
                        <button type="button" class="kshaur-day-chip" data-jump-muhurta="${item.dateIso}">
                          <strong>${escapeHtml(N.vara[state.lang][item.weekday])}, ${escapeHtml(formatGregDate(item.date))}</strong>
                          <span>${escapeHtml(formatRelativeOffset(item.daysFromStart))} • ${escapeHtml(dTithi)}${dNak ? ` • ${escapeHtml(dNak)}` : ''}${escapeHtml(dWin)}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${datesList.length > visibleLimit && !expandAll
                    ? `<button type="button" class="btn btn-sm" data-expand-all-muhurta="${g.id}">${escapeHtml(t('showAllRemainingBtn'))} (${locNum(datesList.length)})</button>`
                    : ''}
                </div>`)
          : '';

        return `
          <article class="guide-card ${g.featured ? 'featured' : ''}" id="guideCard-${g.id}">
            <div class="guide-head">
              <h4 class="guide-title"><span aria-hidden="true">${window.SP.Icons ? window.SP.Icons.inlineSVG(g.icon, 16) : ""}</span> ${escapeHtml(g.title[state.lang])}</h4>
              <span class="verdict-badge verdict-${ev.status}">${badgeIcon} ${escapeHtml(badgeText)}</span>
            </div>
            <p class="guide-summary">${escapeHtml(g.summary[state.lang])}</p>
            ${reasonStr ? `<div class="guide-reasons"><strong>${escapeHtml(t('todayVerdict'))}</strong> ${escapeHtml(reasonStr)}</div>` : ''}
            <div class="guide-next-box">
              ${nextHtml}
              <div class="guide-freq-row">
                <span class="guide-freq-pill ${catInfo.count === 0 ? 'is-zero' : ''}">${escapeHtml(formatFreqBadge(catInfo.count, horizonDays))} ${yrMeta}</span>
                ${datesList.length > 0
                  ? `<button type="button" class="btn btn-sm guide-expand-btn" data-toggle-muhurta-dates="${g.id}" aria-expanded="${isExpanded ? 'true' : 'false'}">${isExpanded ? '▾ ' + escapeHtml(t('hideDatesBtn')) : '▸ ' + escapeHtml(t('showDatesBtn')) + ' (' + locNum(datesList.length) + ')'}</button>`
                  : ''}
              </div>
              ${datesPanelHtml}
            </div>
            <div class="guide-rule"><strong>✓ ${escapeHtml(t('bestLabel'))}</strong> ${escapeHtml(g.bestLabel[state.lang])}</div>
            <div class="guide-rule"><strong>✕ ${escapeHtml(t('avoidLabel'))}</strong> ${escapeHtml(g.avoidLabel[state.lang])}</div>
          </article>
        `;
      }).join('');

      grid.querySelectorAll('[data-jump-muhurta]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [y, m, d] = btn.dataset.jumpMuhurta.split('-').map(Number);
          setDate(y, m - 1, d);
          switchTab('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      grid.querySelectorAll('[data-toggle-muhurta-dates]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.toggleMuhurtaDates;
          if (state.expandedMuhurtaCats.has(id)) {
            state.expandedMuhurtaCats.delete(id);
            state.expandedAllMuhurtaCats.delete(id);
          } else {
            state.expandedMuhurtaCats.add(id);
          }
          renderMuhurtaTab();
        });
      });
      grid.querySelectorAll('[data-expand-all-muhurta]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.expandedAllMuhurtaCats.add(btn.dataset.expandAllMuhurta);
          renderMuhurtaTab();
        });
      });
    }

    // Comprehensive Hindu Vrat & Tyohar Radar
    const F = window.SP.Festivals;
    const catMeta = F ? F.CATEGORY_META : {};
    const radarHeading = document.getElementById('radarHeading');
    if (radarHeading) {
      radarHeading.textContent = state.lang === 'en'
        ? 'Upcoming Hindu Vrat & Tyohar Radar'
        : (state.lang === 'sa' ? 'आगामी व्रत-पर्व-गणना' : 'आगामी व्रत एवं पर्व रडार');
    }
    const rangeLabels = {
      '60':    { hi: '६० दिन', en: '60 Days', sa: '६० दिनानि' },
      '90':    { hi: '९० दिन', en: '90 Days', sa: '९० दिनानि' },
      '365':   { hi: 'पूर्ण वर्ष', en: 'Full Year', sa: 'पूर्णवर्षम्' },
      'month': { hi: 'माहवार', en: 'Month View', sa: 'मासक्रमः' }
    };
    document.querySelectorAll('[data-radar-range]').forEach((b) => {
      const rl = rangeLabels[b.dataset.radarRange];
      if (rl) b.textContent = rl[state.lang] || rl.hi;
      b.setAttribute('aria-pressed', b.dataset.radarRange === state.radarRange ? 'true' : 'false');
    });
    document.querySelectorAll('[data-radar-filter]').forEach((b) => {
      const cm = catMeta[b.dataset.radarFilter];
      if (cm) b.textContent = cm[state.lang] || cm.hi;
      b.setAttribute('aria-pressed', b.dataset.radarFilter === state.radarFilter ? 'true' : 'false');
    });
    const rSearch = document.getElementById('radarSearchInput');
    if (rSearch) {
      rSearch.placeholder = state.lang === 'en'
        ? 'Search festival or vrat… (e.g. Karwa, Navratri, Diwali, Ekadashi)'
        : (state.lang === 'sa' ? 'पर्व वा व्रतं अन्विष्यताम्…' : 'त्योहार या व्रत खोजें… (उदा. करवा, नवरात्रि, दीपावली, एकादशी)');
    }
    const rcP = document.getElementById('radarConvPurnimanta');
    const rcA = document.getElementById('radarConvAmanta');
    if (rcP) { rcP.textContent = t('purnimanta'); rcP.setAttribute('aria-pressed', state.convention === 'purnimanta' ? 'true' : 'false'); }
    if (rcA) { rcA.textContent = t('amanta'); rcA.setAttribute('aria-pressed', state.convention === 'amanta' ? 'true' : 'false'); }

    const allEvents = ensureRadar();
    const rq = (state.radarQuery || '').trim().toLowerCase();
    const filtered = allEvents.filter((ev) => {
      const cats = ev.categories || [ev.type];
      if (state.radarFilter !== 'all' && !cats.includes(state.radarFilter)) return false;
      if (rq) {
        const hay = `${ev.title?.hi || ''} ${ev.title?.en || ''} ${ev.title?.sa || ''} ${N.masa.hi[ev.purnimantaIdx] || ''} ${N.masa.en[ev.purnimantaIdx] || ''}`.toLowerCase();
        if (!hay.includes(rq)) return false;
      }
      return true;
    });

    const convName = state.convention === 'amanta' ? t('amanta') : t('purnimanta');
    const subEl = document.getElementById('radarSubtitle');
    if (subEl) {
      subEl.textContent = `${locNum(filtered.length)} ${state.lang === 'en' ? 'entries' : (state.lang === 'sa' ? 'पर्वाणि' : 'व्रत व त्योहार')} • ${convName} • ${cityDisplayName(state.city)}`;
    }

    const listEl = document.getElementById('vratRadarList');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${state.lang === 'en' ? 'No matching festivals in this range.' : 'इस अवधि में कोई मेल खाने वाला व्रत/त्योहार नहीं मिला।'}</div>`;
      if (window.SP.UpgradesUI) window.SP.UpgradesUI.renderAllMuhurtaUpgrades();
      return;
    }

    const tdToday = getTodayLocal();
    const renderCard = (ev) => {
      const mIdx = state.convention === 'amanta' ? ev.amantaIdx : ev.purnimantaIdx;
      const masaTxt = ev.eclipse ? '' : ((ev.isAdhika ? t('adhikaPrefix') + ' ' : '') + (N.masa[state.lang][mIdx] || ''));
      const title = (ev.title && (ev.title[state.lang] || ev.title.hi)) || String(ev.title || '');
      const iconKey = ev.icon || 'sparkles';
      const iconHtml = (window.SP && window.SP.Icons)
        ? `<span class="radar-title-icon">${window.SP.Icons.badgeSVG(iconKey, 28)}</span>`
        : '';
      const catLabel = (catMeta[ev.type] && catMeta[ev.type][state.lang]) || '';
      const diffToday = A.civilDayDiff(ev.date, tdToday);
      const rel = diffToday === 0
        ? t('todayLabel')
        : (diffToday === 1 ? t('tomorrowLabel') : (diffToday > 1 ? `${locNum(diffToday)} ${t('daysAway')}` : `${locNum(Math.abs(diffToday))}d ago`));
      const dIso = isoDate(ev.date);
      const endTxt = ev.endMs ? A.formatEndTimeWithDay(ev.endMs, ev.date, state.city.tz, t('nextDayShort'), state.use24h) : '—';
      const extraLines = [];
      if (ev.moonriseMs) {
        const mrLbl = state.lang === 'en' ? 'Moonrise' : (state.lang === 'sa' ? 'चन्द्रोदयः' : 'चन्द्रोदय');
        extraLines.push(`<strong>${mrLbl}:</strong> ${A.formatTimeInTZ(ev.moonriseMs, state.city.tz, state.use24h)}`);
      }
      if (ev.pradosh) {
        const prLbl = state.lang === 'en' ? 'Pradosh Kaal' : (state.lang === 'sa' ? 'प्रदोषकालः' : 'प्रदोष काल');
        extraLines.push(`<strong>${prLbl}:</strong> ${A.formatTimeInTZ(ev.pradosh.startMs, state.city.tz, state.use24h)}–${A.formatTimeInTZ(ev.pradosh.endMs, state.city.tz, state.use24h)}`);
      }
      if (ev.nishita) {
        const niLbl = state.lang === 'en' ? 'Nishita Kaal' : (state.lang === 'sa' ? 'निशीथकालः' : 'निशीथ काल');
        extraLines.push(`<strong>${niLbl}:</strong> ${A.formatTimeInTZ(ev.nishita.startMs, state.city.tz, state.use24h)}–${A.formatTimeInTZ(ev.nishita.endMs, state.city.tz, state.use24h)}`);
      }
      const noteTxt = ev.note ? (ev.note[state.lang] || ev.note.hi) : '';
      const icsLbl = '.ics';
      const editSvg = (window.SP && window.SP.Icons) ? window.SP.Icons.inlineSVG('edit', 14) : '';
      const calSvg = (window.SP && window.SP.Icons) ? window.SP.Icons.inlineSVG('calendar', 14) : '';

      return `
        <article class="radar-row ${ev.isMajor ? 'radar-major' : ''}">
          <div class="radar-top">
            <div>
              <div class="radar-title">${iconHtml}<span>${escapeHtml(title)}</span></div>
              <div class="radar-meta">${escapeHtml(N.vara[state.lang][ev.weekday])}, ${escapeHtml(formatGregDate(ev.date))}${catLabel ? ` • <span class="radar-cat-badge">${escapeHtml(catLabel)}</span>` : ''}</div>
            </div>
            <span class="status-tag">${escapeHtml(rel)}</span>
          </div>
          <div class="radar-meta">${escapeHtml(t('endsAt'))} ${escapeHtml(endTxt)}${masaTxt ? ` • ${escapeHtml(masaTxt)} (${escapeHtml(N.paksha[state.lang][ev.paksha])})` : ''}</div>
          ${extraLines.length ? `<div class="radar-extra">${extraLines.join(' &nbsp;•&nbsp; ')}</div>` : ''}
          ${noteTxt ? `<div class="radar-note">${escapeHtml(noteTxt)}</div>` : ''}
          <div class="radar-actions">
            <button type="button" class="btn btn-sm" data-jump-date="${dIso}">${escapeHtml(t('viewDayBtn'))}</button>
            <button type="button" class="btn btn-sm" data-add-vrat-date="${dIso}" data-add-vrat-title="${escapeHtml(title)}">${editSvg} ${escapeHtml(t('addVratNoteBtn'))}</button>
            <button type="button" class="btn btn-sm" data-ics-idx="${filtered.indexOf(ev)}">${calSvg} ${icsLbl}</button>
          </div>
        </article>
      `;
    };

    if (state.radarRange === 'month') {
      const groups = new Map();
      filtered.forEach((ev) => {
        const key = `${ev.date.year}-${ev.date.month}`;
        if (!groups.has(key)) groups.set(key, { label: `${N.gregMonths[state.lang][ev.date.month]} ${locNum(ev.date.year)}`, items: [] });
        groups.get(key).items.push(ev);
      });
      listEl.innerHTML = Array.from(groups.values()).map((g) => `
        <div class="radar-month-head" style="grid-column:1/-1">${escapeHtml(g.label)} (${locNum(g.items.length)})</div>
        ${g.items.map(renderCard).join('')}
      `).join('');
    } else {
      listEl.innerHTML = filtered.map(renderCard).join('');
    }

    listEl.querySelectorAll('[data-jump-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [y, m, d] = btn.dataset.jumpDate.split('-').map(Number);
        setDate(y, m - 1, d);
        switchTab('dashboard');
      });
    });

    listEl.querySelectorAll('[data-add-vrat-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openNoteEditorFor(btn.dataset.addVratDate, 'vrat', btn.dataset.addVratTitle, '');
        switchTab('notes');
      });
    });

    listEl.querySelectorAll('[data-ics-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ev = filtered[Number(btn.dataset.icsIdx)];
        if (ev && window.SP.Festivals) {
          window.SP.Festivals.downloadSingleICS(ev, state.lang, cityDisplayName(state.city));
          showToast(state.lang === 'en' ? 'Calendar .ics downloaded' : '.ics कैलेण्डर डाउनलोड हुआ');
        }
      });
    });

    if (window.SP.UpgradesUI) {
      window.SP.UpgradesUI.renderAllMuhurtaUpgrades();
    }
  }

  // ============ RENDER: SANSKRIT SANKALPA ============
  function renderSankalpa() {
    const p = state.cachedPanchang;
    const sp = state.sankalpa;

    // Sync controls
    document.getElementById('sankModeDetailed').setAttribute('aria-pressed', sp.mode === 'detailed' ? 'true' : 'false');
    document.getElementById('sankModeShort').setAttribute('aria-pressed', sp.mode === 'short' ? 'true' : 'false');
    document.getElementById('convPurnimanta').setAttribute('aria-pressed', state.convention === 'purnimanta' ? 'true' : 'false');
    document.getElementById('convAmanta').setAttribute('aria-pressed', state.convention === 'amanta' ? 'true' : 'false');
    document.getElementById('sankPurpose').value = sp.purpose;
    document.getElementById('customPurposeWrap').hidden = sp.purpose !== 'custom';
    document.getElementById('sankCustomPurpose').value = sp.customPurpose;
    document.getElementById('sankKshetra').value = sp.kshetra;
    document.getElementById('sankKshetra').placeholder = state.city.kshetra || 'भारतवर्षे';
    document.getElementById('sankGotra').value = sp.gotra;
    document.getElementById('sankName').value = sp.name;
    document.getElementById('sankSuffix').value = sp.suffix;

    const result = S.buildSankalpa(p, {
      mode: sp.mode,
      convention: state.convention,
      city: state.city,
      kshetra: sp.kshetra,
      gotra: sp.gotra,
      name: sp.name,
      suffix: sp.suffix,
      purpose: sp.purpose,
      customPurpose: sp.customPurpose
    });

    document.getElementById('sankalpaOutput').textContent = result.text;
    document.getElementById('sankalpaBreakdown').innerHTML = result.breakdown.map((b) => `
      <div class="breakdown-item">
        <div class="term" lang="sa">${escapeHtml(b.term)}</div>
        <div class="meaning">${escapeHtml(b[state.lang])}</div>
      </div>
    `).join('');
  }

  // ============ RENDER: SHARE CARD ============
  async function renderShareCard() {
    const pBtn = document.getElementById('cardStyleParchment');
    const nBtn = document.getElementById('cardStyleNight');
    const sqBtn = document.getElementById('cardFormatSquare');
    const stBtn = document.getElementById('cardFormatStatus');
    const portBtn = document.getElementById('cardFormatPortrait');
    if (pBtn) pBtn.setAttribute('aria-pressed', state.cardTheme === 'parchment' ? 'true' : 'false');
    if (nBtn) nBtn.setAttribute('aria-pressed', state.cardTheme === 'night' ? 'true' : 'false');
    if (sqBtn) sqBtn.setAttribute('aria-pressed', state.cardFormat === 'square' ? 'true' : 'false');
    if (stBtn) stBtn.setAttribute('aria-pressed', state.cardFormat === 'status' ? 'true' : 'false');
    if (portBtn) portBtn.setAttribute('aria-pressed', state.cardFormat === 'portrait' ? 'true' : 'false');

    const p = state.cachedPanchang;
    const observances = (window.SP.DailyObservances && p)
      ? window.SP.DailyObservances.resolveDailyObservances(p.date.year, p.date.month, p.date.day, state.city, { includeTomorrow: false, includeNextWhenEmpty: false })
      : null;

    const canvas = document.getElementById('shareCanvas');
    await SC.renderCard(canvas, p, {
      lang: state.lang,
      theme: state.cardTheme,
      format: state.cardFormat,
      city: state.city,
      convention: state.convention,
      observances
    });
  }

  // ============ RENDER: NOTES & BACKUP ============
  async function renderNotesList() {
    const container = document.getElementById('notesListContainer');
    const countEl = document.getElementById('notesCountText');
    let notes = [];
    try {
      notes = await DB.getAllNotes();
    } catch (err) {
      container.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
      return;
    }
    countEl.textContent = locNum(notes.length);

    if (notes.length === 0) {
      container.innerHTML = `<div class="empty-state">${escapeHtml(t('noNotesMsg'))}</div>`;
      return;
    }

    const tagLabel = (tag) => {
      if (tag === 'vrat') return t('tagVrat');
      if (tag === 'sankalpa') return t('tagSankalpa');
      if (tag === 'reminder') return t('tagReminder');
      return t('tagGeneral');
    };

    container.innerHTML = notes.map((note) => `
      <article class="note-item">
        <div class="note-item-head">
          <span class="note-item-title">${escapeHtml(note.title || tagLabel(note.tag))}</span>
          <span class="status-tag">${escapeHtml(tagLabel(note.tag))} • ${escapeHtml(note.date)}</span>
        </div>
        ${note.body ? `<div class="note-item-body">${escapeHtml(note.body)}</div>` : ''}
        <div class="note-item-actions">
          <button type="button" class="btn btn-sm" data-edit-note="${escapeHtml(note.id)}">${window.SP.Icons ? window.SP.Icons.inlineSVG('edit', 13) : ''} ${escapeHtml(t('editNoteBtn'))}</button>
          <button type="button" class="btn btn-sm btn-danger" data-del-note="${escapeHtml(note.id)}">${window.SP.Icons ? window.SP.Icons.inlineSVG('close', 13) : ''} ${escapeHtml(t('deleteNoteBtn'))}</button>
        </div>
      </article>
    `).join('');

    container.querySelectorAll('[data-edit-note]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = notes.find((n) => n.id === btn.dataset.editNote);
        if (!found) return;
        state.editingNoteId = found.id;
        document.getElementById('noteEditId').value = found.id;
        document.getElementById('noteDateInput').value = found.date;
        document.getElementById('noteTagInput').value = found.tag;
        document.getElementById('noteTitleInput').value = found.title;
        document.getElementById('noteBodyInput').value = found.body;
        document.getElementById('saveNoteBtn').textContent = t('updateNoteBtn');
        document.getElementById('cancelNoteEditBtn').hidden = false;
        document.getElementById('noteTitleInput').focus();
      });
    });

    container.querySelectorAll('[data-del-note]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm(t('confirmDeleteNote'))) return;
        await DB.deleteNote(btn.dataset.delNote);
        if (state.editingNoteId === btn.dataset.delNote) resetNoteForm();
        showToast(t('noteDeletedToast'));
        renderNotesList();
      });
    });
  }

  function resetNoteForm() {
    state.editingNoteId = null;
    document.getElementById('noteEditId').value = '';
    document.getElementById('noteDateInput').value = isoDate(state.date);
    document.getElementById('noteTagInput').value = 'vrat';
    document.getElementById('noteTitleInput').value = '';
    document.getElementById('noteBodyInput').value = '';
    document.getElementById('saveNoteBtn').textContent = t('saveNoteBtn');
    document.getElementById('cancelNoteEditBtn').hidden = true;
  }

  function openNoteEditorFor(dateStr, tag, title, body) {
    resetNoteForm();
    document.getElementById('noteDateInput').value = dateStr || isoDate(state.date);
    document.getElementById('noteTagInput').value = tag || 'general';
    document.getElementById('noteTitleInput').value = title || '';
    document.getElementById('noteBodyInput').value = body || '';
  }

  // ============ MASTER RENDER ============
  function renderAll() {
    computeCurrent();
    applyStaticI18N();
    renderDashboard();
    if (window.SP.HubUI) {
      if (!state.tab || state.tab === 'hub') window.SP.HubUI.render();
      else if (window.SP.HubUI.renderReminderBanner) window.SP.HubUI.renderReminderBanner();
    }
    if (state.tab === 'sadhana' && window.SP.SadhanaUI) window.SP.SadhanaUI.render();
    if (state.tab === 'muhurta') renderMuhurtaTab();
    if (state.tab === 'sankalpa') renderSankalpa();
    if (state.tab === 'share') renderShareCard();
    if (state.tab === 'notes') renderNotesList();
    if (!document.getElementById('cityModal').hidden) renderCityGrid();
  }

  function setDate(year, month, day) {
    state.date = { year, month, day };
    renderAll();
  }

  function shiftDate(deltaDays) {
    const dt = new Date(Date.UTC(state.date.year, state.date.month, state.date.day + deltaDays));
    setDate(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  }

  function switchTab(tabName) {
    let openAnanyaSub = false;
    if (tabName === 'ananya') {
      tabName = 'sadhana';
      openAnanyaSub = true;
    }
    const allowed = ['hub', 'dashboard', 'sadhana', 'muhurta', 'sankalpa', 'share', 'notes'];
    if (!allowed.includes(tabName)) tabName = 'hub';
    state.tab = tabName;

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.setAttribute('aria-selected', btn.dataset.tab === tabName ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `panel-${tabName}`);
    });

    if (history.replaceState) {
      history.replaceState(null, '', `#${tabName}`);
    }

    if (tabName !== 'sadhana' && window.SP.AnanyaBhakti && window.SP.AnanyaBhakti.stopTimers) {
      window.SP.AnanyaBhakti.stopTimers();
    }

    if (tabName === 'hub' && window.SP.HubUI) {
      window.SP.HubUI.render();
    } else {
      if (window.SP.HubUI && window.SP.HubUI.stopLiveTimer) window.SP.HubUI.stopLiveTimer();
      if (tabName === 'sadhana' && window.SP.SadhanaUI) {
        if (openAnanyaSub && window.SP.SadhanaUI.setSubTab) {
          window.SP.SadhanaUI.setSubTab('ananya');
        } else {
          window.SP.SadhanaUI.render();
        }
      } else if (tabName === 'muhurta') renderMuhurtaTab();
      else if (tabName === 'sankalpa') renderSankalpa();
      else if (tabName === 'share') renderShareCard();
      else if (tabName === 'notes') {
        if (!state.editingNoteId && !document.getElementById('noteTitleInput').value) {
          document.getElementById('noteDateInput').value = isoDate(state.date);
        }
        renderNotesList();
      }
    }
    if (window.SP.SadhanaUI) window.SP.SadhanaUI.syncWakeLock();
  }

  // ============ CITY MODAL ============
  function renderCityGrid(query) {
    const q = (query !== undefined ? query : document.getElementById('citySearchInput').value).trim().toLowerCase();
    const grid = document.getElementById('cityGrid');
    const matches = D.CITIES.filter((c) => {
      if (!q) return true;
      return `${c.name.hi} ${c.name.en} ${c.name.sa} ${c.id}`.toLowerCase().includes(q);
    });
    grid.innerHTML = matches.map((c) => {
      const active = !state.city.custom && state.city.id === c.id;
      return `
        <button type="button" class="city-option" data-city-id="${c.id}" aria-pressed="${active ? 'true' : 'false'}">
          ${escapeHtml(c.name[state.lang])}
          <small>${c.lat.toFixed(2)}°N, ${c.lon.toFixed(2)}°E</small>
        </button>
      `;
    }).join('');
    grid.querySelectorAll('[data-city-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = D.CITIES.find((c) => c.id === btn.dataset.cityId);
        if (!picked) return;
        state.city = picked;
        localStorage.setItem(LS_CITY, JSON.stringify({ id: picked.id, lat: picked.lat, lon: picked.lon, tz: picked.tz }));
        closeModal('cityModal');
        renderAll();
        showToast(`${t('cityUpdated')} ${cityDisplayName(picked)}`);
      });
    });
  }

  function openModal(id) {
    document.getElementById(id).hidden = false;
  }

  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  // ============ SERVICE WORKER ============
  function updateSWStatusLabel() {
    const el = document.getElementById('swStatusText');
    if (!el) return;
    if (!('serviceWorker' in navigator)) {
      el.textContent = t('swUnsupported');
    } else if (navigator.serviceWorker.controller) {
      el.textContent = `✓ ${t('swReady')}`;
    } else {
      el.textContent = t('swPending');
    }
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    // Only register on http(s)
    if (location.protocol !== 'https:' && location.protocol !== 'http:') return;
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then((reg) => {
        updateSWStatusLabel();
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'activated') updateSWStatusLabel();
          });
        });
      })
      .catch(() => { /* silently stay usable even if SW blocked */ });
  }

  // ============ WIRE EVENTS ============
  function wireEvents() {
    // Language switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        localStorage.setItem(LS_LANG, state.lang);
        renderAll();
      });
    });

    // Theme toggle
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', state.theme);
      localStorage.setItem(LS_THEME, state.theme);
      document.getElementById('themeIcon').innerHTML = (window.SP && window.SP.Icons) ? window.SP.Icons.inlineSVG(state.theme === 'dark' ? 'sun' : 'moon', 16) : '';
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Date navigation
    document.getElementById('prevDayBtn').addEventListener('click', () => shiftDate(-1));
    document.getElementById('nextDayBtn').addEventListener('click', () => shiftDate(1));
    document.getElementById('todayBtn').addEventListener('click', () => {
      const td = getTodayLocal();
      setDate(td.year, td.month, td.day);
    });
    document.getElementById('datePickerInput').addEventListener('change', (e) => {
      const val = e.target.value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return;
      const [y, m, d] = val.split('-').map(Number);
      setDate(y, m - 1, d);
    });

    // Dashboard quick actions
    document.getElementById('dashQuickNoteBtn').addEventListener('click', () => {
      const p = state.cachedPanchang;
      const tithiLbl = `${N.paksha[state.lang][p.tithi.paksha]} ${getTithiDisplay(p.tithi.idx)}`;
      openNoteEditorFor(isoDate(p.date), 'reminder', tithiLbl, '');
      switchTab('notes');
    });
    document.getElementById('dashQuickShareBtn').addEventListener('click', () => switchTab('share'));
    document.getElementById('dashQuickSankalpaBtn').addEventListener('click', () => switchTab('sankalpa'));

    // Muhurta search, horizon selector & radar filter
    document.getElementById('guideSearchInput').addEventListener('input', (e) => {
      state.guideQuery = e.target.value;
      renderMuhurtaTab();
    });
    document.querySelectorAll('[data-muhurta-horizon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setMuhurtaHorizon(Number(btn.dataset.muhurtaHorizon));
      });
    });
    document.querySelectorAll('[data-radar-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.radarFilter = btn.dataset.radarFilter;
        document.querySelectorAll('[data-radar-filter]').forEach((b) => {
          b.setAttribute('aria-pressed', b.dataset.radarFilter === state.radarFilter ? 'true' : 'false');
        });
        renderMuhurtaTab();
      });
    });
    document.querySelectorAll('[data-radar-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.radarRange = btn.dataset.radarRange;
        state.cachedRadarKey = '';
        renderMuhurtaTab();
      });
    });
    const radarSearchEl = document.getElementById('radarSearchInput');
    if (radarSearchEl) {
      radarSearchEl.addEventListener('input', (e) => {
        state.radarQuery = e.target.value;
        renderMuhurtaTab();
      });
    }
    const rcPEl = document.getElementById('radarConvPurnimanta');
    if (rcPEl) {
      rcPEl.addEventListener('click', () => {
        state.convention = 'purnimanta'; localStorage.setItem(LS_CONV, 'purnimanta'); renderMuhurtaTab(); renderSankalpa();
      });
    }
    const rcAEl = document.getElementById('radarConvAmanta');
    if (rcAEl) {
      rcAEl.addEventListener('click', () => {
        state.convention = 'amanta'; localStorage.setItem(LS_CONV, 'amanta'); renderMuhurtaTab(); renderSankalpa();
      });
    }

    // Sankalpa controls
    document.getElementById('sankModeDetailed').addEventListener('click', () => {
      state.sankalpa.mode = 'detailed'; saveSankalpaPrefs(); renderSankalpa();
    });
    document.getElementById('sankModeShort').addEventListener('click', () => {
      state.sankalpa.mode = 'short'; saveSankalpaPrefs(); renderSankalpa();
    });
    document.getElementById('convPurnimanta').addEventListener('click', () => {
      state.convention = 'purnimanta'; localStorage.setItem(LS_CONV, 'purnimanta'); renderSankalpa();
    });
    document.getElementById('convAmanta').addEventListener('click', () => {
      state.convention = 'amanta'; localStorage.setItem(LS_CONV, 'amanta'); renderSankalpa();
    });
    ['sankPurpose', 'sankCustomPurpose', 'sankKshetra', 'sankGotra', 'sankName', 'sankSuffix'].forEach((id) => {
      const el = document.getElementById(id);
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        state.sankalpa.purpose = document.getElementById('sankPurpose').value;
        state.sankalpa.customPurpose = document.getElementById('sankCustomPurpose').value;
        state.sankalpa.kshetra = document.getElementById('sankKshetra').value;
        state.sankalpa.gotra = document.getElementById('sankGotra').value;
        state.sankalpa.name = document.getElementById('sankName').value;
        state.sankalpa.suffix = document.getElementById('sankSuffix').value;
        saveSankalpaPrefs();
        renderSankalpa();
      });
    });

    document.getElementById('copySankalpaBtn').addEventListener('click', async () => {
      const txt = document.getElementById('sankalpaOutput').textContent;
      try {
        await navigator.clipboard.writeText(txt);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(t('copiedToast'));
    });

    document.getElementById('saveSankalpaNoteBtn').addEventListener('click', async () => {
      const txt = document.getElementById('sankalpaOutput').textContent;
      await DB.saveNote({
        date: isoDate(state.date),
        tag: 'sankalpa',
        title: `${t('tabSankalpa')} — ${formatGregDate(state.date)}`,
        body: txt
      });
      showToast(t('noteSavedToast'));
      if (state.tab === 'notes') renderNotesList();
    });

    document.getElementById('shareSankalpaBtn').addEventListener('click', async () => {
      const txt = document.getElementById('sankalpaOutput').textContent;
      if (navigator.share) {
        try {
          await navigator.share({ title: t('appTitle'), text: txt });
          return;
        } catch (_) { /* user cancelled or fallback */ }
      }
      try { await navigator.clipboard.writeText(txt); showToast(t('copiedToast')); } catch (_) {}
    });

    // Share Card controls
    document.getElementById('cardStyleParchment').addEventListener('click', () => { state.cardTheme = 'parchment'; renderShareCard(); });
    document.getElementById('cardStyleNight').addEventListener('click', () => { state.cardTheme = 'night'; renderShareCard(); });
    const portBtn = document.getElementById('cardFormatPortrait');
    if (portBtn) portBtn.addEventListener('click', () => { state.cardFormat = 'portrait'; renderShareCard(); });
    document.getElementById('cardFormatSquare').addEventListener('click', () => { state.cardFormat = 'square'; renderShareCard(); });
    const statusBtn = document.getElementById('cardFormatStatus');
    if (statusBtn) statusBtn.addEventListener('click', () => { state.cardFormat = 'status'; renderShareCard(); });

    function getCurrentShareText() {
      const p = state.cachedPanchang;
      if (window.SP.DailyObservances && p) {
        const obs = window.SP.DailyObservances.resolveDailyObservances(p.date.year, p.date.month, p.date.day, state.city, { includeTomorrow: false, includeNextWhenEmpty: false });
        return window.SP.DailyObservances.buildShareTextPayload(p, obs, {
          lang: state.lang,
          city: state.city,
          use24h: state.use24h,
          convention: state.convention
        });
      }
      return `${t('appTitle')} — ${formatGregDate(state.date)}\n${SC.LIVE_URL}`;
    }

    document.getElementById('downloadCardBtn').addEventListener('click', async () => {
      await renderShareCard();
      const ok = await SC.downloadCanvasPNG(document.getElementById('shareCanvas'), isoDate(state.date));
      if (ok) showToast(t('pngDownloaded'));
    });

    document.getElementById('nativeShareCardBtn').addEventListener('click', async () => {
      await renderShareCard();
      const shareText = getCurrentShareText();
      const canvas = document.getElementById('shareCanvas');
      const blob = await SC.canvasToBlob(canvas);
      if (blob && navigator.canShare) {
        const file = new File([blob], `shriradhakrishna-panchangam-${isoDate(state.date)}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: t('appTitle'),
              text: shareText,
              files: [file]
            });
            return;
          } catch (_) { /* cancelled or fallback */ }
        }
      }
      await SC.downloadCanvasPNG(canvas, isoDate(state.date));
      showToast(t('pngDownloaded'));
    });

    document.getElementById('copyCardImgBtn').addEventListener('click', async () => {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        showToast(t('copyImgUnsupported'));
        return;
      }
      await renderShareCard();
      const blob = await SC.canvasToBlob(document.getElementById('shareCanvas'));
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast(t('imageCopied'));
      } catch (_) {
        showToast(t('copyImgUnsupported'));
      }
    });

    const copyTxtBtn = document.getElementById('copyCardTextBtn');
    if (copyTxtBtn) {
      copyTxtBtn.addEventListener('click', async () => {
        const txt = getCurrentShareText();
        try {
          await navigator.clipboard.writeText(txt);
        } catch (_) {
          const ta = document.createElement('textarea');
          ta.value = txt;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        showToast(t('textCopied'));
      });
    }

    // Notes CRUD
    document.getElementById('noteForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      await DB.saveNote({
        id: state.editingNoteId || undefined,
        date: document.getElementById('noteDateInput').value || isoDate(state.date),
        tag: document.getElementById('noteTagInput').value,
        title: document.getElementById('noteTitleInput').value,
        body: document.getElementById('noteBodyInput').value
      });
      resetNoteForm();
      showToast(t('noteSavedToast'));
      renderNotesList();
    });
    document.getElementById('cancelNoteEditBtn').addEventListener('click', resetNoteForm);

    document.getElementById('exportJsonBtn').addEventListener('click', async () => {
      await DB.exportBackup({
        lang: state.lang,
        theme: state.theme,
        city: state.city,
        convention: state.convention,
        sankalpa: state.sankalpa
      });
      showToast(t('exportSuccess'));
    });

    document.getElementById('importJsonBtn').addEventListener('click', () => {
      document.getElementById('importJsonInput').click();
    });

    document.getElementById('importJsonInput').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const res = await DB.importBackup(text);
        if (res.preferences && res.preferences.sankalpa) {
          state.sankalpa = Object.assign(state.sankalpa, res.preferences.sankalpa);
          saveSankalpaPrefs();
        }
        showToast(`${t('importSuccess')} ${locNum(res.added)}`);
        renderNotesList();
      } catch (_) {
        showToast(t('importError'));
      }
    });

    document.getElementById('clearAllNotesBtn').addEventListener('click', async () => {
      if (!confirm(t('confirmClearAll'))) return;
      await DB.clearAllNotes();
      resetNoteForm();
      renderNotesList();
    });

    // Install PWA button
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      document.getElementById('installPwaBtn').hidden = false;
    });
    document.getElementById('installPwaBtn').addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      await state.deferredInstallPrompt.userChoice;
      state.deferredInstallPrompt = null;
      document.getElementById('installPwaBtn').hidden = true;
    });

    // City modal
    document.getElementById('openCityBtn').addEventListener('click', () => {
      document.getElementById('customCityNameInput').value = state.city.custom ? state.city.label : '';
      document.getElementById('customLatInput').value = state.city.lat;
      document.getElementById('customLonInput').value = state.city.lon;
      document.getElementById('customTzInput').value = state.city.tz;
      renderCityGrid('');
      openModal('cityModal');
    });
    document.getElementById('closeCityModalBtn').addEventListener('click', () => closeModal('cityModal'));
    document.getElementById('cityTabPresets').addEventListener('click', () => {
      document.getElementById('cityTabPresets').setAttribute('aria-pressed', 'true');
      document.getElementById('cityTabCustom').setAttribute('aria-pressed', 'false');
      document.getElementById('cityPresetsPane').hidden = false;
      document.getElementById('cityCustomPane').hidden = true;
    });
    document.getElementById('cityTabCustom').addEventListener('click', () => {
      document.getElementById('cityTabPresets').setAttribute('aria-pressed', 'false');
      document.getElementById('cityTabCustom').setAttribute('aria-pressed', 'true');
      document.getElementById('cityPresetsPane').hidden = true;
      document.getElementById('cityCustomPane').hidden = false;
    });
    document.getElementById('citySearchInput').addEventListener('input', (e) => renderCityGrid(e.target.value));
    document.getElementById('cityCustomPane').addEventListener('submit', (e) => {
      e.preventDefault();
      const label = document.getElementById('customCityNameInput').value.trim();
      const lat = parseFloat(document.getElementById('customLatInput').value);
      const lon = parseFloat(document.getElementById('customLonInput').value);
      const tz = parseFloat(document.getElementById('customTzInput').value);
      if (!label || Number.isNaN(lat) || lat < -66.5 || lat > 66.5 || Number.isNaN(lon) || lon < -180 || lon > 180 || Number.isNaN(tz)) {
        showToast(t('invalidCoords'));
        return;
      }
      state.city = { id: 'custom', custom: true, label, lat, lon, tz, kshetra: label };
      localStorage.setItem(LS_CITY, JSON.stringify(state.city));
      closeModal('cityModal');
      renderAll();
      showToast(`${t('cityUpdated')} ${label}`);
    });

    // About modal
    document.getElementById('aboutBtn').addEventListener('click', () => openModal('aboutModal'));
    document.getElementById('closeAboutModalBtn').addEventListener('click', () => closeModal('aboutModal'));
    document.getElementById('aboutCloseOkBtn').addEventListener('click', () => closeModal('aboutModal'));

    // Close modals on backdrop click or Escape
    ['cityModal', 'aboutModal'].forEach((id) => {
      document.getElementById(id).addEventListener('click', (e) => {
        if (e.target.id === id) closeModal(id);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal('cityModal');
        closeModal('aboutModal');
      }
    });

    // 12h / 24h time format toggle
    const f12 = document.getElementById('fmt12Btn');
    const f24 = document.getElementById('fmt24Btn');
    if (f12) {
      f12.addEventListener('click', () => {
        state.use24h = false;
        localStorage.setItem(LS_TIMEFMT, '12');
        renderAll();
      });
    }
    if (f24) {
      f24.addEventListener('click', () => {
        state.use24h = true;
        localStorage.setItem(LS_TIMEFMT, '24');
        renderAll();
      });
    }

    // Refresh "NOW" Choghadiya highlight & live Tithi progress every minute
    setInterval(() => {
      if (state.tab === 'dashboard' && isViewingToday()) {
        renderDashboard();
      }
    }, 60000);

    // Shriradhakrishna Sarvam parent postMessage sync (theme & language)
    window.addEventListener('message', (e) => {
      const data = e.data;
      if (!data || typeof data !== 'object') return;
      let changed = false;
      if (data.lang === 'hi' || data.lang === 'en' || data.lang === 'sa') {
        state.lang = data.lang;
        localStorage.setItem(LS_LANG, state.lang);
        changed = true;
      }
      if (data.theme === 'light' || data.theme === 'dark') {
        state.theme = data.theme;
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem(LS_THEME, state.theme);
        changed = true;
      }
      if (changed) renderAll();
    });
  }

  // Shared context for modular extensions (panchang-upgrades-ui.js & sadhana-ui.js)
  window.SP.AppContext = {
    getState: () => state,
    getLang: () => state.lang,
    getCity: () => state.city,
    getDate: () => state.date,
    getPanchang: () => state.cachedPanchang,
    getTodayLocal,
    isViewingToday,
    setDate,
    switchTab,
    renderAll,
    renderMuhurta: renderMuhurtaTab,
    setMuhurtaHorizon,
    showToast
  };

  function handleDeepLinkHash(rawHash) {
    const h = String(rawHash || '').replace('#', '').toLowerCase();
    if (!h) return;
    if (['hub', 'dashboard', 'sadhana', 'muhurta', 'sankalpa', 'share', 'notes'].includes(h)) {
      switchTab(h);
    } else if (h === 'grahan' || h === 'weather') {
      switchTab('dashboard');
      setTimeout(() => {
        const el = document.getElementById(`${h}Section`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else if (h === 'kshaur') {
      switchTab('muhurta');
      setTimeout(() => {
        const el = document.getElementById('kshaurMuhurtaSection');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else if (h === 'namakaran') {
      switchTab('muhurta');
      setTimeout(() => {
        const el = document.getElementById('namakaranMuhurtaSection');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else if (h === 'reminders') {
      switchTab('muhurta');
      setTimeout(() => {
        const el = document.getElementById('remindersSection');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }

  // ============ INIT ============
  document.addEventListener('DOMContentLoaded', () => {
    wireEvents();
    document.getElementById('noteDateInput').value = isoDate(state.date);
    renderAll();
    handleDeepLinkHash(location.hash);
    window.addEventListener('hashchange', () => handleDeepLinkHash(location.hash));
    if (window.SP.Reminders) {
      window.SP.Reminders.checkAndNotifyToday(
        window.SP.Reminders.loadSettings(),
        getTodayLocal(), state.city, state.lang, state.convention
      );
    }
    if (window.SP.UpgradesUI && window.SP.Weather && window.SP.Weather.isEnabled()) {
      window.SP.UpgradesUI.refreshEnvData(false);
    }
    registerSW();
  });
})();
