# -*- coding: utf-8 -*-
r"""
Master Builder for 50-Page AgroLensAI Dissertation / Extended Research Monograph
Assembles all preliminary pages, 16 formal chapters, 5 vector SVG diagrams, 10 academic tables,
and 100 scholarly references into an exact 50-page print quality PDF.
"""

import os
import sys
import subprocess
import time

CUR_DIR = os.path.dirname(os.path.abspath(__file__))
PARENT_DIR = os.path.dirname(CUR_DIR)
if PARENT_DIR not in sys.path:
    sys.path.append(PARENT_DIR)

import pypdf
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors

from chap_prelim import PRELIMINARY_HTML
from paper_25_content import NOMENCLATURE_HTML
from paper_25_part1 import SECTION_1_EXPANDED, SECTION_2_EXPANDED
from paper_25_part2 import SECTION_3_EXPANDED
from paper_25_part3 import SECTION_4_EXPANDED, SECTION_5_EXPANDED
from paper_25_part4 import SECTION_6_EXPANDED, SECTION_7_EXPANDED, SECTION_8_EXPANDED
from chap_9_offline import CHAPTER_9_HTML
from chap_10_impl import CHAPTER_10_HTML
from paper_25_part5 import SECTION_9_EXPANDED, TABLE_8_CONFUSION_HTML
from paper_25_part6 import (
    SECTION_10_EXPANDED, TABLE_9_FIELD_HTML, SECTION_11_EXPANDED, TABLE_10_CIBRC_HTML,
    SECTION_12_EXPANDED, SECTION_13_EXPANDED, SECTION_14_EXPANDED, SECTION_15_EXPANDED
)
from references_100 import REFERENCES_100_HTML
from sections_text_part3 import TABLES_HTML
from appendices_expanded import APPENDICES_HTML
from appendices_extra import APPENDICES_EXTRA_HTML

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
CUR_DIR = os.path.dirname(os.path.abspath(__file__))
HTML_50_PATH = os.path.join(CUR_DIR, "agrolensai_50page_master.html")
RAW_PDF_PATH = os.path.join(CUR_DIR, "agrolensai_50page_raw.pdf")
OVERLAY_PDF_PATH = os.path.join(CUR_DIR, "agrolensai_50page_overlay.pdf")
FINAL_PDF_PATH = os.path.join(CUR_DIR, "AgroLensAI_Research_Paper_50Pages_Final.pdf")
DOWNLOADS_PATH = r"C:\Users\suraj\Downloads\AgroLensAI_Research_Paper_50Pages_Final.pdf"
PUBLIC_PATH = os.path.join(r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new\public", "AgroLensAI_Research_Paper_50Pages_Final.pdf")

HTML_50_TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>AgroLensAI: Comprehensive 50-Page Project Dissertation</title>
<style>
  @page {{
    size: A4;
    margin: 18mm 18mm 18mm 18mm;
  }}

  * {{
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}

  body {{
    font-family: 'Times New Roman', Times, 'TeX Gyre Termes', Georgia, serif;
    font-size: 9.95pt;
    line-height: 1.44;
    color: #111111;
    background: #ffffff;
    margin: 0;
    padding: 0;
    text-rendering: optimizeLegibility;
    font-feature-settings: "kern" 1, "liga" 1;
  }}

  .page-break {{
    page-break-before: always;
    break-before: always;
  }}

  .chapter-start {{
    page-break-before: always;
    break-before: always;
    padding-top: 5px;
  }}

  /* Typography */
  h2 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 13pt;
    font-weight: 800;
    color: #0d1117;
    border-bottom: 1.5px solid #0969da;
    padding-bottom: 4px;
    margin-top: 18px;
    margin-bottom: 10px;
    letter-spacing: -0.1px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  h3 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 10.6pt;
    font-weight: 700;
    color: #0969da;
    margin-top: 14px;
    margin-bottom: 6px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  h4 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 9.6pt;
    font-weight: 700;
    color: #24292f;
    margin-top: 11px;
    margin-bottom: 5px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  p {{
    margin: 0 0 9px 0;
    text-align: justify;
    text-justify: inter-word;
    hyphens: auto;
  }}

  ul, ol {{
    margin: 0 0 10px 0;
    padding-left: 20px;
  }}

  li {{
    margin-bottom: 4px;
    text-align: justify;
  }}

  /* Equations */
  .equation-box {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8f9fa;
    border-left: 3.5px solid #1a7f37;
    padding: 6px 14px;
    margin: 9px 0;
    font-family: 'Cambria Math', 'Latin Modern Math', 'Times New Roman', serif;
    font-size: 10pt;
    overflow-x: auto;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .eq-num {{
    font-weight: 700;
    font-size: 8.8pt;
    color: #57606a;
    margin-left: 14px;
  }}

  /* Figures & Captions */
  .figure-container {{
    margin: 15px 0;
    text-align: center;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .figure-caption {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 8.2pt;
    color: #57606a;
    margin-top: 6px;
    line-height: 1.35;
    text-align: justify;
  }}

  /* Algorithms */
  .algorithm-box {{
    border: 1px solid #d0d7de;
    border-top: 2.2px solid #0969da;
    border-bottom: 2.2px solid #0969da;
    background: #ffffff;
    margin: 14px 0;
    padding: 10px 14px;
    font-size: 8.5pt;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .alg-title {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-weight: 700;
    color: #0d1117;
    font-size: 9.2pt;
    margin-bottom: 6px;
    padding-bottom: 4px;
    border-bottom: 1px solid #d0d7de;
  }}

  .alg-code {{
    font-family: 'Consolas', 'Courier New', monospace;
    line-height: 1.42;
    color: #24292f;
  }}

  /* Academic Tables */
  .table-container {{
    margin: 14px 0;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .table-caption {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 8.4pt;
    font-weight: 600;
    color: #24292f;
    margin-bottom: 4px;
    line-height: 1.35;
  }}

  table.academic-table {{
    width: 100%;
    border-collapse: collapse;
    font-size: 7.9pt;
    line-height: 1.25;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    border-top: 2px solid #24292f;
    border-bottom: 2px solid #24292f;
  }}

  table.academic-table th {{
    background: #f6f8fa;
    font-weight: 700;
    color: #0d1117;
    padding: 5px 6px;
    text-align: left;
    border-bottom: 1px solid #57606a;
  }}

  table.academic-table td {{
    padding: 4px 6px;
    border-bottom: 1px solid #eaeef2;
    color: #24292f;
  }}

  tr.highlight-row {{
    background: #f0f7ff;
    font-weight: 600;
  }}

  tr.highlight-row td {{
    border-bottom: 1.2px solid #0969da;
  }}

  /* References */
  .references-list ol {{
    font-size: 8pt;
    line-height: 1.36;
    padding-left: 20px;
    margin: 0;
  }}

  .references-list li {{
    margin-bottom: 5px;
    text-align: justify;
  }}
</style>
<script>
  window.MathJax = {{
    tex: {{
      inlineMath: [['$', '$'], ['\\\\(', '\\\\)']],
      displayMath: [['$$', '$$'], ['\\\\[', '\\\\]']]
    }},
    svg: {{ fontCache: 'global' }}
  }};
</script>
<script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"></script>
</head>
<body>

{preliminary_pages}

<div class="prelim-page page-break">
  <div style="text-align:center; font-size:14pt; font-weight:800; text-decoration:underline; margin:25px 0 15px 0; color:#0d1117;">
    NOMENCLATURE &amp; SYMBOL GLOSSARY
  </div>
  {nomenclature_table}
</div>

<div class="chapter-start">
{chapter_1}
</div>

<div class="chapter-start">
{chapter_2}
{table_1}
</div>

<div class="chapter-start">
{chapter_3}
</div>

<div class="chapter-start">
{chapter_4}
</div>

<div class="chapter-start">
{chapter_5}
</div>

<div class="chapter-start">
{chapter_6}
</div>

<div class="chapter-start">
{chapter_7}
</div>

<div class="chapter-start">
{chapter_8}
</div>

<div class="chapter-start">
{chapter_9}
</div>

<div class="chapter-start">
{chapter_10}
</div>

<div class="chapter-start">
{chapter_11}
{eval_tables}
{table_8}
</div>

<div class="chapter-start">
{chapter_12}
{table_9}
</div>

<div class="chapter-start">
{chapter_13}
{table_10}
</div>

<div class="chapter-start">
{chapter_14}
</div>

<div class="chapter-start">
{chapter_15}
</div>

<div class="chapter-start">
{chapter_16}
</div>

<div class="chapter-start">
{appendices}
</div>

<div class="chapter-start">
{references}
</div>

</body>
</html>
"""

def generate_50_master_html():
    table_1_extracted = TABLES_HTML.split('<div class="table-container">')[1].split('</div>\n</div>')[0] + '</div>'
    eval_tables_extracted = '<div class="table-container">' + '<div class="table-container">'.join(TABLES_HTML.split('<div class="table-container">')[2:])

    html = HTML_50_TEMPLATE.format(
        preliminary_pages=PRELIMINARY_HTML,
        nomenclature_table=NOMENCLATURE_HTML,
        chapter_1=SECTION_1_EXPANDED,
        chapter_2=SECTION_2_EXPANDED,
        table_1=table_1_extracted,
        chapter_3=SECTION_3_EXPANDED,
        chapter_4=SECTION_4_EXPANDED,
        chapter_5=SECTION_5_EXPANDED,
        chapter_6=SECTION_6_EXPANDED,
        chapter_7=SECTION_7_EXPANDED,
        chapter_8=SECTION_8_EXPANDED,
        chapter_9=CHAPTER_9_HTML,
        chapter_10=CHAPTER_10_HTML,
        chapter_11=SECTION_9_EXPANDED,
        eval_tables=eval_tables_extracted,
        table_8=TABLE_8_CONFUSION_HTML,
        chapter_12=SECTION_10_EXPANDED,
        table_9=TABLE_9_FIELD_HTML,
        chapter_13=SECTION_11_EXPANDED,
        table_10=TABLE_10_CIBRC_HTML,
        chapter_14=SECTION_12_EXPANDED,
        chapter_15=SECTION_13_EXPANDED,
        chapter_16=SECTION_14_EXPANDED + "\n" + SECTION_15_EXPANDED,
        appendices=APPENDICES_HTML + "\n" + APPENDICES_EXTRA_HTML,
        references=REFERENCES_100_HTML
    )

    with open(HTML_50_PATH, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"50-Page Master HTML written to: {HTML_50_PATH} ({len(html)} bytes)")
    return HTML_50_PATH

def compile_and_calibrate_50():
    generate_50_master_html()

    if os.path.exists(RAW_PDF_PATH):
        try: os.remove(RAW_PDF_PATH)
        except Exception: pass

    file_uri = "file:///" + HTML_50_PATH.replace("\\", "/")
    cmd = [
        EDGE_PATH,
        "--headless=new",
        "--disable-gpu",
        "--run-all-compositor-stages-before-draw",
        f"--print-to-pdf={RAW_PDF_PATH}",
        "--no-pdf-header-footer",
        file_uri
    ]

    print("Compiling 50-Page Master HTML via Edge Headless...")
    subprocess.run(cmd, capture_output=True, text=True)

    for _ in range(30):
        if os.path.exists(RAW_PDF_PATH) and os.path.getsize(RAW_PDF_PATH) > 1000:
            break
        time.sleep(0.5)

    if not os.path.exists(RAW_PDF_PATH):
        raise FileNotFoundError("Raw PDF compilation failed.")

    reader_raw = pypdf.PdfReader(RAW_PDF_PATH)
    raw_pages = len(reader_raw.pages)
    print(f"=== RAW COMPILED PAGE COUNT: {raw_pages} PAGES ===")

    # Stamp running headers and footers for exact raw_pages
    c = canvas.Canvas(OVERLAY_PDF_PATH, pagesize=A4)
    width, height = A4
    margin_x = 45.0

    for page_num in range(1, raw_pages + 1):
        # Header (Pages 2 to raw_pages)
        if page_num > 1:
            c.setFont("Helvetica", 7.5)
            c.setFillColor(colors.HexColor("#57606a"))
            if page_num % 2 == 0:
                header_text = "VISVESVARAYA TECHNOLOGICAL UNIVERSITY &bull; MAJOR PROJECT DISSERTATION REPORT (2025-2026)"
                c.drawString(margin_x, height - 32, header_text)
            else:
                header_text = "AGROLENSAI: MULTIMODAL FAULT-TOLERANT DIGITAL AGRONOMY DISSERTATION"
                c.drawRightString(width - margin_x, height - 32, header_text)

            c.setStrokeColor(colors.HexColor("#d0d7de"))
            c.setLineWidth(0.5)
            c.line(margin_x, height - 36, width - margin_x, height - 36)

        # Footer (All Pages)
        c.setStrokeColor(colors.HexColor("#d0d7de"))
        c.setLineWidth(0.5)
        c.line(margin_x, 38, width - margin_x, 38)

        c.setFont("Helvetica", 7.5)
        c.setFillColor(colors.HexColor("#57606a"))
        c.drawString(margin_x, 26, "Department of CSE (AIML) &bull; AMC Engineering College, Bengaluru")
        page_str = f"Page {page_num} of {raw_pages}"
        c.drawCentredString(width / 2.0, 26, page_str)
        c.drawRightString(width - margin_x, 26, "VTU-AIML-2026-AL09")

        c.showPage()

    c.save()

    # Merge overlay
    reader_overlay = pypdf.PdfReader(OVERLAY_PDF_PATH)
    writer = pypdf.PdfWriter()

    for idx in range(raw_pages):
        raw_page = reader_raw.pages[idx]
        overlay_page = reader_overlay.pages[idx]
        raw_page.merge_page(overlay_page)
        writer.add_page(raw_page)

    with open(FINAL_PDF_PATH, "wb") as f_out:
        writer.write(f_out)

    # Copy to Downloads and Public folder
    import shutil
    shutil.copy2(FINAL_PDF_PATH, PUBLIC_PATH)
    try:
        shutil.copy2(FINAL_PDF_PATH, DOWNLOADS_PATH)
    except PermissionError:
        print("Note: 50-page PDF in Downloads is open in viewer; updated public/ copy.")

    print("=== 50-PAGE DISSERTATION GENERATION COMPLETED ===")
    print(f"Final PDF: {FINAL_PDF_PATH}")
    print(f"User Downloads: {DOWNLOADS_PATH}")
    print(f"Public Web Server: {PUBLIC_PATH}")
    print(f"Total Page Count: {raw_pages} pages")
    print(f"File Size: {os.path.getsize(FINAL_PDF_PATH) / 1024:.2f} KB")

    return raw_pages

if __name__ == "__main__":
    compile_and_calibrate_50()
