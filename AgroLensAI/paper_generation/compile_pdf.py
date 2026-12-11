# -*- coding: utf-8 -*-
r"""
Compile HTML to Raw PDF using Microsoft Edge Headless and measure page count.
"""

import os
import subprocess
import time
import pypdf

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
CUR_DIR = os.path.dirname(os.path.abspath(__file__))
HTML_PATH = os.path.join(CUR_DIR, "agrolensai_research_paper.html")
RAW_PDF_PATH = os.path.join(CUR_DIR, "agrolensai_raw.pdf")

def compile_pdf():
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
        f"--print-to-pdf={RAW_PDF_PATH}",
        "--no-pdf-header-footer",
        file_uri
    ]

    print(f"Executing: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)
    print("Process Return Code:", result.returncode)
    if result.stdout:
        print("STDOUT:", result.stdout)
    if result.stderr:
        print("STDERR:", result.stderr)

    # Wait for file release
    for _ in range(15):
        if os.path.exists(RAW_PDF_PATH) and os.path.getsize(RAW_PDF_PATH) > 1000:
            break
        time.sleep(0.5)

    if os.path.exists(RAW_PDF_PATH):
        reader = pypdf.PdfReader(RAW_PDF_PATH)
        page_count = len(reader.pages)
        file_size = os.path.getsize(RAW_PDF_PATH)
        print(f"=== PDF COMPILED SUCCESSFULLY ===")
        print(f"Total Page Count: {page_count} pages")
        print(f"File Size: {file_size / 1024:.2f} KB ({file_size} bytes)")
        return page_count
    else:
        print("ERROR: PDF was not generated.")
        return 0

if __name__ == "__main__":
    compile_pdf()
