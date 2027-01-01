/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

// Automated Node.js verification suite for Shriradhakrishna Panchangam v4.0.0
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// Load classic browser scripts cleanly inside a sandboxed global window
const ctx = {
  window: null,
  console,
  Date,
  Math,
  JSON,
  Set,
  Map,
  Array,
  Object,
  Number,
  String,
  Boolean,
  RegExp,
  parseInt,
  parseFloat,
  isNaN,
  localStorage: {
    _data: {},
    getItem(k) { return this._data[k] ?? null; },
    setItem(k, v) { this._data[k] = String(v); },
    removeItem(k) { delete this._data[k]; }
  }
};
ctx.window = ctx;
ctx.globalThis = ctx;
const vmCtx = vm.createContext(ctx);

function loadScript(rel) {
  const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(src, vmCtx, { filename: rel });
}

for (const f of [
  'js/data.js',
  'js/grahan.js',
  'js/astronomy.js',
  'js/festivals.js',
  'js/panchang-deep.js',
  'js/daily-observances.js',
  'js/muhurta-deep.js',
  'js/namakaran.js',
  'js/calendars-13.js',
  'js/jyotish-kundali.js',
  'js/prashnavali.js',
  'js/bhakti-library.js',
  'js/utilities.js'
]) {
  loadScript(f);
}

const SP = ctx.SP;
let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`✓ ${name}`);
}

// Vrindavan coordinates
const LAT = 27.4924;
const LON = 77.6737;
const TZ = 5.5;

const dp = SP.PanchangDeep.computeDeepPanchang(2026, 11, 29, LAT, LON, TZ);

test('Dec 29, 2026 Vrindavan — Epochs (JD0, Rata Die, Kaliyuga, Saka, Vikram)', () => {
  assert.equal(dp.epochs.jd0, 2461403.5, `Expected JD0 2461403.5, got ${dp.epochs.jd0}`);
  assert.equal(dp.epochs.rataDie, 739979, `Expected Rata Die 739979, got ${dp.epochs.rataDie}`);
  assert.equal(dp.epochs.kaliyuga, 5127, `Expected Kaliyuga 5127, got ${dp.epochs.kaliyuga}`);
  assert.equal(dp.epochs.sakaNirayana, 1948, `Expected Saka 1948, got ${dp.epochs.sakaNirayana}`);
  assert.equal(dp.epochs.vikramSamvat, 2083, `Expected Vikram Samvat 2083, got ${dp.epochs.vikramSamvat}`);
});

test('Dec 29, 2026 Vrindavan — Dinamana + Ratrimana equals Sunrise-to-Next-Sunrise span', () => {
  const actualSpan = dp.sunTimes.nextSunriseMs - dp.sunTimes.sunriseMs;
  const sumSpan = dp.sunTimes.dinamanaMs + dp.sunTimes.ratrimanaMs;
  assert.ok(Math.abs(actualSpan - sumSpan) < 1000, `Span mismatch: ${actualSpan} vs ${sumSpan}`);
  assert.ok(dp.sunTimes.dinamanaMs > 9 * 3600000 && dp.sunTimes.dinamanaMs < 12 * 3600000);
});

test('Dec 29, 2026 Vrindavan — Moon Padas cover full day contiguously', () => {
  assert.ok(dp.moonPadas.length >= 3, `Expected >=3 Moon Padas in 24h, got ${dp.moonPadas.length}`);
  assert.equal(dp.moonPadas[0].startMs, dp.sunTimes.sunriseMs);
  assert.equal(dp.moonPadas[dp.moonPadas.length - 1].endMs, dp.sunTimes.nextSunriseMs);
  for (let i = 1; i < dp.moonPadas.length; i++) {
    assert.ok(Math.abs(dp.moonPadas[i].startMs - dp.moonPadas[i - 1].endMs) < 10);
  }
});

test('Dec 29, 2026 Vrindavan — Lunar Month & Tithi sanity', () => {
  const cal = dp.base.cal;
  console.log('   Calendar info:', JSON.stringify({ amantaIdx: cal.amantaIdx, purnimantaIdx: cal.purnimantaIdx, isAdhika: cal.isAdhika, vikram: cal.vikramSamvat, shaka: cal.shakaSamvat }), 'Tithi idx:', dp.base.tithi.idx);
  assert.equal(cal.amantaIdx, 8, `Expected Amanta Margashirsha (8), got ${cal.amantaIdx}`);
  assert.equal(cal.purnimantaIdx, 9, `Expected Purnimanta Pausha (9), got ${cal.purnimantaIdx}`);
  assert.ok(dp.base.tithi.idx >= 19 && dp.base.tithi.idx <= 21, `Expected Krishna Shashthi region, got tithi.idx=${dp.base.tithi.idx}`);
});

test('Vedic Time (Ishtakal) — 00:00:00 at Sunrise & 60 Ghati full day', () => {
  const v0 = SP.PanchangDeep.computeVedicTime(dp.sunTimes.sunriseMs, dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
  assert.equal(v0.ghati, 0);
  assert.equal(v0.pala, 0);
  assert.equal(v0.vipala, 0);
  const vHalf = SP.PanchangDeep.computeVedicTime((dp.sunTimes.sunriseMs + dp.sunTimes.nextSunriseMs) / 2, dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
  assert.equal(vHalf.ghati, 30);
  const roundTrip = SP.PanchangDeep.vedicTimeToMs(vHalf.ghati, vHalf.pala, vHalf.vipala, dp.sunTimes.sunriseMs, dp.sunTimes.nextSunriseMs);
  assert.ok(Math.abs(roundTrip - (dp.sunTimes.sunriseMs + dp.sunTimes.nextSunriseMs) / 2) < 5000);
});

const muh = SP.MuhurtaDeep.computeAll11Muhurtas(dp, LAT, LON, { nowMs: dp.sunTimes.sunriseMs + 3600000 });

test('Choghadiya — 8 day + 8 night contiguous slots with Rahu/Vaar Vela/Kaal Vela/Kaal Ratri overlaps', () => {
  assert.equal(muh.choghadiya.day.length, 8);
  assert.equal(muh.choghadiya.night.length, 8);
  assert.equal(muh.choghadiya.day[0].startMs, dp.sunTimes.sunriseMs);
  assert.equal(muh.choghadiya.night[7].endMs, dp.sunTimes.nextSunriseMs);
  const dayWarnings = muh.choghadiya.day.flatMap((s) => s.warnings);
  assert.ok(dayWarnings.includes('rahu'), 'Missing Rahu Kaal overlap');
  assert.ok(dayWarnings.includes('vaarVela'), 'Missing Vaar Vela');
  assert.ok(dayWarnings.includes('kaalVela'), 'Missing Kaal Vela');
  assert.ok(muh.choghadiya.night.some((s) => s.warnings.includes('kaalRatri')), 'Missing Kaal Ratri');
});

test('Hora — 24 contiguous Chaldean slots', () => {
  assert.equal(muh.hora.slots.length, 24);
  for (let i = 1; i < 24; i++) {
    assert.ok(Math.abs(muh.hora.slots[i].startMs - muh.hora.slots[i - 1].endMs) < 10);
  }
});

test('Udaya Lagna — 12 contiguous rising signs sunrise to next sunrise', () => {
  assert.ok(muh.udayaLagna.slots.length >= 12 && muh.udayaLagna.slots.length <= 13);
  assert.equal(muh.udayaLagna.slots[0].startMs, dp.sunTimes.sunriseMs);
  assert.equal(muh.udayaLagna.slots[muh.udayaLagna.slots.length - 1].endMs, dp.sunTimes.nextSunriseMs);
});

test('Tarabalam (27 Nakshatras, Tara 1..9) & Chandrabalam (12 Rashis, houses 1..12)', () => {
  assert.equal(muh.tarabalam.beforeList.length, 27);
  assert.ok(muh.tarabalam.beforeList.every((x) => x.tara.num >= 1 && x.tara.num <= 9));
  assert.equal(muh.chandrabalam.beforeList.length, 12);
  assert.ok(muh.chandrabalam.beforeList.every((x) => x.house >= 1 && x.house <= 12));
});

test('Do Ghati (30), Jain Pachchakkhan (6), Panch Pakshi (5+5)', () => {
  assert.equal(muh.doGhati.day.length, 15);
  assert.equal(muh.doGhati.night.length, 15);
  assert.equal(muh.jainPachchakkhan.length, 6);
  assert.equal(muh.panchPakshi.day.length, 5);
  assert.equal(muh.panchPakshi.night.length, 5);
});

test('13 Regional Calendars & Annotated Monthly Grid', () => {
  assert.equal(SP.Calendars13.TRADITIONS.length, 13);
  SP.Calendars13.TRADITIONS.forEach((tr) => {
    const info = SP.Calendars13.getTraditionDayInfo(tr.id, dp);
    assert.ok(info.sub && info.sub.en && info.sub.hi, `Failed tradition ${tr.id}`);
  });
  const grid = SP.Calendars13.buildAnnotatedMonthGrid(2026, 11, LAT, LON, TZ, 'hindu');
  assert.equal(grid.daysInMonth, 31);
  assert.ok(grid.cells.filter((c) => !c.empty).length === 31);
});

test('Jyotish — Kundali D1/D9 SVGs, Vimshottari, Ashtakoota 0..36 bounds', () => {
  const k = SP.Jyotish.computeKundali({ name: 'Test', year: 1995, month1: 8, day: 15, hour: 6, minute: 30, lat: LAT, lon: LON, tzHours: TZ });
  assert.equal(k.planets.length, 9);
  assert.equal(k.allBodies.length, 12);
  assert.equal(k.vimshottari.length, 9);
  assert.ok(SP.Jyotish.renderChartSVG('north', k.ascSign, k.planets, 'hi', false).includes('<svg'));
  assert.ok(SP.Jyotish.renderChartSVG('south', k.ascSign, k.planets, 'en', true).includes('<svg'));
  assert.ok(SP.Jyotish.renderChartSVG('east', k.ascSign, k.planets, 'hi', false).includes('<svg'));
  for (let br = 0; br < 12; br += 3) {
    for (let gr = 0; gr < 12; gr += 4) {
      const m = SP.Jyotish.computeAshtakoota({ rashiIdx: br, nakIdx: br * 2 }, { rashiIdx: gr, nakIdx: gr * 2 });
      assert.ok(m.total >= 0 && m.total <= 36, `Out-of-bounds Ashtakoota: ${m.total}`);
    }
  }
});

test('All 4 Prashnavalis resolve every cell cleanly', () => {
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const res = SP.Prashnavali.resolveRamShalaka(r, c);
      assert.ok(res.outcome && res.outcome.chaupai);
    }
  }
  for (let n = 1; n <= 64; n++) assert.ok(SP.Prashnavali.resolveGanesh(n).en);
  for (let n = 1; n <= 15; n++) assert.ok(SP.Prashnavali.resolveDurga(n).mantra);
  for (let n = 1; n <= 9; n++) assert.ok(SP.Prashnavali.resolveHanuman(n).en);
  assert.ok(SP.Prashnavali.renderHanumanTrikonaSVG().includes('<svg'));
});

test('Bhakti Library (9 categories) & Utilities (12 Utsav hubs, 18+ Vrat categories)', () => {
  assert.equal(SP.BhaktiLibrary.CATEGORIES.length, 9);
  assert.ok(SP.BhaktiLibrary.getAllTexts().length >= 9);
  const imp = SP.BhaktiLibrary.importCustomJSON(JSON.stringify([{ category: 'aarti', title: 'Test Aarti', text: 'ॐ नमो भगवते' }]));
  assert.equal(imp.added, 1);
  const dup = SP.BhaktiLibrary.importCustomJSON(JSON.stringify([{ category: 'aarti', title: 'Test Aarti', text: 'ॐ नमो भगवते' }]));
  assert.equal(dup.added, 0);
  assert.equal(SP.Utilities.UTSAV_HUBS.length, 12);
  assert.ok(SP.Utilities.VRAT_CATEGORIES.length >= 18);
  assert.ok(SP.Utilities.ENCYCLOPEDIA.length >= 6);
});

test('Clean-room attribution & unbreakable compound scan across new JS modules', () => {
  const forbidden = [/Shri\s+Radha\s+Krishna/i, /श्री\s+राधा\s+कृष्ण/, /drikpanchang/i, /astrosage/i];
  for (const f of ['js/panchang-deep.js','js/muhurta-deep.js','js/calendars-13.js','js/jyotish-kundali.js','js/prashnavali.js','js/bhakti-library.js','js/utilities.js']) {
    const content = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(content.includes('SPDX-License-Identifier: AGPL-3.0-or-later'), `Missing SPDX header in ${f}`);
    for (const pat of forbidden) {
      assert.ok(!pat.test(content), `Forbidden pattern ${pat} found in ${f}`);
    }
  }
});

test('Ananya Bhakti — Lazy Treasury JSON (26 Ekadashi Kathas, 55 Stotras, 12 Upacharas, Mantras, Rules), Zero v30 UI, Divya Chakra, Ripple, Dedup & Parana', () => {
  const treasury = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/bhakti-treasury.json'), 'utf8'));
  loadScript('js/ananya-bhakti.js');
  const ekEntries = Object.entries(treasury.EKADASHI_KATHAS);
  assert.equal(ekEntries.length, 26, 'Expected 26 Ekadashi Kathas');
  for (const [k, v] of ekEntries) {
    assert.ok(v.hi && Array.isArray(v.hi.blocks) && v.hi.blocks.length > 0, `Ekadashi ${k} missing hi.blocks`);
    for (const lg of ['hi', 'en', 'sa']) {
      assert.ok(v[lg], `Ekadashi ${k} missing ${lg}`);
      const html = SP.AnanyaBhakti.renderEkadashiBlocksHTML(v[lg]);
      assert.ok(typeof html === 'string' && html.length > 100, `renderEkadashiBlocksHTML failed for ${k}.${lg}`);
    }
  }
  const stEntries = Object.entries(treasury.STOTRAS);
  assert.equal(stEntries.length, 55, 'Expected 55 built-in stotras');
  const catCounts = {};
  for (const [k, v] of stEntries) {
    const c = v.cat || 'stotra';
    catCounts[c] = (catCounts[c] || 0) + 1;
    for (const lg of ['hi', 'en', 'sa']) {
      assert.ok(v[lg] && typeof v[lg].body === 'string' && v[lg].body.trim().length > 20, `Stotra ${k} missing ${lg}.body`);
    }
  }
  assert.deepEqual(catCounts, { pratah: 2, stotra: 35, kavach: 3, chalisa: 3, aarti: 10, pujan: 2 });
  assert.equal(treasury.PUJA_UPACHARAS.length, 12, 'Expected 12 PUJA_UPACHARAS');
  assert.equal(treasury.PUJA_FRUITS.length, 6, 'Expected 6 PUJA_FRUITS');
  assert.ok(treasury.DIYA_SVGS && treasury.DIYA_SVGS.unlit && treasury.DIYA_SVGS.lit, 'Expected DIYA_SVGS');
  assert.equal(treasury.MANTRAS.length, 3, 'Expected 3 MANTRAS');
  assert.equal(treasury.GRAHAN_RULES.length, 12, 'Expected 12 GRAHAN_RULES');
  assert.equal(treasury.TYAG_RULES.length, 16, 'Expected 16 TYAG_RULES');
  assert.equal(SP.AnanyaBhakti.clampChakraLayers(1), 2);
  assert.equal(SP.AnanyaBhakti.clampChakraLayers(15), 9);
  assert.equal(SP.AnanyaBhakti.clampRippleScale(20), 50);
  assert.equal(SP.AnanyaBhakti.clampRippleScale(250), 180);
  assert.equal(SP.AnanyaBhakti.DEITIES.length, 9);
  assert.equal(SP.AnanyaBhakti.EKADASHI_LEVELS.length, 5);
  const dedup = SP.AnanyaBhakti.buildExistingStotraDedupIndex([{ title: 'श्री मधुराष्टकम्', body: 'अधरं मधुरं वदनं मधुरं नयनं मधुरं हसितं मधुरम्' }]);
  assert.equal(SP.AnanyaBhakti.isDuplicateStotraCandidate({ title: 'श्री मधुराष्टकम्।' }, dedup), true);
  assert.equal(SP.AnanyaBhakti.isDuplicateStotraCandidate({ title: 'अन्यत् स्तोत्रम्', body: 'नूतनं श्लोकं सर्वथा भिन्नम् अस्ति पाठाय' }, dedup), false);
  const par = SP.AnanyaBhakti.computeVaishnavaParana(1000000, 1000000 + 24*3600000, 1000000 + 8*3600000, 1000000 + 18*3600000, 'hi');
  assert.ok(par.startMs >= par.hariVasaraEndMs);
  assert.ok(par.dateLabel.includes('(') && par.dateLabel.includes(')'));
  // Ensure 7 Jaap styles, real textPath Divya Chakra, golden shloka boxes, prose meanings & all 4 Sahasranamas
  assert.equal(SP.AnanyaBhakti.JAAP_STYLES.length, 7, 'Expected 7 Jaap styles');
  const chakraSvg = SP.AnanyaBhakti.renderDivyaChakraSVG({ dual: false, text: 'श्रीराधाकृष्णः शरणम्' });
  assert.ok(chakraSvg.includes('<textPath') && chakraSvg.includes('श्रीराधाकृष्णः शरणम्'), 'Divya Chakra must use mantra textPath rings');
  const sahasraKeys = Object.entries(treasury.STOTRAS).filter(([, v]) => v.subcat === 'naam').map(([k]) => k);
  assert.deepEqual(sahasraKeys.sort(), ['krishna_sahasranama', 'radhika_sahasranama', 'sahasranama', 'vasudeva_krishna_sahasranama']);
  const richHtml = SP.AnanyaBhakti.formatKavyaRichHTML(treasury.STOTRAS.krishnapremamayi.hi.body, 'stotra', 'krishnapremamayi', 'hi');
  assert.ok(richHtml.includes('ab-katha-stuti'), 'Expected golden shloka box .ab-katha-stuti');
  assert.ok(richHtml.includes('ab-kavya-sec-hdr'), 'Expected centered header .ab-kavya-sec-hdr');
  assert.ok(richHtml.includes('ab-kavya-prose') && richHtml.includes('<strong>अर्थ —</strong>'), 'Expected highlighted prose meaning');
  const sahasraHtml = SP.AnanyaBhakti.formatKavyaRichHTML(treasury.STOTRAS.sahasranama.hi.body, 'stotra', 'sahasranama', 'hi');
  assert.ok(sahasraHtml.includes('ab-katha-stuti') && sahasraHtml.includes('ध्यानम्'), 'Expected Sahasranama golden boxes and Dhyanam section');
  // Verify Ishta Devata switching ACTUALLY changes active mantra & gates Shriradhakrishna Ananya mode
  SP.AnanyaBhakti.setActiveDeity('shiva');
  assert.equal(SP.AnanyaBhakti.isAnanyaDeity(), false);
  assert.equal(SP.AnanyaBhakti.getActiveMantra(treasury).text, 'ॐ नमः शिवाय');
  SP.AnanyaBhakti.setActiveDeity('devi');
  assert.equal(SP.AnanyaBhakti.getActiveMantra(treasury).text, 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे');
  SP.AnanyaBhakti.setActiveDeity('shriradhakrishna');
  assert.equal(SP.AnanyaBhakti.isAnanyaDeity(), true);
  assert.equal(SP.AnanyaBhakti.getActiveMantra(treasury).text, 'श्रीराधाकृष्णः शरणम्');
  // Verify exact Vedic Sankalpa generation & brief Panchang lines
  const sk = SP.AnanyaBhakti.buildSankalpText('2026-12-29');
  assert.ok(sk.desha.includes('ॐ विष्णुर्विष्णुर्विष्णुः।'), 'Expected classical Sanskrit desha line');
  assert.ok(sk.briefLines.length >= 13 && sk.briefLines.some((l) => l.includes('विक्रम संवत्सरे')), 'Expected brief Panchang lines');
  assert.ok(sk.kalaLine.includes('देवगुरौ बृहस्पतौ'), 'Expected Jupiter Rashi in Sankalpa');
  // Ensure zero v30/v29 user-facing labels remain in UI files
  for (const rel of ['index.html', 'manifest.json', 'js/hub-ui.js', 'js/sadhana-ui.js', 'js/ananya-bhakti.js', 'css/ananya-bhakti.css', 'sw.js']) {
    const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/\bv30\b|PWA-v30|\bv29\b/i.test(txt), `Unexpected internal version tag found in ${rel}`);
  }
});

test('Vrat Sangrah — All 18 Categories Return Real Computed Dates for 2026 & 2027', () => {
  loadScript('js/grahan.js');
  loadScript('js/festivals.js');
  loadScript('js/utilities.js');
  loadScript('js/hub-ui.js');
  const cats = SP.Utilities.VRAT_CATEGORIES;
  assert.ok(cats.length >= 18, `Expected >= 18 categories, got ${cats.length}`);
  const city = { lat: 27.4924, lon: 77.6737, tz: 5.5 };
  for (const c of cats) {
    const n26 = SP.HubUI.getVratOccurrences(c.id, 2026, 365, { year: 2026, month0: 0, day: 1, city }).length;
    const n27 = SP.HubUI.getVratOccurrences(c.id, 2027, 365, { year: 2027, month0: 0, day: 1, city }).length;
    assert.ok(n26 > 0, `Category ${c.id} returned 0 dates for 2026`);
    assert.ok(n27 > 0, `Category ${c.id} returned 0 dates for 2027`);
  }
});

test('v7.4.0 — Zero Pictorial Emojis, Zero Festival Duplicates, SVG Icon Coverage, Ananya Upasana & Countdown Pills', () => {
  loadScript('js/panchang-icons.js');
  const fests = SP.Festivals.computeComprehensiveFestivals(2026, 11, 30, 27.4924, 77.6737, 5.5, 365);
  // No duplicate Sankashti on Sakat Chauth day
  assert.equal(fests.filter((e) => e.dateIso === '2027-01-25').length, 1, 'Expected single Sakat Chauth entry on 2027-01-25');
  // Mauni Amavasya carries Shanaishchari prefix and no duplicate generic amavasya
  const feb6 = fests.filter((e) => e.dateIso === '2027-02-06');
  assert.equal(feb6.filter((e) => e.id.startsWith('amavasya-')).length, 0, 'Duplicate generic amavasya on 2027-02-06');
  assert.ok(feb6.some((e) => e.id === 'mauni_amavasya' && e.title.hi.startsWith('शनैश्चरी ')), 'Expected Shanaishchari Mauni Amavasya');
  // No adjacent-day generic Purnima duplicating Guru Purnima or Raksha Bandhan
  assert.equal(fests.filter((e) => e.id === 'purnima-2027-07-17').length, 0, 'Duplicate Purnima before Guru Purnima');
  assert.equal(fests.filter((e) => e.id === 'purnima-2027-08-16').length, 0, 'Duplicate Purnima before Raksha Bandhan');
  // Every festival icon resolves to a real vector SVG path (never an emoji!)
  const picEmojiRe = /[\u{1F300}-\u{1FAFF}]/u;
  for (const ev of fests) {
    assert.ok(ev.icon && SP.Icons.PATHS[ev.icon], `Missing SVG PATHS key "${ev.icon}" for ${ev.id}`);
    assert.ok(!picEmojiRe.test(ev.icon), `Emoji icon found on ${ev.id}: ${ev.icon}`);
  }
  // Zero pictorial emojis in app UI files
  for (const rel of ['index.html', 'js/app.js', 'js/festivals.js', 'js/hub-ui.js', 'js/sadhana-ui.js', 'js/ananya-bhakti.js', 'js/calendars-13.js', 'js/panchang-upgrades-ui.js', 'js/weather.js', 'js/sharecard.js']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!picEmojiRe.test(content), `Pictorial emoji found in ${rel}`);
  }
  // Zero old "Ananya Bhakti" / "अनन्य भक्ति" labels in UI files
  for (const rel of ['index.html', 'js/hub-ui.js', 'js/sadhana-ui.js', 'js/ananya-bhakti.js']) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/अनन्य भक्ति|अनन्यभक्ति|Ananya Bhakti/i.test(content), `Old Ananya Bhakti label found in ${rel}`);
  }
  // Countdown pill checks (15 -> 14 -> Today!)
  assert.equal(SP.HubUI.formatCountdownPill(15, 'hi'), '15 दिन शेष');
  assert.equal(SP.HubUI.formatCountdownPill(14, 'hi'), '14 दिन शेष');
  assert.equal(SP.HubUI.formatCountdownPill(1, 'en'), '1 Day Left');
  assert.equal(SP.HubUI.formatCountdownPill(0, 'hi'), 'आज!');
});

test('v7.6.0 — Muhurta & Sanskar Next Date + 7d/1m/6m/1y Horizon Scanner & Trilingual I18N', () => {
  const t0 = Date.now();
  const h7 = SP.Astronomy.scanMuhurtaHorizon(2026, 11, 31, LAT, LON, TZ, { horizonDays: 7 });
  const coldMs = Date.now() - t0;
  const t1 = Date.now();
  const h30 = SP.Astronomy.scanMuhurtaHorizon(2026, 11, 31, LAT, LON, TZ, { horizonDays: 30 });
  const h180 = SP.Astronomy.scanMuhurtaHorizon(2026, 11, 31, LAT, LON, TZ, { horizonDays: 180 });
  const h365 = SP.Astronomy.scanMuhurtaHorizon(2026, 11, 31, LAT, LON, TZ, { horizonDays: 365 });
  const warmMs = Date.now() - t1;

  const expectedCats = ['kshaur', 'vidyarambh', 'vivah', 'grihapravesh', 'yatra', 'kraya'];
  assert.deepEqual(Object.keys(h365.categories), expectedCats, 'All 6 Muhurta categories must be present');

  const summary = {};
  for (const cat of expectedCats) {
    const c7 = h7.categories[cat];
    const c30 = h30.categories[cat];
    const c180 = h180.categories[cat];
    const c365 = h365.categories[cat];
    assert.ok(c7.count <= c30.count && c30.count <= c180.count && c180.count <= c365.count, `Non-monotonic counts for ${cat}`);
    assert.equal(c365.count, c365.yearCount, `yearCount mismatch for ${cat}`);
    assert.equal(c365.dates.length, c365.count, `dates length mismatch for ${cat}`);
    assert.ok(c365.nextDate && c365.nextDate.dateIso, `Expected nextDate within 1 year for ${cat}`);
    assert.equal(c7.nextDate.dateIso, c365.nextDate.dateIso, `nextDate must be invariant across horizon toggles for ${cat}`);
    summary[cat] = { d7: c7.count, d30: c30.count, d180: c180.count, d365: c365.count, next: c365.nextDate.dateIso };
  }

  // Kshaur parity check against legacy getNextAuspiciousKshaurDays
  const legacyK = SP.Astronomy.getNextAuspiciousKshaurDays(2026, 11, 31, LAT, LON, TZ, '', 30);
  assert.deepEqual(
    h30.categories.kshaur.dates.map((x) => x.daysFromStart),
    legacyK.map((x) => x.daysFromStart),
    'Kshaur horizon dates must match getNextAuspiciousKshaurDays exactly'
  );

  // 9th-day rule respected when lastKshaurDate is supplied
  const firstK = legacyK[0];
  const nineBack = new Date(Date.UTC(firstK.date.year, firstK.date.month, firstK.date.day - 9));
  const lastIso = `${nineBack.getUTCFullYear()}-${String(nineBack.getUTCMonth() + 1).padStart(2, '0')}-${String(nineBack.getUTCDate()).padStart(2, '0')}`;
  const hWithLog = SP.Astronomy.scanMuhurtaHorizon(2026, 11, 31, LAT, LON, TZ, { horizonDays: 30, lastKshaurDate: lastIso });
  assert.ok(!hWithLog.categories.kshaur.dates.some((x) => x.dateIso === firstK.dateIso || (x.date.year === firstK.date.year && x.date.month === firstK.date.month && x.date.day === firstK.date.day)), '9th-day Kshaur date must be excluded');

  // Trilingual I18N parity for all new Muhurta horizon keys
  const newKeys = [
    'muhurtaHorizonLabel', 'horizon7', 'horizon30', 'horizon180', 'horizon365',
    'nextAuspiciousLabel', 'nextAfterTodayLabel', 'timesWord', 'timeSingleWord', 'yearShortWord',
    'showDatesBtn', 'hideDatesBtn', 'showAllRemainingBtn', 'noneInRange', 'noneInYear',
    'tapToViewPanchang', 'muhurtaSummaryHint', 'muhurtaShortKshaur', 'muhurtaShortVidyarambh',
    'muhurtaShortVivah', 'muhurtaShortGrihapravesh', 'muhurtaShortYatra', 'muhurtaShortKraya',
    'kshaurNextHorizonTitle'
  ];
  for (const lg of ['hi', 'en', 'sa']) {
    for (const k of newKeys) {
      assert.ok(SP.Data.I18N[lg][k] && SP.Data.I18N[lg][k].length > 0, `Missing I18N.${lg}.${k}`);
    }
  }
  // Fast-scanner parity check vs full computePanchang + evaluateMuhurtas (every 15th day across full year = 25 dates)
  for (let d = 0; d < 365; d += 15) {
    const dt = new Date(Date.UTC(2026, 11, 31 + d));
    const pFull = SP.Astronomy.computePanchang(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), LAT, LON, TZ);
    const evFull = SP.Astronomy.evaluateMuhurtas(pFull, {});
    const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
    for (const cat of expectedCats) {
      const expectedOk = cat === 'kshaur' ? evFull.kshaur.detail.dayAllowed : evFull[cat].status === 'good';
      const fastOk = h365.categories[cat].dates.some((x) => x.dateIso === iso);
      assert.equal(fastOk, expectedOk, `Fast vs full mismatch for ${cat} on ${iso}`);
    }
  }

  console.log(`   Horizon scan timing: cold=${coldMs}ms, 3 cached toggles=${warmMs}ms`);
  console.log('   Vrindavan 2026-12-31 counts:', JSON.stringify(summary));
});

test('v7.7.0 — Grahan 2025–2035 Year/Weekday Formatting, Single Next-Upcoming, India-Visible Companion, Filters, SVG & ICS', () => {
  const G = SP.Grahan;
  assert.ok(G && Array.isArray(G.ECLIPSES_2025_2035) && G.ECLIPSES_2025_2035.length >= 20);
  const toAsciiDigits = (s) => String(s).replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)));
  for (const raw of G.ECLIPSES_2025_2035) {
    const ec = G.getAllEclipses(LAT, LON).find((x) => x.id === raw.id);
    assert.ok(ec, `Missing enriched eclipse ${raw.id}`);
    assert.equal(ec.relaxedSutakStartMs, ec.sparshaMs - 3 * 3600000, `Relaxed sutak mismatch for ${ec.id}`);
    for (const lg of ['en', 'hi', 'sa']) {
      const p = G.formatEclipseDateParts(ec.maxMs, TZ, false, lg);
      const yrAscii = toAsciiDigits(p.yearStr);
      assert.match(yrAscii, /^20(2[5-9]|3[0-5])$/, `Invalid yearStr ${p.yearStr} for ${ec.id} (${lg})`);
      assert.ok(p.headerDate.includes(p.yearStr), `headerDate missing year for ${ec.id} (${lg}): ${p.headerDate}`);
      assert.ok(p.fullDateTime.includes(p.yearStr), `fullDateTime missing year for ${ec.id} (${lg}): ${p.fullDateTime}`);
      assert.ok(p.weekdayStr && p.weekdayStr.length >= 2, `Missing weekdayStr for ${ec.id} (${lg})`);
    }
    const svg = G.getEclipseSVG(ec.kind, ec.type, 24);
    assert.ok(svg.includes('<svg') && !/[\u{1F300}-\u{1FAFF}]/u.test(svg), `Bad SVG for ${ec.id}`);
  }

  const refJan2027 = Date.parse('2027-01-01T00:00:00Z');
  const sum = G.getGrahanSummary(refJan2027, LAT, LON);
  assert.equal(sum.nextEclipse.id, 'se-2027-02-06', 'Next global eclipse from 2027-01-01 must be 2027-02-06');
  assert.equal(sum.nextEclipse.sutakApplies, false, '2027-02-06 annular solar eclipse is not locally visible in Vrindavan');
  assert.equal(sum.nextLocalVisible.id, 'se-2027-08-02', 'Next India-visible eclipse from 2027-01-01 must be 2027-08-02');
  assert.equal(sum.nextLocalVisible.sutakApplies, true);

  const cd = G.getEclipseCountdown(sum.nextEclipse, refJan2027, 'en');
  assert.equal(cd.status, 'upcoming');
  assert.ok(cd.days >= 35 && cd.days <= 37, `Unexpected countdown days: ${cd.days}`);

  const upcoming = G.filterEclipses(sum.all, 'upcoming', refJan2027);
  const visible = G.filterEclipses(sum.all, 'visible', refJan2027);
  const solar = G.filterEclipses(sum.all, 'solar', refJan2027);
  const lunar = G.filterEclipses(sum.all, 'lunar', refJan2027);
  const past = G.filterEclipses(sum.all, 'past', refJan2027);
  assert.ok(upcoming.length > 0 && visible.length > 0 && solar.length > 0 && lunar.length > 0 && past.length > 0);
  assert.ok(solar.every((e) => e.kind === 'solar'));
  assert.ok(lunar.every((e) => e.kind === 'lunar'));
  assert.ok(visible.every((e) => e.sutakApplies));
  assert.ok(past.every((e) => e.mokshaMs < refJan2027 - 6 * 3600000));

  const ics = G.buildGrahanICS(sum.nextLocalVisible, 'en', 'Vrindavan');
  assert.ok(ics.includes('BEGIN:VCALENDAR') && ics.includes('BEGIN:VEVENT') && ics.includes('BEGIN:VALARM'));
  assert.ok(ics.includes('DTSTART:20270802'));
});

test('v7.7.0 — Unified DailyObservances Parity, Tomorrow Alert & Live Muhurat Pill', () => {
  const DO = SP.DailyObservances;
  assert.ok(DO && typeof DO.resolveDailyObservances === 'function');
  const city = { lat: LAT, lon: LON, tz: TZ, name: { hi: 'वृन्दावन', en: 'Vrindavan', sa: 'वृन्दावनम्' } };

  const obsEk = DO.resolveDailyObservances(2027, 0, 3, city);
  assert.ok(obsEk.observances.some((e) => /saphala|सफला/i.test(`${e.id} ${e.title.en} ${e.title.hi}`)), 'Expected Saphala Ekadashi on 2027-01-03');

  const obsEve = DO.resolveDailyObservances(2027, 0, 2, city);
  assert.ok(obsEve.tomorrowPreview && obsEve.tomorrowPreview.events.some((e) => /ekadashi/i.test(e.id)), 'Expected Tomorrow Ekadashi preview on 2027-01-02');

  const obsShiv = DO.resolveDailyObservances(2027, 2, 6, city);
  assert.ok(obsShiv.observances.some((e) => /mahashivaratri/i.test(e.id)), 'Expected Mahashivaratri on 2027-03-06');

  const obsJanma = DO.resolveDailyObservances(2027, 7, 24, city);
  assert.ok(obsJanma.observances.some((e) => /janmashtami/i.test(e.id)), 'Expected Janmashtami on 2027-08-24');

  const obsRadha = DO.resolveDailyObservances(2027, 8, 7, city);
  assert.ok(obsRadha.observances.some((e) => /radhashtami/i.test(e.id)), 'Expected Radhashtami on 2027-09-07');

  const obsEc = DO.resolveDailyObservances(2027, 7, 2, city);
  assert.ok(obsEc.observances.some((e) => /grahan/i.test(e.id) || e.eclipse), 'Expected Solar Eclipse on 2027-08-02');
  assert.ok(obsEc.grahanToday.length === 1 && obsEc.grahanToday[0].id === 'se-2027-08-02');

  // Empty/quiet day still provides nextUpcomingVrat if empty
  const p = SP.Astronomy.computePanchang(2027, 0, 3, LAT, LON, TZ);
  const midAbhijit = p.abhijit.startMs + 60000;
  const live = DO.getLiveMuhuratStatus(midAbhijit, p, 'hi');
  assert.ok(live && live.text.includes('अभी:') && live.minsLeft >= 1, 'Expected live Muhurat status text');
  assert.ok(live.activeHora && live.activeHora.hi, 'Expected active Hora in live Muhurat status');
  if (!p.abhijit.isWednesday) {
    assert.ok(live.alerts.some((a) => a.id === 'abhijit'), 'Expected Abhijit alert when inside Abhijit window');
  }
  const midRahu = p.rahuKaal.startMs + 60000;
  const liveRahu = DO.getLiveMuhuratStatus(midRahu, p, 'en');
  assert.ok(liveRahu.alerts.some((a) => a.id === 'rahu') && liveRahu.tone === 'bad', 'Expected Rahu Kaal bad alert');
});

test('v7.7.0 — Share Card Text Payload, Square/Status Canvas Geometry & Clean-Room Hygiene', () => {
  const DO = SP.DailyObservances;
  const city = { lat: LAT, lon: LON, tz: TZ, name: { hi: 'वृन्दावन', en: 'Vrindavan', sa: 'वृन्दावनम्' } };
  const p = SP.Astronomy.computePanchang(2027, 7, 2, LAT, LON, TZ);
  const obs = DO.resolveDailyObservances(2027, 7, 2, city, { includeTomorrow: false });
  for (const lg of ['hi', 'en', 'sa']) {
    const txt = DO.buildShareTextPayload(p, obs, { lang: lg, city, use24h: false, convention: 'purnimanta' });
    assert.ok(txt.includes('Shriradhakrishnasharnam Informatics'), `Missing org footer in ${lg}`);
    assert.ok(txt.includes(lg === 'en' ? '2027' : '२०२७'), `Missing year in share payload (${lg})`);
    assert.ok(/eclipse|ग्रहण/i.test(txt), `Missing eclipse observance in share payload (${lg})`);
  }

  // Verify SPDX headers, zero pictorial emojis, zero legacy तिजोरी, and SW cache bump
  const checkFiles = ['js/grahan.js', 'js/daily-observances.js', 'js/panchang-upgrades-ui.js', 'js/sharecard.js', 'js/hub-ui.js', 'js/app.js', 'sw.js'];
  for (const f of checkFiles) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(src.includes('SPDX-License-Identifier: AGPL-3.0-or-later'), `Missing SPDX header in ${f}`);
    assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(src), `Pictorial emoji found in ${f}`);
    assert.ok(!src.includes('तिजोरी'), `Legacy तिजोरी found in ${f}`);
  }
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes('v7.8.0-c20261231'), 'SW cache version not bumped to v7.8.0');
  assert.ok(swSrc.includes('./js/daily-observances.js'), 'SW APP_SHELL missing daily-observances.js');
  assert.ok(swSrc.includes('./js/namakaran.js'), 'SW APP_SHELL missing namakaran.js');
  assert.ok(swSrc.includes('./data/namakaran-sahasranama-names.json'), 'SW APP_SHELL missing namakaran-sahasranama-names.json');
});

test('v7.8.0 — Namakaran Sanskar Lagna/Rashi/Nakshatra/Pada & 108/108 4-Sahasranama Coverage', () => {
  const NK = SP.Namakaran;
  assert.ok(NK && NK.NAKSHATRA_108_PADAS.length === 27);
  const db = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/namakaran-sahasranama-names.json'), 'utf8'));
  assert.ok(db.totalNames >= 2000, `Expected >=2000 purified Sahasranama names, got ${db.totalNames}`);
  const allowedSources = new Set(['sahasranama', 'radhika_sahasranama', 'krishna_sahasranama', 'vasudeva_krishna_sahasranama']);
  for (const n of db.names) {
    assert.ok(allowedSources.has(n.src), `Unauthorized source ${n.src} for ${n.n}`);
    assert.ok(n.v >= 1, `Invalid verse number for ${n.n}`);
  }

  // Test multiple birth dates / times / cities
  const cases = [
    { y: 2027, m: 0, d: 1, h: 6, min: 15, city: { lat: 27.4924, lon: 77.6737, tz: 5.5, name: { en: 'Vrindavan', hi: 'वृन्दावन', sa: 'वृन्दावनम्' } } },
    { y: 1995, m: 7, d: 15, h: 6, min: 30, city: { lat: 25.3176, lon: 82.9739, tz: 5.5, name: { en: 'Varanasi', hi: 'वाराणसी', sa: 'वाराणसी' } } },
    { y: 2020, m: 4, d: 10, h: 14, min: 45, city: { lat: 28.6139, lon: 77.2090, tz: 5.5, name: { en: 'New Delhi', hi: 'नई दिल्ली', sa: 'नवदेहली' } } },
    { y: 2026, m: 11, d: 31, h: 18, min: 0, city: { lat: 51.5074, lon: -0.1278, tz: 0, name: { en: 'London', hi: 'लन्दन', sa: 'लन्दनम्' } } }
  ];
  for (const tc of cases) {
    const res = NK.computeNamakaran(tc.y, tc.m, tc.d, tc.h, tc.min, tc.city);
    assert.ok(res.lagnaRashiIdx >= 0 && res.lagnaRashiIdx <= 11);
    assert.ok(res.moonRashiIdx >= 0 && res.moonRashiIdx <= 11);
    assert.ok(res.nakshatraIdx >= 0 && res.nakshatraIdx <= 26);
    assert.ok(res.pada >= 1 && res.pada <= 4);
    assert.equal(res.primaryAkshara, NK.NAKSHATRA_108_PADAS[res.nakshatraIdx][res.pada - 1]);
    assert.equal(res.otherPadas.length, 3);
    assert.ok(res.rashiAksharas.length >= 1);
    const txt = NK.buildNamakaranSummaryText(res, tc.city, [db.names[0]], res.primaryAkshara, 'hi');
    assert.ok(txt.includes('Shriradhakrishnasharnam Informatics') && txt.includes(res.primaryAkshara));
  }

  // Verify ALL 108/108 Padas yield non-empty auspicious Sahasranama names for All, Boy, and Girl
  let totalPadasChecked = 0;
  for (let ni = 0; ni < 27; ni++) {
    for (let pi = 0; pi < 4; pi++) {
      const ax = NK.NAKSHATRA_108_PADAS[ni][pi];
      totalPadasChecked++;
      for (const gf of ['all', 'boy', 'girl']) {
        const sug = NK.suggestNames(db, ax, gf, 12);
        assert.ok(sug.total > 0, `Empty suggestions for Pada ${ax} (nak ${ni}, pada ${pi + 1}, gender=${gf})`);
      }
    }
  }
  assert.equal(totalPadasChecked, 108);
  console.log(`   Namakaran index: ${db.totalNames} names across 4 Sahasranamas, 108/108 Padas covered (exact=${db.coverageStats.exactSyllablePadas}, sameBase=${db.coverageStats.sameBaseConsonantPadas}, phonetic=${db.coverageStats.phoneticGroupPadas})`);
});

test('v7.8.0 — Kshaur Karma Exclusive to Muhurta (ZERO Panchangam Remnants), Live Night/Sandhya Check & Log CRUD', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const dashStart = html.indexOf('id="panel-dashboard"');
  const dashEnd = html.indexOf('</section>', dashStart);
  const dashHtml = html.slice(dashStart, dashEnd);
  assert.ok(dashStart > 0 && dashEnd > dashStart, 'panel-dashboard not found');
  assert.ok(!/kshaur/i.test(dashHtml), 'panel-dashboard MUST contain ZERO Kshaur Karma elements or references!');

  const muhStart = html.indexOf('id="panel-muhurta"');
  const muhEnd = html.indexOf('id="panel-sankalpa"');
  const muhHtml = html.slice(muhStart, muhEnd);
  assert.ok(muhHtml.includes('id="kshaurMuhurtaSection"') && muhHtml.includes('id="kshaurMuhurtaCard"'), 'panel-muhurta missing kshaurMuhurtaSection/Card');
  assert.ok(muhHtml.includes('id="namakaranMuhurtaSection"') && muhHtml.includes('id="namakaranPanelHost"'), 'panel-muhurta missing namakaranMuhurtaSection/Host');

  const upgSrc = fs.readFileSync(path.join(ROOT, 'js/panchang-upgrades-ui.js'), 'utf8');
  const dashFn = upgSrc.slice(upgSrc.indexOf('function renderAllDashboardUpgrades'), upgSrc.indexOf('function renderAllMuhurtaUpgrades'));
  const muhFn = upgSrc.slice(upgSrc.indexOf('function renderAllMuhurtaUpgrades'), upgSrc.indexOf('global.SP = global.SP || {}'));
  assert.ok(!dashFn.includes('renderKshaurCard'), 'renderAllDashboardUpgrades must NOT call renderKshaurCard');
  assert.ok(muhFn.includes('renderKshaurCard'), 'renderAllMuhurtaUpgrades MUST call renderKshaurCard');
  assert.ok(!upgSrc.includes('▲ ') && !upgSrc.includes('◐'), 'Legacy ASCII triangles/circles must not appear in renderKshaurCard');

  // Verify live Nighttime, Sandhya, and pure Daytime warnings
  const p = SP.Astronomy.computePanchang(2027, 0, 8, LAT, LON, TZ); // Friday
  const nightEv = SP.Astronomy.evaluateKshaurKarma(p, { nowMs: p.sunsetMs + 3600000 });
  assert.equal(nightEv.isNight, true);
  assert.ok(nightEv.timeWarnings.some((w) => w.code === 'kshaurNightAvoid'));
  const sandhyaEv = SP.Astronomy.evaluateKshaurKarma(p, { nowMs: p.sunriseMs + 5 * 60000 });
  assert.equal(sandhyaEv.isSandhya, true);
  assert.ok(sandhyaEv.timeWarnings.some((w) => w.code === 'kshaurSandhyaAvoid'));
  const noonEv = SP.Astronomy.evaluateKshaurKarma(p, { nowMs: p.solarNoonMs });
  assert.equal(noonEv.isNight, false);
  assert.equal(noonEv.isSandhya, false);

  // Verify Matri-Pitra client-side guard inside sadhana-db.js & Kshaur history localStorage persistence
  const dbSrc = fs.readFileSync(path.join(ROOT, 'js/sadhana-db.js'), 'utf8');
  assert.ok(dbSrc.includes('MATRI_PITRA_RESTRICTED_TERMS') && dbSrc.includes('addKshaurLogDate') && dbSrc.includes('clearKshaurLogs'));
});

// Async ShareCard Canvas 2D check (awaits loadOrgLogo promise before footer assertions)
{
  const drawn = [];
  const mockCtx = {
    save() {}, restore() {}, translate() {}, rotate() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, quadraticCurveTo() {}, arc() {}, stroke() {}, fill() {}, fillRect() {},
    drawImage() {},
    measureText(s) { return { width: String(s || '').length * 10 }; },
    createLinearGradient() { return { addColorStop() {} }; },
    fillText(s) { drawn.push(String(s)); },
    set fillStyle(_) {}, set strokeStyle(_) {}, set lineWidth(_) {}, set globalAlpha(_) {},
    set lineCap(_) {}, set font(_) {}, set textAlign(_) {}, set textBaseline(_) {}
  };
  const scCtx = {
    ...ctx, document: {}, Image: class { set src(_) { if (this.onerror) this.onerror(); } }
  };
  scCtx.window = scCtx; scCtx.globalThis = scCtx;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/sharecard.js'), 'utf8'), scCtx);
  const city = { lat: LAT, lon: LON, tz: TZ, name: { hi: 'वृन्दावन', en: 'Vrindavan', sa: 'वृन्दावनम्' } };
  const p = SP.Astronomy.computePanchang(2027, 7, 2, LAT, LON, TZ);
  const obs = SP.DailyObservances.resolveDailyObservances(2027, 7, 2, city, { includeTomorrow: false });
  const canvasSq = { width: 0, height: 0, getContext: () => mockCtx };
  await scCtx.SP.ShareCard.renderCard(canvasSq, p, { lang: 'hi', theme: 'parchment', format: 'square', city, observances: obs });
  assert.equal(canvasSq.width, 1080); assert.equal(canvasSq.height, 1080);
  const canvasSt = { width: 0, height: 0, getContext: () => mockCtx };
  await scCtx.SP.ShareCard.renderCard(canvasSt, p, { lang: 'en', theme: 'night', format: 'status', city, observances: obs });
  assert.equal(canvasSt.width, 1080); assert.equal(canvasSt.height, 1920);
  assert.ok(drawn.some((s) => s.includes('Shriradhakrishnasharnam Informatics')), 'ShareCard missing org footer');
  assert.ok(drawn.some((s) => /ग्रहण|Eclipse/i.test(s)), 'ShareCard missing Vrat/Grahan banner');
  passed++;
  console.log('✓ v7.7.0 — ShareCard Square (1080x1080) & Status (1080x1920) Canvas Render, Vrat Banner & Org Footer');
}

console.log(`\nALL ${passed} TESTS PASSED!`);
