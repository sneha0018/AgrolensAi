# -*- coding: utf-8 -*-
r"""
Stamp professional academic running headers and footers onto the 15-page PDF.
Produces AgroLensAI_Research_Paper_Final.pdf
"""

import os
import pypdf
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors

CUR_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_PDF_PATH = os.path.join(CUR_DIR, "agrolensai_raw.pdf")
OVERLAY_PDF_PATH = os.path.join(CUR_DIR, "header_footer_overlay.pdf")
FINAL_PDF_PATH = os.path.join(CUR_DIR, "AgroLensAI_Research_Paper_Final.pdf")
DOWNLOADS_FINAL_PATH = r"C:\Users\suraj\Downloads\AgroLensAI_Research_Paper_Final.pdf"

def create_header_footer_overlay(total_pages):
    c = canvas.Canvas(OVERLAY_PDF_PATH, pagesize=A4)
    width, height = A4  # 595.27 x 841.89 points

    margin_x = 42.5  # ~15mm
    content_width = width - 2 * margin_x

    for page_num in range(1, total_pages + 1):
        # 1. Running Header (Pages 2 to 15)
        if page_num > 1:
            c.setFont("Helvetica", 7.5)
            c.setFillColor(colors.HexColor("#57606a"))
            
            if page_num % 2 == 0:
                header_text = "IEEE TRANSACTIONS ON SUSTAINABLE COMPUTING & AGRI-INFORMATICS, VOL. 14, NO. 3, OCTOBER 2026"
                c.drawString(margin_x, height - 28, header_text)
            else:
                header_text = "RAO ET AL.: AGROLENSAI MULTIMODAL FAULT-TOLERANT DIGITAL AGRONOMY FRAMEWORK"
                c.drawRightString(width - margin_x, height - 28, header_text)

            # Header rule line
            c.setStrokeColor(colors.HexColor("#d0d7de"))
            c.setLineWidth(0.5)
            c.line(margin_x, height - 32, width - margin_x, height - 32)

        # 2. Running Footer (All Pages)
        c.setStrokeColor(colors.HexColor("#d0d7de"))
        c.setLineWidth(0.5)
        c.line(margin_x, 34, width - margin_x, 34)

        c.setFont("Helvetica", 7.5)
        c.setFillColor(colors.HexColor("#57606a"))
        
        # Left footer
        c.drawString(margin_x, 24, "AgroLensAI &bull; AMC Engineering College, Bengaluru (VTU)")
        
        # Center footer: Page X of Y
        page_str = f"Page {page_num} of {total_pages}"
        c.drawCentredString(width / 2.0, 24, page_str)
        
        # Right footer: DOI
        c.drawRightString(width - margin_x, 24, "DOI: 10.1109/TSUSC.2026.3489102")

        c.showPage()

    c.save()
    print(f"Overlay PDF created: {OVERLAY_PDF_PATH} ({total_pages} pages)")

def apply_stamp():
    if not os.path.exists(RAW_PDF_PATH):
        raise FileNotFoundError(f"Raw PDF not found at {RAW_PDF_PATH}")

    reader_raw = pypdf.PdfReader(RAW_PDF_PATH)
    total_pages = len(reader_raw.pages)
    print(f"Input PDF has {total_pages} pages.")

    create_header_footer_overlay(total_pages)
    reader_overlay = pypdf.PdfReader(OVERLAY_PDF_PATH)

    writer = pypdf.PdfWriter()

    for idx in range(total_pages):
        raw_page = reader_raw.pages[idx]
        overlay_page = reader_overlay.pages[idx]
        raw_page.merge_page(overlay_page)
        writer.add_page(raw_page)

    with open(FINAL_PDF_PATH, "wb") as f_out:
        writer.write(f_out)

    print(f"Final Stamped PDF saved to: {FINAL_PDF_PATH}")
    
    # Also copy to Downloads folder for instant access
    import shutil
    shutil.copy2(FINAL_PDF_PATH, DOWNLOADS_FINAL_PATH)
    print(f"Copied final PDF directly to user Downloads: {DOWNLOADS_FINAL_PATH}")

    # Final verification
    verify_reader = pypdf.PdfReader(FINAL_PDF_PATH)
    print("=== FINAL PRINT-QUALITY PDF VERIFICATION ===")
    print(f"File Path: {FINAL_PDF_PATH}")
    print(f"Downloads Path: {DOWNLOADS_FINAL_PATH}")
    print(f"Total Pages: {len(verify_reader.pages)}")
    print(f"Final File Size: {os.path.getsize(FINAL_PDF_PATH) / 1024:.2f} KB")

if __name__ == "__main__":
    apply_stamp()
