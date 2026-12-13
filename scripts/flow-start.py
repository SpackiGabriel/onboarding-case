#!/usr/bin/env python3
"""Capture the Start flow: first paint, ghost, each question, answers, result, panels, scrubbed positions.
Usage: flow-start.py BASE_URL OUTDIR [--w 1440 --h 900 --theme dark --lang index|pt --rm]
BASE_URL is the folder that serves start/ (e.g. http://localhost:8765/start). Synthetic data only."""
import argparse, pathlib
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('base'); ap.add_argument('out')
ap.add_argument('--w', type=int, default=1440); ap.add_argument('--h', type=int, default=900)
ap.add_argument('--theme', default='dark'); ap.add_argument('--lang', default='index'); ap.add_argument('--rm', action='store_true'); ap.add_argument('--kbd', action='store_true')
a = ap.parse_args(); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
tag = f"{a.w}x{a.h}-{a.theme}-{'rm' if a.rm else 'm'}-{'pt' if a.lang == 'pt' else 'en'}" + ('-kbd' if a.kbd else '')
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': a.w, 'height': a.h}, color_scheme=a.theme, reduced_motion='reduce' if a.rm else 'no-preference', is_mobile=a.w < 600, has_touch=a.w < 600)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'GPU stall' not in m.text else None)
    pg.goto(f"{a.base}/{'pt' if a.lang == 'pt' else 'index'}.html", wait_until='networkidle')
    pg.wait_for_function('window.__start && document.documentElement.dataset.ready==="1"', timeout=20000)
    n = [0]
    def shot(name, wait=250):
        n[0] += 1; pg.wait_for_timeout(wait); pg.screenshot(path=str(out / f"{tag}-{n[0]:02d}-{name}.png"))
    shot('open', 60)
    if a.kbd:
        pg.wait_for_function('!document.querySelector("#doubt").hidden', timeout=20000); pg.keyboard.press('Tab'); shot('kbd-first-tab', 150); pg.keyboard.press('Shift+Tab'); shot('kbd-back-to-first', 100)
        for nm in ['kbd-q2', 'kbd-q3', 'kbd-result']:
            pg.keyboard.press('Enter'); pg.wait_for_timeout(700); shot(nm, 100)
        pg.keyboard.press('Enter'); shot('kbd-why-panel', 400); b.close(); print(tag, 'frames', n[0], 'errors', errs); raise SystemExit
    if not a.rm: pg.wait_for_timeout(900); shot('ghost', 0)
    pg.wait_for_function('!document.querySelector("#doubt").hidden', timeout=20000); shot('q1-birthday')
    pg.locator('#opts button').nth(1).click(); shot('ack', 150)
    pg.wait_for_function('!document.querySelector("#doubt").hidden', timeout=20000); shot('q2-city')
    pg.locator('#opts button').first.click()
    pg.wait_for_function('!document.querySelector("#doubt").hidden', timeout=20000); shot('q3-person')
    pg.locator('#opts button').first.click()
    pg.wait_for_function('!document.querySelector("#result").hidden', timeout=20000); shot('result', 600)
    for h, nm in [(0.02, 'scrub-loose'), (0.3, 'scrub-mid'), (0.42, 'scrub-guess'), (0.63, 'scrub-rows'), (0.85, 'scrub-people')]:
        pg.evaluate(f'__start.setH({h})'); shot(nm, 150)
    pg.locator('#r-work').click(); shot('work', 300)
    pg.keyboard.press('Escape'); pg.locator('#b-more').click()
    pg.locator('#b-why').click(); shot('why', 300)
    b.close()
print(tag, 'frames', n[0], 'errors', errs)
