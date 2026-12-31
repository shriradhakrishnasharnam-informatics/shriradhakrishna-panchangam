/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Offline Surya Grahan & Chandra Grahan Ephemeris (2025–2035)
 * Source: NASA Goddard Space Flight Center Eclipse Catalog (Fred Espenak)
 * TD converted to UTC (approx -72s); Sutak: 12h prior (Solar) / 9h prior (Lunar).
 * 100% offline — zero external API calls.
 */
(function (global) {
  'use strict';

  // indiaVis: 'yes' (visible across/major parts of India), 'partial_edge' (fringe/limited), 'penumbral' (Upachhaya only — Sutak generally not observed), 'no' (not visible in India)
  // halfMin: approximate half-duration of partial/total eclipse window in minutes (Sparsha to Madhya / Madhya to Moksha)
  const ECLIPSES_2025_2035 = [
    // 2025
    { id: 'le-2025-03-14', kind: 'lunar', type: 'total', maxUtc: '2025-03-14T06:58:44Z', halfMin: 109, mag: 1.178, saros: 123, indiaVis: 'no', regionKey: 'americasEuropeAfrica' },
    { id: 'se-2025-03-29', kind: 'solar', type: 'partial', maxUtc: '2025-03-29T10:47:24Z', halfMin: 115, mag: 0.938, saros: 149, indiaVis: 'no', regionKey: 'europeAfricaNW' },
    { id: 'le-2025-09-07', kind: 'lunar', type: 'total', maxUtc: '2025-09-07T18:11:46Z', halfMin: 105, mag: 1.362, saros: 128, indiaVis: 'yes', regionKey: 'indiaAsiaEuropeAfrica' },
    { id: 'se-2025-09-21', kind: 'solar', type: 'partial', maxUtc: '2025-09-21T19:41:52Z', halfMin: 125, mag: 0.855, saros: 154, indiaVis: 'no', regionKey: 'southPacificNZ' },
    // 2026
    { id: 'se-2026-02-17', kind: 'solar', type: 'annular', maxUtc: '2026-02-17T12:11:53Z', halfMin: 135, mag: 0.963, saros: 121, indiaVis: 'no', regionKey: 'antarcticaSAfrica' },
    { id: 'le-2026-03-03', kind: 'lunar', type: 'total', maxUtc: '2026-03-03T11:33:40Z', halfMin: 104, mag: 1.151, saros: 133, indiaVis: 'yes', regionKey: 'indiaEastAsiaAmericas' },
    { id: 'se-2026-08-12', kind: 'solar', type: 'total', maxUtc: '2026-08-12T17:45:53Z', halfMin: 130, mag: 1.039, saros: 126, indiaVis: 'no', regionKey: 'europeGreenlandAtlantic' },
    { id: 'le-2026-08-28', kind: 'lunar', type: 'partial', maxUtc: '2026-08-28T04:12:52Z', halfMin: 99, mag: 0.930, saros: 138, indiaVis: 'no', regionKey: 'americasEuropeAfrica' },
    // 2027
    { id: 'se-2027-02-06', kind: 'solar', type: 'annular', maxUtc: '2027-02-06T15:59:35Z', halfMin: 145, mag: 0.928, saros: 131, indiaVis: 'no', regionKey: 'sAmericaWAfrica' },
    { id: 'le-2027-02-20', kind: 'lunar', type: 'penumbral', maxUtc: '2027-02-20T23:12:54Z', halfMin: 121, mag: -0.057, saros: 143, indiaVis: 'penumbral', regionKey: 'indiaAsiaEuropeAfrica' },
    { id: 'le-2027-07-18', kind: 'lunar', type: 'penumbral', maxUtc: '2027-07-18T16:02:57Z', halfMin: 6, mag: -1.068, saros: 110, indiaVis: 'penumbral', regionKey: 'indiaAsiaAustralia' },
    { id: 'se-2027-08-02', kind: 'solar', type: 'total', maxUtc: '2027-08-02T10:06:37Z', halfMin: 145, mag: 1.079, saros: 136, indiaVis: 'yes', regionKey: 'indiaPartialMidEastAfrica' },
    { id: 'le-2027-08-17', kind: 'lunar', type: 'penumbral', maxUtc: '2027-08-17T07:13:47Z', halfMin: 110, mag: -0.525, saros: 148, indiaVis: 'no', regionKey: 'pacificAmericas' },
    // 2028
    { id: 'le-2028-01-12', kind: 'lunar', type: 'partial', maxUtc: '2028-01-12T04:13:01Z', halfMin: 28, mag: 0.066, saros: 115, indiaVis: 'no', regionKey: 'americasEuropeAfrica' },
    { id: 'se-2028-01-26', kind: 'solar', type: 'annular', maxUtc: '2028-01-26T15:07:46Z', halfMin: 150, mag: 0.921, saros: 141, indiaVis: 'no', regionKey: 'americasWEurope' },
    { id: 'le-2028-07-06', kind: 'lunar', type: 'partial', maxUtc: '2028-07-06T18:19:45Z', halfMin: 71, mag: 0.389, saros: 120, indiaVis: 'yes', regionKey: 'indiaAsiaEuropeAfrica' },
    { id: 'se-2028-07-22', kind: 'solar', type: 'total', maxUtc: '2028-07-22T02:55:27Z', halfMin: 135, mag: 1.056, saros: 146, indiaVis: 'partial_edge', regionKey: 'seAsiaAustraliaIndiaEdge' },
    { id: 'le-2028-12-31', kind: 'lunar', type: 'total', maxUtc: '2028-12-31T16:52:03Z', halfMin: 105, mag: 1.246, saros: 125, indiaVis: 'yes', regionKey: 'indiaAsiaEuropeAfrica' },
    // 2029
    { id: 'se-2029-01-14', kind: 'solar', type: 'partial', maxUtc: '2029-01-14T17:12:35Z', halfMin: 115, mag: 0.871, saros: 151, indiaVis: 'no', regionKey: 'northAmerica' },
    { id: 'se-2029-06-12', kind: 'solar', type: 'partial', maxUtc: '2029-06-12T04:05:01Z', halfMin: 95, mag: 0.458, saros: 118, indiaVis: 'no', regionKey: 'arcticScandinavia' },
    { id: 'le-2029-06-26', kind: 'lunar', type: 'total', maxUtc: '2029-06-26T03:22:10Z', halfMin: 110, mag: 1.844, saros: 130, indiaVis: 'no', regionKey: 'americasEuropeAfrica' },
    { id: 'se-2029-07-11', kind: 'solar', type: 'partial', maxUtc: '2029-07-11T15:36:06Z', halfMin: 75, mag: 0.230, saros: 156, indiaVis: 'no', regionKey: 'southAmerica' },
    { id: 'se-2029-12-05', kind: 'solar', type: 'partial', maxUtc: '2029-12-05T15:02:45Z', halfMin: 110, mag: 0.891, saros: 123, indiaVis: 'no', regionKey: 'antarcticaSAmerica' },
    { id: 'le-2029-12-20', kind: 'lunar', type: 'total', maxUtc: '2029-12-20T22:42:00Z', halfMin: 107, mag: 1.117, saros: 135, indiaVis: 'yes', regionKey: 'indiaAsiaEuropeAmericas' },
    // 2030
    { id: 'se-2030-06-01', kind: 'solar', type: 'annular', maxUtc: '2030-06-01T06:28:01Z', halfMin: 140, mag: 0.944, saros: 128, indiaVis: 'yes', regionKey: 'indiaPartialEuropeAsia' },
    { id: 'le-2030-06-15', kind: 'lunar', type: 'partial', maxUtc: '2030-06-15T18:33:22Z', halfMin: 72, mag: 0.502, saros: 140, indiaVis: 'yes', regionKey: 'indiaAsiaEuropeAfrica' },
    { id: 'se-2030-11-25', kind: 'solar', type: 'total', maxUtc: '2030-11-25T06:50:25Z', halfMin: 140, mag: 1.047, saros: 133, indiaVis: 'no', regionKey: 'sAfricaAustraliaIndianOc' },
    { id: 'le-2030-12-09', kind: 'lunar', type: 'penumbral', maxUtc: '2030-12-09T22:27:39Z', halfMin: 120, mag: -0.163, saros: 145, indiaVis: 'penumbral', regionKey: 'indiaAsiaEuropeAmericas' },
    // 2031
    { id: 'le-2031-05-07', kind: 'lunar', type: 'penumbral', maxUtc: '2031-05-07T03:50:50Z', halfMin: 100, mag: -0.090, saros: 112, indiaVis: 'no', regionKey: 'americasEuropeAfrica' },
    { id: 'se-2031-05-21', kind: 'solar', type: 'annular', maxUtc: '2031-05-21T07:14:52Z', halfMin: 145, mag: 0.959, saros: 138, indiaVis: 'yes', regionKey: 'indiaAnnularSouthAfrica' },
    { id: 'le-2031-06-05', kind: 'lunar', type: 'penumbral', maxUtc: '2031-06-05T11:44:05Z', halfMin: 80, mag: -0.820, saros: 150, indiaVis: 'no', regionKey: 'australiaPacificSEAsia' },
    { id: 'le-2031-10-30', kind: 'lunar', type: 'penumbral', maxUtc: '2031-10-30T07:45:33Z', halfMin: 95, mag: -0.320, saros: 117, indiaVis: 'no', regionKey: 'americas' },
    { id: 'se-2031-11-14', kind: 'solar', type: 'hybrid', maxUtc: '2031-11-14T21:06:18Z', halfMin: 140, mag: 1.011, saros: 143, indiaVis: 'no', regionKey: 'pacificAmericas' },
    // 2032
    { id: 'le-2032-04-25', kind: 'lunar', type: 'total', maxUtc: '2032-04-25T15:13:39Z', halfMin: 106, mag: 1.191, saros: 122, indiaVis: 'yes', regionKey: 'indiaAsiaAustralia' },
    { id: 'se-2032-05-09', kind: 'solar', type: 'annular', maxUtc: '2032-05-09T13:25:30Z', halfMin: 130, mag: 0.996, saros: 148, indiaVis: 'no', regionKey: 'sAtlanticSAfrica' },
    { id: 'le-2032-10-18', kind: 'lunar', type: 'total', maxUtc: '2032-10-18T19:02:28Z', halfMin: 98, mag: 1.103, saros: 127, indiaVis: 'yes', regionKey: 'indiaAsiaEuropeAfrica' },
    { id: 'se-2032-11-03', kind: 'solar', type: 'partial', maxUtc: '2032-11-03T05:33:00Z', halfMin: 120, mag: 0.855, saros: 153, indiaVis: 'yes', regionKey: 'indiaAsia' },
    // 2033
    { id: 'se-2033-03-30', kind: 'solar', type: 'total', maxUtc: '2033-03-30T18:01:23Z', halfMin: 130, mag: 1.046, saros: 120, indiaVis: 'no', regionKey: 'northAmerica' },
    { id: 'le-2033-04-14', kind: 'lunar', type: 'total', maxUtc: '2033-04-14T19:12:39Z', halfMin: 108, mag: 1.094, saros: 132, indiaVis: 'yes', regionKey: 'indiaAsiaEuropeAfrica' },
    { id: 'se-2033-09-23', kind: 'solar', type: 'partial', maxUtc: '2033-09-23T13:53:19Z', halfMin: 105, mag: 0.689, saros: 125, indiaVis: 'no', regionKey: 'antarcticaSAmerica' },
    { id: 'le-2033-10-08', kind: 'lunar', type: 'total', maxUtc: '2033-10-08T10:55:11Z', halfMin: 101, mag: 1.350, saros: 137, indiaVis: 'yes', regionKey: 'indiaEastAsiaPacific' },
    // 2034
    { id: 'se-2034-03-20', kind: 'solar', type: 'total', maxUtc: '2034-03-20T10:17:33Z', halfMin: 145, mag: 1.046, saros: 130, indiaVis: 'yes', regionKey: 'indiaPartialTotalNW' },
    { id: 'le-2034-04-03', kind: 'lunar', type: 'penumbral', maxUtc: '2034-04-03T19:05:47Z', halfMin: 115, mag: -0.227, saros: 142, indiaVis: 'penumbral', regionKey: 'indiaAsiaEuropeAfrica' },
    { id: 'se-2034-09-12', kind: 'solar', type: 'annular', maxUtc: '2034-09-12T16:18:15Z', halfMin: 140, mag: 0.974, saros: 135, indiaVis: 'no', regionKey: 'americas' },
    { id: 'le-2034-09-28', kind: 'lunar', type: 'partial', maxUtc: '2034-09-28T02:46:25Z', halfMin: 14, mag: 0.014, saros: 147, indiaVis: 'no', regionKey: 'americasEuropeAfrica' },
    // 2035
    { id: 'le-2035-02-22', kind: 'lunar', type: 'penumbral', maxUtc: '2035-02-22T09:05:00Z', halfMin: 95, mag: -0.053, saros: 114, indiaVis: 'no', regionKey: 'eAsiaPacificAmericas' },
    { id: 'se-2035-03-09', kind: 'solar', type: 'annular', maxUtc: '2035-03-09T23:04:41Z', halfMin: 140, mag: 0.992, saros: 140, indiaVis: 'no', regionKey: 'australiaNZPacific' },
    { id: 'le-2035-08-19', kind: 'lunar', type: 'partial', maxUtc: '2035-08-19T01:11:03Z', halfMin: 39, mag: 0.104, saros: 119, indiaVis: 'no', regionKey: 'americasEuropeAfrica' },
    { id: 'se-2035-09-02', kind: 'solar', type: 'total', maxUtc: '2035-09-02T01:55:34Z', halfMin: 140, mag: 1.032, saros: 145, indiaVis: 'yes', regionKey: 'indiaPartialEastAsia' }
  ];

  // Determine whether coordinates fall inside the Indian subcontinent box (6°N–37.5°N, 68°E–97.5°E)
  function isInIndiaBox(lat, lon) {
    return lat >= 6 && lat <= 37.5 && lon >= 68 && lon <= 97.5;
  }

  function enrichEclipse(item, lat, lon) {
    const maxMs = Date.parse(item.maxUtc);
    const halfMs = item.halfMin * 60000;
    const sparshaMs = maxMs - halfMs;
    const mokshaMs = maxMs + halfMs;
    // Traditional Sutak Kala: 12 hours prior for Surya Grahan, 9 hours prior for Chandra Grahan
    // Relaxed Sutak (Children, Elderly & Ill): 1 Prahara (~3 hours) prior to Sparsha
    const sutakLeadHrs = item.kind === 'solar' ? 12 : 9;
    const sutakStartMs = sparshaMs - sutakLeadHrs * 3600000;
    const relaxedSutakStartMs = sparshaMs - 3 * 3600000;
    const sutakEndMs = mokshaMs;
    const year = Number(String(item.maxUtc || '').slice(0, 4)) || new Date(maxMs).getUTCFullYear();

    const inIndia = isInIndiaBox(lat, lon);
    // Visibility status relative to user's coordinates
    let localVis = 'unknown';
    let sutakApplies = false;
    if (inIndia) {
      if (item.indiaVis === 'yes') {
        localVis = 'visible';
        sutakApplies = true;
      } else if (item.indiaVis === 'partial_edge') {
        localVis = 'partial_edge';
        sutakApplies = true;
      } else if (item.indiaVis === 'penumbral') {
        localVis = 'penumbral';
        sutakApplies = false; // Upachhaya Grahan — traditionally no Sutak
      } else {
        localVis = 'not_visible';
        sutakApplies = false;
      }
    } else {
      // Outside India: indicate global visibility note honestly
      localVis = item.type === 'penumbral' ? 'penumbral_global' : 'check_local';
      sutakApplies = false;
    }

    return {
      ...item,
      year,
      maxMs,
      sparshaMs,
      mokshaMs,
      sutakLeadHrs,
      sutakStartMs,
      relaxedSutakStartMs,
      sutakEndMs,
      inIndia,
      localVis,
      sutakApplies
    };
  }

  function getAllEclipses(lat, lon) {
    return ECLIPSES_2025_2035.map((e) => enrichEclipse(e, lat, lon));
  }

  function getUpcomingEclipses(refMs, lat, lon, limit) {
    const all = getAllEclipses(lat, lon);
    const future = all.filter((e) => e.mokshaMs >= refMs - 6 * 3600000);
    return typeof limit === 'number' ? future.slice(0, limit) : future;
  }

  function getRecentOrActiveEclipse(refMs, lat, lon, daysAhead) {
    const windowMs = (daysAhead || 7) * 86400000;
    const all = getAllEclipses(lat, lon);
    return all.find((e) => e.mokshaMs >= refMs && e.sparshaMs <= refMs + windowMs) || null;
  }

  function getLocalCivilIso(ms, tzHours) {
    const shifted = new Date(ms + (Number(tzHours) || 0) * 3600000);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const d = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getEclipsesOnDate(dateIso, lat, lon, tzHours) {
    return getAllEclipses(lat, lon).filter((ec) => {
      return getLocalCivilIso(ec.maxMs, tzHours) === dateIso
        || getLocalCivilIso(ec.sparshaMs, tzHours) === dateIso
        || getLocalCivilIso(ec.mokshaMs, tzHours) === dateIso;
    });
  }

  function getGrahanSummary(refMs, lat, lon) {
    const all = getAllEclipses(lat, lon);
    const cutoff = refMs - 6 * 3600000;
    const upcoming = all.filter((e) => e.mokshaMs >= cutoff);
    const past = all.filter((e) => e.mokshaMs < cutoff);
    const nextEclipse = upcoming[0] || null;
    const nextLocalVisible = upcoming.find((e) => e.sutakApplies) || null;
    return { nextEclipse, nextLocalVisible, upcoming, past, all };
  }

  function filterEclipses(all, filterId, refMs) {
    const cutoff = refMs - 6 * 3600000;
    if (filterId === 'visible') return all.filter((e) => e.mokshaMs >= cutoff && e.sutakApplies);
    if (filterId === 'solar') return all.filter((e) => e.kind === 'solar');
    if (filterId === 'lunar') return all.filter((e) => e.kind === 'lunar');
    if (filterId === 'past') return all.filter((e) => e.mokshaMs < cutoff).slice().reverse();
    return all.filter((e) => e.mokshaMs >= cutoff);
  }

  function formatEclipseDateParts(ms, tzHours, use24h, lang) {
    const D = global.SP && global.SP.Data;
    const N = D && D.NAMES;
    const shifted = new Date(ms + (Number(tzHours) || 0) * 3600000);
    const d = shifted.getUTCDate();
    const m = shifted.getUTCMonth();
    const y = shifted.getUTCFullYear();
    const wd = shifted.getUTCDay();
    const toLoc = (v) => (lang === 'en' || !D ? String(v) : D.toDevaNum(v));
    const monthsFull = (N && N.gregMonths && (N.gregMonths[lang] || N.gregMonths.en)) || ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const monthsShort = (N && N.gregMonthsShort && (N.gregMonthsShort[lang] || N.gregMonthsShort.en)) || monthsFull;
    const varas = (N && N.vara && (N.vara[lang] || N.vara.en)) || ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

    const dPad = lang === 'en' ? String(d).padStart(2, '0') : toLoc(d);
    const yStr = toLoc(y);
    const mFull = monthsFull[m];
    const mShort = monthsShort[m];
    const wdStr = varas[wd];

    const timeStr = (global.SP && global.SP.Astronomy && global.SP.Astronomy.formatTimeInTZ)
      ? global.SP.Astronomy.formatTimeInTZ(ms, tzHours, use24h)
      : `${String(shifted.getUTCHours()).padStart(2, '0')}:${String(shifted.getUTCMinutes()).padStart(2, '0')}`;

    const headerDate = lang === 'en'
      ? `${dPad} ${mShort} ${yStr} (${wdStr})`
      : `${dPad} ${mFull} ${yStr} (${wdStr})`;
    const fullDateTime = lang === 'en'
      ? `${dPad} ${mShort} ${yStr}, ${timeStr}`
      : `${dPad} ${mFull} ${yStr}, ${timeStr}`;
    const shortDateYear = lang === 'en' ? `${dPad} ${mShort} ${yStr}` : `${dPad} ${mFull} ${yStr}`;
    return {
      year: y,
      yearStr: yStr,
      month: m,
      day: d,
      weekday: wd,
      weekdayStr: wdStr,
      headerDate,
      shortDateYear,
      timeStr,
      fullDateTime,
      dateIso: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    };
  }

  function getEclipseCountdown(ec, refMs, lang) {
    const D = global.SP && global.SP.Data;
    const toLoc = (v) => (lang === 'en' || !D ? String(v) : D.toDevaNum(v));
    if (ec.mokshaMs < refMs) {
      return {
        status: 'past',
        days: -1,
        label: lang === 'en' ? 'Past' : (lang === 'sa' ? 'विगतम्' : 'पूर्ण (विगत)')
      };
    }
    if (refMs >= ec.sparshaMs && refMs <= ec.mokshaMs) {
      return {
        status: 'active',
        days: 0,
        label: lang === 'en' ? 'Eclipse Active Now' : (lang === 'sa' ? 'ग्रहणं प्रवर्तते' : 'आज ग्रहण सक्रिय')
      };
    }
    const dayStartRef = Math.floor(refMs / 86400000);
    const dayStartEc = Math.floor(ec.sparshaMs / 86400000);
    const days = Math.max(0, Math.round((ec.sparshaMs - refMs) / 86400000) || (dayStartEc - dayStartRef));
    if (days === 0) {
      return {
        status: 'active',
        days: 0,
        label: lang === 'en' ? 'Today' : (lang === 'sa' ? 'अद्य ग्रहणम्' : 'आज ग्रहण')
      };
    }
    if (days === 1) {
      return {
        status: 'upcoming',
        days: 1,
        label: lang === 'en' ? 'Tomorrow' : (lang === 'sa' ? 'श्वः ग्रहणम्' : 'कल ग्रहण')
      };
    }
    const label = lang === 'en'
      ? `In ${days} days`
      : (lang === 'sa' ? `${toLoc(days)} दिनानि शेषाणि` : `${toLoc(days)} दिन शेष`);
    return { status: 'upcoming', days, label };
  }

  function getEclipseSVG(kind, type, size) {
    const s = size || 28;
    if (kind === 'solar') {
      if (type === 'annular') {
        return `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="10.5" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="14" cy="14" r="6.4" fill="currentColor" fill-opacity="0.88"/></svg>`;
      }
      if (type === 'partial') {
        return `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><circle cx="12.5" cy="14" r="9.2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2"/><circle cx="16.5" cy="12.2" r="6.8" fill="currentColor"/></svg>`;
      }
      return `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.4 2.2"/><circle cx="14" cy="14" r="7.4" fill="currentColor" stroke="currentColor" stroke-width="1.4"/></svg>`;
    }
    if (type === 'penumbral') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.5"/><circle cx="14" cy="14" r="7" fill="currentColor" fill-opacity="0.28" stroke="currentColor" stroke-width="1.6"/></svg>`;
    }
    if (type === 'partial') {
      return `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="9.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/><path d="M14 4.5a9.5 9.5 0 0 1 8.8 13.1A8.8 8.8 0 0 0 9.6 5.6 9.5 9.5 0 0 1 14 4.5z" fill="currentColor"/></svg>`;
    }
    return `<svg width="${s}" height="${s}" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="9.5" fill="currentColor" fill-opacity="0.72" stroke="currentColor" stroke-width="2"/><circle cx="14" cy="14" r="6" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.4"/></svg>`;
  }

  function toIcsUtc(ms) {
    return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  }

  function buildGrahanICS(ec, lang, cityName) {
    const isSolar = ec.kind === 'solar';
    const titleBase = isSolar
      ? (lang === 'en' ? 'Solar Eclipse (Surya Grahan)' : (lang === 'sa' ? 'सूर्यग्रहणम्' : 'सूर्य ग्रहण'))
      : (lang === 'en' ? 'Lunar Eclipse (Chandra Grahan)' : (lang === 'sa' ? 'चन्द्रग्रहणम्' : 'चन्द्र ग्रहण'));
    const summary = `${titleBase} (${ec.type}, ${ec.year})`.replace(/[,;\\]/g, ' ');
    const dtStamp = toIcsUtc(Date.now());
    const alarmTrigger = ec.sutakApplies ? (isSolar ? '-PT12H' : '-PT9H') : '-PT1H';
    const desc = ec.sutakApplies
      ? `Sutak begins ${ec.sutakLeadHrs}h prior to Sparsha. Shriradhakrishna Panchangam (${cityName || 'India'})`
      : `Penumbral/Not visible locally — traditionally no Sutak. Shriradhakrishna Panchangam (${cityName || 'India'})`;
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Shriradhakrishnasharnam Informatics//Shriradhakrishna Panchangam//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${ec.id}@shriradhakrishna-panchangam`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${toIcsUtc(ec.sparshaMs)}`,
      `DTEND:${toIcsUtc(ec.mokshaMs)}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc} — https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-panchangam/`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${summary}`,
      `TRIGGER:${alarmTrigger}`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n') + '\r\n';
  }

  function downloadGrahanICS(ec, lang, cityName) {
    const content = buildGrahanICS(ec, lang, cityName);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shriradhakrishna-grahan-${ec.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  global.SP = global.SP || {};
  global.SP.Grahan = {
    ECLIPSES_2025_2035,
    isInIndiaBox,
    getAllEclipses,
    getUpcomingEclipses,
    getRecentOrActiveEclipse,
    getEclipsesOnDate,
    getGrahanSummary,
    filterEclipses,
    formatEclipseDateParts,
    getEclipseCountdown,
    getEclipseSVG,
    buildGrahanICS,
    downloadGrahanICS
  };
})(window);
