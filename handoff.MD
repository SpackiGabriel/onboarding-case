# Prelude handoff

The current portfolio piece lives in `prelude/` on `exp/v6-prelude`. The branch starts from main at `d4e90c0`. The original site and its publishing workflow remain intact. Nothing here switches GitHub Pages to Prelude.

## Run the preview

Use Node 22. Run from the repository root.

```sh
cd prelude
npm ci
npx playwright install chromium
npm run build
npm test
npm run preview -- --host 127.0.0.1 --port 4173
```

Open [English](http://localhost:4173/) or [Português](http://localhost:4173/pt.html). Use `PROOF=/tmp/prelude-proof npm test` to save browser captures. The test starts its own preview on port 4199. Root scripts verify the older site separately.

## Editorial and technical ownership

“Starting shouldn't mean starting over.” Gabriel designed and implemented the imports. First-person copy explains why people can reuse their work and where a decision still matters. The opening compares a sheet with its result. The main story stands alone without playback. Expandable notes cover recognition rules, reading amounts and claiming the analysis safely.

- Soleira shows a recognizable due-date pattern and monthly total before registration. The example has six rents totaling R$9,000. Four fall due on the 10th. The account carries the analysis into an address-specific correction.
- CargoPrice matches six of seven sample headers. The analyst resolves Qtd. as shipments and checks the preview. The vehicle comparison shows why a missing column and an empty cell require different handling.
- The product interfaces were inspected locally with synthetic inputs. Public visuals are independently drawn SVG reconstructions in Portuguese, with localized captions. No product captures, private source, real records or service calls belong here. The counts describe examples, never measured outcomes.
- The two superseded local editions are in `prelude/history/ink` and `prelude/history/instrument`. They are excluded from the current build. Retain their working sources for comparison. Generated packages, dependencies, machine logs and duplicate builds are ignored.

## Edit and verify

Edit `prelude/generate.cjs` for both languages and markup. Edit `app/screens.cjs` inside Prelude for the desktop and narrow illustrations, `app/style.css` for composition, and `app/main.js` for motion and controls. Run the build after edits and commit the regenerated HTML and SVG files too. The deployable folder is `prelude/dist/`.

Chromium checks passed at 1440×900 and 390×844 in English and 1024×768 and 375×812 in Portuguese with reduced motion. They exercised the cover switcher, disclosure, account handoff, five mapping states, enlarge and Escape, and default comparison. Axe reported no violations in those runs. Visual review led to fixes for the stacking of the cover, visibility of due dates and mobile search context. The CargoPrice schema suite passed 12 checks separately in the private workspace. No physical device, Safari or independent recruiter screening has been completed.

The branch is for review. A public launch or replacement of the old site needs a separate decision.
