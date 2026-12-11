# -*- coding: utf-8 -*-
import glob
import pypdf

for html_file in glob.glob("paper_generation/**/*.html", recursive=True):
    s = open(html_file, encoding="utf-8").read()
    print("HTML:", html_file, "FF:", s.count("\x0c"), "BS:", s.count("\x08"), "TAB:", s.count("\t"), "CR:", s.count("\r"))

for pdf_file in glob.glob("public/*.pdf"):
    r = pypdf.PdfReader(pdf_file)
    err_pages = []
    for i, p in enumerate(r.pages):
        txt = p.extract_text()
        if "Math input error" in txt or "extValidationError" in txt or "extpH" in txt or "κext" in txt:
            err_pages.append((i + 1, txt.count("Math input error"), txt.count("ext")))
    print("PDF:", pdf_file, "Total pages:", len(r.pages), "Error pages:", err_pages)
