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
  'js/astronomy.js',
  'js/festivals.js',
  'js/panchang-deep.js',
  'js/muhurta-deep.js',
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

console.log(`\nALL ${passed} TESTS PASSED!`);
