# One-off: convert the AgroLens project report Markdown to A4 PDF.
import re
from pathlib import Path

import markdown
from xhtml2pdf import pisa

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "AgroLens-AI-Comprehensive-Project-Report.md"
OUT = ROOT / "AgroLens-AI-Comprehensive-Project-Report.pdf"


def load_markdown() -> str:
    text = SRC.read_text(encoding="utf-8")
    text = re.sub(r"^---\n.*?\n---\n", "", text, count=1, flags=re.S)
    text = re.sub(r"<style>.*?</style>", "", text, flags=re.S)
    text = text.replace('<div class="cover">', "").replace("</div>", "")
    return text


def to_html(md: str) -> str:
    body = markdown.markdown(
        md,
        extensions=["tables", "fenced_code", "nl2br", "sane_lists"],
    )
    return f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<style>
@page {{
  size: A4;
  margin: 2cm 1.8cm 2.2cm 1.8cm;
}}
body {{
  font-family: Helvetica, Arial, sans-serif;
  font-size: 10.5pt;
  line-height: 1.38;
  color: #0f172a;
}}
h1 {{
  font-size: 18pt;
  color: #14532d;
  border-bottom: 2px solid #16a34a;
  padding-bottom: 4pt;
  margin-top: 22pt;
  page-break-before: always;
}}
h1:first-of-type {{ page-break-before: avoid; }}
h2 {{ font-size: 13.5pt; color: #166534; margin-top: 16pt; }}
h3 {{ font-size: 11.5pt; color: #15803d; margin-top: 12pt; }}
p, li {{ font-size: 10.5pt; }}
table {{
  width: 100%;
  border-collapse: collapse;
  font-size: 8.5pt;
  margin: 8pt 0 12pt 0;
}}
th, td {{
  border: 1px solid #94a3b8;
  padding: 4pt 5pt;
  vertical-align: top;
}}
th {{ background-color: #ecfdf5; }}
code, pre {{ font-size: 8.5pt; }}
hr {{ border: none; border-top: 1px solid #cbd5e1; margin: 14pt 0; }}
</style>
</head>
<body>
{body}
</body>
</html>
"""


def main() -> None:
    html = to_html(load_markdown())
    with OUT.open("wb") as pdf:
        result = pisa.CreatePDF(html, dest=pdf, encoding="utf-8")
    if result.err:
        raise SystemExit(f"PDF failed with {result.err} error(s)")
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
