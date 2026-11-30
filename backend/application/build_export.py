from __future__ import annotations

import html
import json
import re
from pathlib import Path
from typing import Any

FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"

# Concatenated in dependency order: filterBar/cardView rely on state + i18n
# being in scope already, since the export bundle is one plain inline
# script (no module imports, so it also runs when opened via file://).
JS_MODULES = ["i18n.js", "state.js", "filterBar.js", "cardView.js"]

_IMPORT_LINE = re.compile(r"(?m)^\s*import\s+.*$\n?")
_EXPORT_KEYWORD = re.compile(r"(?m)^export\s+")


def _bundle_js() -> str:
    parts = []
    for name in JS_MODULES:
        source = (FRONTEND_DIR / "js" / name).read_text(encoding="utf-8")
        source = _IMPORT_LINE.sub("", source)
        source = _EXPORT_KEYWORD.sub("", source)
        parts.append(source)
    return "\n".join(parts)


def _embed_json(data: dict) -> str:
    # Guards against a data value containing "</script>" breaking out of
    # the inline <script> tag; a JSON string may escape "/" as "\/".
    return json.dumps(data, ensure_ascii=False).replace("</", "<\\/")


def build_export_html(
    rows: list[dict[str, Any]],
    column_configs: list[dict[str, Any]],
    design: dict[str, Any],
    review: dict[str, Any],
    lang: str,
) -> str:
    lang = lang if lang in ("he", "en") else "he"
    dir_attr = "rtl" if lang == "he" else "ltr"

    page_title = str(design.get("pageTitle") or "").strip()
    escaped_title = html.escape(page_title or "ListOf", quote=True)
    header_html = f'<header class="topbar"><h1>{escaped_title}</h1></header>' if page_title else ""

    css = (FRONTEND_DIR / "styles" / "main.css").read_text(encoding="utf-8")
    bundled_js = _bundle_js()

    embedded = _embed_json(
        {
            "rows": rows,
            "columnConfigs": column_configs,
            "design": design,
            "review": review,
            "lang": lang,
        }
    )

    init_script = (
        "(function () {"
        "  var DATA = " + embedded + ";"
        '  document.documentElement.style.setProperty("--color-primary", DATA.design.primaryColor || "#00647B");'
        '  document.documentElement.style.setProperty("--color-accent", DATA.design.accentColor || "#78B8C4");'
        "  state.rows = DATA.rows;"
        "  state.columnConfigs = DATA.columnConfigs;"
        "  state.design = DATA.design;"
        "  state.review = DATA.review;"
        "  setLang(DATA.lang);"
        "  function refreshCards() { renderCards(document.getElementById('cardGrid')); }"
        "  renderFilterBar(document.getElementById('filterBar'), refreshCards);"
        "  refreshCards();"
        "  if (window.parent !== window) {"
        "    var postHeight = function () {"
        "      var height = document.documentElement.scrollHeight;"
        "      window.parent.postMessage({ type: 'listof:resize', height: height }, '*');"
        "    };"
        "    new ResizeObserver(postHeight).observe(document.body);"
        # A host page's own listener may not be registered yet on the very
        # first send (host script execution order isn't guaranteed to win
        # the race against this iframe's load), so resend on a short
        # schedule too; ResizeObserver alone only refires on later changes.
        "    postHeight();"
        "    [100, 300, 600, 1000, 2000].forEach(function (delay) { setTimeout(postHeight, delay); });"
        "  }"
        "})();"
    )

    return (
        "<!doctype html>\n"
        f'<html lang="{lang}" dir="{dir_attr}">\n'
        "<head>\n"
        '<meta charset="utf-8" />\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1" />\n'
        f"<title>{escaped_title}</title>\n"
        f"<style>{css}</style>\n"
        "</head>\n"
        "<body>\n"
        f"{header_html}\n"
        "<main>\n"
        '<div id="filterBar" class="filter-bar"></div>\n'
        '<div id="cardGrid" class="card-grid"></div>\n'
        "</main>\n"
        f"<script>{bundled_js}\n{init_script}</script>\n"
        "</body>\n"
        "</html>\n"
    )
