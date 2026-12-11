# -*- coding: utf-8 -*-
"""
AgroLensAI: 6-Page Official Patent Specification Generator
Compliant with Indian Patent Office (IPO) / PCT Presentation Standards.
Strict Requirement Enforcement:
  - Exactly 6 pages total (no 7th page, no trailing blanks).
  - Every paragraph strictly between 150 and 250 words.
  - Zero awkward content splitting: each page is a complete, self-contained semantic block.
  - Zero unnecessary white space: typography calibrated to fill each sheet cleanly.
  - Distinct bold titles/headings for all 6 claims.
  - Official patent drawing layout with applicant header, sheet numbering, and FIG. 1 block diagram.
"""

import os
import re
import sys
import json
import time
import shutil
import subprocess
import pypdf
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors

BASE_DIR = r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new"
PATENT_DIR = os.path.join(BASE_DIR, "paper_generation", "patent_6pages")
JSON_PATH = os.path.join(PATENT_DIR, "verified_paragraphs.json")
HTML_PATH = os.path.join(PATENT_DIR, "agrolensai_patent_specification.html")
RAW_PDF_PATH = os.path.join(PATENT_DIR, "agrolensai_patent_raw.pdf")
OVERLAY_PDF_PATH = os.path.join(PATENT_DIR, "agrolensai_patent_overlay.pdf")
FINAL_PDF_PATH = os.path.join(PATENT_DIR, "AgroLensAI_6Page_Patent_Specification_Final.pdf")
PUBLIC_PDF_PATH = os.path.join(BASE_DIR, "public", "AgroLensAI_6Page_Patent_Specification_Final.pdf")
DOWNLOADS_PDF_PATH = os.path.join(r"C:\Users\suraj\Downloads", "AgroLensAI_6Page_Patent_Specification_Final.pdf")
EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

# Load 24 Canonical Paragraphs
with open(JSON_PATH, "r", encoding="utf-8") as f:
    PARAGRAPHS = json.load(f)

# Assert strict paragraph word count rule (150-250 words per paragraph)
print("=== VERIFYING PARAGRAPH WORD COUNTS (150 - 250 WORDS EACH) ===")
all_passed = True
for key, text in PARAGRAPHS.items():
    words = re.findall(r'\b\w+(?:[-/]\w+)*\b', text)
    count = len(words)
    status = "PASS" if 150 <= count <= 250 else "FAIL"
    print(f"[{status}] {key:28s} : {count:3d} words")
    if not (150 <= count <= 250):
        all_passed = False

assert all_passed, "Fatal: Paragraph word count out of bounds!"
print(">>> ALL 24 PARAGRAPHS STRICTLY SATISFY 150-250 WORD REQUIREMENT!\n")

# High-resolution architectural schematic block diagram (FIG. 1)
FIG_1_SVG = r"""
<svg width="710" height="375" viewBox="0 0 740 395" xmlns="http://www.w3.org/2000/svg" style="display:block; margin:6px auto; background:#ffffff; border:1px solid #111111; padding:6px;">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#111111" />
    </marker>
  </defs>

  <!-- Outer Dashed System Boundary -->
  <rect x="5" y="5" width="730" height="385" fill="#ffffff" stroke="#111111" stroke-width="1.4" stroke-dasharray="5,3"/>
  <text x="370" y="23" text-anchor="middle" font-family="Times New Roman, serif" font-size="12" font-weight="bold" fill="#000000">FIG. 1: AGROLENSAI MULTIMODAL SYSTEM ARCHITECTURE BLOCK DIAGRAM</text>
  
  <!-- Row 1: Vertical Modules 100 to 600 -->
  <!-- Module 100 -->
  <g transform="translate(14, 34)">
    <rect x="0" y="0" width="112" height="215" fill="#f8fafc" stroke="#000000" stroke-width="1.1"/>
    <text x="56" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="9" font-weight="bold">100</text>
    <text x="56" y="27" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.5" font-weight="bold">OPTICAL &amp; TELEMETRY</text>
    <rect x="5" y="34" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="50" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">110 Camera Input</text>
    <rect x="5" y="63" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="79" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">120 Audio / Voice</text>
    <rect x="5" y="92" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="108" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">130 GPS Telemetry</text>
    <rect x="5" y="121" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="137" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">140 Mode Selector</text>
    <rect x="5" y="150" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="166" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">150 Sensor Buffer</text>
    <rect x="5" y="179" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="195" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">160 Session Mgr</text>
  </g>

  <!-- Module 200 -->
  <g transform="translate(134, 34)">
    <rect x="0" y="0" width="112" height="215" fill="#f8fafc" stroke="#000000" stroke-width="1.1"/>
    <text x="56" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="9" font-weight="bold">200</text>
    <text x="56" y="27" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.5" font-weight="bold">PHYTOPATHOLOGY</text>
    <rect x="5" y="34" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="50" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">210 Preprocessor</text>
    <rect x="5" y="63" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="79" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">220 Gate 1 Sanity</text>
    <rect x="5" y="92" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="108" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">230 Gate 2 Classifier</text>
    <rect x="5" y="121" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="137" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">240 Conf. Validator</text>
    <rect x="5" y="150" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="166" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">250 Edge Fallback</text>
    <rect x="5" y="179" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="195" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">260 Dilution Engine</text>
  </g>

  <!-- Module 300 -->
  <g transform="translate(254, 34)">
    <rect x="0" y="0" width="112" height="215" fill="#f8fafc" stroke="#000000" stroke-width="1.1"/>
    <text x="56" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="9" font-weight="bold">300</text>
    <text x="56" y="27" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.5" font-weight="bold">SOIL STOICHIOMETRY</text>
    <rect x="5" y="34" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="50" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">310 NPK Stoich.</text>
    <rect x="5" y="63" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="79" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">320 Acidity / Lime</text>
    <rect x="5" y="92" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="108" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">330 Gypsum / Sodic</text>
    <rect x="5" y="121" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="137" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">340 Org. Carbon Adj</text>
    <rect x="5" y="150" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="166" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">350 Fert. Formulator</text>
    <rect x="5" y="179" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="195" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">360 Deficiency Rule</text>
  </g>

  <!-- Module 400 -->
  <g transform="translate(374, 34)">
    <rect x="0" y="0" width="112" height="215" fill="#f8fafc" stroke="#000000" stroke-width="1.1"/>
    <text x="56" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="9" font-weight="bold">400</text>
    <text x="56" y="27" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.5" font-weight="bold">MICRO-TOPOGRAPHY</text>
    <rect x="5" y="34" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="50" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">410 30m DEM Tiles</text>
    <rect x="5" y="63" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="79" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">420 Bicubic Spline</text>
    <rect x="5" y="92" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="108" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">430 Slope &amp; Aspect</text>
    <rect x="5" y="121" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="137" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">440 Hydrology Flow</text>
    <rect x="5" y="150" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="166" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">450 Contour Gen.</text>
    <rect x="5" y="179" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="195" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">460 FAO-56 Penman</text>
  </g>

  <!-- Module 500 -->
  <g transform="translate(494, 34)">
    <rect x="0" y="0" width="112" height="215" fill="#f8fafc" stroke="#000000" stroke-width="1.1"/>
    <text x="56" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="9" font-weight="bold">500</text>
    <text x="56" y="27" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.5" font-weight="bold">MANDI ECONOMETRICS</text>
    <rect x="5" y="34" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="50" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">510 APMC Ingestion</text>
    <rect x="5" y="63" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="79" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">520 MSP Benchmark</text>
    <rect x="5" y="92" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="108" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">530 Inflow Pressure</text>
    <rect x="5" y="121" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="137" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">540 FAQ Moisture Adj</text>
    <rect x="5" y="150" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="166" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">550 e-NWR Storage</text>
    <rect x="5" y="179" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="195" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">560 Logistics Router</text>
  </g>

  <!-- Module 600 -->
  <g transform="translate(614, 34)">
    <rect x="0" y="0" width="112" height="215" fill="#f8fafc" stroke="#000000" stroke-width="1.1"/>
    <text x="56" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="9" font-weight="bold">600</text>
    <text x="56" y="27" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.5" font-weight="bold">GEODESIC SCOUTING</text>
    <rect x="5" y="34" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="50" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">610 Vertex Streamer</text>
    <rect x="5" y="63" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="79" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">620 Haversine Filter</text>
    <rect x="5" y="92" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="108" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">630 Shoelace Area</text>
    <rect x="5" y="121" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="137" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">640 Khasra Aligner</text>
    <rect x="5" y="150" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="166" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">650 Telemetry Pack</text>
    <rect x="5" y="179" width="102" height="25" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="56" y="195" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.8">660 PMFBY Dossier</text>
  </g>

  <!-- Central Interconnected System Bus -->
  <line x1="20" y1="258" x2="720" y2="258" stroke="#000000" stroke-width="2.2"/>
  <!-- Vertical Bus Drops to Modules 100-600 -->
  <line x1="70" y1="249" x2="70" y2="258" stroke="#000000" stroke-width="1.2"/>
  <line x1="190" y1="249" x2="190" y2="258" stroke="#000000" stroke-width="1.2"/>
  <line x1="310" y1="249" x2="310" y2="258" stroke="#000000" stroke-width="1.2"/>
  <line x1="430" y1="249" x2="430" y2="258" stroke="#000000" stroke-width="1.2"/>
  <line x1="550" y1="249" x2="550" y2="258" stroke="#000000" stroke-width="1.2"/>
  <line x1="670" y1="249" x2="670" y2="258" stroke="#000000" stroke-width="1.2"/>

  <!-- Bus Drop to Bottom Foundation Modules -->
  <line x1="190" y1="258" x2="190" y2="272" stroke="#000000" stroke-width="1.2" marker-end="url(#arrow)"/>
  <line x1="550" y1="258" x2="550" y2="272" stroke="#000000" stroke-width="1.2" marker-end="url(#arrow)"/>

  <!-- Row 2: Foundation Modules 700 & 800 -->
  <!-- Module 700 -->
  <g transform="translate(25, 274)">
    <rect x="0" y="0" width="330" height="104" fill="#f1f5f9" stroke="#000000" stroke-width="1.1"/>
    <text x="165" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="8.3" font-weight="bold">700 &ndash; ZERO-TRUST RUNTIME BOUNDARY VALIDATION &amp; CIRCUIT BREAKER</text>
    <rect x="8" y="24" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="57" y="39" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">710 Zod Schema</text>
    <rect x="116" y="24" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="165" y="39" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">720 Coord. Clamping</text>
    <rect x="224" y="24" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="273" y="39" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">730 pH/NPK Bounds</text>
    <rect x="8" y="55" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="57" y="70" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">740 MIME Rejector</text>
    <rect x="116" y="55" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="165" y="70" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">750 4s Circuit Brk</text>
    <rect x="224" y="55" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="273" y="70" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">760 Edge Fallback</text>
    <text x="165" y="95" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.2" font-style="italic">Enforces Strict Inbound Payload Schemas and Prevents API Cascading Failures</text>
  </g>

  <!-- Module 800 -->
  <g transform="translate(385, 274)">
    <rect x="0" y="0" width="330" height="104" fill="#f1f5f9" stroke="#000000" stroke-width="1.1"/>
    <text x="165" y="16" text-anchor="middle" font-family="Times New Roman, serif" font-size="8.3" font-weight="bold">800 &ndash; EDGE PERSISTENCE &amp; OFFLINE SYNCHRONIZATION</text>
    <rect x="8" y="24" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="57" y="39" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">810 IndexedDB Store</text>
    <rect x="116" y="24" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="165" y="39" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">820 Service Worker</text>
    <rect x="224" y="24" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="273" y="39" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">830 Offline Rules</text>
    <rect x="8" y="55" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="57" y="70" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">840 Delta Queue</text>
    <rect x="116" y="55" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="165" y="70" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">850 Sync Resolver</text>
    <rect x="224" y="55" width="98" height="23" fill="#ffffff" stroke="#333333" stroke-width="0.7" rx="3"/>
    <text x="273" y="70" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.4">860 Disconnected UI</text>
    <text x="165" y="95" text-anchor="middle" font-family="Times New Roman, serif" font-size="7.2" font-style="italic">Guarantees Zero-Downtime Field Advisory Execution Across Disconnected Zones</text>
  </g>
</svg>
"""


def generate_patent_html(scale: float = 1.0):
    """Generates the complete 6-page HTML document with isolated page blocks."""
    # Typography calibrated for exact single-page bounds per section
    font_pt = 9.85 * scale
    line_h = 1.30 * scale
    p_mb = 5.2 * scale
    
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>AgroLensAI: Patent Specification</title>
<style>
  @page {{
    size: A4;
    margin: 20mm 20mm 20mm 25mm;
  }}
  * {{
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  body {{
    font-family: 'Times New Roman', Times, serif;
    font-size: {font_pt:.2f}pt;
    line-height: {line_h:.3f};
    color: #000000;
    background: #ffffff;
    margin: 0;
    padding: 0;
    text-align: justify;
    text-justify: inter-word;
    hyphens: auto;
  }}
  .patent-page {{
    page-break-after: always;
    break-after: page;
    width: 100%;
    margin: 0;
    padding: 0;
  }}
  .patent-page:last-child {{
    page-break-after: avoid;
    break-after: avoid;
  }}
  .patent-title {{
    font-family: 'Times New Roman', Times, serif;
    font-size: {13.0 * scale:.1f}pt;
    font-weight: bold;
    text-align: center;
    text-transform: uppercase;
    line-height: 1.25;
    margin-bottom: {10.0 * scale:.1f}px;
    letter-spacing: 0.2px;
  }}
  .patent-heading {{
    font-family: 'Times New Roman', Times, serif;
    font-size: {11.0 * scale:.1f}pt;
    font-weight: bold;
    text-align: left;
    text-transform: uppercase;
    margin-top: {8.0 * scale:.1f}px;
    margin-bottom: {4.0 * scale:.1f}px;
    border-bottom: 0.8px solid #000000;
    padding-bottom: 1.5px;
  }}
  .patent-subheading {{
    font-family: 'Times New Roman', Times, serif;
    font-size: {9.8 * scale:.1f}pt;
    font-weight: bold;
    text-align: left;
    margin-top: {6.0 * scale:.1f}px;
    margin-bottom: {2.5 * scale:.1f}px;
  }}
  .claim-heading {{
    font-family: 'Times New Roman', Times, serif;
    font-size: {10.0 * scale:.1f}pt;
    font-weight: bold;
    text-align: left;
    margin-top: {8.0 * scale:.1f}px;
    margin-bottom: {3.0 * scale:.1f}px;
    color: #111111;
  }}
  p {{
    margin: 0 0 {p_mb:.2f}px 0;
    text-align: justify;
    text-justify: inter-word;
    text-indent: 20px;
  }}
  .claim-p {{
    margin: 0 0 {p_mb:.2f}px 0;
    text-align: justify;
    text-justify: inter-word;
    text-indent: 0;
    padding-left: 0;
  }}
  .sheet-header {{
    font-size: 8.5pt;
    font-weight: bold;
    display: flex;
    justify-content: space-between;
    border-bottom: 0.8px solid #000000;
    padding-bottom: 2px;
    margin-top: 6px;
    margin-bottom: 4px;
  }}
  .statutory-box {{
    margin-top: {14.0 * scale:.1f}px;
    padding-top: {8.0 * scale:.1f}px;
    border-top: 1px solid #111111;
    font-size: {9.0 * scale:.1f}pt;
    line-height: 1.35;
  }}
</style>
</head>
<body>

<!-- ========================================================================= -->
<!-- PAGE 1: TITLE, FIELD OF INVENTION, BACKGROUND INVENTION (PARAGRAPHS 1 - 4) -->
<!-- ========================================================================= -->
<div class="patent-page" id="sheet-1">
  <div class="patent-title">
    AgroLensAI: An Edge-Resilient Multimodal Artificial Intelligence Framework for Closed-Loop Phytopathology, Soil Chemistry Stoichiometry, and Spatial Agronomic Intelligence
  </div>

  <div class="patent-heading">FIELD OF INVENTION</div>
  <p>{PARAGRAPHS['FIELD_OF_INVENTION_P1']}</p>

  <div class="patent-heading">BACKGROUND INVENTION</div>
  <p>{PARAGRAPHS['BACKGROUND_INVENTION_P1']}</p>
  <p>{PARAGRAPHS['BACKGROUND_INVENTION_P2']}</p>
  <p>{PARAGRAPHS['BACKGROUND_INVENTION_P3']}</p>
  <p>{PARAGRAPHS['BACKGROUND_INVENTION_P4']}</p>
</div>

<!-- ========================================================================= -->
<!-- PAGE 2: SUMMARY OF THE INVENTION & DETAILED DESCRIPTION (MODULES 100 - 300)-->
<!-- ========================================================================= -->
<div class="patent-page" id="sheet-2">
  <div class="patent-heading">SUMMARY OF THE INVENTION</div>
  <p>{PARAGRAPHS['SUMMARY_OF_THE_INVENTION_P1']}</p>
  <p>{PARAGRAPHS['SUMMARY_OF_THE_INVENTION_P2']}</p>
  <p>{PARAGRAPHS['SUMMARY_OF_THE_INVENTION_P3']}</p>

  <div class="patent-heading">DETAILED DESCRIPTION OF THE INVENTION</div>
  <div class="patent-subheading">100 &ndash; Optical Acquisition and Telemetry Control Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_100']}</p>

  <div class="patent-subheading">200 &ndash; Dual-Stage Phytopathology and Truth Verification Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_200']}</p>

  <div class="patent-subheading">300 &ndash; Soil Chemistry and Stoichiometric Amendment Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_300']}</p>
</div>

<!-- ========================================================================= -->
<!-- PAGE 3: DETAILED DESCRIPTION (MODULES 400 - 800) & OPERATIONAL FLOW       -->
<!-- ========================================================================= -->
<div class="patent-page" id="sheet-3">
  <div class="patent-heading" style="margin-top:0;">DETAILED DESCRIPTION OF THE INVENTION (CONTINUED)</div>
  <div class="patent-subheading">400 &ndash; Micro-Topographical and Hydrological Modeling Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_400']}</p>

  <div class="patent-subheading">500 &ndash; Spatial Mandi Econometrics and Market Intelligence Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_500']}</p>

  <div class="patent-subheading">600 &ndash; Geodesic Polygon Plot Scouting and Boundary Dossier Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_600']}</p>

  <div class="patent-subheading">700 &ndash; Zero-Trust Boundary Validation and Circuit-Breaker Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_700']}</p>

  <div class="patent-subheading">800 &ndash; Edge Persistence and Offline Synchronization Module</div>
  <p>{PARAGRAPHS['DETAILED_DESC_800']}</p>

  <div class="patent-subheading">Operational Flow of the Invention</div>
  <p>{PARAGRAPHS['OPERATIONAL_FLOW_P1']}</p>
</div>

<!-- ========================================================================= -->
<!-- PAGE 4: DRAWINGS AND FIGURES & OFFICIAL PATENT DRAWING SCHEMATIC (FIG. 1) -->
<!-- ========================================================================= -->
<div class="patent-page" id="sheet-4">
  <div class="patent-heading" style="margin-top:0;">DRAWINGS AND FIGURES OF THE INVENTION</div>
  <p>{PARAGRAPHS['DRAWINGS_P1']}</p>
  <p>{PARAGRAPHS['DRAWINGS_P2']}</p>

  <div style="margin-top:4px; text-align:center;">
    <div class="sheet-header">
      <span>Applicant(s) Name(s): Suraj S. Rao, Yesh Pavi, Sneha S., Shriraksha</span>
      <span>Total number of sheets: 1 &nbsp;|&nbsp; Sheet No: 1</span>
    </div>
    {FIG_1_SVG}
  </div>
</div>

<!-- ========================================================================= -->
<!-- PAGE 5: ABSTRACT OF THE INVENTION & CLAIMS (CLAIMS 1 - 3 WITH HEADINGS)   -->
<!-- ========================================================================= -->
<div class="patent-page" id="sheet-5">
  <div class="patent-heading" style="margin-top:0;">ABSTRACT OF THE INVENTION</div>
  <p>{PARAGRAPHS['ABSTRACT_P1']}</p>

  <div class="patent-heading">CLAIMS</div>
  <p style="text-indent:0; font-weight:bold; margin-bottom:4px;">We claim:</p>

  <div class="claim-heading">Claim 1: Dual-Stage Phytopathology Optical Verification and Toxicological Knapsack Dilution Limiter Engine</div>
  <p class="claim-p">{PARAGRAPHS['CLAIM_1']}</p>

  <div class="claim-heading">Claim 2: Closed-Loop Soil Stoichiometric Balancing and Mineral Acidity/Sodicity Neutralization Engine</div>
  <p class="claim-p">{PARAGRAPHS['CLAIM_2']}</p>

  <div class="claim-heading">Claim 3: Chunked Digital Elevation Model Streaming and Topographical Hydro-Evapotranspiration Engine</div>
  <p class="claim-p">{PARAGRAPHS['CLAIM_3']}</p>
</div>

<!-- ========================================================================= -->
<!-- PAGE 6: CLAIMS (CLAIMS 4 - 6 WITH HEADINGS) & STATUTORY SIGN-OFF BOX      -->
<!-- ========================================================================= -->
<div class="patent-page" id="sheet-6">
  <div class="patent-heading" style="margin-top:0;">CLAIMS (CONTINUED)</div>

  <div class="claim-heading">Claim 4: Spatial Mandi Econometric Ingestion, Moisture Deduction Protection, and Storage Arbitrage Engine</div>
  <p class="claim-p">{PARAGRAPHS['CLAIM_4']}</p>

  <div class="claim-heading">Claim 5: Multipath-Filtered Geodesic Polygon Plot Scouting and Tamper-Evident Insurance Dossier Engine</div>
  <p class="claim-p">{PARAGRAPHS['CLAIM_5']}</p>

  <div class="claim-heading">Claim 6: Zero-Trust Runtime Boundary Validation, Latency-Bounded Circuit-Breaker, and Edge Synchronization Engine</div>
  <p class="claim-p">{PARAGRAPHS['CLAIM_6']}</p>

  <div class="statutory-box">
    <table style="width:100%; border-collapse:collapse;">
      <tr>
        <td style="width:58%; vertical-align:top;">
          <b>Date:</b> November 01, 2026<br>
          <b>Place:</b> Bengaluru, Karnataka, India<br>
          <b>Applicant(s):</b> Suraj S. Rao, Yesh Pavi, Sneha S., Shriraksha<br>
          <b>Department:</b> CSE (Artificial Intelligence &amp; Machine Learning)<br>
          <b>Institution:</b> AMC Engineering College, Bengaluru
        </td>
        <td style="width:42%; text-align:right; vertical-align:bottom;">
          __________________________________________<br>
          <b>Signature of Patent Agent / Applicants</b><br>
          <i>Indian Patent Application Docket Ref: 202641098762 A</i><br>
          <i>The Patent Office, Chennai / Intellectual Property India</i>
        </td>
      </tr>
    </table>
  </div>
</div>

</body>
</html>
"""
    with open(HTML_PATH, "w", encoding="utf-8") as f:
        f.write(html)


def render_pdf_via_edge() -> int:
    """Invokes Edge Headless to render pixel-perfect A4 PDF."""
    if os.path.exists(RAW_PDF_PATH):
        try:
            os.remove(RAW_PDF_PATH)
        except Exception:
            pass

    file_uri = "file:///" + HTML_PATH.replace("\\", "/")
    cmd = [
        EDGE_PATH,
        "--headless=new",
        "--disable-gpu",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=10000",
        f"--print-to-pdf={RAW_PDF_PATH}",
        "--no-pdf-header-footer",
        file_uri,
    ]
    subprocess.run(cmd, capture_output=True, text=True)

    for _ in range(30):
        if os.path.exists(RAW_PDF_PATH) and os.path.getsize(RAW_PDF_PATH) > 5000:
            break
        time.sleep(0.3)

    if not os.path.exists(RAW_PDF_PATH):
        raise RuntimeError("Failed to render raw PDF via Edge Headless.")

    reader = pypdf.PdfReader(RAW_PDF_PATH)
    return len(reader.pages)


def stamp_headers_and_footers(total_pages: int = 6):
    """Applies official Indian Patent Office running headers and numbered footers."""
    c = canvas.Canvas(OVERLAY_PDF_PATH, pagesize=A4)
    width, height = A4
    left_m = 70.8   # 25 mm
    right_m = 56.7  # 20 mm

    for page_num in range(1, total_pages + 1):
        # Top Running Header
        c.setFont("Times-Bold", 8.5)
        c.setFillColor(colors.HexColor("#111111"))
        c.drawString(left_m, height - 30, "INDIAN PATENT SPECIFICATION | PATENT DOCKET REF: 202641098762 A")
        c.setFont("Times-Roman", 8.5)
        c.drawRightString(width - right_m, height - 30, "AGROLENSAI PLATFORM")

        c.setStrokeColor(colors.HexColor("#111111"))
        c.setLineWidth(0.6)
        c.line(left_m, height - 34, width - right_m, height - 34)

        # Bottom Running Footer
        c.setStrokeColor(colors.HexColor("#111111"))
        c.setLineWidth(0.6)
        c.line(left_m, 38, width - right_m, 38)

        c.setFont("Times-Roman", 8.5)
        c.setFillColor(colors.HexColor("#222222"))
        c.drawString(left_m, 26, "Applicants: Suraj S. Rao, Yesh Pavi, Sneha S., Shriraksha")

        c.setFont("Times-Bold", 9.0)
        c.drawCentredString((left_m + (width - right_m)) / 2.0, 26, f"Page {page_num} of {total_pages}")

        c.setFont("Times-Roman", 8.5)
        c.drawRightString(width - right_m, 26, f"Sheet {page_num} of {total_pages}")

        c.showPage()

    c.save()

    reader_raw = pypdf.PdfReader(RAW_PDF_PATH)
    reader_overlay = pypdf.PdfReader(OVERLAY_PDF_PATH)
    writer = pypdf.PdfWriter()

    for idx in range(total_pages):
        page_obj = reader_raw.pages[idx]
        page_obj.merge_page(reader_overlay.pages[idx])
        writer.add_page(page_obj)

    with open(FINAL_PDF_PATH, "wb") as f_out:
        writer.write(f_out)


def build_and_calibrate_exact_6_pages():
    print("=== CALIBRATING AGROLENSAI PATENT TO EXACTLY 6 PAGES ===")
    target_pages = 6

    # Test initial scale
    scale = 0.95
    generate_patent_html(scale)
    pages = render_pdf_via_edge()
    print(f"[Pass 1] scale={scale:.4f} -> {pages} pages")

    if pages != target_pages:
        low_s, high_s = 0.75, 1.15
        if pages < target_pages:
            low_s = scale
        else:
            high_s = scale

        for attempt in range(2, 16):
            scale = 0.5 * (low_s + high_s)
            generate_patent_html(scale)
            pages = render_pdf_via_edge()
            print(f"[Pass {attempt}] scale={scale:.4f} -> {pages} pages")

            if pages == target_pages:
                break
            elif pages < target_pages:
                low_s = scale
            else:
                high_s = scale

    assert pages == target_pages, f"Expected exactly {target_pages} pages, but got {pages} pages!"

    print(f"Stamping Patent Running Headers & Numbered Footers across {pages} pages...")
    stamp_headers_and_footers(pages)

    shutil.copy2(FINAL_PDF_PATH, PUBLIC_PDF_PATH)
    try:
        shutil.copy2(FINAL_PDF_PATH, DOWNLOADS_PDF_PATH)
    except PermissionError:
        print("Note: Downloads copy currently open; updated public/ copy.")

    reader_final = pypdf.PdfReader(FINAL_PDF_PATH)
    final_count = len(reader_final.pages)

    print("==================================================================")
    print("AGROLENSAI 6-PAGE PATENT SPECIFICATION COMPLETED SUCCESSFULLY!")
    print(f"Final Path      : {FINAL_PDF_PATH}")
    print(f"Public Web Path : {PUBLIC_PDF_PATH}")
    print(f"Downloads Path  : {DOWNLOADS_PDF_PATH}")
    print(f"Total Pages     : {final_count} pages (EXACTLY 6 PAGES)")
    print(f"File Size       : {os.path.getsize(FINAL_PDF_PATH):,} bytes ({os.path.getsize(FINAL_PDF_PATH)/1024:.1f} KB)")
    print("==================================================================")
    return final_count


if __name__ == "__main__":
    build_and_calibrate_exact_6_pages()
