"""Screenshot capture for generator/evaluator loops. Usage:
  .venv/bin/python scripts/capture.py URL OUTDIR [--script steps.json] [--quick]
Captures opening + scroll stops at 1440x900 / 390x844 / 320x640, light+dark, reduced motion,
console errors and horizontal overflow. steps.json = [{"do":"click|press|wait|shot|scroll|eval","target":..., "name":...}]
Prints a JSON report. No network beyond URL. Synthetic data only."""
import json, sys, pathlib
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
script = json.load(open(sys.argv[sys.argv.index('--script')+1])) if '--script' in sys.argv else []
quick = '--quick' in sys.argv
views = [('desktop',1440,900),('mobile',390,844)] + ([] if quick else [('narrow',320,640)])
themes = ['light'] if quick else ['light','dark']
report = {'url': url, 'shots': [], 'console_errors': [], 'overflow': []}
def run(page, tag):
    for s in script:
        d = s['do']
        if d == 'click': page.locator(s['target']).first.click(timeout=5000)
        elif d == 'press': page.keyboard.press(s['target'])
        elif d == 'wait': page.wait_for_timeout(int(s.get('ms', 600)))
        elif d == 'scroll': page.evaluate('y=>scrollTo(0,y)', s['y'])
        elif d == 'eval': page.evaluate(s['target'])
        elif d == 'type': page.keyboard.type(s['target'])
        elif d == 'shot':
            f = out / f"{tag}-{s['name']}.png"; page.screenshot(path=str(f)); report['shots'].append(str(f))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for vname, w, h in views:
        for theme in themes:
            for motion in (['no-preference','reduce'] if not quick else ['no-preference']):
                tag = f"{vname}-{theme}-{'rm' if motion=='reduce' else 'motion'}"
                ctx = b.new_context(viewport={'width':w,'height':h}, color_scheme=theme, reduced_motion=motion,
                                    device_scale_factor=1, has_touch=(vname!='desktop'), is_mobile=(vname=='mobile'))
                pg = ctx.new_page()
                pg.on('pageerror', lambda e, t=tag: report['console_errors'].append(f'{t}: {e}'))
                pg.on('console', lambda m, t=tag: report['console_errors'].append(f'{t}: {m.text}') if m.type == 'error' else None)
                pg.goto(url, wait_until='networkidle'); pg.wait_for_timeout(1800)
                f = out / f"{tag}-open.png"; pg.screenshot(path=str(f)); report['shots'].append(str(f))
                if not pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'): report['overflow'].append(tag)
                if motion == 'no-preference' and not script:
                    H = pg.evaluate('document.documentElement.scrollHeight')
                    for i, frac in enumerate([.25,.5,.75,1]):
                        pg.evaluate('y=>scrollTo(0,y)', int((H-h)*frac)); pg.wait_for_timeout(700)
                        f = out / f"{tag}-scroll{i+1}.png"; pg.screenshot(path=str(f)); report['shots'].append(str(f))
                if script and motion == 'no-preference': run(pg, tag)
                ctx.close()
    b.close()
print(json.dumps(report, indent=1))
