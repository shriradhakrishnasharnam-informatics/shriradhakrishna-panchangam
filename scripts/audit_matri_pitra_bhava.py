#!/usr/bin/env python3
# Shriradhakrishnasharnam Informatics — Shriradhakrishna Software Ecosystem
# Copyright (C) 2026 Shriradhakrishnasharnam Informatics
# Founder: B. R. Shriradhakrishnasharnam
# SPDX-License-Identifier: AGPL-3.0-or-later
# See LICENSE for full AGPLv3 terms and NOTICE for trademark & commercial licensing.
"""
Automated Matri-Pitra Bhava (Filial Devotion) Content Guard.

Scans built-in Shriradhakrishna stotra modules and Stotra Sangrah JSON packs
for anatomical / erotic / Madhurya / Sringara phrasing that conflicts with
pure Matri-Pitra Bhava (Jagat-Janani Srimati Radharani & Jagat-Pita Shri Krishna).

Exits with code 0 ONLY when zero unapproved matches remain.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
INF_ROOT = ROOT.parent

# Restricted Sanskrit / Hindi / English anatomical & Sringara/Madhurya terms
RESTRICTED_REGEX = re.compile(
    r"("
    r"नितम्ब|नितंब|जघन|स्तन|कुच|पयोधर|वक्षोज|उरोज|श्रोणी|श्रोणि|चूचुक|"
    r"चुम्बन|चुंबन|अधरपान|अधरामृत|बिम्बोष्ठ|रतिक्री|रतिकेलि|कामक्री|कामकेलि|"
    r"शृङ्गार|शृंगार|श्रृंगार|आलिङ्ग|आलिंग|नायकनायिका|प्रणयक्री|परकीय|"
    r"सुरतक्री|सुरतरत|कामिनी|कामातुर|हृच्छय|सुस्तनि|बिल्वोपमस्तनी|स्तनकुम्भी|"
    r"चारुनितम्बिनी|कान्तनितम्बिनी|श्रीनितम्बा|गोपिकाचुम्बन|रम्भोरूस्तनुमध्यमा|"
    r"वल्लवीस्तनसक्ताक्ष|गोपीकुचकुङ्कुम|कोटिकन्दर्प|"
    r"\b(?:buttocks?|hips?|breasts?|bosom|thighs?|waist|kiss(?:es|ed|ing)?|"
    r"erotic|sensual|amorous|lust(?:ful)?|passionate|paramour|sexual|coitus|"
    r"dalliance|sporting|fondl(?:e|ing)|nipples?)\b"
    r")",
    re.IGNORECASE,
)

# Strictly verified non-Madhurya lexical false positives & canonical Vatsalya / Vairagya lines
LINE_ALLOW_PATTERNS = [
    # Infant Balakrishna / Bhaktimata / Putana-moksha Vatsalya lila (NOT Sringara/Madhurya)
    re.compile(r"पूतनास्तन|स्तन्यात्तपूतना|यशोदास्तन्य|सवित्रीस्तन|गोगोपीस्तन|स्तनं\s*धय|स्तनन्धय|स्तन्यं\s*पिब|स्तन्यं\s*यथा|पिबन्तं.*स्तन|स्पृशन्तमन्यस्तन|स्पृशन्तं.*स्तन|अङ्गुलीभिः.*स्तन|स्तनपान|मातुः\s*स्तन|मातृस्तन|जननीस्तन|धात्रीस्तन|पयस्विनीस्तन|स्तन्यपान|वत्सस्तन|स्वाम्बोत्सङ्ग.*स्तनार्थी"),
    # Canonical Adi Shankaracharya Vairagya warning (renunciation of bodily infatuation, Bhaja Govindam)
    re.compile(r"नारीस्तनभरनाभिनिवेशं|नारीस्तनभरनाभीदेशं|नारीके\s*स्तनों\s*और\s*नाभिनिवेश"),
    # Sanskrit cloud meaning of payodhara ("water-bearer" = raincloud)
    re.compile(r"पयोधर(?:श्याम|नील|नव|समान|इव|च्छवि|द्युति|प्रभ|माल|वर्षि|गर्जित)|नीलपयोधर|नवपयोधर|श्यामपयोधर|जलदपयोधर|घनपयोधर|अभ्रपयोधर"),
    # Kavacha / Vedic non-anatomical substrings & philosophical texts
    re.compile(r"हरेस्तनूः|हरेस्तनुः|हरेस्तन्वै|तुष्टुवा.*स्तनूभि|स्तनूभिः|तुष्टस्तनोति|नवभिस्तन्तु|भूतादेस्तन्|तन्मात्र|कुचक्र|कुचल|कुचैल|कुचेल|सुतन्तु|तन्तुवर्धन"),
    # Generic English words / metadata
    re.compile(r"Worshipping|worshipped|relationship|fellowship|lordship|hardship|scholarship"),
    # Explicit UI warning/filter constants inside audit or guard code
    re.compile(r"MATRI_PITRA_RESTRICTED_TERMS|audit_matri_pitra"),
]

# Token-level benign substring cleanup before matching line
BENIGN_TOKEN_SUBS = [
    re.compile(r"कुचक्र\S*"),
    re.compile(r"कुचेल\S*"),
    re.compile(r"कुचैल\S*"),
    re.compile(r"कुचल\S*"),
    re.compile(r"कुचित\S*"),
    re.compile(r"संकुचित\S*"),
    re.compile(r"सङ्कुचित\S*"),
    re.compile(r"वस्त्रादिकुच\S*"),
    re.compile(r"तन्मात्र\S*"),
    re.compile(r"स्तन्मम\S*"),
    re.compile(r"स्तन्तु\S*"),
    re.compile(r"स्तनोति"),
    re.compile(r"स्तनूभिः"),
    re.compile(r"हरेस्तनूः|हरेस्तनुः|हरेस्तन्वै"),
    re.compile(r"विस्तन\S*"),
    re.compile(r"समस्तन\S*"),
    re.compile(r"प्रशस्तनाम\S*"),
    re.compile(r"नस्तन\S*"),
    re.compile(r"अस्तन\S*"),
    re.compile(r"दस्तन\S*"),
    re.compile(r"अस्तना\S*"),
    re.compile(r"निस्तन\S*"),
    re.compile(r"अनिस्तन\S*"),
    re.compile(r"पयोधर(?:श्याम|नील|नव|प्रभ|द्युति|च्छवि|इव|सम)"),
    re.compile(r"नीलपयोधर\S*|नवपयोधर\S*|श्यामपयोधर\S*|मेघपयोधर\S*|सजलपयोधर\S*"),
    re.compile(r"स्तनयित्न\S*"),
    re.compile(r"स्तनन\S*"),
    re.compile(r"निःस्तन\S*"),
]

# Specific non-target RK-unrelated works in vangmay Stotra Sangrah (kept as classical texts)
NON_RK_TITLE_ALLOW = re.compile(r"सांख्यकारिका|गोपालतापिन्युपनिषत्")

RK_TITLE_PATTERN = re.compile(
    r"राध|कृष्ण|गोपाल|गोविन्द|माधव|वासुदेव|श्याम|मुरारि|हरि|युगल|किशोर|व्रज|नन्द|यशोदा|अच्युत|मुकुन्द|मधुसूदन|गोप"
)


def is_line_allowed(line: str) -> bool:
    for ap in LINE_ALLOW_PATTERNS:
        if ap.search(line):
            return True
    return False


def find_restricted_in_line(line: str) -> List[str]:
    if not line or is_line_allowed(line):
        return []
    cleaned = line
    for b in BENIGN_TOKEN_SUBS:
        cleaned = b.sub(" ", cleaned)
    # Remove standard English compound words containing hip/lip etc. already protected by \b
    hits = [m.group(0) for m in RESTRICTED_REGEX.finditer(cleaned)]
    # Ignore pure "नायक" or "पयोधर" if clearly thundercloud word nearby
    if hits and all(h == "पयोधर" for h in hits) and re.search(r"मेघ|जलद|घन|विद्युत्|गर्ज|वर्षा|श्याम|नील", line):
        return []
    return sorted(set(hits))


def scan_bhakti_treasury(fp: Path) -> List[Tuple[str, str, List[str], str]]:
    findings = []
    data = json.loads(fp.read_text(encoding="utf-8"))
    for sid, entry in data.get("STOTRAS", {}).items():
        for lg in ("sa", "hi", "en"):
            sec = entry.get(lg, {})
            for field in ("title", "body"):
                txt = str(sec.get(field, ""))
                for idx, ln in enumerate(txt.splitlines(), 1):
                    hits = find_restricted_in_line(ln)
                    if hits:
                        findings.append((f"{sid}.{lg}.{field}:L{idx}", sid, hits, ln.strip()[:160]))
    return findings


def scan_text_file(fp: Path, label: str) -> List[Tuple[str, str, List[str], str]]:
    findings = []
    txt = fp.read_text(encoding="utf-8")
    # For the giant HTML file, focus strictly on the embedded STOTRAS JS block
    if fp.suffix.lower() == ".html":
        m = re.search(r"const\s+STOTRAS\s*=\s*\{", txt)
        if not m:
            return []
        start = m.start()
        end = txt.find("\nconst ", start + 50)
        if end == -1:
            end = len(txt)
        segment = txt[start:end]
        base_line = txt[:start].count("\n")
    else:
        segment = txt
        base_line = 0

    for offset, ln in enumerate(segment.splitlines(), 1):
        hits = find_restricted_in_line(ln)
        if hits:
            findings.append((f"{label}:L{base_line + offset}", label, hits, ln.strip()[:160]))
    return findings


def scan_vangmay_sangrah(fp: Path, rk_only: bool = True) -> List[Tuple[str, str, List[str], str]]:
    findings = []
    data = json.loads(fp.read_text(encoding="utf-8"))
    for s in data.get("stotras", []):
        title = str(s.get("title", ""))
        sid = str(s.get("id", ""))
        if rk_only:
            if not RK_TITLE_PATTERN.search(title) or NON_RK_TITLE_ALLOW.search(title):
                continue
        text = f"{title}\n{s.get('text', '')}"
        for idx, ln in enumerate(text.splitlines(), 1):
            hits = find_restricted_in_line(ln)
            if hits:
                findings.append((f"{fp.name}:{sid}:L{idx}", f"{sid} ({title[:40]})", hits, ln.strip()[:140]))
    return findings


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit Shriradhakrishna stotras for pure Matri-Pitra Bhava.")
    parser.add_argument("--report-only", action="store_true", help="Print findings and exit 0.")
    parser.add_argument("--summary", action="store_true", help="Group findings by stotra ID.")
    parser.add_argument("--include-vangmay-all", action="store_true", help="Scan non-RK stotras in vangmay too.")
    parser.add_argument("--max-print", type=int, default=80, help="Max detailed lines to print.")
    args = parser.parse_args()

    all_findings: List[Tuple[str, str, List[str], str]] = []

    treasury = ROOT / "data" / "bhakti-treasury.json"
    if treasury.exists():
        f = scan_bhakti_treasury(treasury)
        print(f"[scan] {treasury.relative_to(INF_ROOT)}: {len(f)} flagged lines")
        all_findings.extend(f)

    for rel in ("js/sadhana-data.js", "js/bhakti-library.js"):
        fp = ROOT / rel
        if fp.exists():
            f = scan_text_file(fp, rel)
            print(f"[scan] {fp.relative_to(INF_ROOT)}: {len(f)} flagged lines")
            all_findings.extend(f)

    naam_jaap_html = INF_ROOT / "shriradhakrishna-naam-jaap-sadhana" / "assets" / "Shriradhakrishna_Sadhana_PWA-v30.html"
    if naam_jaap_html.exists():
        f = scan_text_file(naam_jaap_html, "Shriradhakrishna_Sadhana_PWA-v30.html")
        print(f"[scan] {naam_jaap_html.relative_to(INF_ROOT)}: {len(f)} flagged lines")
        all_findings.extend(f)

    for part in ("shriradhakrishna-stotra-sangrah-part1.json", "shriradhakrishna-stotra-sangrah-part2.json"):
        fp = INF_ROOT / "shriradhakrishna-sanskrit-vangmay" / "adhyatma-shastra" / part
        if fp.exists():
            f = scan_vangmay_sangrah(fp, rk_only=not args.include_vangmay_all)
            print(f"[scan] {fp.relative_to(INF_ROOT)}: {len(f)} flagged lines")
            all_findings.extend(f)

    if args.summary and all_findings:
        grouped: Dict[str, List[str]] = {}
        for _, grp, hits, _ in all_findings:
            grouped.setdefault(grp, set()).update(hits)  # type: ignore[arg-type]
        print(f"\nGrouped summary ({len(grouped)} stotras/files):")
        for grp, hs in sorted(grouped.items(), key=lambda x: (-len(x[1]), x[0])):
            print(f"  {grp}: {sorted(hs)}")
    elif all_findings:
        print(f"\nFlagged findings (showing up to {args.max_print} of {len(all_findings)}):")
        for loc, _, hits, snippet in all_findings[: args.max_print]:
            print(f"  [{loc}] {hits} :: {snippet}")
        if len(all_findings) > args.max_print:
            print(f"  ... (+{len(all_findings) - args.max_print} more)")

    print(f"\nTOTAL unapproved Matri-Pitra Bhava findings: {len(all_findings)}")
    if args.report_only:
        return 0
    return 0 if len(all_findings) == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
