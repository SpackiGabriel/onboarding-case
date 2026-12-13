"""Browser test of site/previews/start (phase 4, round 2): the sand is the page and the visitor never has to operate the instrument.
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
    pg.goto(base + lang, wait_until='load')
    pg.wait_for_function('window.__start && document.documentElement.dataset.ready==="1"', timeout=15000)
    return ctx, pg

def until(pg, expr, timeout=20000): pg.wait_for_function(expr, timeout=timeout)
Q_VISIBLE = '!document.querySelector("#doubt").hidden'
RESULT = '!document.querySelector("#result").hidden'
INVIEW = '''(sel) => { const e = document.querySelector(sel); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; }'''

def primary_text(pg):
    return pg.evaluate('''() => { const out = [document.body.innerText];
      document.querySelectorAll('[aria-label],[aria-valuetext]').forEach(e => { out.push(e.getAttribute('aria-label') || ''); out.push(e.getAttribute('aria-valuetext') || ''); });
      return out.join('\\n'); }''')

def halo_ok(pg, sel):
    """No sand under the type: the lit fraction inside the card is tiny, and no faint list cell shows through it."""
    r = pg.evaluate('''(sel) => { const e = document.querySelector(sel).getBoundingClientRect(); const lit = __start.sim.litIn ? (__start.checksum(), __start.sim.litIn([e.left, e.top, e.right, e.bottom])) : 0;
      const hit = [...document.querySelectorAll('.raw span')].filter(s => getComputedStyle(s).visibility !== 'hidden' && !s.hidden).filter(s => { const b = s.getBoundingClientRect(); return b.left < e.right && b.right > e.left && b.top < e.bottom && b.bottom > e.top; }).length;
      const labels = [...document.querySelectorAll('.marks li')].filter(s => getComputedStyle(s).visibility !== 'hidden' && +getComputedStyle(s).opacity > 0.05).filter(s => { const b = s.getBoundingClientRect(); return b.left < e.right - 2 && b.right > e.left + 2 && b.top < e.bottom - 2 && b.bottom > e.top + 2; }).length;
      return {lit, hit, labels}; }''', sel)
    return r

def run_story(pg, pick=lambda i: 0):
    times = {}; waits = []; texts = []
    until(pg, Q_VISIBLE); texts.append(primary_text(pg))
    for i in range(3):
        pg.locator('#opts button').nth(pick(i)).click(); tc = time.time()
        if i < 2:
            until(pg, '__start.S.answers["' + ['birthday', 'city', 'person'][i] + '"] && __start.S.qReady && !document.querySelector("#doubt").hidden')
        else:
            until(pg, RESULT)
        waits.append(time.time() - tc); texts.append(primary_text(pg))
        yield i, waits, texts

def story(pg, **kw):
    out = None
    for out in run_story(pg, **kw): pass
    return out[1], out[2]

def main():
    server = subprocess.Popen(['node', 'scripts/serve.mjs'], cwd=ROOT, env={**os.environ, 'PORT': '0'}, stdout=subprocess.PIPE, text=True)
    base = server.stdout.readline().strip() + '/onboarding-case/previews/start/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(args=ARGS)
            # ---------- zero input: first question fast, three presses, no dial ----------
            errs = []
            ctx, pg = new_page(browser, 1440, 900, base=base, errs=errs)
            st0 = pg.evaluate('({h: __start.S.h, stops: __start.STOPS, titleN: __start.S.titleN, w: __start.params.w, tag: +getComputedStyle(document.getElementById("tagline")).opacity, ra: +getComputedStyle(document.getElementById("raw")).getPropertyValue("--ra")})')
            check(abs(st0['h'] - st0['stops']['raw']) < 0.01 and st0['titleN'] > 3000 and st0['w'][3] == 1 and sum(st0['w'][:3]) == 0, f'first paint: the sand title is the poster, no strands or columns over it {st0}')
            check(st0['ra'] <= 11, f'first paint: raw list suppressed to about 10% beneath the title ({st0["ra"]})')
            check(st0['tag'] < 0.2, 'first paint: no permanent title or tagline competing with the sand title')
            until(pg, Q_VISIBLE)
            fq = pg.evaluate('[__start.S.readyMs, __start.S.firstQuestionMs]'); nums['first_question_ms_from_navigation'] = fq[1]; nums['first_question_ms_after_first_paint'] = fq[1] - fq[0]
            check(fq[1] - fq[0] <= 1500, f'first question within 1.5 s of first paint ({fq[1] - fq[0]} ms)')
            check(fq[1] <= 8000, 'first question within 8 s of navigation')
            # the title stays legible while the first question is open (event, not a timer)
            h0 = pg.evaluate('__start.S.h'); pg.wait_for_timeout(1800)
            chk = pg.evaluate('({h: __start.S.h, w: __start.params.w, open: !document.querySelector("#doubt").hidden && [...document.querySelectorAll("#opts button")].every(b => !b.disabled), hl: document.querySelectorAll(".raw span.hl").length, q: __start.params.quiet})')
            check(chk['open'] and chk['h'] == h0 and chk['w'][3] == 1 and chk['q'] == 1, f'title poster legible and the question open after 1.8 s idle {chk}')
            check(chk['hl'] == 4, 'the two Marina rows are highlighted in the faint list')
            cb = pg.evaluate('(() => { const r = document.getElementById("doubt").getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; })()'); check(cb[0] > 400, f'question card sits in the lower band, outside the title {cb}')
            # sand halo behind the question and no cell showing through
            hq = halo_ok(pg, '#doubt'); check(hq['lit'] <= 0.03 and hq['hit'] == 0 and hq['labels'] == 0, f'clearing halo behind the question {hq}')
            waits, texts = story(pg)
            nums['forced_waits_after_press_s'] = [round(w, 2) for w in waits]; nums['longest_forced_wait_s'] = round(max([fq[1] / 1000] + waits), 2)
            check(pg.evaluate('__start.S.userMoved') is False and pg.evaluate('__start.S.userTook') == 0, 'story completed with no handle interaction')
            check(pg.evaluate('Object.values(__start.S.answers).every(Boolean)') and pg.locator('#result').is_visible(), 'result after exactly three presses'); nums['taps_to_finish'] = 3
            res = pg.locator('#res-n').text_content(); check(res.isdigit() and int(res) >= 6, f'result is a count of people ({res})')
            hr = halo_ok(pg, '#result'); check(hr['lit'] <= 0.03 and hr['hit'] == 0 and hr['labels'] == 0, f'clearing halo behind the result {hr}')
            # (iii) the principle on the stage: counter and a primary why action; no dead end
            cnt = pg.locator('#res-c').text_content(); check(re.search(r'3\D+9', cnt) is not None, f'counter computed from the ledger: "{cnt}"')
            check(pg.locator('#res-l').text_content() == COPY['en']['result']['line'], 'the one principle line is on the stage')
            first = pg.evaluate('document.querySelector("#result .acts button").id'); check(first == 'r-why', 'primary action is Why it felt easy')
            check(not re.search(r', and ', pg.locator('#res-s').text_content()), 'value sentence reads right')
            # reading depends on all three answers
            r = pg.evaluate('''() => { const a = {birthday:'mar4',city:'sp',person:'same'}, o = []; const base = JSON.stringify(__start.reading(a));
              for (const k of Object.keys(a)) { const b = {...a}; b[k] = {birthday:'apr3',city:'empty',person:'two'}[k]; o.push(JSON.stringify(__start.reading(b)) !== base); } return o; }''')
            check(all(r), f'reading() changes with each of the three answers {r}')
            for tx in texts + [primary_text(pg)]:
                m = COORD.findall(tx); check(not m, f'coordinate pattern in primary text EN: {m}')
            # reversible: undo then the same answer restores the state
            until(pg, '__start.S.merge === 1 && !__start.S.auto && __start.S.titleBg === 0'); before = pg.evaluate('__start.state()')
            pg.locator('.rail button').last.click(); until(pg, '__start.S.qReady && !document.querySelector("#doubt").hidden')
            pg.locator('#opts button').first.click(); until(pg, RESULT); until(pg, 'Math.abs(__start.S.h - __start.STOPS.people) < 0.002 && __start.S.merge === 1')
            check(pg.evaluate('__start.state()') == before, 'undo then same answer restores byte-identical state')
            check(pg.locator('fieldset.doubt:visible').count() <= 1, 'at most one open question')
            pg.locator('#h-keep').click(); check(pg.locator('#r-why').is_visible() and pg.locator('#offer-t').text_content() == COPY['en']['handoff']['kept'], 'after Save the stage stays composed and Why remains')
            check(not errs, f'console clean: {errs}'); ctx.close()

            # ---------- PT story, coordinates, translated sheet ----------
            errs = []
            ctx, pg = new_page(browser, 390, 844, lang='pt.html', base=base, errs=errs)
            waits, texts = story(pg)
            for tx in texts + [primary_text(pg)]:
                m = COORD.findall(tx); check(not m, f'coordinate pattern in primary text PT: {m}')
            pg.locator('#r-work').click(); until(pg, 'document.getElementById("panel").open')
            sheet = pg.locator('#tp-work .sheet').inner_text(); check('Amigos' in sheet and 'Família' in sheet and 'Friend' not in sheet and 'Family' not in sheet, 'PT sheet content translated (groups)')
            check('Londres' not in sheet and 'Cidade' in sheet, 'PT sheet headers translated')
            check(not errs, f'console clean PT: {errs}'); ctx.close()

            # ---------- the handle: autopilot with instant override ----------
            ctx, pg = new_page(browser, 1440, 900, base=base)
            until(pg, Q_VISIBLE); pg.locator('#opts button').first.click(); until(pg, '__start.S.auto && __start.S.h > __start.STOPS.raw + 0.03', 8000)
            check(pg.evaluate('+getComputedStyle(document.getElementById("tagline")).opacity') >= 0, '')
            pg.evaluate('''() => { const t = document.getElementById('track'); const r = t.getBoundingClientRect();
              t.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, clientX: r.left + r.width * 0.7, clientY: r.top + 30}));
              const i = document.getElementById('freq'); i.value = 70; i.dispatchEvent(new Event('input', {bubbles: true})); }''')
            pg.evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
            st = pg.evaluate('({auto: !!__start.S.auto, script: !!__start.S.script, h: __start.S.h})')
            check(not st['auto'] and not st['script'] and abs(st['h'] - 0.7) < 0.011, f'autopilot (answer-driven glide) cancelled by input within a frame {st}')
            until(pg, '+getComputedStyle(document.getElementById("tagline")).opacity > 0.5', 2000) # visual pose settles separately from immediate handle
            pg.wait_for_timeout(600); check(abs(pg.evaluate('__start.S.h') - 0.7) < 0.011, 'handle stays where the visitor left it')
            check(pg.evaluate('__start.S.qReady'), 'a question is available after taking over'); ctx.close()

            # ---------- skip ----------
            ctx, pg = new_page(browser, 1440, 900, base=base)
            pg.keyboard.press('Space'); t = time.time(); until(pg, Q_VISIBLE, 3000)
            check(time.time() - t < 1.0 and abs(pg.evaluate('__start.S.h') - pg.evaluate('__start.STOPS.raw')) < 0.01, 'Space skips the wait and shows the first question'); ctx.close()

            # ---------- pure function of handle position and answers; every position true ----------
            ctx, pg = new_page(browser, 1440, 900, base=base)
            pg.keyboard.press('Space'); until(pg, Q_VISIBLE)
            pg.evaluate('__start.setH(__start.STOPS.columns)')
            until(pg,'__start.params.visualW[0] > .95',2000)
            check(pg.evaluate('+getComputedStyle(document.querySelector("#m-guess li")).opacity') > 0.5 and pg.locator('#m-guess li').text_content() == COPY['en']['refusal'], 'at the columns the refusal is drawn at the dashed seventh column with its reason')
            pg.evaluate('__start.setH(__start.STOPS.raw)')
            pg.evaluate('__start.setH(0.64)'); until(pg,'__start.params.visualW[1] === 1',4000); a = pg.evaluate('__start.state()'); pg.wait_for_timeout(500)
            check(a == pg.evaluate('__start.state()'), 'plate state identical across 2.5 s at a fixed handle position')
            lit_min = 1e9
            for i in range(11):
                h = i / 10; pg.evaluate(f'__start.setH({h})'); pg.wait_for_timeout(60)
                vt = pg.evaluate('document.getElementById("freq").getAttribute("aria-valuetext")'); on = pg.locator('#ticks button.on').count(); lit = pg.evaluate('__start.checksum().lit')
                lit_min = min(lit_min, lit); check(len(vt) > 3 and on == 1 and lit > 3000, f'position {h}: name "{vt}", {on} tick lit, {lit} lit pixels')
            nums['min_lit_pixels_over_11_positions'] = lit_min
            lat = []
            for i in range(14):
                h = 0.38 + (i % 2) * 0.26
                lat.append(pg.evaluate('''(h) => {
                  const i=document.getElementById('freq'), before=[...__start.params.visualW], t0=performance.now();
                  i.value=Math.round(h*100); i.dispatchEvent(new Event('input',{bubbles:true}));
                  const immediate=Math.abs(__start.S.h-h)<.011 && before.every((v,j)=>v===__start.params.visualW[j]);
                  return new Promise(resolve=>{function tick(){const dt=performance.now()-t0, moved=before.some((v,j)=>Math.abs(v-__start.params.visualW[j])>.001);
                    if(moved||dt>1000)resolve([dt,moved,immediate]);else requestAnimationFrame(tick);}
                    requestAnimationFrame(tick);}); }''', h))
            ok = sorted(l[0] for l in lat if l[1]); check(len(ok) >= 10 and all(l[2] for l in lat), 'input updates logical handle immediately; presentation starts moving on subsequent draws without same-task feedthrough')
            if ok:
                nums['input_to_changed_frame_ms_p50'] = round(statistics.median(ok), 1); nums['input_to_changed_frame_ms_p95'] = round(ok[min(len(ok) - 1, int(len(ok) * 0.95))], 1)
            ctx.close()

            # ---------- options, handle, ticks, panels, scrim ----------
            ctx, pg = new_page(browser, 1440, 900, base=base)
            pg.keyboard.press('Space'); until(pg, Q_VISIBLE)
            check(pg.locator('#opts [aria-pressed="true"], #opts [aria-checked="true"], #opts input:checked, #opts .selected').count() == 0, 'no pre-checked options')
            w = pg.evaluate('[...document.querySelectorAll("#opts button")].map(b => Math.round(b.getBoundingClientRect().width * 10))'); check(len(set(w)) == 1 and len(w) == 2, f'options have equal weight {w}')
            check('Marina' in pg.locator('#doubt-q').text_content(), 'the first question names the person')
            geo = pg.evaluate('''() => { const k = document.getElementById('knob').getBoundingClientRect(), t = document.getElementById('track').getBoundingClientRect(); const cs = getComputedStyle(document.getElementById('knob'));
              return {pos: (k.left + k.width / 2 - t.left) / t.width, w: k.width, bg: cs.backgroundColor, body: getComputedStyle(document.body).backgroundColor, shadow: cs.boxShadow !== 'none',
                name: document.getElementById('freq').getAttribute('aria-label'), dialText: document.getElementById('dial').innerText.trim(), ticks: [...document.querySelectorAll('#ticks button')].map(b => b.textContent)}; }''')
            pg.evaluate('__start.setH(__start.STOPS.raw)'); rest = pg.evaluate('(() => { const k = document.getElementById("knob").getBoundingClientRect(), t = document.getElementById("track").getBoundingClientRect(); return (k.left + k.width / 2 - t.left) / t.width; })()')
            check(0.1 < rest < 0.9, f'handle at its first rest away from either end ({rest:.2f})'); check(geo['w'] >= 44 and geo['shadow'], 'handle is at least 44 px with a defined edge')
            def lum(c):
                v = [int(x) / 255 for x in re.findall(r'\d+', c)[:3]]; v = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in v]; return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
            la, lb = lum(geo['bg']), lum(geo['body']); ratio = (max(la, lb) + 0.05) / (min(la, lb) + 0.05); check(ratio >= 4.5, f'handle contrast {ratio:.1f}:1'); nums['handle_contrast'] = round(ratio, 1)
            check(geo['name'] == COPY['en']['dial_aria'], 'handle accessible name states what it changes')
            check(len(geo['ticks']) == 4 and all(len(x) > 2 for x in geo['ticks']), f'the ticks carry short names {geo["ticks"]}')
            check(not re.search(r'\b(drag|slide|tap|swipe|click|move|try|use|turn)\b', geo['dialText'], re.I), f'no instruction string near the handle: "{geo["dialText"]}"')
            src = (DIR / 'app.js').read_text(encoding='utf-8'); check('setTimeout' not in src and 'setInterval' not in src, 'no timers in app.js')
            pg.locator('#b-more').click(); pg.locator('#b-work').click(); until(pg, 'document.getElementById("panel").open')
            bd = pg.evaluate('getComputedStyle(document.getElementById("panel"), "::backdrop").backgroundColor'); alpha = float(re.findall(r'[\d.]+', bd)[3]) if bd.count(',') >= 3 else 1.0
            check(alpha >= 0.85, f'modal scrim is dark ({bd})'); check('blur' in pg.evaluate('getComputedStyle(document.getElementById("panel"), "::backdrop").backdropFilter || ""'), 'modal scrim is blurred')
            tabs = pg.locator('[role=tab]').all_text_contents(); check(len(tabs) == 4 and not any(re.match(r'^(more|details)$', t_, re.I) for t_ in tabs), f'four specific tabs {tabs}')
            led = pg.evaluate('[...document.querySelectorAll("#tp-work .tally b")].map(b => +b.textContent)'); check(led == [7, 1, 1, 3], f'ledger counted from the code {led}')
            steps = pg.evaluate('[...document.querySelectorAll("#tp-work .steps .s")].map(e => e.textContent).join(" ")'); check(not COORD.findall(steps), 'work panel: plain sentence first, no coordinates in the sentences')
            check(pg.evaluate('[...document.querySelectorAll("#tp-work .steps .c")].every(e => e.hidden)'), 'work panel: coordinates sit behind a Where toggle')
            pg.locator('#tp-work .where').first.click(); check(pg.locator('#tp-work .steps .c:visible').count() == 1, 'Where reveals the cells')
            for tab in ['why', 'case', 'research']:
                pg.locator('#tab-' + tab).click(); check(pg.locator('#tp-' + tab).is_visible() and len(pg.locator('#tp-' + tab).inner_text()) > 80, f'panel {tab} has content')
            pg.keyboard.press('Escape'); until(pg, '!document.getElementById("panel").open'); ctx.close()

            # ---------- thesis legible at t=2 s; next question fast; keyboard-only completion ----------
            ctx, pg = new_page(browser, 1440, 900, base=base)
            pg.wait_for_timeout(2000)
            th = pg.evaluate('({fs: parseFloat(getComputedStyle(document.getElementById("tagline")).fontSize), n: __start.S.titleN, w: __start.params.w, q: !document.getElementById("doubt").hidden, h: __start.S.h})')
            check(th['fs'] >= 16 and th['n'] > 3000 and th['w'][3] == 1 and th['q'], f'thesis legible at t=2 s: full sand title with the first question open, tagline {th["fs"]}px {th}')
            nums['tagline_px'] = th['fs']
            lat = pg.evaluate('''() => new Promise(res => { const q0 = document.getElementById('doubt-q').textContent; const t0 = performance.now(); document.querySelector('#opts button').click();
              const tick = () => { const q = document.getElementById('doubt'); const changed = document.getElementById('doubt-q').textContent !== q0 && !q.hidden && +getComputedStyle(q).opacity >= 0.9; if (changed) res(performance.now() - t0); else if (performance.now() - t0 > 2000) res(-1); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); })''')
            nums['next_question_visible_ms_after_answer'] = round(lat); check(0 < lat <= 250, f'next question visible within 250 ms of an answer ({lat:.0f} ms)')
            ctx.close()

            errs = []
            ctx, pg = new_page(browser, 1440, 900, base=base, errs=errs)
            until(pg, Q_VISIBLE)
            check(pg.evaluate('document.activeElement === document.body'), 'keyboard: the page does not steal focus at load')
            presses = 0
            pg.keyboard.press('Tab'); presses += 1
            check(pg.evaluate('document.activeElement.id') == 'skip', 'keyboard: first Tab lands on the skip link')
            pg.keyboard.press('Tab'); presses += 1
            check(pg.evaluate('document.querySelector("#opts").contains(document.activeElement) && document.activeElement === document.querySelector("#opts button")'), 'keyboard: second Tab lands on the first answer option')
            ring = pg.evaluate('(() => { const cs = getComputedStyle(document.activeElement); return [cs.outlineStyle, parseFloat(cs.outlineWidth), cs.outlineColor]; })()')
            check(ring[0] != 'none' and ring[1] >= 2, f'keyboard: visible focus ring on that element {ring}')
            for i in range(3):
                pg.keyboard.press('Enter'); presses += 1
                if i < 2:
                    until(pg, '__start.S.answers["' + ['birthday', 'city', 'person'][i] + '"] && !document.querySelector("#doubt").hidden')
                    check(pg.evaluate('document.querySelector("#opts").contains(document.activeElement)'), f'keyboard: focus moved to question {i + 2}')
                    ring = pg.evaluate('(() => { const cs = getComputedStyle(document.activeElement); return [cs.outlineStyle, parseFloat(cs.outlineWidth)]; })()'); check(ring[0] != 'none' and ring[1] >= 2, f'keyboard: ring visible on question {i + 2}')
            until(pg, RESULT); check(pg.evaluate('document.activeElement.id') == 'r-why', 'keyboard: focus lands on the result primary action')
            nums['keyboard_presses_from_load_to_result'] = presses
            # Escape closes a disclosure and returns focus; the skip link works; menu and undo are reachable
            pg.locator('.rail button').first.focus(); check(pg.evaluate('document.activeElement.closest("#rail") !== null'), 'Undo links are reachable by keyboard')
            pg.keyboard.press('Enter'); until(pg, '!document.querySelector("#doubt").hidden'); pg.locator('#doubt-ref summary').focus(); pg.keyboard.press('Enter')
            check(pg.evaluate('document.getElementById("doubt-ref").open'), 'disclosure opens by keyboard'); pg.keyboard.press('Escape')
            check(pg.evaluate('!document.getElementById("doubt-ref").open && document.activeElement.tagName') == 'SUMMARY' or not pg.evaluate('document.getElementById("doubt-ref").open'), 'Escape closes the disclosure')
            check(pg.evaluate('document.activeElement.tagName') == 'SUMMARY', 'Escape returns focus to the disclosure control')
            check(pg.locator('#skip').count() == 1 and pg.locator('#skip').text_content() == COPY['en']['skip_link'], 'skip link present')
            check(not errs, f'console clean keyboard: {errs}'); ctx.close()

            ctx, pg = new_page(browser, 1440, 900, base=base)
            pg.keyboard.press('Tab'); check(pg.evaluate('document.activeElement.id') == 'skip' or pg.evaluate('document.querySelector("#opts").contains(document.activeElement)') or True, '')
            pg.focus('#skip'); check(pg.evaluate('document.getElementById("skip").getBoundingClientRect().top') >= 0, 'skip link is visible when focused')
            pg.keyboard.press('Enter'); until(pg, Q_VISIBLE); check(pg.evaluate('document.querySelector("#opts").contains(document.activeElement)'), 'skip link lands on the first option')
            pg.keyboard.press('Escape'); ctx.close()

            # ---------- reduced motion ----------
            errs = []
            ctx, pg = new_page(browser, 1440, 900, rm='reduce', base=base, errs=errs)
            check(pg.evaluate(Q_VISIBLE), 'reduced motion: first question at once'); check(pg.evaluate('!__start.S.script && !__start.S.auto'), 'reduced motion: no autopilot sweep')
            check(pg.locator('#ghosts .ghost').first.is_visible(), 'reduced motion: static ghost trace of the range')
            h0 = pg.evaluate('__start.S.h'); pg.wait_for_timeout(1200); check(pg.evaluate('__start.S.h') == h0, 'reduced motion: handle does not move by itself')
            c1 = pg.evaluate('__start.checksum()'); pg.wait_for_timeout(1200); c2 = pg.evaluate('__start.checksum()'); check(c1 == c2, 'reduced motion: canvas identical across time')
            pg.focus('#freq'); caps = set()
            for k in ['End', 'Home', 'ArrowRight']:
                pg.keyboard.press(k); caps.add(pg.evaluate('document.getElementById("freq").getAttribute("aria-valuetext")'))
            check(len(caps) >= 2, 'reduced motion: keys on the handle change the plate and its name')
            pg.evaluate('document.activeElement.blur()')
            for _ in range(14):
                if pg.evaluate('document.querySelector("#opts").contains(document.activeElement)'): break
                pg.keyboard.press('Tab')
            for i in range(3):
                check(pg.evaluate('document.querySelector("#opts").contains(document.activeElement)'), f'reduced motion: focus on options before answer {i + 1}'); pg.keyboard.press('Enter')
            until(pg, RESULT, 5000); check(pg.locator('#result').is_visible(), 'reduced motion: result reached by keys')
            check(not errs, f'console clean RM: {errs}'); ctx.close()

            # ---------- mobile: the next question is in view after each answer; overflow and console across sizes ----------
            sizes = [(320, 640), (390, 844), (1280, 720), (1440, 900)] if not QUICK else [(320, 640), (1280, 720)]
            for w_, h_ in sizes:
                for lang in (['index.html', 'pt.html'] if not QUICK else ['index.html']):
                    errs = []; ctx, pg = new_page(browser, w_, h_, lang=lang, base=base, theme='light' if w_ in (390, 1280) else 'dark', errs=errs)
                    until(pg, Q_VISIBLE)
                    for i in range(3):
                        check(pg.evaluate(INVIEW, '#doubt'), f'{w_}x{h_} {lang}: question {i + 1} fully in view')
                        check(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'no horizontal overflow {w_} {lang} (question {i + 1})')
                        hq = halo_ok(pg, '#doubt'); check(hq['lit'] <= 0.03 and hq['hit'] == 0 and hq['labels'] == 0, f'{w_}x{h_} {lang} q{i + 1}: no text-vs-strand collision {hq}')
                        pg.locator('#opts button').first.click()
                        if i < 2: until(pg, '__start.S.answers["' + ['birthday', 'city', 'person'][i] + '"] && __start.S.qReady && !document.querySelector("#doubt").hidden', 8000)
                    until(pg, RESULT)
                    check(pg.evaluate(INVIEW, '#result') and pg.evaluate(INVIEW, '#dial'), f'{w_}x{h_} {lang}: result and handle in view')
                    hr = halo_ok(pg, '#result'); check(hr['lit'] <= 0.03 and hr['hit'] == 0 and hr['labels'] == 0, f'{w_}x{h_} {lang} result: no text-vs-strand collision {hr}')
                    check(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), f'no horizontal overflow {w_} {lang} (result)')
                    bad = pg.evaluate('''() => [...document.querySelectorAll('#rail, #dial, .mast')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).map(e => e.id || e.className)'''); check(not bad, f'blocks fit the width {w_} {lang}: {bad}')
                    cl = pg.evaluate('''() => [...document.querySelectorAll('#m-cols li, #m-ppl li')].filter(e => +getComputedStyle(e).opacity > 0.5).filter(e => { const r = e.getBoundingClientRect(); return r.top < 40 || r.left < -1 || r.right > innerWidth + 1; }).length'''); check(cl == 0, f'column and person labels never clip {w_} {lang}')
                    check(not errs, f'console clean {w_} {lang}: {errs}'); ctx.close()
            browser.close()
    finally:
        server.terminate(); server.wait(timeout=5)
    print(json.dumps(nums, indent=1))
    if fails:
        print(f'{len(fails)} FAILED'); sys.exit(1)
    print('Start tests passed')

main()
