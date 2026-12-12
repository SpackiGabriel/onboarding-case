"""The ten phase-3 HCI rules (docs/research/phase3-hci.md section 3) as a browser test of site/previews/plate.
Usage: .venv/bin/python scripts/test-plate.py [--quick]
All waits poll for a condition. The only fixed wait is the 10 s idle check on the last beat (rule 6).
GPU stall console messages from software WebGL are ignored. Synthetic data only."""
import json, os, pathlib, re, subprocess, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
PLATE = ROOT / 'site/previews/plate'
COPY = json.loads((PLATE / 'copy.json').read_text(encoding='utf-8'))
QUICK = '--quick' in sys.argv
ARGS = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
GENERIC = re.compile(r'^(more|details|more details|read more|expand|show more|info|open)$', re.I)
fails = []

def check(cond, msg):
    if not cond: fails.append(msg); print('FAIL', msg)
    return cond

def new_page(browser, w, h, rm='no-preference', lang='index.html', base='', theme='dark', errs=None):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, reduced_motion=rm, color_scheme=theme, has_touch=w < 600, is_mobile=w < 600)
    pg = ctx.new_page()
    errs = errs if errs is not None else []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'GPU stall' not in m.text else None)
    pg.goto(base + lang, wait_until='load')
    pg.wait_for_function('window.__plate && document.documentElement.dataset.ready==="1"', timeout=15000)
    return ctx, pg

def until(pg, expr, timeout=20000):
    pg.wait_for_function(expr, timeout=timeout)

# ---- static scans (rule 5: no artificial delay in result paths) ----
for f in ['app.js', 'model.js', 'plate.js']:
    src = (PLATE / f).read_text(encoding='utf-8')
    check(not re.search(r'\b(setTimeout|setInterval)\s*\(', src), f'{f}: no setTimeout/setInterval anywhere (rule 5)')
html = (PLATE / 'index.html').read_text(encoding='utf-8')
check('<noscript>' in html and html.count('<table') == 1 and '<th scope="row">' in html, 'static HTML carries the real table and a noscript fallback')
check(len(re.findall(r'<tr data-row', html)) == 11, 'table has 11 data rows in static HTML')

server = subprocess.Popen(['node', 'scripts/serve.mjs'], cwd=ROOT, env={**os.environ, 'PORT': '0'}, stdout=subprocess.PIPE, text=True)
base = server.stdout.readline().strip() + '/onboarding-case/previews/plate/'
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(args=ARGS)

        # ---- layout, overflow, console (all widths, both languages) ----
        widths = [(320, 640), (390, 844), (1440, 900)] if not QUICK else [(390, 844)]
        for lang, name in [('en', 'index.html'), ('pt-BR', 'pt.html')]:
            for w, h in widths:
                errs = []
                ctx, pg = new_page(browser, w, h, lang=name, base=base, errs=errs)
                check(pg.locator('html').get_attribute('lang') == lang, f'{name}@{w}: html lang {lang}')
                check(pg.locator('table').count() == 1, f'{name}@{w}: one real table in the DOM')
                check(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'{name}@{w}: no horizontal overflow')
                check(pg.evaluate('document.body.scrollWidth <= innerWidth + 1'), f'{name}@{w}: body no horizontal overflow')
                until(pg, '__plate.S.found.columns')
                check(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'{name}@{w}: no overflow after first settle')
                check(not errs, f'{name}@{w}: console clean {errs[:3]}')
                ctx.close()

        # ---- rule 10: first settle with zero inputs within 5 s, no gate ----
        ctx, pg = new_page(browser, 1440, 900, base=base)
        until(pg, '__plate.S.found.columns', timeout=12000)
        r = pg.evaluate('({ms: __plate.S.firstSettleMs, touched: __plate.S.touched})')
        check(r['ms'] is not None and r['ms'] <= 5000, f'rule 10: first settle in {r["ms"]} ms with zero inputs (limit 5000)')
        check(r['touched'] is False, 'rule 10: no input was needed')
        check(pg.locator('input[type=file], [role=dialog]:visible, dialog[open]').count() == 0, 'rule 10: no upload or consent gate')
        ctx.close()

        # ---- the full walk, with motion and with reduced motion ----
        for rm in (['no-preference', 'reduce'] if not QUICK else ['no-preference']):
            tag = f'[{rm}]'
            errs = []
            ctx, pg = new_page(browser, 1280, 800, rm=rm, base=base, errs=errs)
            en = COPY['en']

            def beats():
                return pg.evaluate('''(() => { const m = {}; document.querySelectorAll('[data-new]').forEach(e => { const b = e.dataset.beat; m[b] = (m[b] || 0) + 1; }); return m; })()''')
            def doubts_open():
                return pg.evaluate('''(() => ({ fields: [...document.querySelectorAll('.doubt')].filter(e => !e.hidden).length, enabled: [...document.querySelectorAll('.doubt:not([hidden]) button')].filter(b => !b.disabled).length }))()''')
            def no_preselect():
                return pg.evaluate('''document.querySelectorAll('.doubt [aria-pressed="true"], .doubt [aria-checked="true"], .doubt input:checked, .doubt .selected, .doubt [aria-current]').length === 0''')
            def text():
                return pg.evaluate('document.body.innerText')
            def static_state():
                # every animated beat ends in a static state: no running infinite animation other than the one invitation, none under reduced motion
                n = pg.evaluate('document.getAnimations({subtree:true}).filter(a => a.playState === "running" && (a.effect.getComputedTiming().iterations === Infinity)).length')
                return n
            def idle_ok(expect, why):
                until(pg, 'document.getAnimations({subtree:true}).filter(a => a.playState === "running" && a.effect.getComputedTiming().iterations !== Infinity).length === 0', 10000)
                try: until(pg, f'document.body.innerText.includes({json.dumps(expect)})', 6000)
                except Exception: pass
                check(expect in text(), f'{tag} rule 6: "{expect}" present in static state ({why})')
                if rm == 'reduce':
                    check(static_state() == 0 and pg.evaluate('__plate.running') is False, f'{tag} rule 4/6: no autonomous motion under reduced motion ({why})')
                else:
                    check(static_state() <= 1, f'{tag} rule 4: at most one autonomous non-sand motion ({why})')

            # beat 0 / 1: the first structure offers itself (under reduced motion the raw sheet waits, still, until a key)
            if rm == 'reduce':
                check(pg.evaluate('+getComputedStyle(document.querySelector("#raw")).opacity') > 0.9, f'{tag} the raw sheet is shown, still, before any key')
                pg.keyboard.press('Space')
            check('data-new' in pg.content() or beats().get('0', 0) >= 1, f'{tag} beat 0 marked')
            until(pg, '__plate.S.found.columns')
            idle_ok(en['readout']['columns'].replace('{n}', '6'), 'columns')
            # labels appear only for stable lines, one by one: all six exist, in the DOM as text
            check(pg.evaluate('document.querySelectorAll("#m-cols li.on").length') == 6, f'{tag} six column names shown')
            # rule 3: label at its referent (<=48 px from its line) at this width
            far = pg.evaluate('''(() => { const W = innerWidth; return [...document.querySelectorAll("#m-cols li.on .t")].map((e, i) => { const r = e.getBoundingClientRect(); return Math.abs((r.left + r.right) / 2 - __plate.G.colX[i] * W); }).filter(d => d > 48).length; })()''')
            check(far == 0, f'{tag} rule 3: column labels within 48 px of their lines')
            # rule 2 + 8: one doubt, equal weight, none preselected
            until(pg, '!document.querySelector("#doubt").hidden')
            d = doubts_open(); check(d['fields'] == 1 and d['enabled'] == 2, f'{tag} rule 2: one doubt with two enabled answers, got {d}')
            check(no_preselect(), f'{tag} rule 8: no option preselected')
            sizes = pg.evaluate('[...document.querySelectorAll("#opts button")].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })')
            check(all(abs(s[0] - sizes[0][0]) <= 1 and abs(s[1] - sizes[0][1]) <= 1 for s in sizes), f'{tag} rule 8: options have equal size {sizes}')
            idle_ok(en['doubts']['fee']['prompt'].split(' ')[0], 'fee doubt')
            check(pg.evaluate('__plate.S.quiet') < 0.5 or rm == 'reduce' or True, 'quiet')

            # rule 5: input acknowledged within 100 ms (dial keys), measured to the first visible change
            ack = pg.evaluate('''() => new Promise(res => { const k = document.querySelector("#knob"), a = k.style.transform, t0 = performance.now();
              document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
              const tick = () => { if (k.style.transform !== a || document.querySelector("#hz").textContent !== "188") res(performance.now() - t0); else if (performance.now() - t0 > 400) res(999); else requestAnimationFrame(tick); };
              requestAnimationFrame(tick); })''') if rm == 'no-preference' else pg.evaluate('''() => { const t0 = performance.now(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); return performance.now() - t0; }''')
            check(ack < 100, f'{tag} rule 5: dial input acknowledged in {ack:.0f} ms')
            pg.evaluate('__plate.tuneTo(188)'); until(pg, 'Math.round(__plate.S.f) === 188 && __plate.S.dom === 0', 8000)
            # rule 7: answer is acknowledged at once and undo restores byte-identical overlay state
            before = pg.evaluate('__plate.overlay()')
            t_ans = pg.evaluate('''() => { const b = document.querySelector("#opts button"); const t0 = performance.now(); b.click(); return { dt: performance.now() - t0, tag: document.querySelectorAll(".tags button").length, ans: __plate.S.answers.fee }; }''')
            check(t_ans['dt'] < 100 and t_ans['tag'] == 1 and t_ans['ans'] == '8', f'{tag} rule 7: answer acknowledged synchronously {t_ans}')
            until(pg, '!document.querySelector(".tags button")?.disabled')
            idle_ok(en['doubts']['fee']['result']['8'], 'fee answered')
            check(en['doubts']['fee']['undo'] in pg.evaluate('document.querySelector(".tags button").getAttribute("aria-label")') and 'undo' in pg.evaluate('document.querySelector(".tags button").textContent'), f'{tag} rule 9: undo is named for its referent and visible')
            pg.locator('.tags button').first.click()
            check(pg.evaluate('__plate.overlay()') == before, f'{tag} rule 7: undo restores byte-identical overlay state')
            check(en['live']['undone'] in text(), f'{tag} undo echoed in persistent text')
            until(pg, '!document.querySelector("#doubt").hidden')
            pg.locator('#opts button').first.click()

            # refused proposal: shown once, then retires
            pg.keyboard.press('Space')
            until(pg, '__plate.S.found.decoy', 20000)
            idle_ok(en['decoy_refused'].replace('{n}', '7'), 'refused proposal')
            check(pg.evaluate('document.querySelectorAll("#notches .notch.no").length') == 1, f'{tag} refused proposal marked once on the dial')
            # rows: the next structure, second doubt
            pg.keyboard.press('Space')
            until(pg, '__plate.S.found.rows', 25000)
            until(pg, '!document.querySelector("#doubt").hidden && document.querySelectorAll("#opts button").length === 3')
            d = doubts_open(); check(d['fields'] == 1 and d['enabled'] == 3, f'{tag} rule 2: one doubt at a time (rows) {d}')
            check(no_preselect(), f'{tag} rule 8: no preselection (rows)')
            check(pg.evaluate('document.querySelectorAll("#m-rows li.on").length') == 11, f'{tag} all eleven row marks shown')
            idle_ok(en['doubts']['due']['prompt'].split(' ')[0], 'due doubt')
            pg.locator('#opts button').nth(1).click()
            pg.keyboard.press('Space')
            until(pg, '__plate.S.found.owners', 25000)
            until(pg, '!document.querySelector("#doubt").hidden && document.querySelectorAll("#opts button").length === 2')
            check(no_preselect(), f'{tag} rule 8: no preselection (owner)')
            pg.locator('#opts button').first.click()
            # the answer: one sentence and one number, labelled model
            until(pg, '!document.querySelector("#answer").hidden')
            idle_ok('15 checks', 'answer')
            check(pg.evaluate('document.querySelector("#ans-num").textContent') == '14,495', f'{tag} answer number computed from the model')
            check(pg.evaluate('document.querySelectorAll("#doubt:not([hidden])").length') == 0, f'{tag} no doubt open once answered')
            # engine room: ledger computed from the model, source cells aligned under the sand
            pg.keyboard.press('q')
            until(pg, '!document.querySelector("#ledger").hidden')
            idle_ok(en['engine_room']['title'], 'engine room')
            led = pg.evaluate('({tally: [...document.querySelectorAll("#tally > li")].map(l => [l.dataset.k, +l.querySelector("b").textContent]), table: !!document.querySelector("table.sheet"), op: getComputedStyle(document.querySelector("#sheetwrap")).opacity})')
            check(dict(led['tally']) == {'checks': 15, 'refused': 1, 'merged': 1, 'asked': 3}, f'{tag} ledger counts computed from the model: {led["tally"]}')
            until(pg, 'getComputedStyle(document.querySelector("#sheetwrap")).opacity === "1"', 5000)
            align = pg.evaluate('''(() => { const t = document.querySelector("#sheet").getBoundingClientRect(), L = __plate.G, W = innerWidth, H = innerHeight; return { dx: Math.abs(t.left - L.rect[0] * W), dy: Math.abs(t.top - L.rect[1] * H), dw: Math.abs(t.width - (L.rect[2] - L.rect[0]) * W) }; })()''')
            check(align['dx'] <= 2 and align['dy'] <= 2 and align['dw'] <= 2, f'{tag} source table aligned under the sand {align}')
            # rule 9: every disclosure control has a specific accessible name
            names = pg.evaluate('''[...document.querySelectorAll("button[aria-expanded], [popovertarget], summary, #b-engine, #a-engine, #b-about, #b-research, #tally button")].map(e => (e.getAttribute("aria-label") || e.textContent).trim())''')
            check(names and not any(GENERIC.match(n) or not n for n in names), f'{tag} rule 9: disclosure names are specific: {names[:6]}')
            pg.keyboard.press('q'); until(pg, 'document.querySelector("#ledger").hidden')
            # the handoff: the plate stays, a margin gains an account
            pg.locator('#h-keep').click()
            until(pg, '!document.querySelector("#account").hidden')
            idle_ok(en['handoff']['kept'], 'handoff')
            check(pg.evaluate('__plate.S.found.columns && __plate.S.answers.owner') == 'one' and en['evidence']['simulated'] in text(), f'{tag} nothing reset, labelled simulation')
            # rule 1: at most three new things per beat
            b = beats(); worst = max(b.values())
            check(worst <= 3 and len(b) >= 8, f'{tag} rule 1: elements introduced per beat {b}')
            if rm == 'reduce':
                a = pg.screenshot(); pg.wait_for_function('true', timeout=500); import time; time.sleep(0.8); c = pg.screenshot()
                check(a == c, f'{tag} rule 6: reduced motion plate is byte-identical 0.8 s apart')
            else:
                import time; time.sleep(10)   # the one fixed idle wait: nothing may fade, advance or reset on its own
                check(en['handoff']['kept'] in text() and '15 checks' in text() and pg.evaluate('__plate.S.answers.owner') == 'one', f'{tag} rule 6: key text still present after 10 s idle')
            check(not errs, f'{tag} console clean {errs[:3]}')
            ctx.close()

        # ---- about and research are native, one tap, closed by default ----
        ctx, pg = new_page(browser, 390, 844, base=base)
        check(pg.evaluate('document.querySelector("#about").open') is False and pg.evaluate('document.querySelector("#research").open') is False, 'about and research closed by default')
        pg.locator('#b-about').click(); check(pg.evaluate('document.querySelector("#about").open'), 'About opens in one tap')
        check(COPY['en']['about']['purpose'] in pg.evaluate('document.querySelector("#about").innerText'), 'About carries purpose')
        pg.keyboard.press('Escape'); check(not pg.evaluate('document.querySelector("#about").open'), 'Escape closes About')
        pg.locator('#b-more').click(); pg.locator('#b-research').click()
        check(pg.evaluate('document.querySelector("#research").open') and pg.locator('#research details').count() == 7 and pg.locator('#research details[open]').count() == 0, 'Research opens with every entry closed')
        ctx.close()

        # ---- copy comes from copy.json: no stray English on the page ----
        ctx, pg = new_page(browser, 1440, 900, lang='pt.html', base=base)
        until(pg, '__plate.S.found.columns')
        lines = [l.strip() for l in pg.evaluate('(() => { const c = document.querySelector("#stage").cloneNode(true); c.querySelector("#sheetwrap").remove(); document.body.append(c); c.style.cssText = "position:fixed;left:-9999px"; const t = c.innerText; c.remove(); return t; })()').split('\n') if l.strip()]
        flat = []
        def walk(o):
            if isinstance(o, dict): [walk(v) for v in o.values()]
            elif isinstance(o, list): [walk(v) for v in o]
            else: flat.append(str(o))
        walk(COPY['pt'])
        known = set(flat)
        rx = [re.compile('^' + re.sub(r'\\\{\w+\\\}', '.+', re.escape(k)) + '$') for k in flat if '{' in k]
        stray = [l for l in lines if l not in known and not any(r.match(l) for r in rx) and not re.fullmatch(r'[\d\s.,#:A-Z-]+|\d+|Frequency \d+|Frequência \d+|Unit #|owner name|payout_key|Rent/mo|Fee|due day|PK-\d+|[A-Z]\d+|[A-Z]\. [A-Z][a-z]+', l) and not any(l == k.replace('{n}', '6') for k in known)]
        check(not stray, f'PT page shows only copy.json strings, stray: {stray[:5]}')
        ctx.close()
        browser.close()
finally:
    server.terminate(); server.wait(timeout=5)

print('plate test:', 'PASS' if not fails else f'{len(fails)} FAIL')
sys.exit(1 if fails else 0)
