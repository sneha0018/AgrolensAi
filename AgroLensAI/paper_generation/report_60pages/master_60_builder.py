# -*- coding: utf-8 -*-
"""
AgroLensAI 60-Page Master Dissertation Builder & PDF Compiler
Generates:
  1. agrolensai_60page_master.html (All 60 discrete page containers)
  2. agrolensai_60page_raw.pdf (Compiled via Edge Headless)
  3. agrolensai_60page_overlay.pdf (ReportLab running headers & dual Roman/Arabic numbering)
  4. AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf (Final merged dissertation)
Copies to:
  - public/AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf
  - C:/Users/suraj/Downloads/AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf
"""

import os
import sys
import shutil
import subprocess
from pathlib import Path
from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

BASE_DIR = Path(r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new\paper_generation\report_60pages")
PROJECT_ROOT = Path(r"C:\Users\suraj\Downloads\AGRO MAJOR POREJCT\agrolensai new")
PUBLIC_DIR = PROJECT_ROOT / "public"
DOWNLOADS_DIR = Path(r"C:\Users\suraj\Downloads")

sys.path.insert(0, str(BASE_DIR))

import pages_prelim
import pages_chap1_4
import pages_chap5_8
import pages_chap9_13
import pages_chap14_17
import pages_ref_appendices

def assemble_html():
    modules = [
        pages_prelim,
        pages_chap1_4,
        pages_chap5_8,
        pages_chap9_13,
        pages_chap14_17,
        pages_ref_appendices,
    ]

    page_dict = {}
    for m in modules:
        for attr in dir(m):
            if attr.startswith("PAGE_") and attr.endswith("_HTML"):
                num = int(attr.split("_")[1])
                page_dict[num] = getattr(m, attr)

    print(f"[BUILDER] Loaded {len(page_dict)} page templates.")
    assert len(page_dict) == 60, f"Expected 60 pages, but found {len(page_dict)}!"

    css = """
  @page {
    size: A4;
    margin: 16mm 20mm 16mm 25mm;
  }
  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    font-family: 'Times New Roman', Times, 'TeX Gyre Termes', Georgia, serif;
    font-size: 10.0pt;
    line-height: 1.42;
    color: #111111;
    background: #ffffff;
    margin: 0;
    padding: 0;
    text-align: justify;
    text-justify: inter-word;
  }
  .report-page {
    page-break-after: always;
    break-after: page;
    height: 254mm;
    max-height: 254mm;
    overflow: hidden;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
  }
  .report-page:last-child {
    page-break-after: avoid;
    break-after: avoid;
  }
  .report-chapter-header {
    border-top: 1.8px solid #0f172a;
    border-bottom: 1.8px solid #0f172a;
    padding: 6px 0;
    margin-bottom: 12px;
  }
  .report-appendix-header {
    border-top: 1.5px solid #0284c7;
    border-bottom: 1.5px solid #0284c7;
    padding: 5px 0;
    margin-bottom: 10px;
  }
  .chap-badge {
    font-size: 11pt;
    font-weight: 700;
    text-transform: uppercase;
    color: #0f172a;
  }
  .chap-main-title {
    font-size: 13pt;
    font-weight: 700;
    text-align: center;
    text-transform: uppercase;
    color: #0f172a;
  }
  h2 { font-size: 13pt; font-weight: 700; margin: 10px 0 6px 0; text-transform: uppercase; }
  h3 { font-size: 11pt; font-weight: 700; margin: 8px 0 4px 0; }
  h4 { font-size: 10pt; font-weight: 700; margin: 6px 0 3px 0; }
  p { margin: 0 0 6px 0; }
  ul, ol { margin: 0 0 6px 0; padding-left: 20px; }
  li { margin-bottom: 3px; }
  table.report-table, table.academic-table {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0;
    font-size: 8.8pt;
  }
  table.report-table th, table.report-table td,
  table.academic-table th, table.academic-table td {
    border: 1px solid #1e293b;
    padding: 4px 6px;
    vertical-align: top;
  }
  table.report-table th, table.academic-table th {
    background: #f1f5f9;
    font-weight: 700;
    color: #0f172a;
  }
  .code-block {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-left: 3px solid #0284c7;
    padding: 6px 8px;
    margin: 6px 0;
    font-family: 'Courier New', monospace;
    font-size: 8pt;
    line-height: 1.25;
    white-space: pre-wrap;
  }
  .algorithm-box {
    border: 1.5px solid #0f172a;
    background: #ffffff;
    margin: 6px 0;
    padding: 6px 10px;
  }
  .algorithm-header {
    font-weight: 700;
    font-size: 9.5pt;
    border-bottom: 1px solid #0f172a;
    padding-bottom: 3px;
    margin-bottom: 4px;
  }
  .algorithm-body {
    font-family: 'Courier New', monospace;
    font-size: 8pt;
    line-height: 1.25;
    white-space: pre-wrap;
  }
  .equation-box {
    background: #f8fafc;
    border-left: 3px solid #0f172a;
    padding: 4px 8px;
    margin: 6px 0;
    font-family: 'Cambria Math', serif;
    font-size: 9.5pt;
    display: flex;
    justify-content: space-between;
  }
  .info-callout {
    background: #f0fdf4;
    border-left: 3px solid #16a34a;
    padding: 6px 10px;
    margin: 6px 0;
    font-size: 9pt;
  }
  .warning-callout {
    background: #fefce8;
    border-left: 3px solid #ca8a04;
    padding: 6px 10px;
    margin: 6px 0;
    font-size: 9pt;
  }
  .signature-box {
    display: flex;
    justify-content: space-between;
    margin-top: 30px;
  }
"""

    html_parts = [
        "<!DOCTYPE html>",
        '<html lang="en">',
        "<head>",
        '<meta charset="UTF-8">',
        "<title>AgroLensAI: 60-Page Comprehensive Engineering Project Report</title>",
        "<style>",
        css,
        "</style>",
        "</head>",
        "<body>",
    ]

    for i in range(1, 61):
        html_parts.append(f"<!-- START PAGE {i} -->")
        html_parts.append(page_dict[i])
        html_parts.append(f"<!-- END PAGE {i} -->")

    html_parts.append("</body>")
    html_parts.append("</html>")

    html_content = "\n".join(html_parts)
    html_path = BASE_DIR / "agrolensai_60page_master.html"
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_content)

    print(f"[BUILDER] Successfully generated master HTML: {html_path} ({len(html_content)} bytes)")
    return html_path

def render_raw_pdf(html_path):
    raw_pdf_path = BASE_DIR / "agrolensai_60page_raw.pdf"
    edge_paths = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ]
    edge_exe = None
    for p in edge_paths:
        if os.path.exists(p):
            edge_exe = p
            break

    if not edge_exe:
        raise FileNotFoundError("Microsoft Edge executable not found!")

    edge_cmd = [
        edge_exe,
        "--headless",
        "--disable-gpu",
        "--run-all-compositor-stages-before-draw",
        f"--print-to-pdf={raw_pdf_path}",
        f"file:///{str(html_path).replace(os.sep, '/')}",
    ]

    print(f"[BUILDER] Invoking Edge Headless to compile raw PDF...")
    res = subprocess.run(edge_cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(f"[BUILDER ERROR] Edge stderr: {res.stderr}")
        raise RuntimeError(f"Edge compilation failed with code {res.returncode}")

    reader = PdfReader(str(raw_pdf_path))
    page_count = len(reader.pages)
    print(f"[BUILDER] Raw PDF successfully rendered: {raw_pdf_path} (Page count: {page_count})")
    assert page_count == 60, f"Critical Error: Expected raw PDF to be exactly 60 pages, but got {page_count}!"
    return raw_pdf_path

def create_numbering_overlay():
    overlay_path = BASE_DIR / "agrolensai_60page_overlay.pdf"
    c = canvas.Canvas(str(overlay_path), pagesize=A4)
    width, height = A4

    roman_map = {2: "ii", 3: "iii", 4: "iv", 5: "v", 6: "vi", 7: "vii"}

    for sheet_idx in range(1, 61):
        if sheet_idx == 1:
            # Sheet 1: Cover Page (Clean, no headers or footers)
            c.showPage()
            continue

        c.saveState()

        # Top Running Header Line
        c.setStrokeColorRGB(0.7, 0.75, 0.8)
        c.setLineWidth(0.6)
        c.line(25 * 2.83465, height - 12 * 2.83465, width - 20 * 2.83465, height - 12 * 2.83465)

        # Header Text
        c.setFont("Times-Roman", 7.5)
        c.setFillColorRGB(0.2, 0.25, 0.3)
        c.drawString(25 * 2.83465, height - 10.5 * 2.83465, "AGROLENSAI: MULTI-SPECTRAL TELEMETRY & PRECISION AGRONOMY")
        c.drawRightString(width - 20 * 2.83465, height - 10.5 * 2.83465, "DEPT. OF CSE (AIML), AMCEC")

        # Bottom Running Footer Line
        c.line(25 * 2.83465, 12 * 2.83465, width - 20 * 2.83465, 12 * 2.83465)

        # Footer Text & Page Numbering
        c.setFont("Times-Roman", 7.8)
        c.drawString(25 * 2.83465, 9.2 * 2.83465, "AMC Engineering College (Autonomous) | Phase-II Final Review Dissertation")

        if sheet_idx in roman_map:
            # Prelim pages: Roman numerals (ii to vii)
            num_str = f"Page {roman_map[sheet_idx]} of 60"
        else:
            # Body pages: Arabic numerals (1 to 53 | Sheet X of 60)
            arabic_page = sheet_idx - 7
            num_str = f"Page {arabic_page} (Sheet {sheet_idx} of 60)"

        c.setFont("Times-Bold", 8.2)
        c.setFillColorRGB(0.05, 0.1, 0.2)
        c.drawRightString(width - 20 * 2.83465, 9.2 * 2.83465, num_str)

        c.restoreState()
        c.showPage()

    c.save()
    print(f"[BUILDER] Numbering overlay generated: {overlay_path} (60 sheets)")
    return overlay_path

def merge_and_publish(raw_pdf_path, overlay_path):
    final_pdf_path = BASE_DIR / "AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf"
    raw_reader = PdfReader(str(raw_pdf_path))
    overlay_reader = PdfReader(str(overlay_path))
    writer = PdfWriter()

    for idx in range(60):
        raw_page = raw_reader.pages[idx]
        overlay_page = overlay_reader.pages[idx]
        raw_page.merge_page(overlay_page)
        writer.add_page(raw_page)

    with open(final_pdf_path, "wb") as f:
        writer.write(f)

    # Verification
    final_reader = PdfReader(str(final_pdf_path))
    total_pages = len(final_reader.pages)
    print(f"[BUILDER] FINAL PDF ASSEMBLED: {final_pdf_path} (Total Pages: {total_pages})")
    assert total_pages == 60, f"Critical Failure: Final PDF has {total_pages} pages instead of 60!"

    # Copy to public/ for Web Server preview & download
    public_target = PUBLIC_DIR / "AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf"
    shutil.copy2(str(final_pdf_path), str(public_target))
    print(f"[BUILDER] Copied to public: {public_target}")

    # Copy to Downloads for easy user access
    downloads_target = DOWNLOADS_DIR / "AgroLensAI_60Page_Comprehensive_Project_Report_Final.pdf"
    shutil.copy2(str(final_pdf_path), str(downloads_target))
    print(f"[BUILDER] Copied to Downloads: {downloads_target}")

    file_size_mb = os.path.getsize(str(final_pdf_path)) / (1024 * 1024)
    print(f"[BUILDER COMPLETE] File Size: {file_size_mb:.2f} MB | Exactly 60 Pages Verified!")

if __name__ == "__main__":
    html_file = assemble_html()
    raw_pdf = render_raw_pdf(html_file)
    overlay = create_numbering_overlay()
    merge_and_publish(raw_pdf, overlay)
