# Public review previews

Authorized review gallery, not approval of production design. `site/previews/index.html` (EN) and `pt.html` list four: `plate/` (phase 3, the recommended direction), then phase-2 `chladni/`, `darkroom/`, `sentence/`. Each is a static folder with EN (`index.html`) and PT-BR (`pt.html`) pages, self-hosted OFL fonts, no network calls. They were merged from branches `exp/v2-chladni`, `exp/v2-darkroom`, `exp/v2-sentence`; production `site/index.html` is untouched. Round-1 previews remain at `round1.html` for history.

Regenerate the gallery with `python3 scripts/build-gallery.py` and thumbnails with `.venv/bin/python scripts/make-thumbs.py`. `scripts/test-previews.py` loads every preview in EN/PT at 1440, 390 and 320 and fails on console errors, missing table/h1, or horizontal overflow.
