/*
 * Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
 * Copyright (C) 2026 Shriradhakrishnasharnam Informatics
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
 */

/* Shriradhakrishna Panchangam — High-Resolution HTML5 Canvas Share Card Generator
 * Produces WhatsApp-ready PNG cards (1080x1350 portrait / 1080x1080 square)
 * Footer: Shriradhakrishna Panchangam • Shriradhakrishnasharnam Informatics
 * Live URL: https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-panchangam/
 */
(function (global) {
  'use strict';

  const LIVE_URL = 'https://shriradhakrishnasharnam-informatics.github.io/shriradhakrishna-panchangam/';
  const FOOTER_CREDIT = 'Shriradhakrishna Panchangam • Shriradhakrishnasharnam Informatics';

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawMandalaArc(ctx, cx, cy, outerR, color, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 1.6;
    const petals = 16;
    for (let i = 0; i < petals; i++) {
      ctx.rotate((Math.PI * 2) / petals);
      ctx.beginPath();
      ctx.moveTo(outerR * 0.55, 0);
      ctx.quadraticCurveTo(outerR * 0.8, -outerR * 0.16, outerR, 0);
      ctx.quadraticCurveTo(outerR * 0.8, outerR * 0.16, outerR * 0.55, 0);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 1.03, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const cachedOrgLogos = {};

  function loadOrgLogo(variant) {
    const key = variant || 'parchment';
    if (cachedOrgLogos[key]) return cachedOrgLogos[key];
    cachedOrgLogos[key] = new Promise((resolve) => {
      const map = (global.SP && global.SP.ORG_LOGOS) || {};
      const src = map[key] || `./assets/org/org-logo-${key === 'monoDark' ? 'mono-dark' : key}.png`;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    return cachedOrgLogos[key];
  }

  function drawPanchangamEmblem(ctx, cx, cy, size) {
    const half = size / 2;
    const bgGrad = ctx.createLinearGradient(cx - half, cy - half, cx + half, cy + half);
    bgGrad.addColorStop(0, '#EA580C');
    bgGrad.addColorStop(0.55, '#C2410C');
    bgGrad.addColorStop(1, '#9A3412');

    ctx.save();
    roundRectPath(ctx, cx - half, cy - half, size, size, size * 0.22);
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.lineWidth = Math.max(3, size * 0.04);
    ctx.strokeStyle = '#FFD54F';
    ctx.stroke();

    // 8 radiant solar rays matching official Shriradhakrishna Panchangam portal icon
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#FFF8E1';
    ctx.lineWidth = Math.max(3, size * 0.055);
    ctx.lineCap = 'round';
    const rIn = size * 0.24;
    const rOut = size * 0.35;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.145, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(3, size * 0.055);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 4 && ctx.measureText(t + '…').width > maxWidth) {
      t = t.slice(0, -1);
    }
    return t + '…';
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = word;
        if (lines.length >= maxLines) break;
      } else {
        current = candidate;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (lines.length === maxLines && words.length > 0) {
      const lastIdx = lines.length - 1;
      lines[lastIdx] = fitText(ctx, lines[lastIdx], maxWidth);
    }
    return lines;
  }

  async function renderCard(canvas, p, options) {
    if (document.fonts && document.fonts.ready) {
      try { await document.fonts.ready; } catch (_) { /* ignore offline font errors */ }
    }

    const D = global.SP.Data;
    const A = global.SP.Astronomy;
    const N = D.NAMES;
    const lang = options.lang || 'hi';
    const t = D.I18N[lang];
    const theme = options.theme || 'parchment'; // 'parchment' | 'night'
    const format = options.format || 'square'; // 'square' (1080x1080) | 'status' (1080x1920) | 'portrait' (1080x1350)
    const city = options.city;
    const tz = city.tz;
    const convention = options.convention || 'purnimanta';
    const isSquare = format === 'square';
    const isStatus = format === 'status';

    const obs = options.observances || (global.SP.DailyObservances
      ? global.SP.DailyObservances.resolveDailyObservances(p.date.year, p.date.month, p.date.day, city, { includeTomorrow: false, includeNextWhenEmpty: false })
      : { observances: [], specialYogas: [] });

    const W = 1080;
    const H = isSquare ? 1080 : (isStatus ? 1920 : 1350);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const isNight = theme === 'night';
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    if (isNight) {
      bgGrad.addColorStop(0, '#1A1110');
      bgGrad.addColorStop(0.5, '#261414');
      bgGrad.addColorStop(1, '#120C0E');
    } else {
      bgGrad.addColorStop(0, '#FFFDF7');
      bgGrad.addColorStop(0.5, '#FFF5E4');
      bgGrad.addColorStop(1, '#FCEBD2');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle sacred mandala watermark behind header
    drawMandalaArc(ctx, W / 2, isSquare ? 112 : (isStatus ? 210 : 165), isSquare ? 185 : (isStatus ? 300 : 240), isNight ? '#FFD54F' : '#C6531A', isNight ? 0.08 : 0.09);

    // Double ornamental border
    const pad = 28;
    roundRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 26);
    ctx.lineWidth = 4;
    ctx.strokeStyle = isNight ? '#D99B26' : '#B73212';
    ctx.stroke();

    roundRectPath(ctx, pad + 12, pad + 12, W - (pad + 12) * 2, H - (pad + 12) * 2, 18);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = isNight ? 'rgba(255,213,79,0.55)' : 'rgba(183,50,18,0.42)';
    ctx.stroke();

    // Header stripe accent
    const headerGrad = ctx.createLinearGradient(pad + 12, 0, W - pad - 12, 0);
    headerGrad.addColorStop(0, '#880E4F');
    headerGrad.addColorStop(0.5, '#D84315');
    headerGrad.addColorStop(1, '#FF8F00');
    ctx.fillStyle = headerGrad;
    roundRectPath(ctx, pad + 12, pad + 12, W - (pad + 12) * 2, 12, 6);
    ctx.fill();

    const textPrimary = isNight ? '#FFF4DE' : '#2A140B';
    const textMuted = isNight ? '#D7C1A1' : '#6A4432';
    const accent = isNight ? '#FFD54F' : '#A52A0A';
    const panelBg = isNight ? 'rgba(255,244,222,0.06)' : 'rgba(255,255,255,0.74)';
    const panelBorder = isNight ? 'rgba(255,213,79,0.28)' : 'rgba(183,50,18,0.22)';
    const festBg = isNight ? 'rgba(255,179,0,0.16)' : 'rgba(255,143,0,0.14)';
    const festBorder = isNight ? 'rgba(255,213,79,0.65)' : 'rgba(194,65,12,0.50)';

    const serifFont = '"Noto Serif Devanagari", "Noto Sans Devanagari", "Nirmala UI", Georgia, serif';
    const sansFont = '"Noto Sans Devanagari", "Nirmala UI", system-ui, sans-serif';
    const greet = lang === 'en' ? 'Jai Shriradhakrishna' : (lang === 'sa' ? 'जय श्रीराधाकृष्णः' : 'जय श्रीराधाकृष्ण');

    // Badge + Auspicious Header + Title
    const badgeY = isSquare ? 90 : (isStatus ? 158 : 118);
    drawPanchangamEmblem(ctx, W / 2, badgeY, isSquare ? 62 : (isStatus ? 114 : 84));

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    let y = badgeY + (isSquare ? 52 : (isStatus ? 92 : 68));
    ctx.fillStyle = isNight ? '#FDE68A' : '#9A3412';
    ctx.font = `700 ${isSquare ? 20 : (isStatus ? 30 : 24)}px ${serifFont}`;
    ctx.fillText(greet, W / 2, y);

    y += isSquare ? 34 : (isStatus ? 56 : 42);
    ctx.fillStyle = accent;
    ctx.font = `700 ${isSquare ? 36 : (isStatus ? 56 : 46)}px ${serifFont}`;
    ctx.fillText(t.appTitle, W / 2, y);

    y += isSquare ? 36 : (isStatus ? 58 : 44);
    const gregMonth = N.gregMonths[lang][p.date.month];
    const dayStr = lang === 'en' ? String(p.date.day) : D.toDevaNum(p.date.day);
    const yrStr = lang === 'en' ? String(p.date.year) : D.toDevaNum(p.date.year);
    const varaStr = N.vara[lang][p.weekday];
    ctx.fillStyle = textPrimary;
    ctx.font = `600 ${isSquare ? 24 : (isStatus ? 36 : 29)}px ${sansFont}`;
    ctx.fillText(`${varaStr} • ${dayStr} ${gregMonth} ${yrStr}`, W / 2, y);

    y += isSquare ? 30 : (isStatus ? 46 : 36);
    const masaIdx = convention === 'amanta' ? p.cal.amantaIdx : p.cal.purnimantaIdx;
    const masaName = (p.cal.isAdhika ? t.adhikaPrefix + ' ' : '') + N.masa[lang][masaIdx];
    const pakshaName = N.paksha[lang][p.tithi.paksha];
    const vsNum = lang === 'en' ? String(p.cal.vikramSamvat) : D.toDevaNum(p.cal.vikramSamvat);
    const cityName = city.custom ? city.label : (city.name[lang] || city.name.en);
    ctx.fillStyle = textMuted;
    ctx.font = `500 ${isSquare ? 19 : (isStatus ? 27 : 23)}px ${sansFont}`;
    ctx.fillText(fitText(ctx, `${cityName}  |  ${t.vikramSamvat} ${vsNum}  •  ${masaName}, ${pakshaName}`, W - 150), W / 2, y);

    // Thin divider
    y += isSquare ? 20 : (isStatus ? 34 : 26);
    ctx.beginPath();
    ctx.moveTo(90, y);
    ctx.lineTo(W - 90, y);
    ctx.strokeStyle = panelBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Daily Vrat, Tyohar, Grahan & Special Yoga Banner
    const panelX = 76;
    const panelW = W - panelX * 2;
    const obsTitles = (obs.observances || []).map((ev) => {
      const ttl = (ev.title && (ev.title[lang] || ev.title.hi || ev.title.en)) || String(ev.title || '');
      const paranaBrief = ev.parana && ev.parana.startMs
        ? ` (${lang === 'en' ? 'Parana' : 'पारण'} ${A.formatTimeInTZ(ev.parana.startMs, tz, false)})`
        : '';
      return ttl + paranaBrief;
    });
    const yogaTitles = (obs.specialYogas || []).map((yg) => yg.title[lang] || yg.title.en);
    const bannerParts = [...obsTitles.slice(0, 4), ...yogaTitles.slice(0, 3)];
    const hasBanner = bannerParts.length > 0;

    y += isSquare ? 14 : (isStatus ? 28 : 20);
    if (hasBanner) {
      const bLabel = obsTitles.length
        ? (lang === 'en' ? 'Today’s Vrat & Festivals' : (lang === 'sa' ? 'अद्यतनं व्रतम् उत्सवाश्च' : 'व्रत एवं त्योहार'))
        : (lang === 'en' ? 'Special Yogas' : (lang === 'sa' ? 'विशेषयोगाः' : 'विशेष योग'));
      const bFontPx = isSquare ? 19 : (isStatus ? 26 : 22);
      const bLineH = isSquare ? 25 : (isStatus ? 36 : 29);
      ctx.font = `700 ${bFontPx}px ${sansFont}`;
      const wrapped = wrapLines(ctx, bannerParts.join('  •  '), panelW - 56, isSquare ? 2 : 3);
      const bH = (isSquare ? 34 : (isStatus ? 46 : 38)) + wrapped.length * bLineH + (isSquare ? 10 : 16);

      roundRectPath(ctx, panelX, y, panelW, bH, 16);
      ctx.fillStyle = festBg;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = festBorder;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = accent;
      ctx.font = `700 ${isSquare ? 16 : (isStatus ? 21 : 18)}px ${sansFont}`;
      ctx.fillText(bLabel, W / 2, y + (isSquare ? 19 : (isStatus ? 27 : 22)));

      ctx.fillStyle = textPrimary;
      ctx.font = `700 ${bFontPx}px ${serifFont}`;
      wrapped.forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, y + (isSquare ? 42 : (isStatus ? 62 : 48)) + idx * bLineH);
      });
      y += bH + (isSquare ? 14 : (isStatus ? 28 : 20));
    }

    // Primary 5-limb Panchang grid
    const tithiName = p.tithi.idx === 29 ? N.amavasya[lang] : N.tithi15[lang][p.tithi.idx % 15];
    const tithiEnd = A.formatEndTimeWithDay(p.tithi.endMs, p.date, tz, t.nextDayShort);
    const nakName = N.nakshatra[lang][p.nakshatra.idx];
    const nakEnd = A.formatEndTimeWithDay(p.nakshatra.endMs, p.date, tz, t.nextDayShort);
    const yogaName = N.yoga[lang][p.yoga.idx];
    const yogaEnd = A.formatEndTimeWithDay(p.yoga.endMs, p.date, tz, t.nextDayShort);
    const karName = N.karana[lang][p.karana.idx];
    const karEnd = A.formatEndTimeWithDay(p.karana.endMs, p.date, tz, t.nextDayShort);

    const rows = [
      { label: t.tithi, value: `${pakshaName} ${tithiName}`, sub: `${t.until}: ${tithiEnd}` },
      { label: t.nakshatra, value: `${nakName} (${t.pada} ${lang === 'en' ? p.nakshatra.pada : D.toDevaNum(p.nakshatra.pada)})`, sub: `${t.until}: ${nakEnd}` },
      { label: t.yoga, value: yogaName, sub: `${t.until}: ${yogaEnd}` },
      { label: t.karana, value: karName, sub: `${t.until}: ${karEnd}` }
    ];

    const rowH = isSquare ? (hasBanner ? 71 : 84) : (isStatus ? 132 : 98);
    const rowGap = isSquare ? 10 : (isStatus ? 22 : 14);

    for (const row of rows) {
      roundRectPath(ctx, panelX, y, panelW, rowH, 16);
      ctx.fillStyle = panelBg;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = panelBorder;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = accent;
      ctx.font = `700 ${isSquare ? 17 : (isStatus ? 24 : 20)}px ${sansFont}`;
      ctx.fillText(row.label, panelX + 26, y + rowH * 0.34);

      ctx.fillStyle = textPrimary;
      ctx.font = `700 ${isSquare ? 24 : (isStatus ? 36 : 29)}px ${serifFont}`;
      ctx.fillText(fitText(ctx, row.value, panelW - 52 - 220), panelX + 26, y + rowH * 0.70);

      ctx.textAlign = 'right';
      ctx.fillStyle = textMuted;
      ctx.font = `500 ${isSquare ? 17 : (isStatus ? 24 : 20)}px ${sansFont}`;
      ctx.fillText(row.sub, panelX + panelW - 24, y + rowH * 0.68);

      y += rowH + rowGap;
    }

    // 4-box Sun & Muhurta strip
    const boxGap = isSquare ? 12 : (isStatus ? 22 : 16);
    const boxW = (panelW - boxGap) / 2;
    const boxH = isSquare ? (hasBanner ? 72 : 82) : (isStatus ? 136 : 94);
    const timingBoxes = [
      { label: `${t.sunrise} / ${t.sunset}`, value: `${A.formatTimeInTZ(p.sunriseMs, tz)}  •  ${A.formatTimeInTZ(p.sunsetMs, tz)}`, color: isNight ? '#FFD54F' : '#B45309' },
      { label: `${t.abhijitMuhurta}`, value: p.abhijit.isWednesday ? t.cautionTag : `${A.formatTimeInTZ(p.abhijit.startMs, tz)} – ${A.formatTimeInTZ(p.abhijit.endMs, tz)}`, color: isNight ? '#86EFAC' : '#166534' },
      { label: `${t.rahuKaal}`, value: `${A.formatTimeInTZ(p.rahuKaal.startMs, tz)} – ${A.formatTimeInTZ(p.rahuKaal.endMs, tz)}`, color: isNight ? '#FCA5A5' : '#991B1B' },
      { label: `${t.moonRashi} / ${t.ritu}`, value: `${N.rashi[lang][p.moonRashiIdx]}  •  ${N.ritu[lang][p.cal.rituIdx]}`, color: accent }
    ];

    y += isSquare ? 4 : 12;
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const r = Math.floor(i / 2);
      const bx = panelX + col * (boxW + boxGap);
      const by = y + r * (boxH + boxGap);
      roundRectPath(ctx, bx, by, boxW, boxH, 14);
      ctx.fillStyle = panelBg;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = panelBorder;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = timingBoxes[i].color;
      ctx.font = `700 ${isSquare ? 16 : (isStatus ? 23 : 19)}px ${sansFont}`;
      ctx.fillText(timingBoxes[i].label, bx + boxW / 2, by + boxH * 0.34);

      ctx.fillStyle = textPrimary;
      ctx.font = `600 ${isSquare ? 18 : (isStatus ? 27 : 22)}px ${sansFont}`;
      ctx.fillText(fitText(ctx, timingBoxes[i].value, boxW - 24), bx + boxW / 2, by + boxH * 0.70);
    }

    // Status & Portrait extra: Samvatsara / Ayana / Lahiri Ayanamsa line
    y += boxH * 2 + boxGap + (isStatus ? 46 : 24);
    if (!isSquare) {
      const samvatsara = N.samvatsara[lang === 'en' ? 'en' : 'sa'][p.cal.samvatsaraIdx];
      ctx.textAlign = 'center';
      ctx.fillStyle = textMuted;
      ctx.font = `500 ${isStatus ? 26 : 21}px ${sansFont}`;
      ctx.fillText(fitText(ctx, `${t.samvatsara}: ${samvatsara}  •  ${N.ayana[lang][p.cal.ayanaIdx]}  •  ${t.ayanamsa}: ${A.formatDMS(p.ayanamsaDeg)}`, W - 120), W / 2, y + 18);
    }

    // Footer branding (theme-matched org logo + 3-line unwrapped attribution stack — NEVER truncated)
    const logoVariant = isNight ? 'dark' : 'parchment';
    const orgLogo = await loadOrgLogo(logoVariant);
    const logoSize = isSquare ? 72 : (isStatus ? 104 : 88);
    const footerCenterY = H - (isSquare ? 72 : (isStatus ? 104 : 86));
    const dividerY = footerCenterY - (logoSize / 2) - (isStatus ? 28 : 18);

    ctx.beginPath();
    ctx.moveTo(76, dividerY);
    ctx.lineTo(W - 76, dividerY);
    ctx.strokeStyle = panelBorder;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const line1 = 'Shriradhakrishna Panchangam';
    const line2 = 'Shriradhakrishnasharnam Informatics';
    const line3 = LIVE_URL;
    const gap = 22;
    const maxTextW = W - 152 - (orgLogo ? (logoSize + gap) : 0);

    function fitFontSize(text, weight, startPx, minPx, family) {
      let px = startPx;
      while (px > minPx) {
        ctx.font = `${weight} ${px}px ${family}`;
        if (ctx.measureText(text).width <= maxTextW) break;
        px -= 1;
      }
      return `${weight} ${px}px ${family}`;
    }

    const font1 = fitFontSize(line1, '700', isSquare ? 22 : (isStatus ? 28 : 25), 16, serifFont);
    const font2 = fitFontSize(line2, '600', isSquare ? 19 : (isStatus ? 24 : 21), 15, sansFont);
    const font3 = fitFontSize(line3, '500', isSquare ? 13 : (isStatus ? 17 : 15), 11, sansFont);

    ctx.font = font1; const w1 = ctx.measureText(line1).width;
    ctx.font = font2; const w2 = ctx.measureText(line2).width;
    ctx.font = font3; const w3 = ctx.measureText(line3).width;
    const textBlockW = Math.max(w1, w2, w3);

    const groupW = (orgLogo ? (logoSize + gap) : 0) + textBlockW;
    const groupX = Math.max(64, (W - groupW) / 2);
    let textX = groupX;

    if (orgLogo) {
      const lx = groupX;
      const ly = footerCenterY - logoSize / 2;
      ctx.drawImage(orgLogo, lx, ly, logoSize, logoSize);
      textX = lx + logoSize + gap;
    }

    ctx.textAlign = orgLogo ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    const anchorX = orgLogo ? textX : W / 2;

    const lineStep = isSquare ? 22 : (isStatus ? 30 : 26);
    ctx.fillStyle = accent;
    ctx.font = font1;
    ctx.fillText(line1, anchorX, footerCenterY - lineStep);

    ctx.fillStyle = isNight ? '#F8E3B5' : '#4A1F12';
    ctx.font = font2;
    ctx.fillText(line2, anchorX, footerCenterY + 1);

    ctx.fillStyle = textMuted;
    ctx.font = font3;
    ctx.fillText(line3, anchorX, footerCenterY + lineStep);
  }

  function downloadCanvasPNG(canvas, dateStr) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) { resolve(false); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `shriradhakrishna-panchangam-${dateStr}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        resolve(true);
      }, 'image/png');
    });
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  }

  global.SP = global.SP || {};
  global.SP.ShareCard = {
    LIVE_URL,
    FOOTER_CREDIT,
    renderCard,
    downloadCanvasPNG,
    canvasToBlob
  };
})(window);
