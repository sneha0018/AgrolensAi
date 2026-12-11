# -*- coding: utf-8 -*-
import glob
import os
import re

for path in glob.glob("paper_generation/**/*.py", recursive=True):
    if os.path.basename(path) in ("fix_all_sources.py", "check_math_errors.py"):
        continue
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    orig = content

    # Convert any non-raw """ that starts a string (preceded by = or + or ( or whitespace, not r)
    content = re.sub(r'(?<![rR])"""', 'r"""', content)
    # Wait: closing """ must remain """! Let's pair opening and closing triple quotes properly:
    tokens = orig.split('"""')
    if len(tokens) > 1:
        rebuilt = []
        for idx, tok in enumerate(tokens[:-1]):
            if idx % 2 == 0:
                # Opening quote: ensure it ends with r
                if not tok.endswith(("r", "R")):
                    tok = tok + "r"
            rebuilt.append(tok)
        rebuilt.append(tokens[-1])
        content = '"""'.join(rebuilt)

    # Clean math blocks outside <svg>...</svg>
    def clean_math_block(match):
        m = match.group(0)
        is_display = m.startswith("$$")
        inner = m[2:-2] if is_display else m[1:-1]
        inner = inner.replace("&lt;", r"\lt ").replace("&gt;", r"\gt ").replace("&amp;", "&")
        inner = inner.replace("<", r" \lt ").replace(">", r" \gt ")
        inner = inner.replace(r"\_", "_")
        def fix_text_underscores(tm):
            return r"\text{" + tm.group(1).replace("_", "-") + "}"
        inner = re.sub(r"\\text\{([^}]*)\}", fix_text_underscores, inner)
        return ("$$" + inner + "$$") if is_display else ("$" + inner + "$")

    parts = re.split(r"(<svg[\s\S]*?</svg>)", content)
    for idx in range(len(parts)):
        if not parts[idx].startswith("<svg"):
            parts[idx] = re.sub(r"\$\$[\s\S]*?\$\$|\$[^$\n]+?\$", clean_math_block, parts[idx])
    content = "".join(parts)

    if content != orig:
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Fixed raw strings & math in: {path}")
