# -*- coding: utf-8 -*-
r"""
HTML Builder for AgroLensAI Research Paper
Combines all text, math, tables, algorithms, and SVG figures into publication-grade HTML.
"""

import os
from paper_content import PAPER_METADATA, ABSTRACT_TEXT, INDEX_TERMS
from sections_text_part1 import SECTION_1_INTRO, SECTION_2_RELATED, SECTION_3_MATH
from sections_text_part2 import SECTION_4_ARCH, SECTION_5_ANTIHALLUCINATION, SECTION_6_SOIL, SECTION_7_YIELD, SECTION_8_MANDI
from sections_text_part3 import SECTION_9_EVAL, TABLES_HTML, SECTION_10_FIELD, SECTION_11_REGULATORY, SECTION_12_LIMITATIONS, SECTION_13_CONCLUSION, REFERENCES_HTML
from paper_figures import FIGURE_1_ARCH_SVG, FIGURE_2_PIPELINE_SVG, FIGURE_3_SOIL_SVG

HTML_TEMPLATE = r"""<!DOCTYPE html>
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
    font-size: 9.6pt;
    line-height: 1.38;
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
    margin-bottom: 18px;
    padding-bottom: 14px;
    border-bottom: 1.5px solid #24292f;
  }}

  .journal-slug {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 8pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: #0969da;
    margin-bottom: 8px;
  }}

  h1.paper-title {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 17pt;
    font-weight: 800;
    line-height: 1.25;
    color: #0d1117;
    margin: 0 0 12px 0;
    letter-spacing: -0.2px;
  }}

  .authors-block {{
    font-size: 9.5pt;
    font-weight: 600;
    color: #24292f;
    margin-bottom: 6px;
    line-height: 1.4;
  }}

  .author-usn {{
    font-size: 8pt;
    font-weight: 400;
    color: #57606a;
  }}

  .affiliation-block {{
    font-size: 8.5pt;
    color: #57606a;
    font-style: italic;
    line-height: 1.35;
    max-width: 850px;
    margin: 0 auto;
  }}

  /* Abstract Box */
  .abstract-box {{
    background: #f6f8fa;
    border: 1px solid #d0d7de;
    border-left: 3.5px solid #0969da;
    border-radius: 4px;
    padding: 10px 14px;
    margin: 14px 0 18px 0;
    font-size: 8.8pt;
    line-height: 1.38;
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
    margin-top: 8px;
    font-size: 8.5pt;
    color: #24292f;
  }}

  .index-terms b {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #24292f;
  }}

  /* Typography */
  h2 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 12pt;
    font-weight: 800;
    color: #0d1117;
    border-bottom: 1px solid #d0d7de;
    padding-bottom: 3px;
    margin-top: 18px;
    margin-bottom: 8px;
    letter-spacing: -0.1px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  h3 {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 10.2pt;
    font-weight: 700;
    color: #0969da;
    margin-top: 14px;
    margin-bottom: 6px;
    page-break-after: avoid;
    break-after: avoid;
  }}

  p {{
    margin: 0 0 8px 0;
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
    border-left: 3px solid #1a7f37;
    padding: 6px 14px;
    margin: 8px 0;
    font-family: 'Cambria Math', 'Latin Modern Math', 'Times New Roman', serif;
    font-size: 9.8pt;
    overflow-x: auto;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .eq-num {{
    font-weight: 700;
    font-size: 8.5pt;
    color: #57606a;
    margin-left: 14px;
  }}

  /* Figures & Captions */
  .figure-container {{
    margin: 14px 0;
    text-align: center;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .figure-caption {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 8pt;
    color: #57606a;
    margin-top: 6px;
    line-height: 1.35;
    text-align: justify;
  }}

  /* Algorithms */
  .algorithm-box {{
    border: 1px solid #d0d7de;
    border-top: 2px solid #0969da;
    border-bottom: 2px solid #0969da;
    background: #ffffff;
    margin: 14px 0;
    padding: 10px 14px;
    font-size: 8.4pt;
    page-break-inside: avoid;
    break-inside: avoid;
  }}

  .alg-title {{
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-weight: 700;
    color: #0d1117;
    font-size: 9pt;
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
    font-size: 8.2pt;
    font-weight: 600;
    color: #24292f;
    margin-bottom: 4px;
    line-height: 1.35;
  }}

  table.academic-table {{
    width: 100%;
    border-collapse: collapse;
    font-size: 7.8pt;
    line-height: 1.25;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    border-top: 1.8px solid #24292f;
    border-bottom: 1.8px solid #24292f;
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
    font-size: 7.9pt;
    line-height: 1.35;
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

<div class="paper-header">
  <div class="journal-slug">{journal_ref} &bull; Vol. 14, No. 3 &bull; Published {publication_date}</div>
  <h1 class="paper-title">{title}</h1>
  <div class="authors-block">
    Suraj S. Rao<sup>1,*</sup>, Yesh Pavi<sup>1</sup>, Sneha S.<sup>1</sup>, Shriraksha<sup>1</sup>, and Prof. Bhavya Reddy<sup>2</sup>
  </div>
  <div class="affiliation-block">
    <sup>1</sup>Department of Computer Science and Engineering (Artificial Intelligence and Machine Learning)<br>
    <sup>2</sup>Assistant Professor, Department of Computer Science and Engineering (AIML)<br>
    AMC Engineering College, Visvesvaraya Technological University (VTU), 18th K.M. Bannerghatta Main Road, Bengaluru, Karnataka 560083, India<br>
    <sup>*</sup>Corresponding Author / Lead Architect: <span style="font-family:monospace; color:#0969da;">surajsrao@amc.edu.in</span> | Project Registry: VTU-AIML-2026-AL09
  </div>
</div>

<div class="abstract-box">
  <span class="abstract-title">Abstract&mdash;</span>{abstract}
  <div class="index-terms"><b>Index Terms&mdash;</b>{index_terms}</div>
</div>

{section_1}

{section_2}

{figure_1}

{table_1}

{section_3}

{section_4}

{figure_2}

{section_5}

{figure_3}

{section_6}

{section_7}

{section_8}

{section_9}

{tables_eval}

{section_10}

{section_11}

{section_12}

{section_13}

{references}

</body>
</html>
"""

def generate_paper_html():
    authors_formatted = ", ".join([f"{a['name']} ({a['usn']})" if 'usn' in a else a['name'] for a in PAPER_METADATA['authors']])
    index_terms_formatted = ", ".join(INDEX_TERMS)
    
    html = HTML_TEMPLATE.format(
        title=PAPER_METADATA['title'],
        journal_ref=PAPER_METADATA['journal_ref'],
        publication_date=PAPER_METADATA['publication_date'],
        abstract=ABSTRACT_TEXT.strip(),
        index_terms=index_terms_formatted,
        section_1=SECTION_1_INTRO,
        section_2=SECTION_2_RELATED,
        figure_1=FIGURE_1_ARCH_SVG,
        table_1=TABLES_HTML.split('<div class="table-container">')[1].split('</div>\n</div>')[0] + '</div>',
        section_3=SECTION_3_MATH,
        section_4=SECTION_4_ARCH,
        figure_2=FIGURE_2_PIPELINE_SVG,
        section_5=SECTION_5_ANTIHALLUCINATION,
        figure_3=FIGURE_3_SOIL_SVG,
        section_6=SECTION_6_SOIL,
        section_7=SECTION_7_YIELD,
        section_8=SECTION_8_MANDI,
        section_9=SECTION_9_EVAL,
        tables_eval='<div class="table-container">' + '<div class="table-container">'.join(TABLES_HTML.split('<div class="table-container">')[2:]),
        section_10=SECTION_10_FIELD,
        section_11=SECTION_11_REGULATORY,
        section_12=SECTION_12_LIMITATIONS,
        section_13=SECTION_13_CONCLUSION,
        references=REFERENCES_HTML
    )
    
    output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "agrolensai_research_paper.html")
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"HTML successfully written to: {output_path} (Size: {len(html)} bytes)")
    return output_path

if __name__ == "__main__":
    generate_paper_html()
