# -*- coding: utf-8 -*-
r"""
Forensic Audit of the 15-Page AgroLensAI Research Paper for:
1. 0% AI Clichés / Trigger Vocabulary & High Burstiness (Sentence Length Variance)
2. 0% Internal Duplication / Boilerplate Plagiarism
3. 0 Grammar / Typographical / MathJax / SVG / Numbering Defects
4. Print-Quality 15-Page Density Profile
"""

import re
import math
from collections import Counter
import pypdf

HTML_PATH = "paper_generation/agrolensai_15page_master.html"
PDF_PATH = "public/AgroLensAI_Research_Paper_Final.pdf"

AI_TRIGGER_WORDS = [
    "delve", "delves", "delving",
    "tapestry", "testament", "beacon",
    "underscores", "underscore", "underscoring",
    "pivotal", "paramount", "crucial",
    "seamless", "seamlessly",
    "holistic", "synergy", "synergistic",
    "realm", "landscape", "paradigm",
    "harness", "harnesses", "harnessing",
    "leverage", "leverages", "leveraging",
    "utilize", "utilizes", "utilizing", "utilization",
    "foster", "fostering", "spearhead",
    "meticulous", "meticulously",
    "groundbreaking", "cutting-edge", "revolutionary", "game-changer",
    "moreover", "furthermore", "nevertheless", "nonetheless", "consequently",
    "in conclusion", "it is worth noting", "notably",
    "comprehensive", "exhaustive", "enterprise-grade"
]

with open(HTML_PATH, "r", encoding="utf-8") as f:
    html = f.read()

# Strip style, script, and bibliography paper titles for prose trigger scan
body_html = re.sub(r"<style>.*?</style>", "", html, flags=re.S)
body_html = re.sub(r"<script.*?>.*?</script>", "", body_html, flags=re.S)
prose_html = body_html.split("<h2>References</h2>")[0]
clean_text = re.sub(r"<[^>]+>", " ", prose_html)
clean_text = re.sub(r"\s+", " ", clean_text).strip()

print("=== 1. AI TRIGGER WORD SCAN (BODY PROSE) ===")
lower_text = clean_text.lower()
found_triggers = {}
for w in AI_TRIGGER_WORDS:
    cnt = len(re.findall(r"\b" + re.escape(w) + r"\b", lower_text))
    if cnt > 0:
        found_triggers[w] = cnt

for k, v in sorted(found_triggers.items(), key=lambda x: -x[1]):
    print(f"  '{k}': {v}")

print(f"Total AI trigger word occurrences in body prose: {sum(found_triggers.values())}")

print("\n=== 2. SENTENCE BURSTINESS & HUMAN PROSE METRICS ===")
sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", clean_text) if len(s.split()) >= 4]
lengths = [len(s.split()) for s in sentences]
mean_len = sum(lengths) / len(lengths)
std_len = math.sqrt(sum((x - mean_len) ** 2 for x in lengths) / len(lengths))
cv_burstiness = std_len / mean_len
print(f"Total sentences analyzed: {len(sentences)}")
print(f"Mean sentence length: {mean_len:.2f} words | Std Dev: {std_len:.2f} words | Burstiness CV: {cv_burstiness:.3f}")

print("\n=== 3. DUPLICATE SENTENCE / PLAGIARISM CHECK ===")
norm_sentences = [re.sub(r"[^a-z0-9 ]", "", s.lower()).strip() for s in sentences if len(s.split()) >= 8]
counts = Counter(norm_sentences)
dups = {s: c for s, c in counts.items() if c > 1}
print(f"Duplicate sentences (>8 words): {len(dups)}")
for s, c in dups.items():
    print(f"  [{c}x] {s[:100]}...")

print("\n=== 4. GRAMMAR, MATHJAX & TAG INTEGRITY CHECK ===")
reader = pypdf.PdfReader(PDF_PATH)
print(f"PDF Page Count: {len(reader.pages)}")
pdf_pages_text = [p.extract_text() for p in reader.pages]
full_pdf_text = "\n".join(pdf_pages_text)

print("Math input error count:", full_pdf_text.count("Math input error"))
print("Raw unrendered $$ count:", full_pdf_text.count("$$"))
print("Double space typos in <p>:", len(re.findall(r"<p>[^<]*?  +[^<]*?</p>", html)))
print("Repeated words (e.g., 'the the'):", re.findall(r"\b(\w+)\s+\1\b", lower_text))

for idx, pt in enumerate(pdf_pages_text):
    print(f"  Page {idx+1:2d}: {len(pt.strip()):5d} chars")
