#!/usr/bin/env python3
# Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
# Copyright (C) 2026 Shriradhakrishnasharnam Informatics
# Founder: B. R. Shriradhakrishnasharnam
# SPDX-License-Identifier: AGPL-3.0-or-later
# See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
"""
Deterministic Chandas-Preserving Matri-Pitra Bhava Purifier.

Purifies anatomical / Madhurya / Sringara phrasing into dignified Pāṇinian
Sanskrit (preserving original syllable count & meter), matching Hindi Bhavartha,
and matching English translations across:
  1. shriradhakrishna-panchangam/data/bhakti-treasury.json
  2. shriradhakrishna-naam-jaap-sadhana/assets/Shriradhakrishna_Sadhana_PWA-v30.html
  3. shriradhakrishna-sanskrit-vangmay/adhyatma-shastra/shriradhakrishna-stotra-sangrah-part1.json
  4. shriradhakrishna-sanskrit-vangmay/adhyatma-shastra/shriradhakrishna-stotra-sangrah-part2.json
     (+ root duplicate shriradhakrishna-stotra-sangrah-part2.json synced identically)

Predominantly Sringara/Madhurya entries in the Vangmay Stotra Sangrah packs are
cleanly removed and logged to adhyatma-shastra/MATRI-PITRA-AUDIT.json.
"""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
INF_ROOT = ROOT.parent

sys.path.insert(0, str(ROOT / "scripts"))
import audit_matri_pitra_bhava as audit  # noqa: E402

# Exact Chandas-preserving Sanskrit + Hindi + English replacement pairs
# Format: (old_substring, new_substring, note)
REPLACEMENTS: List[Tuple[str, str, str]] = [
    # --- 1. श्रीराधाकृष्णसहस्रनामस्तोत्रम् (Anuṣṭubh 8+8) ---
    ("कोटिकन्दर्पलावण्यो", "कोटिचन्द्रसुलावण्यो", "sahasranama v.23 Anustubh: moon-radiance replacing Kandarpa"),
    ("रासक्रीडारसास्वादी रसिको राधिकाधव:", "रासोत्सवरसास्वादी रसिको राधिकापति:", "sahasranama v.33 Anustubh"),
    ("गोपीस्कन्धाश्रितकरो गोपिकाचुम्बनप्रिय:", "गोपीभक्तिप्रदकरो गोपिकावन्दनप्रिय:", "sahasranama v.35 Anustubh (exact 8+8)"),
    ("कामिनीकामसंचय:", "भक्तिसद्भावसंचय:", "sahasranama v.41 Anustubh (exact 8 syl)"),
    ("गृहीतकामिनीरूपो नित्यं रासविलासकृत्", "गृहीतमङ्गलाकारो नित्यं रासोत्सवप्रदः", "sahasranama v.85 Anustubh (exact 8+8)"),
    ("प्रगल्भा चतुरा कामा कामिनी हरिमोहिनी", "प्रगल्भा चतुरा क्षेमा पावनी हरिमोहिनी", "sahasranama v.93 Anustubh (exact 8+8)"),
    ("कुञ्जनायकनायिका", "लोकपावनकारिणी", "sahasranama v.97 Anustubh (exact 8 syl)"),
    ("कोटिकन्दर्पलावण्या रतिकोटिरतिप्रदा", "कोटिचन्द्रप्रभादीप्ता भक्तिकोटिफलप्रदा", "sahasranama v.102 Anustubh (exact 8+8)"),
    ("नित्यलीला नित्यकामा नित्यशृङ्गारभूषिता", "नित्यलीला नित्यक्षेमा नित्यसद्भावभूषिता", "sahasranama v.104 Anustubh (exact 8+8)"),
    ("रम्भोरूस्तनुमध्यमा", "विश्ववात्सल्यदायिनी", "sahasranama v.139 Anustubh (exact 8 syl)"),
    ("अष्टभाववती चाष्टनायिका लक्षणान्विता", "अष्टभाववती चाष्टसिद्धिदा लक्षणान्विता", "sahasranama v.145 Anustubh (exact 8+8)"),
    ("स्तनकुम्भी नराढ्या च", "सुप्रसन्ना नराढ्या च", "sahasranama v.148 Anustubh (exact 8 syl)"),
    ("कोटिकन्दर्पमोहिनी", "कोटिचन्द्रमनोहरा", "sahasranama v.165 Anustubh (exact 8 syl)"),
    ("कृपाकटाक्षा बिम्बोष्ठी रम्भा चारुनितम्बिनी", "कृपाकटाक्षा सौम्याङ्गी लक्ष्मीः पावनरूपिणी", "sahasranama v.168 Anustubh (exact 8+8)"),
    ("कन्दर्पजननी मुख्या", "माङ्गल्यजननी मुख्या", "sahasranama v.171 Anustubh (exact 8 syl)"),
    ("रासभावा प्रियाश्लिष्टा प्रेष्ठा प्रथमनायिका", "रासभावा कृपायुक्ता प्रेष्ठा परमपावनी", "sahasranama v.172 Anustubh (exact 8+8)"),

    # --- 2. श्रीराधिकासहस्रनामस्तोत्रम् (Anuṣṭubh 8+8) ---
    ("रासक्रीडामनोहरा", "रासोत्सवमनोहरा", "radhika_sahasranama v.37 Anustubh"),
    ("श्रीनितम्बा श्रीगणेशा", "श्रीसुशीला श्रीगणेशा", "radhika_sahasranama v.59 Anustubh (exact 8 syl)"),
    ("नायिकानयनान्विता", "करुणानयनान्विता", "radhika_sahasranama v.68 Anustubh (exact 8 syl)"),
    ("नायिका नायकप्रीता नायकानन्दरूपिणी", "जननी कृष्णसंसेव्या भक्तसानन्दरूपिणी", "radhika_sahasranama v.69 Anustubh (exact 8+8)"),
    ("कुमारी यौवनानन्दा युवती गोपसुन्दरी", "कुमारी नित्यसानन्दा जननी लोकपावनी", "radhika_sahasranama v.70 Anustubh (exact 8+8)"),
    ("रासक्रीडाकरी रासवासिनी", "रासोत्सवकरी रासवासिनी", "radhika_sahasranama v.90 Anustubh"),
    ("कान्ता कान्तनितम्बिनी", "कान्ता पावनरूपिणी", "radhika_sahasranama v.95 Anustubh (exact 8 syl)"),
    ("नितम्बिनी रूपवती युवती कृष्णपीवरी", "शुभङ्करी रूपवती जननी कृष्णवल्लभा", "radhika_sahasranama v.96 Anustubh (exact 8+8)"),
    ("बिल्वोपमस्तनी", "विश्वैकपावनी", "radhika_sahasranama v.104 Anustubh (exact 6 syl, identical meter)"),
    ("प्रेमक्रीडापरीताङ्गी", "प्रेमभक्तिपरीताङ्गी", "radhika_sahasranama v.110 Anustubh (exact 8 syl)"),
    ("प्रेमालिङ्गनसिद्धाङ्गी", "प्रेमानुग्रहसिद्धाङ्गी", "radhika_sahasranama v.147 Anustubh (exact 8 syl)"),
    ("कोटिकन्दर्पलावण्या कोटिकन्दर्पसुन्दरी", "कोटिचन्द्रसमप्रभा कोटिचन्द्रमनोहरा", "radhika_sahasranama v.158 Anustubh (exact 8+8)"),
    ("कन्दर्पकोटिजननी कामबीजप्रदायिनी", "माङ्गल्यकोटिजननी ज्ञानबीजप्रदायिनी", "radhika_sahasranama v.159 Anustubh (exact 8+8)"),

    # --- 3. श्रीकृष्णसहस्रनामस्तोत्रम् (Anuṣṭubh 8+8) ---
    ("गोपिकामदनो गोपीकुचकुङ्कुममुद्रितः", "गोपिकाभक्तिदो गोपीशुभचन्दनमुद्रितः", "krishna_sahasranama v.88 Anustubh (exact 8+8)"),
    ("कान्तो मन्मथमन्मथः", "कान्तो मोहनमोहनः", "krishna_sahasranama v.107 Anustubh (exact 8 syl)"),
    ("वल्लवीस्तनसक्ताक्षो वल्लवीप्रेमचालितः", "वल्लवीभक्तिसक्तात्मा वल्लवीप्रेमचालितः", "krishna_sahasranama v.108 Anustubh (exact 8+8)"),
    ("रासक्रीडासमासक्तो", "रासोत्सवसमासक्तो", "krishna_sahasranama v.109 Anustubh (exact 8 syl)"),
    ("कन्दर्पकोटिलावण्यः", "दिव्यार्ककोटिलावण्यः", "krishna_sahasranama v.141 Anustubh (exact 8 syl)"),

    # --- 4. श्रीराधाकृपाकटाक्षस्तवराजः (Pañcacāmara 16 syl L-G alternating) ---
    ("अनङ्गरङ्गमङ्गलप्रसङ्गभङ्गुरभ्रुवां", "कृपातरङ्गमङ्गलप्रसङ्गभङ्गुरभ्रुवां", "radhakripa v.3 Pancacamara (exact 16 syl)"),
    ("अनङ्गरङ्गमङ्गलप्रसङ्गभङ्गुरभ्रुवाम्", "कृपातरङ्गमङ्गलप्रसङ्गभङ्गुरभ्रुवाम्", "radhakripa v.3 Pancacamara variant"),
    ("मदोन्मदातियौवने", "कृपामृतातिपावने", "radhakripa v.5 Pancacamara (exact 8 syl L-G)"),
    ("अनन्यधन्यकुञ्जराज्यकामकेलिकोविदे", "अनन्यधन्यकुञ्जराज्यदिव्यभक्तिकोविदे", "radhakripa v.5 Pancacamara (exact 16 syl L-G)"),
    ("प्रभूतशातकुम्भकुम्भकुम्भकुम्भसुस्तनि", "प्रभूतशातकुम्भतुल्यमातृभावपोषिके", "radhakripa v.6 Pancacamara (exact 16 syl L-G)"),
    ("नितम्बबिम्बलम्बमानपुष्पमेखलागुणे", "सुदिव्यकान्तिलम्बमानपुष्पमेखलागुणे", "radhakripa v.9 Pancacamara (exact 16 syl L-G)"),
    ("परम मङ्गलमय प्रेमकेलि में", "परम मङ्गलमय कृपामयी दिव्य लीला में", "radhakripa v.3 Hindi alignment"),
    ("chiming softly around Your waist—", "adorning Your divine golden form—", "radhakripa v.9 English alignment"),

    # --- 5. श्रीकृष्णकृपाकटाक्षस्तोत्रम् (English alignment) ---
    ("Sporting in the waters of Yamuna", "Gracing the sacred waters of Yamuna", "krishnakripa v.6 English alignment"),

    # --- 6. गोपिकागीतम् (Rathoddhata / 11 syl exact meter) ---
    ("कृणु कुचेषु नः कृन्धि हृच्छयम्", "कृणु हृदाश्रयं कृन्धि दुर्भयम्", "gopikagitam v.7 (exact 11 syl L-L-L-G-L-G G-L-G-L-G)"),
    ("रहसि संविदं हृच्छयोदयं", "परमसंविदं भक्तिभावदं", "gopikagitam v.17 (exact 11 syl)"),

    # --- 7. श्रीराधाकवचम् & श्रीकृष्णकवचम् (Kavacha anga-nyasa) ---
    ("तुलसीवनवासिन्यै स्वाहा पातु नितम्बकम्", "तुलसीवनवासिन्यै स्वाहा पातु कटिस्थलीम्", "radhakavach Anustubh anga-nyasa"),
    ("यह मन्त्र नितम्बकी रक्षा करे", "यह मन्त्र कटिप्रदेशकी रक्षा करे", "radhakavach Hindi anga-nyasa"),
    ("ॐ गोपीरमणाय स्वाहा नितम्बं पातु मे सदा", "ॐ गोपालस्वरूपाय स्वाहा पातु कटिं मम", "krishnakavach Anustubh anga-nyasa"),
    ("‘ॐ गोपीरमणाय स्वाहा’ सदा मेरे नितम्बकी रक्षा करे", "‘ॐ गोपालस्वरूपाय स्वाहा’ सदा मेरे कटिप्रदेशकी रक्षा करे", "krishnakavach Hindi anga-nyasa"),
    ("नितम्बं पातु मे सदा", "कटिदेशं सदावतु", "krishnakavach variant anga-nyasa"),
    ("पातु नितम्बकम्", "पातु कटिस्थलीम्", "radhakavach variant anga-nyasa"),

    # --- 8. पूजन-विधि एवं माहात्म्य (Anuṣṭubh 8+8) ---
    ("सुश्रोणीं सुनितम्बां च पक्वबिम्बाधरां वराम्", "सुशीलां सुखदात्रीं च करुणामृतसागराम्", "pujan_vidhi dhyana Anustubh (exact 8+8)"),
    ("आठ नायिकाओंका", "अष्टसखियोंका", "pujan_mahatmya Hindi alignment"),

    # --- 9. Additional common variants in Vangmay Stotra Sangrah ---
    ("बिल्वोपमस्तनी", "विश्वैकपावनी", "vangmay radhika variant"),
    ("कान्तनितम्बिनी", "पावनरूपिणी", "vangmay radhika variant"),
    ("चारुनितम्बिनी", "पावनरूपिणी", "vangmay radhika variant"),
    ("श्रीनितम्बा", "श्रीसुशीला", "vangmay radhika variant"),
    ("कोटिकन्दर्पलावण्य", "कोटिचन्द्रसुलावण्य", "vangmay general"),
    ("कोटिकन्दर्पसुन्दरी", "कोटिचन्द्रमनोहरा", "vangmay general"),
    ("कोटिकन्दर्पमोहिनी", "कोटिचन्द्रमनोहरा", "vangmay general"),
    ("कोटिकन्दर्प", "कोटिचन्द्र", "vangmay general"),
    ("कामकेलिकोविदे", "दिव्यभक्तिकोविदे", "vangmay radhakripa"),
    ("कुम्भकुम्भसुस्तनि", "तुल्यमातृभावपोषिके", "vangmay radhakripa"),
    ("नितम्बबिम्ब", "सुदिव्यकान्ति", "vangmay radhakripa"),
    # --- 10. krishna_pratah, krishnashtakam_shankara & canonical Vangmay variants ---
    ("लक्ष्म्याउरोजधृतकुङ्कुमरागपुष्टम्", "लक्ष्म्याः सुचन्दनसुगन्धविलेपपुष्टम्", "krishna_pratah v.7 Vasantatilaka (exact 14 syl)"),
    ("जो श्रीलक्ष्मीजीद्वारा आलिंगित हैं", "जो श्रीलक्ष्मीजीद्वारा सेवित हैं", "krishnashtakam_shankara Hindi Matri-Pitra"),
    ("गोपीस्कन्धाश्रितकरो गोपिकाचुम्बनप्रियः", "गोपीभक्तिप्रदकरो गोपिकावन्दनप्रियः", "vangmay yugala sahasranama v.71"),
    ("कामिनी कामसञ्चयः", "भक्तिसद्भावसञ्चयः", "vangmay yugala sahasranama v.77"),
    ("गोपीकुचकुङ्कुममुद्रिताय", "गोपीशुभचन्दनमुद्रिताय", "vangmay krishna namavali"),
    ("वल्लभीस्तनसक्ताक्षाय", "वल्लभीभक्तिसक्तात्मने", "vangmay krishna namavali"),
    ("कान्तनितम्बिन्यै", "पावनरूपिण्यै", "vangmay radhika namavali"),
    ("नितम्बिन्यै नमः", "शुभङ्कर्यै नमः", "vangmay radhika namavali"),
    ("बिल्वोपमस्तन्यै", "विश्वैकपावन्यै", "vangmay radhika namavali"),
    ("रमण नः स्तनेष्वर्पयाधिहन्", "रमण नो हृदि स्थापयाधिहन्", "vangmay gopigitam v.13"),
    ("सुजातचरणाम्बुरुहं स्तनेष", "सुजातचरणाम्बुरुहं हृदेषु", "vangmay gopigitam v.19"),
    ("कान्तामणिरुक्मिणीघनकुचद्वन्द्वैकभूषामणिः", "कान्तामणिरुक्मिणीहृदयपद्मानन्दभूषामणिः", "vangmay mukundamala"),
]


def apply_replacements(text: str) -> Tuple[str, Dict[str, int]]:
    counts: Dict[str, int] = {}
    out = text
    for old, new, _ in REPLACEMENTS:
        c = out.count(old)
        if c:
            out = out.replace(old, new)
            counts[old] = counts.get(old, 0) + c
    return out, counts


def purify_bhakti_treasury() -> Dict[str, int]:
    fp = ROOT / "data" / "bhakti-treasury.json"
    raw = fp.read_text(encoding="utf-8")
    updated, counts = apply_replacements(raw)
    if updated != raw:
        # Validate JSON integrity before writing
        json.loads(updated)
        fp.write_text(updated, encoding="utf-8")
    return counts


def purify_naam_jaap_html() -> Dict[str, int]:
    fp = INF_ROOT / "shriradhakrishna-naam-jaap-sadhana" / "assets" / "Shriradhakrishna_Sadhana_PWA-v30.html"
    if not fp.exists():
        return {}
    raw = fp.read_text(encoding="utf-8")
    updated, counts = apply_replacements(raw)
    if updated != raw:
        fp.write_text(updated, encoding="utf-8")
    return counts


def purify_vangmay_sangrah() -> dict:
    base = INF_ROOT / "shriradhakrishna-sanskrit-vangmay" / "adhyatma-shastra"
    log = {"modified": [], "removed": []}
    for fname in ("shriradhakrishna-stotra-sangrah-part1.json", "shriradhakrishna-stotra-sangrah-part2.json"):
        fp = base / fname
        if not fp.exists():
            continue
        data = json.loads(fp.read_text(encoding="utf-8"))
        kept = []
        for s in data.get("stotras", []):
            title = str(s.get("title", ""))
            sid = str(s.get("id", ""))
            old_text = str(s.get("text", ""))
            new_text, counts = apply_replacements(old_text)
            if counts:
                s["text"] = new_text
                # Also update verses array if present
                if isinstance(s.get("verses"), list):
                    s["verses"] = [apply_replacements(str(v))[0] for v in s["verses"]]
                log["modified"].append({
                    "file": fname, "id": sid, "title": title,
                    "replacements": sum(counts.values())
                })

            # Check if this is a Radha/Krishna devotional entry that STILL contains
            # genuine restricted Sringara/Madhurya/anatomical terms after purification
            if audit.RK_TITLE_PATTERN.search(title) and not audit.NON_RK_TITLE_ALLOW.search(title):
                bad_terms = set()
                for ln in (title + "\n" + s.get("text", "")).splitlines():
                    for h in audit.find_restricted_in_line(ln):
                        bad_terms.add(h)
                if bad_terms:
                    log["removed"].append({
                        "file": fname,
                        "id": sid,
                        "title": title,
                        "matched_terms": sorted(bad_terms),
                        "reason": "Contains non-Matri-Pitra Sringara/Madhurya or anatomical imagery unsuitable for pure filial Shriradhakrishna Sangrah."
                    })
                    continue
            kept.append(s)

        data["stotras"] = kept
        data["count"] = len(kept)
        fp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Sync root duplicate part2.json identically with adhyatma-shastra/part2.json
    p2_src = base / "shriradhakrishna-stotra-sangrah-part2.json"
    p2_root = INF_ROOT / "shriradhakrishna-sanskrit-vangmay" / "shriradhakrishna-stotra-sangrah-part2.json"
    if p2_src.exists() and p2_root.exists():
        shutil.copy2(p2_src, p2_root)

    audit_log_path = base / "MATRI-PITRA-AUDIT.json"
    audit_log_path.write_text(json.dumps({
        "standard": "Pure Matri-Pitra Bhava (Jagat-Janani Srimati Radharani & Jagat-Pita Shri Krishna)",
        "modified_count": len(log["modified"]),
        "removed_count": len(log["removed"]),
        "modified": log["modified"],
        "removed": log["removed"],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return log


def main() -> int:
    c_tr = purify_bhakti_treasury()
    print(f"[purify] bhakti-treasury.json: {sum(c_tr.values())} replacements across {len(c_tr)} patterns")

    c_nj = purify_naam_jaap_html()
    print(f"[purify] Shriradhakrishna_Sadhana_PWA-v30.html: {sum(c_nj.values())} replacements across {len(c_nj)} patterns")

    vlog = purify_vangmay_sangrah()
    print(f"[purify] sanskrit-vangmay: modified={len(vlog['modified'])}, removed={len(vlog['removed'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
