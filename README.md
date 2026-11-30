# ListOf

Turn a spreadsheet (CSV/XLSX) into a filterable, card-based list — upload a file, map its columns to roles (title, filter, rating, link, etc.), pick colors/icon, and get a live preview. Export the result as a single self-contained HTML file you can host anywhere and hand to a customer.

## Running it locally

```bash
cd ListOf
python3 -m venv .venv        # first time only
source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

Open http://127.0.0.1:5001. The server runs in debug mode and reloads on code changes.

## Using the app

1. **Upload** a `.csv` or `.xlsx` file.
2. **Configure** — for each column, pick a role (title, subtitle, badge, location, address, phone, link, filter, display, rating, or ignore), set filter type (dropdown / radio / autocomplete) where relevant, and set the card design (colors, icon, CTA button text, page title).
3. **Preview** — a filterable grid of cards, with favorites/like-dislike (stored per-browser, not shared).
4. **Export** — downloads one self-contained `.html` file (CSS + JS inlined, no external dependencies, filename based on the page title you set). This file needs no server to run — opening it directly in a browser works.

## Publishing an exported list

The exported file is just a static HTML file. Two ways to get it in front of customers:

### Option A — simple full-screen host (recommended)

Use the companion [`ListOfNetlify`](https://github.com/MorZadaNaveh/ListOfNetlify) repo: a two-file static site (`index.html` is a full-screen `<iframe>` wrapper with no branding/chrome, `list.html` is your exported file). Deploy with the Netlify CLI:

```bash
cd ListOfNetlify
# replace list.html with a fresh export, then:
netlify deploy --prod --dir=.
```

### Option B — embed into a customer's own page

1. Host the exported `.html` file anywhere that serves static files (Netlify, S3, etc.) and get its URL.
2. In the app's preview step, paste that URL into the **"Embed code"** box and copy the generated snippet — it's an `<iframe>` tag plus a small listener script.
3. Hand both to the customer. The exported page posts its real height to the parent window on load (and a few times just after, to beat any timing race), so the listener script resizes the iframe to fit the content exactly — no fixed-height box, no inner scrollbar.

If the customer's page can't run a listener script, use a plain fixed-height `<iframe>` instead — simpler to embed, but it'll scroll internally rather than resizing to fit.

## Project layout

```
backend/
  api/routes.py              Flask routes: /api/parse, /api/export
  application/
    parse_file.py            Turns an uploaded file into rows + inferred columns
    build_config.py          Builds the default column-role suggestions
    build_export.py          Bundles frontend JS/CSS + embedded data into one static HTML export
  domain/                    Column inference rules, dataclasses
  infrastructure/
    file_parser.py           CSV/XLSX reading (openpyxl)
frontend/
  index.html, js/, styles/   The upload → configure → preview → export UI
examples/                    Sample CSV/XLSX files for local testing
scripts/screenshot.mjs       Playwright script that drives the full flow and saves a screenshot
```
