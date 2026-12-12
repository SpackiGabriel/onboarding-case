"""Capture the plate's whole flow (opening → columns → refusal → rows → owners → answer → engine → save).
Usage: flow-plate.py BASE_URL OUTDIR [--w 1440 --h 900 --theme dark --lang index|pt --rm]
Uses the page's own hooks (window.__plate); synthetic data only."""
import sys, pathlib, argparse
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('base'); ap.add_argument('out')
ap.add_argument('--w', type=int, default=1440); ap.add_argument('--h', type=int, default=900)
ap.add_argument('--theme', default='dark'); ap.add_argument('--lang', default='index'); ap.add_argument('--rm', action='store_true')
a = ap.parse_args(); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
tag = f"{a.w}-{a.theme}-{'rm' if a.rm else 'm'}-{'pt' if a.lang=='pt' else 'en'}"
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': a.w, 'height': a.h}, color_scheme=a.theme, reduced_motion='reduce' if a.rm else 'no-preference', is_mobile=a.w < 600, has_touch=a.w < 600)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'GPU stall' not in m.text else None)
    pg.goto(f"{a.base}/{a.lang}.html" if a.lang == 'pt' else f"{a.base}/index.html", wait_until='networkidle')
    pg.wait_for_function('window.__plate && document.documentElement.dataset.ready==="1"', timeout=20000)
    n = [0]
    def shot(name):
        n[0] += 1; pg.wait_for_timeout(900); pg.screenshot(path=str(out / f"{tag}-{n[0]:02d}-{name}.png"))
    def until(expr, t=30000): pg.wait_for_function(expr, timeout=t)
    shot('open'); pg.wait_for_timeout(3500); shot('settling')
    pg.evaluate('__plate.tuneTo(188)'); until('Math.round(__plate.S.f)===188', 10000); pg.wait_for_timeout(2500); shot('columns')
    until('!document.querySelector("#doubt").hidden'); shot('fee-doubt')
    pg.locator('#opts button').first.click(); shot('fee-answered')
    pg.keyboard.press('Space'); until('__plate.S.found.decoy', 25000); shot('refusal')
    pg.keyboard.press('Space'); until('__plate.S.found.rows', 25000); shot('rows')
    until('!document.querySelector("#doubt").hidden && document.querySelectorAll("#opts button").length===3', 30000); shot('due-doubt')
    pg.locator('#opts button').nth(1).click(); pg.keyboard.press('Space'); until('__plate.S.found.owners', 25000)
    until('!document.querySelector("#doubt").hidden && document.querySelectorAll("#opts button").length===2', 30000); shot('owner-doubt')
    pg.locator('#opts button').first.click(); until('!document.querySelector("#answer").hidden', 20000); shot('answer')
    pg.keyboard.press('q'); until('!document.querySelector("#ledger").hidden', 10000); pg.wait_for_timeout(2500); shot('engine')
    pg.keyboard.press('q'); until('document.querySelector("#ledger").hidden', 10000)
    pg.locator('#h-keep').click(); until('!document.querySelector("#account").hidden', 10000); pg.wait_for_timeout(2500); shot('saved')
    b.close()
print(tag, 'frames', n[0], 'errors', errs)
