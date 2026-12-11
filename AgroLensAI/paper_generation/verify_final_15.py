# -*- coding: utf-8 -*-
import re
import shutil
import pypdf

pdf_path = "public/AgroLensAI_Research_Paper_Final.pdf"
html_path = "paper_generation/agrolensai_15page_master.html"

r = pypdf.PdfReader(pdf_path)
full_text = "\n".join([f"=== PAGE {i+1} ===\n" + p.extract_text() for i, p in enumerate(r.pages)])

print("Total Pages:", len(r.pages))
print("Math input error count:", full_text.count("Math input error"))
print("Fig 1 in PDF:", "FIGURE 1:" in full_text and "TIER 1: CLIENT PWA" in full_text)
print("Fig 5 in PDF:", "FIGURE 5:" in full_text and "STAGE 1: NETWORK INTERCEPTOR" in full_text and "STAGE 4: EDGE ADVISORY" in full_text)

for i, p in enumerate(r.pages):
    t = p.extract_text()
    if "FIGURE 1:" in t:
        print(f"  -> FIGURE 1 rendered on Page {i+1}")
    if "FIGURE 2:" in t:
        print(f"  -> FIGURE 2 rendered on Page {i+1}")
    if "FIGURE 3:" in t:
        print(f"  -> FIGURE 3 rendered on Page {i+1}")
    if "FIGURE 4:" in t:
        print(f"  -> FIGURE 4 rendered on Page {i+1}")
    if "FIGURE 5:" in t:
        print(f"  -> FIGURE 5 rendered on Page {i+1}")

html = open(html_path, encoding="utf-8").read()
print("\nH2 sections:", re.findall(r"<h2>(.*?)</h2>", html))
print("\nH3 subsections:", re.findall(r"<h3>(.*?)</h3>", html))
print("\nH4 sub-subsections:", re.findall(r"<h4>(.*?)</h4>", html))
print("\nEq numbers:", re.findall(r'<span class="eq-num">(.*?)</span>', html))
print("\nFigures:", re.findall(r"<b>(Figure \d+:?)</b>", html))
print("\nTables:", re.findall(r'<div class="table-caption"><b>(Table [^<]+?)</b>', html))
print("\nAlgs/Listings:", re.findall(r'<div class="alg-title">(.*?):', html))

shutil.copyfile(pdf_path, r"C:\Users\suraj\Downloads\AgroLensAI_15Page_Research_Paper_vFinal.pdf")
print("\nCopied fresh PDF to C:\\Users\\suraj\\Downloads\\AgroLensAI_15Page_Research_Paper_vFinal.pdf")
