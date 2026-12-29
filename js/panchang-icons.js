/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 * Founder: B. R. Shriradhakrishnasharnam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — Unified Rounded-Square Vector SVG Icon System (Zero Emojis)
 * Matches the Shriradhakrishna Software Ecosystem portal badge aesthetic.
 */

(function (root) {
  'use strict';

  // Crisp uniform 24x24 monoline vector motifs (stroke=currentColor, fill=none unless small dot/disc)
  const PATHS = {
    calendar:     '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/><rect x="7" y="13" width="4" height="3.5" rx="0.8" fill="currentColor" stroke="none"/>',
    deepPanchang: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    festivals:    '<path d="M12 3.2c1.2 2.1 2.4 3.5 2.4 5.3a2.4 2.4 0 1 1-4.8 0c0-1.8 1.2-3.2 2.4-5.3z" fill="currentColor" stroke="none"/><path d="M4.5 13.5c0 4.1 3.3 6.5 7.5 6.5s7.5-2.4 7.5-6.5H4.5z"/><path d="M8.5 20.5h7"/>',
    muhurta11:    '<path d="M6.5 3h11M6.5 21h11M8 3v3.5l4 4.2 4-4.2V3M8 21v-3.5l4-4.2 4 4.2V21"/><path d="M10.5 18.2h3" stroke-width="2.1"/>',
    kundali:      '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 3.5l17 17M20.5 3.5l-17 17M12 3.5l8.5 8.5L12 20.5 3.5 12z"/>',
    jyotish:      '<circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="4"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(120 12 12)"/>',
    utilities:    '<circle cx="12" cy="12" r="9.2"/><polygon points="15.8 8.2 13.9 13.9 8.2 15.8 10.1 10.1 15.8 8.2" fill="currentColor" stroke="none"/>',
    rashifal:     '<path d="M15.8 16.5A6.8 6.8 0 0 1 8.5 5.2a7.5 7.5 0 1 0 9.8 10 6.8 6.8 0 0 1-2.5 1.3z"/><path d="M17.2 4.8l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor" stroke="none"/>',
    bhakti:       '<path d="M3 6.2c2.8-.9 6-.6 9 1.3 3-1.9 6.2-2.2 9-1.3v12c-2.8-.9-6-.6-9 1.3-3-1.9-6.2-2.2-9-1.3z"/><path d="M12 7.5v12"/>',
    utsav:        '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="5.5" r="2"/><circle cx="17.6" cy="8.8" r="2"/><circle cx="17.6" cy="15.2" r="2"/><circle cx="12" cy="18.5" r="2"/><circle cx="6.4" cy="15.2" r="2"/><circle cx="6.4" cy="8.8" r="2"/>',
    vrat:         '<path d="M12 4.2c2.2 2.9 3.1 6 3.1 8.7A3.1 3.1 0 0 1 12 16a3.1 3.1 0 0 1-3.1-3.1c0-2.7.9-5.8 3.1-8.7z"/><path d="M8.9 14.5C6.2 13.6 4.4 11.4 4.1 8.6c2.8.5 4.9 1.8 6 4"/><path d="M15.1 14.5c2.7-.9 4.5-3.1 4.8-5.9-2.8.5-4.9 1.8-6 4"/><path d="M5.5 17.8c2 .9 4.2 1.3 6.5 1.3s4.5-.4 6.5-1.3"/>',
    myTithi:      '<path d="M6.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v16l-7-4.2L5 21V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M12 8v5M9.5 10.5h5"/>',
    vedicTime:    '<circle cx="12" cy="11.5" r="7.8"/><path d="M12 7.2v4.3l3 1.9M3.5 21h17"/>',
    settings:     '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.42 1.08H21a2 2 0 0 1 0 4h-.09c-.65.06-1.16.48-1.51 1.08z"/>',
    regional13:   '<circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8a14 14 0 0 1 0 18.4M12 2.8a14 14 0 0 0 0 18.4"/>',
    encyclopedia: '<circle cx="12" cy="12" r="9.2"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r="1" fill="currentColor" stroke="none"/>',
    // Companion & UI chrome icons
    sadhana:      '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="4.4" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.6" cy="8.2" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.6" cy="15.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="19.6" r="1.4" fill="currentColor" stroke="none"/><circle cx="5.4" cy="15.8" r="1.4" fill="currentColor" stroke="none"/><circle cx="5.4" cy="8.2" r="1.4" fill="currentColor" stroke="none"/>',
    sankalpa:     '<path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
    shareCard:    '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16.5l-4.5-4.5-5 5-2.5-2.5-4.5 4"/>',
    hubGrid:      '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    pin:          '<path d="M12 21.2s6.8-5.7 6.8-11.2a6.8 6.8 0 0 0-13.6 0c0 5.5 6.8 11.2 6.8 11.2z"/><circle cx="12" cy="10" r="2.4"/>',
    moon:         '<path d="M20.4 13.3A8.2 8.2 0 1 1 10.7 3.6a6.4 6.4 0 0 0 9.7 9.7z"/>',
    sun:          '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/>',
    sunrise:      '<path d="M12 3.5v4.5M9.5 6l2.5-2.5L14.5 6M5.2 14.5a6.8 6.8 0 0 1 13.6 0M2.8 17.5h18.4M6.5 20.5h11"/>',
    sunset:       '<path d="M12 8V3.5M9.5 5.5L12 8l2.5-2.5M5.2 14.5a6.8 6.8 0 0 1 13.6 0M2.8 17.5h18.4M6.5 20.5h11"/>',
    moonrise:     '<path d="M12 3.5v4.5M9.5 6l2.5-2.5L14.5 6M15.2 16.8A4.8 4.8 0 0 1 10 9.6a5.4 5.4 0 1 0 6.8 6.9c-.5.2-1 .3-1.6.3zM3 20.2h18"/>',
    moonset:      '<path d="M12 8V3.5M9.5 5.5L12 8l2.5-2.5M15.2 16.8A4.8 4.8 0 0 1 10 9.6a5.4 5.4 0 1 0 6.8 6.9c-.5.2-1 .3-1.6.3zM3 20.2h18"/>',
    clock:        '<circle cx="12" cy="12" r="9"/><path d="M12 7.2V12l3.4 2"/>',
    check:        '<path d="M5 12.5l4.8 4.8L19.2 7.5"/>',
    warning:      '<path d="M12 3.8l9.2 16.2H2.8L12 3.8z"/><path d="M12 10v4.2M12 17.2h.01"/>',
    save:         '<path d="M5 4h11l3 3v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4z"/><path d="M8.5 4v5h7V4M8 20v-6h8v6"/>',
    print:        '<path d="M6.5 9V3.8h11V9M6 17.5H4.2A1.7 1.7 0 0 1 2.5 15.8v-4.6A2.2 2.2 0 0 1 4.7 9h14.6a2.2 2.2 0 0 1 2.2 2.2v4.6a1.7 1.7 0 0 1-1.7 1.7H18"/><rect x="6.5" y="14.5" width="11" height="6.2"/>',
    download:     '<path d="M12 3.5v12M7.5 11.2L12 15.7l4.5-4.5M4 19.8h16"/>',
    dice:         '<rect x="3.5" y="3.5" width="17" height="17" rx="3.2"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    star:         '<polygon points="12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7 12 2.8"/>',
    shield:       '<path d="M12 2.8l7.5 3.1v6.2c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V5.9L12 2.8z"/>',
    arrowLeft:    '<path d="M15.5 5.5L9 12l6.5 6.5"/>',
    arrowRight:   '<path d="M8.5 5.5L15 12l-6.5 6.5"/>',
    arrowUp:      '<path d="M6.5 14.5L12 9l5.5 5.5"/>',
    arrowDown:    '<path d="M6.5 9.5L12 15l5.5-5.5"/>'
  };

  // Exact badge gradients for all 16 Home Hub modules + sub-modules
  const GRADIENTS = {
    calendar:     ['#C85A17', '#9E3E0B'],
    deepPanchang: ['#D96B14', '#A8440A'],
    festivals:    ['#B83B1E', '#872410'],
    muhurta11:    ['#9E6F16', '#734D0A'],
    kundali:      ['#8E2430', '#63151E'],
    jyotish:      ['#2B4C7E', '#1C3459'],
    utilities:    ['#7A1E46', '#54112E'],
    rashifal:     ['#393685', '#25225C'],
    bhakti:       ['#0F6B5B', '#094A3F'],
    utsav:        ['#9E1F3A', '#6E1226'],
    vrat:         ['#B33D26', '#7F2515'],
    myTithi:      ['#8F5E1A', '#643F0E'],
    vedicTime:    ['#5A3B24', '#3C2515'],
    settings:     ['#3E4B57', '#27313B'],
    regional13:   ['#1D5B79', '#123C52'],
    encyclopedia: ['#146B46', '#0D4A30'],
    sadhana:      ['#B4341C', '#7F2010'],
    sankalpa:     ['#A14D12', '#70340A'],
    shareCard:    ['#0F6D66', '#0A4B46']
  };

  function inlineSVG(name, size, strokeWidth) {
    const body = PATHS[name] || PATHS.deepPanchang;
    const sz = size || 20;
    const sw = strokeWidth || 1.85;
    return `<svg class="pi-glyph" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function badgeSVG(name, size) {
    const sz = size || 42;
    const inner = Math.round(sz * 0.56);
    const pair = GRADIENTS[name] || ['#C2410C', '#8A2D06'];
    return `<span class="pi-badge" style="--pi-bg1:${pair[0]};--pi-bg2:${pair[1]};width:${sz}px;height:${sz}px;" aria-hidden="true">${inlineSVG(name, inner, 1.9)}</span>`;
  }

  // Exact astronomical Moon Phase disc SVG (tithiIdx 0..29 -> Shukla 1..15 waxing, Krishna 16..30 waning)
  function moonDiscSVG(tithiIdx, size) {
    const sz = size || 22;
    const idx = ((Number(tithiIdx) || 0) % 30 + 30) % 30;
    const isWaxing = idx < 15;
    const p = isWaxing ? (idx + 1) / 15 : (idx - 14) / 15; // 0..1
    const r = 9.2;
    const cx = 12, cy = 12;
    if (idx === 14) {
      return `<svg class="pi-moon" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}" fill="#F6E6A9" stroke="#9B7A2C" stroke-width="1.2"/></svg>`;
    }
    if (idx === 29) {
      return `<svg class="pi-moon" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}" fill="#2E2622" stroke="#8C7A6B" stroke-width="1.2"/></svg>`;
    }
    const rx = Math.abs(Math.cos(p * Math.PI)) * r;
    const sweepRight = isWaxing ? 1 : 0;
    const sweepTerm = p < 0.5 ? (isWaxing ? 0 : 1) : (isWaxing ? 1 : 0);
    const d = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${sweepRight} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${sweepTerm} ${cx} ${cy - r} Z`;
    return `<svg class="pi-moon" width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}" fill="#2E2622" stroke="#8C7A6B" stroke-width="1.1"/><path d="${d}" fill="#F6E6A9"/></svg>`;
  }

  const api = { inlineSVG, badgeSVG, moonDiscSVG, PATHS, GRADIENTS };
  root.SP = root.SP || {};
  root.SP.Icons = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
