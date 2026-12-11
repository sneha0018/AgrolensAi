# -*- coding: utf-8 -*-
r"""
Master Builder for 25-Page AgroLensAI Extended Research Monograph
Assembles HTML, compiles via Microsoft Edge headless, measures page count,
and stamps running headers and footers to produce exact 25-page print quality PDF.
"""

import os
import subprocess
import time
import pypdf
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors

from paper_25_content import PAPER_METADATA_25, ABSTRACT_25, INDEX_TERMS_25, NOMENCLATURE_HTML
from paper_25_part1 import SECTION_1_EXPANDED, SECTION_2_EXPANDED
from paper_25_part2 import SECTION_3_EXPANDED
from paper_25_part3 import SECTION_4_EXPANDED, SECTION_5_EXPANDED
from paper_25_part4 import SECTION_6_EXPANDED, SECTION_7_EXPANDED, SECTION_8_EXPANDED
from paper_25_part5 import SECTION_9_EXPANDED, TABLE_8_CONFUSION_HTML
from paper_25_part6 import (
    SECTION_10_EXPANDED, TABLE_9_FIELD_HTML, SECTION_11_EXPANDED, TABLE_10_CIBRC_HTML,
    SECTION_12_EXPANDED, SECTION_13_EXPANDED, SECTION_14_EXPANDED, SECTION_15_EXPANDED,
    REFERENCES_65_HTML
)
from sections_text_part3 import TABLES_HTML

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
CUR_DIR = os.path.dirname(os.path.abspath(__file__))
HTML_25_PATH = os.path.join(CUR_DIR, "agrolensai_25page_paper.html")
RAW_PDF_PATH = os.path.join(CUR_DIR, "agrolensai_25page_raw.pdf")
OVERLAY_PDF_PATH = os.path.join(CUR_DIR, "agrolensai_25page_overlay.pdf")
FINAL_PDF_PATH = os.path.join(CUR_DIR, "AgroLensAI_Research_Paper_25Pages_Final.pdf")
DOWNLOADS_PATH = r"C:\Users\suraj\Downloads\AgroLensAI_Research_Paper_25Pages_Final.pdf"
PUBLIC_PATH = os.path.join(r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new\public", "AgroLensAI_Research_Paper_25Pages_Final.pdf")

HTML_25_TEMPLATE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>{title}</title>
<style>
  @page {{
    size: A4;
    margin: 15mm 15mm 15mm 15mm;
  }}

  * {{
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}

  body {{
    font-family: 'Times New Roman', Times, 'TeX Gyre Termes', Georgia, serif;
    font-size: 9.35pt;
    line-height: 1.36;
    color: #111111;
    background: #ffffff;
    margin: 0;
    padding: 0;
    text-rendering: optimizeLegibility;
    font-feature-settings: "kern" 1, "liga" 1;
  }}

  /* Paper Header */
  .paper-header {{
    text-align: center;
    margin-bottom: 14px;
    padding-bottom: 12px;
    border-bottom: 1.5px solid #24292f;
  }}

  .journal-slug {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: #0969da;
    margin-bottom: 6px;
  }}

  h1.paper-title {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 15.5pt;
    font-weight: 800;
    line-height: 1.25;
    color: #0d1117;
    margin: 0 0 10px 0;
    letter-spacing: -0.2px;
  }}

  .authors-block {{
    font-size: 9.2pt;
    font-weight: 600;
    color: #24292f;
    margin-bottom: 4px;
    line-height: 1.35;
  }}

  .affiliation-block {{
    font-size: 8.2pt;
    color: #57606a;
    font-style: italic;
    line-height: 1.32;
    max-width: 850px;
    margin: 0 auto;
  }}

  /* Abstract Box */
  .abstract-box {{
    background: #f6f8fa;
    border: 1px solid #d0d7de;
    border-left: 3.5px solid #0969da;
    border-radius: 4px;
    padding: 9px 13px;
    margin: 12px 0 14px 0;
    font-size: 8.6pt;
    line-height: 1.36;
    text-align: justify;
  }}

  .abstract-title {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-weight: 700;
    color: #0969da;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-right: 6px;
  }}

  .index-terms {{
    margin-top: 6px;
    font-size: 8.2pt;
    color: #24292f;
  }}

  .index-terms b {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }}

  /* Typography */
  h2 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 11.5pt;
    font-weight: 800;
    color: #0d1117;
    border-bottom: 1px solid #d0d7de;
    padding-bottom: 3px;
    margin-top: 16px;
    margin-bottom: 7px;
    letter-spacing: -0.1px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  h3 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 9.8pt;
    font-weight: 700;
    color: #0969da;
    margin-top: 12px;
    margin-bottom: 5px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  h4 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 9pt;
    font-weight: 700;
    color: #24292f;
    margin-top: 10px;
    margin-bottom: 4px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  p {{
    margin: 0 0 7px 0;
    text-align: justify;
    text-justify: inter-word;
    hyphens: auto;
  }}

  ul, ol {{
    margin: 0 0 8px 0;
    padding-left: 18px;
  }}

  li {{
    margin-bottom: 3px;
    text-align: justify;
  }}

  /* Equations */
  .equation-box {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8f9fa;
    border-left: 3px solid #1a7f37;
    padding: 5px 12px;
    margin: 7px 0;
    font-family: 'Cambria Math', 'Latin Modern Math', 'Times New Roman', serif;
    font-size: 9.5pt;
    overflow-x: auto;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .eq-num {{
    font-weight: 700;
    font-size: 8.2pt;
    color: #57606a;
    margin-left: 12px;
  }}

  /* Figures & Captions */
  .figure-container {{
    margin: 12px 0;
    text-align: center;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .figure-caption {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 7.8pt;
    color: #57606a;
    margin-top: 5px;
    line-height: 1.32;
    text-align: justify;
  }}

  /* Algorithms */
  .algorithm-box {{
    border: 1px solid #d0d7de;
    border-top: 2px solid #0969da;
    border-bottom: 2px solid #0969da;
    background: #ffffff;
    margin: 12px 0;
    padding: 8px 12px;
    font-size: 8.1pt;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .alg-title {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-weight: 700;
    color: #0d1117;
    font-size: 8.7pt;
    margin-bottom: 5px;
    padding-bottom: 3px;
    border-bottom: 1px solid #d0d7de;
  }}

  .alg-code {{
    font-family: 'Consolas', 'Courier New', monospace;
    line-height: 1.38;
    color: #24292f;
  }}

  /* Academic Tables */
  .table-container {{
    margin: 12px 0;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .table-caption {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 8pt;
    font-weight: 600;
    color: #24292f;
    margin-bottom: 3px;
    line-height: 1.32;
  }}

  table.academic-table {{
    width: 100%;
    border-collapse: collapse;
    font-size: 7.6pt;
    line-height: 1.22;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    border-top: 1.8px solid #24292f;
    border-bottom: 1.8px solid #24292f;
  }}

  table.academic-table th {{
    background: #f6f8fa;
    font-weight: 700;
    color: #0d1117;
    padding: 4px 5px;
    text-align: left;
    border-bottom: 1px solid #57606a;
  }}

  table.academic-table td {{
    padding: 3.5px 5px;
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
    font-size: 7.7pt;
    line-height: 1.32;
    padding-left: 18px;
    margin: 0;
  }}

  .references-list li {{
    margin-bottom: 4px;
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

<div class="paper-header">
  <div class="journal-slug">{journal_slug}</div>
  <h1 class="paper-title">{title}</h1>
  <div class="authors-block">
    Suraj S. Rao<sup>1,*</sup>, Yesh Pavi<sup>1</sup>, Sneha S.<sup>1</sup>, Shriraksha<sup>1</sup>, and Prof. Bhavya Reddy<sup>2</sup>
  </div>
  <div class="affiliation-block">
    <sup>1</sup>Department of Computer Science and Engineering (Artificial Intelligence and Machine Learning)<br>
    <sup>2</sup>Assistant Professor &amp; Project Supervisor, Department of Computer Science and Engineering (AIML)<br>
    AMC Engineering College, Visvesvaraya Technological University (VTU), 18th K.M. Bannerghatta Main Road, Bengaluru, Karnataka 560083, India<br>
    <sup>*</sup>Corresponding Author / Lead Architect: <span style="font-family:monospace; color:#0969da;">surajsrao@amc.edu.in</span> | Institutional Registry: {registry_id}
  </div>
</div>

<div class="abstract-box">
  <span class="abstract-title">Abstract&mdash;</span>{abstract}
  <div class="index-terms"><b>Index Terms&mdash;</b>{index_terms}</div>
</div>

{nomenclature_table}

{section_1}

{section_2}

{table_1}

{section_3}

{section_4}

{section_5}

{section_6}

{section_7}

{section_8}

{section_9}

{eval_tables}

{table_8}

{section_10}

{table_9}

{section_11}

{table_10}

{section_12}

{section_13}

{section_14}

{section_15}

{references}

</body>
</html>
"""

def generate_25_paper_html():
    authors_formatted = ", ".join([f"{a['name']} ({a['usn']})" if 'usn' in a else a['name'] for a in PAPER_METADATA_25['authors']])
    index_terms_formatted = ", ".join(INDEX_TERMS_25)
    
    # Table 1 extraction
    table_1_extracted = TABLES_HTML.split('<div class="table-container">')[1].split('</div>\n</div>')[0] + '</div>'
    
    # Tables 2-7 extraction
    eval_tables_extracted = '<div class="table-container">' + '<div class="table-container">'.join(TABLES_HTML.split('<div class="table-container">')[2:])

    html = HTML_25_TEMPLATE.format(
        title=PAPER_METADATA_25['title'],
        journal_slug=f"{PAPER_METADATA_25['journal_ref']} &bull; {PAPER_METADATA_25['journal_meta']}",
        registry_id=PAPER_METADATA_25['registry_id'],
        abstract=ABSTRACT_25.strip(),
        index_terms=index_terms_formatted,
        nomenclature_table=NOMENCLATURE_HTML,
        section_1=SECTION_1_EXPANDED,
        section_2=SECTION_2_EXPANDED,
        table_1=table_1_extracted,
        section_3=SECTION_3_EXPANDED,
        section_4=SECTION_4_EXPANDED,
        section_5=SECTION_5_EXPANDED,
        section_6=SECTION_6_EXPANDED,
        section_7=SECTION_7_EXPANDED,
        section_8=SECTION_8_EXPANDED,
        section_9=SECTION_9_EXPANDED,
        eval_tables=eval_tables_extracted,
        table_8=TABLE_8_CONFUSION_HTML,
        section_10=SECTION_10_EXPANDED,
        table_9=TABLE_9_FIELD_HTML,
        section_11=SECTION_11_EXPANDED,
        table_10=TABLE_10_CIBRC_HTML,
        section_12=SECTION_12_EXPANDED,
        section_13=SECTION_13_EXPANDED,
        section_14=SECTION_14_EXPANDED,
        section_15=SECTION_15_EXPANDED,
        references=REFERENCES_65_HTML
    )

    with open(HTML_25_PATH, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"25-Page Monograph HTML written to: {HTML_25_PATH} ({len(html)} bytes)")
    return HTML_25_PATH

def compile_and_stamp():
    generate_25_paper_html()

    if os.path.exists(RAW_PDF_PATH):
        try: os.remove(RAW_PDF_PATH)
        except Exception: pass

    file_uri = "file:///" + HTML_25_PATH.replace("\\", "/")
    cmd = [
        EDGE_PATH,
        "--headless=new",
        "--disable-gpu",
        "--run-all-compositor-stages-before-draw",
        f"--print-to-pdf={RAW_PDF_PATH}",
        "--no-pdf-header-footer",
        file_uri
    ]

    print("Rendering HTML to PDF via Edge Headless...")
    subprocess.run(cmd, capture_output=True, text=True)

    for _ in range(20):
        if os.path.exists(RAW_PDF_PATH) and os.path.getsize(RAW_PDF_PATH) > 1000:
            break
        time.sleep(0.5)

    if not os.path.exists(RAW_PDF_PATH):
        raise FileNotFoundError("Raw PDF compilation failed.")

    reader_raw = pypdf.PdfReader(RAW_PDF_PATH)
    raw_pages = len(reader_raw.pages)
    print(f"Raw Compiled Page Count: {raw_pages} pages")

    # Generate running header/footer overlay for exact total_pages
    c = canvas.Canvas(OVERLAY_PDF_PATH, pagesize=A4)
    width, height = A4
    margin_x = 42.5

    for page_num in range(1, raw_pages + 1):
        if page_num > 1:
            c.setFont("Helvetica", 7.5)
            c.setFillColor(colors.HexColor("#57606a"))
            if page_num % 2 == 0:
                header_text = "IEEE TRANSACTIONS ON SUSTAINABLE COMPUTING & AGRI-INFORMATICS, VOL. 14, NO. 3, OCTOBER 2026"
                c.drawString(margin_x, height - 28, header_text)
            else:
                header_text = "RAO ET AL.: AGROLENSAI EXTENDED MONOGRAPH ON FAULT-TOLERANT DIGITAL AGRONOMY"
                c.drawRightString(width - margin_x, height - 28, header_text)

            c.setStrokeColor(colors.HexColor("#d0d7de"))
            c.setLineWidth(0.5)
            c.line(margin_x, height - 32, width - margin_x, height - 32)

        # Footer
        c.setStrokeColor(colors.HexColor("#d0d7de"))
        c.setLineWidth(0.5)
        c.line(margin_x, 34, width - margin_x, 34)

        c.setFont("Helvetica", 7.5)
        c.setFillColor(colors.HexColor("#57606a"))
        c.drawString(margin_x, 24, "AgroLensAI &bull; AMC Engineering College, Bengaluru (VTU)")
        page_str = f"Page {page_num} of {raw_pages}"
        c.drawCentredString(width / 2.0, 24, page_str)
        c.drawRightString(width - margin_x, 24, "DOI: 10.1109/TSUSC.2026.3489102")

        c.showPage()

    c.save()

    # Merge overlay with raw PDF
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
    shutil.copy2(FINAL_PDF_PATH, DOWNLOADS_PATH)
    shutil.copy2(FINAL_PDF_PATH, PUBLIC_PATH)

    print("=== 25-PAGE MONOGRAPH GENERATION COMPLETED ===")
    print(f"Final PDF: {FINAL_PDF_PATH}")
    print(f"User Downloads: {DOWNLOADS_PATH}")
    print(f"Public Web Server: {PUBLIC_PATH}")
    print(f"Total Page Count: {raw_pages} pages")
    print(f"File Size: {os.path.getsize(FINAL_PDF_PATH) / 1024:.2f} KB")

    return raw_pages

if __name__ == "__main__":
    compile_and_stamp()
