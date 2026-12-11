r"""
AgroLensAI Research Paper Generator
Compiles a publication-grade 15-page academic research paper for AgroLensAI.
Uses Microsoft Edge headless to render to PDF and pypdf to inspect and stamp headers/footers.
"""

import os
import sys
import subprocess
import pypdf
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))
HTML_PATH = os.path.join(OUTPUT_DIR, "agrolensai_research_paper.html")
RAW_PDF_PATH = os.path.join(OUTPUT_DIR, "agrolensai_raw.pdf")
STAMP_PDF_PATH = os.path.join(OUTPUT_DIR, "agrolensai_stamp.pdf")
FINAL_PDF_PATH = os.path.join(OUTPUT_DIR, "AgroLensAI_Research_Paper_Final.pdf")
DESKTOP_PDF_PATH = r"C:\Users\suraj\Downloads\AgroLensAI_Research_Paper_Final.pdf"

print("Starting AgroLensAI Research Paper Generation...")
