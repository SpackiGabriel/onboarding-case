"""Browser test of site/previews/start (phase 4): the visitor never has to operate the instrument.
Usage: .venv/bin/python scripts/test-start.py [--quick]
All waits poll for a condition. GPU stall console messages from software WebGL are ignored.
Prints the measured numbers (first question, forced waits, latency, taps). Synthetic data only."""
import json, os, pathlib, re, statistics, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
DIR = ROOT / 'site/previews/start'
COPY = json.loads((DIR / 'copy.json').read_text(encoding='utf-8'))
QUICK = '--quick' in sys.argv
ARGS = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
COORD = re.compile(r'\b[A-Z]{1,2}\d{1,3}\b')
fails, nums = [], {}

def check(cond, msg):
    if not cond: fails.append(msg); print('FAIL', msg)
    return cond

def new_page(browser, w, h, rm='no-preference', lang='index.html', base='', theme='dark', errs=None):
    ctx = browser.new_context(viewport={'width': w, 'height': h}, reduced_motion=rm, color_scheme=theme, has_touch=w < 600, is_mobile=w < 600)
    pg = ctx.new_page(); errs = errs if errs is not None else []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'GPU stall' not in m.text else None)
    t0 = time.time(); pg.goto(base + lang, wait_until='load')
    pg.wait_for_function('window.__start && document.documentElement.dataset.ready==="1"', timeout=15000)
    return ctx, pg, t0

def until(pg, expr, timeout=20000): pg.wait_for_function(expr, timeout=timeout)
Q_VISIBLE = '!document.querySelector("#doubt").hidden'
RESULT = '!document.querySelector("#result").hidden'

def primary_text(pg):
    # every visible string outside the evidence disclosure, plus accessible names
    return pg.evaluate('''() => {
      const out = [document.body.innerText];
      document.querySelectorAll('[aria-label],[aria-valuetext]').forEach(e => { out.push(e.getAttribute('aria-label') || ''); out.push(e.getAttribute('aria-valuetext') || ''); });
      return out.join('\\n'); }''')

def run_story(pg, lang_tag):
    """Zero input: wait for the first question, answer three times with the first option, return timings."""
    times = {}
    t = time.time(); until(pg, Q_VISIBLE); times['q1'] = time.time() - t
    texts = [primary_text(pg)]
    waits = []
    for i in range(3):
        pg.locator('#opts button').first.click(); tc = time.time()
        if i < 2:
            # wait until the next question's prompt is on screen (the previous card is replaced, not kept)
            until(pg, '__start.S.answers["' + ['birthday', 'city', 'person'][i] + '"] && __start.S.qReady && !document.querySelector("#doubt").hidden')
            waits.append(time.time() - tc); texts.append(primary_text(pg))
        else:
            until(pg, RESULT); waits.append(time.time() - tc); texts.append(primary_text(pg))
    times['waits'] = waits
    return times, texts

def main():
    server = subprocess.Popen(['node', 'scripts/serve.mjs'], cwd=ROOT, env={**os.environ, 'PORT': '0'}, stdout=subprocess.PIPE, text=True)
    base = server.stdout.readline().strip() + '/onboarding-case/previews/start/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=ARGS)
            # ---------- 1-3: zero input, three presses, no dial ----------
            errs = []
            ctx, pg, t0 = new_page(browser, 1440, 900, base=base, errs=errs)
            times, texts = run_story(pg, 'en')
            first_ms = pg.evaluate('__start.S.firstQuestionMs')
            nums['first_question_s_from_navigation'] = round(first_ms / 1000, 2); nums['first_question_s_wall'] = round(times['q1'], 2)
            check(first_ms <= 8000, f'first question visible within 8 s (got {first_ms} ms)')
            nums['forced_waits_s'] = [round(w, 2) for w in times['waits']]
            nums['longest_forced_wait_s'] = round(max([first_ms / 1000] + times['waits']), 2)
            check(pg.evaluate('__start.S.userMoved') is False and pg.evaluate('__start.S.userTook') == 0, 'story completed with no handle interaction')
            check(pg.evaluate('Object.values(__start.S.answers).every(Boolean)'), 'three answers recorded')
            check(pg.locator('#result').is_visible(), 'result visible after exactly three presses')
            nums['taps_to_finish'] = 3
            res = pg.locator('#res-n').text_content(); check(res.isdigit() and int(res) >= 6, f'result number is a count of people ({res})')
            # reading depends on all three answers
            r = pg.evaluate('''() => { const a = {birthday:'mar4',city:'sp',person:'same'}, o = []; const base = JSON.stringify(__start.reading(a));
              for (const k of Object.keys(a)) { const b = {...a}; b[k] = {birthday:'apr3',city:'empty',person:'two'}[k]; o.push(JSON.stringify(__start.reading(b)) !== base); } return o; }''')
            check(all(r), f'reading() changes with each of the three answers {r}')
            # no coordinates in primary text, every state of the story
            for tx in texts + [primary_text(pg)]:
                m = COORD.findall(tx); check(not m, f'coordinate pattern in primary text EN: {m}')
            # reversible: undo restores the state byte for byte
            until(pg, '__start.S.merge === 1 && !__start.S.auto'); before_all = pg.evaluate('__start.state()')
            pg.locator('.rail button').last.click() if pg.locator('.rail button').count() else None
            # after the result, answers rail may be collapsed on narrow; here it is expanded
            until(pg, '__start.S.qReady && !document.querySelector("#doubt").hidden')
            pg.locator('#opts button').first.click(); until(pg, RESULT)
            until(pg, 'Math.abs(__start.S.h - __start.STOPS.people) < 0.002 && __start.S.merge === 1')
            check(pg.evaluate('__start.state()') == before_all, 'undo then same answer restores byte-identical state')
            # one open doubt: only one fieldset with enabled controls
            check(pg.locator('fieldset.doubt:visible').count() <= 1, 'at most one open question')
            # nothing essential is transient: the result text persists
            check(len(pg.locator('#res-s').text_content()) > 10, 'result sentence present')
            check(not errs, f'console clean: {errs}')
            ctx.close()

            # ---------- PT story + coordinate lint ----------
            ctx, pg, _ = new_page(browser, 390, 844, lang='pt.html', base=base, errs=errs)
            times, texts = run_story(pg, 'pt')
            for tx in texts + [primary_text(pg)]:
                m = COORD.findall(tx); check(not m, f'coordinate pattern in primary text PT: {m}')
            check(not errs, f'console clean PT: {errs}'); ctx.close()

            # ---------- ghost: runs, and is cancelled within one frame ----------
            ctx, pg, _ = new_page(browser, 1440, 900, base=base)
            until(pg, '__start.S.script && Math.abs(__start.S.h - 0.2) > 0.03', 8000)
            pg.evaluate('''() => { const t = document.getElementById('track'); const r = t.getBoundingClientRect();
              t.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, clientX: r.left + r.width * 0.7, clientY: r.top + 30}));
              const i = document.getElementById('freq'); i.value = 70; i.dispatchEvent(new Event('input', {bubbles: true})); }''')
            pg.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
            st = pg.evaluate('({auto: !!__start.S.auto, script: !!__start.S.script, h: __start.S.h})')
            check(not st['auto'] and not st['script'] and abs(st['h'] - 0.7) < 0.011, f'ghost cancelled by input within a frame {st}')
            pg.wait_for_timeout(600)
            check(abs(pg.evaluate('__start.S.h') - 0.7) < 0.011, 'handle stays where the visitor left it')
            check(pg.evaluate('__start.S.qReady'), 'a question is available after taking over')
            ctx.close()

            # ---------- skip: Space on a neutral area jumps to the settled state ----------
            ctx, pg, _ = new_page(browser, 1440, 900, base=base)
            pg.keyboard.press('Space'); t = time.time(); until(pg, Q_VISIBLE, 3000)
            check(time.time() - t < 1.0 and abs(pg.evaluate('__start.S.h') - 0.2) < 0.01, 'Space skips to the settled state with the first question')
            ctx.close()

            # ---------- plate state is a pure function of handle position and answers ----------
            ctx, pg, _ = new_page(browser, 1440, 900, base=base)
            pg.keyboard.press('Space'); until(pg, Q_VISIBLE)
            pg.evaluate('__start.setH(0.63)'); pg.wait_for_timeout(100); a = pg.evaluate('__start.state()')
            pg.wait_for_timeout(2500); b = pg.evaluate('__start.state()')
            check(a == b, 'plate state identical across 2.5 s at a fixed handle position')
            # every position yields a true captioned state with grains on screen
            lit_min = 1e9
            for i in range(11):
                h = i / 10; pg.evaluate(f'__start.setH({h})'); pg.wait_for_timeout(60)
                cap = pg.locator('#caption').text_content().strip(); lit = pg.evaluate('__start.checksum().lit')
                lit_min = min(lit_min, lit); check(len(cap) > 3 and lit > 3000, f'position {h}: caption "{cap}" and {lit} lit pixels')
            nums['min_lit_pixels_over_11_positions'] = lit_min
            # input to first changed frame (software GL: includes the render, read back in the same task)
            lat = []
            for i in range(14):
                h = 0.2 + (i % 2) * 0.43
                lat.append(pg.evaluate('''(h) => { const i = document.getElementById('freq'); const c0 = __start.checksum().sum; const t0 = performance.now();
                  i.value = Math.round(h * 100); i.dispatchEvent(new Event('input', {bubbles: true})); const c1 = __start.sim.checksum().sum; return [performance.now() - t0, c0 !== c1]; }''', h))
            ok = [l[0] for l in lat if l[1]]; check(len(ok) >= 10, 'each input changed the frame')
            ok.sort(); nums['input_to_changed_frame_ms_p50'] = round(statistics.median(ok), 1); nums['input_to_changed_frame_ms_p95'] = round(ok[min(len(ok) - 1, int(len(ok) * 0.95))], 1)
            ctx.close()

            # ---------- options: none pre-checked, equal weight, names the visitor recognises ----------
            ctx, pg, _ = new_page(browser, 1440, 900, base=base)
            pg.keyboard.press('Space'); until(pg, Q_VISIBLE)
            check(pg.locator('#opts [aria-pressed="true"], #opts [aria-checked="true"], #opts input:checked, #opts .selected').count() == 0, 'no pre-checked options')
            w = pg.evaluate('[...document.querySelectorAll("#opts button")].map(b => Math.round(b.getBoundingClientRect().width * 10))')
            check(len(set(w)) == 1 and len(w) == 2, f'options have equal weight {w}')
            check(pg.evaluate('document.activeElement === document.body || !document.querySelector("#opts").contains(document.activeElement)'), 'no option focused or preselected on arrival')
            q = pg.locator('#doubt-q').text_content(); check('Marina' in q, 'the first question names the person')
            # the handle: visible at rest, away from either end, defined edge, accessible name says what it changes
            geo = pg.evaluate('''() => { const k = document.getElementById('knob').getBoundingClientRect(), t = document.getElementById('track').getBoundingClientRect(); const cs = getComputedStyle(document.getElementById('knob'));
              return {pos: (k.left + k.width / 2 - t.left) / t.width, w: k.width, bg: cs.backgroundColor, body: getComputedStyle(document.body).backgroundColor, shadow: cs.boxShadow !== 'none',
                name: document.getElementById('freq').getAttribute('aria-label'), dialText: document.getElementById('dial').innerText.trim()}; }''')
            check(0.1 < geo['pos'] < 0.9, f'handle at rest away from either end ({geo["pos"]:.2f})')
            check(geo['w'] >= 44 and geo['shadow'], 'handle is at least 44 px with a defined edge')
            def lum(c):
                v = [int(x) / 255 for x in re.findall(r'\d+', c)[:3]]; v = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in v]; return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
            la, lb = lum(geo['bg']), lum(geo['body']); ratio = (max(la, lb) + 0.05) / (min(la, lb) + 0.05)
            check(ratio >= 4.5, f'handle contrast against the page {ratio:.1f}:1'); nums['handle_contrast'] = round(ratio, 1)
            check(geo['name'] == COPY['en']['dial_aria'], 'handle accessible name states what it changes')
            check(not re.search(r'\b(drag|slide|tap|swipe|click|move|try|use|turn)\b', geo['dialText'], re.I), f'no instruction string near the handle: "{geo["dialText"]}"')
            # beat 0 already says something: caption and title present at first paint
            check(len(pg.locator('#caption').text_content().strip()) > 3 and pg.locator('#title').is_visible(), 'first paint carries the claim and a caption')
            # no artificial waits in the script
            src = (DIR / 'app.js').read_text(encoding='utf-8'); check('setTimeout' not in src and 'setInterval' not in src, 'no timers in app.js')
            # panels: one native dialog, four tabs with specific names
            pg.locator('#b-work').click(); until(pg, 'document.getElementById("panel").open')
            tabs = pg.locator('[role=tab]').all_text_contents(); check(len(tabs) == 4 and not any(re.match(r'^(more|details)$', t_, re.I) for t_ in tabs), f'four specific tabs {tabs}')
            check(pg.locator('#tp-work .tally li').count() == 4 and pg.locator('#tp-work .sheet').count() == 1, 'work panel shows ledger and the real sheet')
            led = pg.evaluate('[...document.querySelectorAll("#tp-work .tally b")].map(b => +b.textContent)')
            check(led == [7, 1, 1, 3], f'ledger counted from the code {led}')
            for tab in ['why', 'case', 'research']:
                pg.locator('#tab-' + tab).click(); check(pg.locator('#tp-' + tab).is_visible() and len(pg.locator('#tp-' + tab).inner_text()) > 80, f'panel {tab} has content')
            pg.keyboard.press('Escape'); until(pg, '!document.getElementById("panel").open')
            ctx.close()

            # ---------- reduced motion: no sweep, static ghost trace, same states by keys ----------
            errs = []
            ctx, pg, _ = new_page(browser, 1440, 900, rm='reduce', base=base, errs=errs)
            check(pg.evaluate(Q_VISIBLE), 'reduced motion: first question at once')
            check(pg.evaluate('!__start.S.script && !__start.S.auto'), 'reduced motion: no autopilot sweep')
            check(pg.locator('#ghosts .ghost').first.is_visible(), 'reduced motion: static ghost trace of the range')
            h0 = pg.evaluate('__start.S.h'); pg.wait_for_timeout(1200); check(pg.evaluate('__start.S.h') == h0, 'reduced motion: handle does not move by itself')
            c1 = pg.evaluate('__start.checksum()'); pg.wait_for_timeout(1200); c2 = pg.evaluate('__start.checksum()'); check(c1 == c2, 'reduced motion: canvas identical across time')
            pg.focus('#freq'); caps = set()
            for k in ['End', 'Home', 'ArrowRight']:
                pg.keyboard.press(k); caps.add(pg.locator('#caption').text_content())
            check(len(caps) >= 2, 'reduced motion: keys on the handle change the plate and its caption')
            pg.evaluate('document.activeElement.blur()')
            for _ in range(12):
                if pg.evaluate('document.querySelector("#opts").contains(document.activeElement)'): break
                pg.keyboard.press('Tab')
            for i in range(3):
                check(pg.evaluate('document.querySelector("#opts").contains(document.activeElement)'), f'reduced motion: focus on options before answer {i + 1}')
                pg.keyboard.press('Enter')
            until(pg, RESULT, 5000); check(pg.locator('#result').is_visible(), 'reduced motion: result reached by keys')
            check(not errs, f'console clean RM: {errs}'); ctx.close()

            # ---------- overflow and console across sizes, languages, themes ----------
            sizes = [(320, 640), (390, 844), (1440, 900)] if not QUICK else [(390, 844)]
            for w_, h_ in sizes:
                for lang in (['index.html', 'pt.html'] if not QUICK else ['index.html']):
                    errs = []; ctx, pg, _ = new_page(browser, w_, h_, lang=lang, base=base, theme='light' if w_ == 390 else 'dark', errs=errs)
                    pg.keyboard.press('Space'); until(pg, Q_VISIBLE)
                    check(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'no horizontal overflow {w_} {lang} (question)')
                    bad = pg.evaluate('''() => [...document.querySelectorAll('#flow, #title, #caption, #dial')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1; }).map(e => e.id)''')
                    check(not bad, f'primary blocks fit the viewport {w_} {lang}: {bad}')
                    for _ in range(3): pg.locator('#opts button').first.click(); pg.wait_for_function('__start.S.qReady', timeout=8000)
                    until(pg, RESULT)
                    check(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'no horizontal overflow {w_} {lang} (result)')
                    bad = pg.evaluate('''() => [...document.querySelectorAll('#flow, #title, #caption, #dial')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1; }).map(e => e.id)''')
                    check(not bad, f'primary blocks fit the viewport {w_} {lang} result: {bad}')
                    check(not errs, f'console clean {w_} {lang}: {errs}'); ctx.close()
            browser.close()
    finally:
        server.terminate(); server.wait(timeout=5)
    print(json.dumps(nums, indent=1))
    if fails:
        print(f'{len(fails)} FAILED'); sys.exit(1)
    print('Start tests passed')

main()
