# Visual references and territories (researcher pass)

Date: 2026-12-12. Status: research input, not an approved art direction. Nothing here is a production decision (see AGENTS.md: art direction needs explicit approval).
Principles only. No expression, layout, copy, asset or code is to be copied from any reference.

## Method and honesty about verification

Pages were opened with a text-only fetcher (HTML converted to markdown). That confirms existence, stated concept, scores, tags and documented specs. It does NOT confirm rendered motion, WebGL appearance, type specimens or feel. Each entry says what was actually verified. Anything marked "text only" must be viewed in a real browser capture by the art director before it is cited as an inspiration for look or motion.

Why the earlier attempts failed, as a design brief for this pass: amateur composition, generic AI look, dashboard layout, excess density, weak hierarchy, no memorable interaction. Each territory below answers these by having ONE protagonist object, ONE interaction and a poster-quality static frame.

## Reference set (17)

### A. Explorable and editorial essays

1. **Parable of the Polygons (Nicky Case, Vi Hart)** https://ncase.me/polygons/ . Verified (read). Memorable moment: a mixed crowd visibly collapses into clusters under a mild per-shape preference, with a live segregation graph. Transfers: one simple rule, one visible cause-and-effect, a running measure that makes the change legible. Do not copy: cartoon characters and playful tone, which would fight an honest evidence-bounded case study.
2. **The Evolution of Trust (Nicky Case)** https://ncase.me/trust/ . Page opens; text-only fetch returned only the title and toggles, so mechanics are from background knowledge (game-theory simulation with a noise/miscommunication control) and NOT verified here. Transfers (to be confirmed visually): trust modelled as a rule you can toggle, and a "noise" control that dramatises uncertainty. Do not copy: the character set and game framing.
3. **Bartosz Ciechanowski, Lights and Shadows** https://ciechanow.ski/lights-and-shadows/ . Verified (read). Memorable moments: one light ball with one slider that grows into full light transport; red marks rays that miss the surface; the growing sphere of light. Transfers: each demo tests exactly the claim just made; one variable per control; colour has a fixed job per figure; the author states where the model stops being true (directly useful for our "this is a model, not evidence" boundary). Do not copy: the plain single column as the whole answer. It is for physics readers; we need a sharper first five seconds.
4. **Bret Victor, Explorable Explanations** http://worrydream.com/ExplorableExplanations/ . Verified (read). Principles: reactive documents (reader changes the author's assumptions), explorable examples integrated into the argument rather than a sandbox, contextual information without losing place. Transfers: the sheet itself is the explorable, and provenance is a lookup in place. Do not copy: using "explorable" as a label for any chart with a slider.
5. **The Pudding, The Afterlife of Pi** https://pudding.cool/2026/11/pi . Verified (read). Memorable moment: a walk driven by pi digits that returns to its origin at decimal 21,344, then played as a punchline. Transfers: a tiny repeatable instrument (play, restart, speed, step slider) embedded in prose; one payoff moment earned by the data; archival texture next to clean graphics. Do not copy: the chat-livestream gag or the engraving collage.
6. **The Pudding, IVF interactive** https://pudding.cool/2026/03/ivf . Verified (read). Device: choose a perspective, then step through 19 states with buttons, tap or arrow keys, with a visible counter. Transfers: step navigation with a position counter is a keyboard-safe alternative to mandatory scrolling; a perspective choice that changes the path. Do not copy: isometric illustration.
7. **Pitch Interactive** https://pitchinteractive.com/ . Verified (read, portfolio level only). Stated approach: art, design, statistics and science for broad audiences, in formats from kiosks to textiles and print. Transfers: treat the output as an object with a medium, not a page of widgets. Do not copy: rainbow branding.

### B. Awwwards, CSSDA, FWA

Verified from award pages (scores and tags only, rendering unseen). Read on 2026-12-12.

8. **Continuance, Hobro Digital, SOTD 8 Dec 2026** https://www.awwwards.com/sites/continuance . Tags: Storytelling, 3D, WebGL, Gestures/Interaction. Tools: Three.js, Next.js. SOTD 7.47, Dev 7.21 (accessibility lowest dev score at 6.80). Transfers: world-building through distinct interactive pages, not one long scroll. Not to copy: purple palette on dark.
9. **PDA Architecture, SOTD 5 Dec 2026** https://www.awwwards.com/sites/pda-architecture . Dev 7.79 (WPO 8.0, animation 8.0). Palette near-black #161616 and warm off-white #ECEAE5. Highlights: before/after comparison, a modal that morphs open, page transitions. Transfers: a restrained two-colour palette and a before/after comparison are strong because they are legible without explanation; morphing transitions carry continuity. Not to copy: architecture-portfolio gallery grid.
10. **Huxley Saga, Studio Freight, SOTD 26 Nov 2026** https://www.awwwards.com/sites/huxley-saga . WebGL, GSAP, Vue, pure black and white. Dev 7.38, accessibility 6.60 (lowest). Highlights: title sequence, footer reveal, 404. Transfers: strict two-colour discipline; designed edge pages (404, footer). Not to copy: cinematic sci-fi trailer pacing.
11. **Monument, SERIOUS.BUSINESS, SOTD 10 Dec 2026** https://www.awwwards.com/sites/monument . GSAP and WordPress; two saturated colours; animation 8.00, WPO 6.60 (lowest). Transfers: a tight two-colour palette gives instant identity. Lesson: video-heavy builds paid in performance.
12. **CSS Design Awards, WOTD 11 Dec 2026: Latente** listing at https://www.cssdesignawards.com/ . Only the listing text was read: "One switch, two hours. Turn any piece from 14:00 to 22:00 and watch the room change around it." I could not find the site itself (search failed), so treat as a described concept, not a reviewed site. Transfers: the whole concept is one control with a bounded range (two hours) that transforms the scene; it is the cleanest example of the "single switch" pattern. Not to copy: lighting subject.

Cross-site observation (4 award pages checked): SOTD overall 7.3 to 7.5; Accessibility was the lowest or second-lowest developer sub-score on three of four (Continuance 6.80, Huxley 6.60, PDA 7.40 vs others at 8.0); Monument's lowest was WPO. Clearing an accessible, light, keyboard-complete build is itself a differentiator for this project, not a handicap.

13. **Active Theory, Immersive Garden, Resn, Locomotive** https://activetheory.net/ , https://immersive-g.com/ , https://resn.co.nz/ , https://locomotive.ca/en . All four opened; text-only fetch returned titles and copy only. UNVERIFIED for look and motion. Verified facts only: Immersive Garden positions around luxury/3D journeys (Cartier, Dior, Louis Vuitton in copy); Locomotive publishes Locomotive Scroll and writes about whether to use it. Use as a to-view list for the art director (capture with a real browser), not as citations for any specific technique.

### C. Craft and tooling

14. **Lenis (darkroom.engineering, formerly Studio Freight)** https://lenis.dev/ . Verified (read). Open-source smooth scroll, under 5 kB, syncs DOM and WebGL, no transform hijack claimed. The page lists no accessibility caveats, so the claim is the vendor's own and untested here. Transfers: only if a scroll-linked scene is justified. AGENTS.md says no mandatory scroll; default decision: do not adopt, prefer native scroll plus CSS scroll-driven animation.
15. **MDN, CSS scroll-driven animations** https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations and **View Transition API** https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API . Verified (read). `animation-timeline: scroll()/view()` and `view-transition-name` (same-document and cross-document with `@view-transition`) give continuity with no JS library. Browser support tables did not load; check MDN compatibility data and always keep an unanimated, fully functional fallback with `prefers-reduced-motion`.
16. **Codrops** https://tympanus.net/codrops/ . Verified (read, listing only). Dec 2026 listing shows a procedural-texture article and a discover list including shader and WebGPU tooling (Shader Lab, webgpu-trace, PortalGL). Individual tutorials were not read, so no technique is attributed. Transfers: Codrops-style demos are a source of shader recipes to study, then author independently.
17. **Fonts, all SIL OFL 1.1 and self-hostable (licence read in source repositories).** Fraunces https://github.com/undercasetype/Fraunces (axes opsz 9 to 144, wght 100 to 900, SOFT 0 to 100, WONK 0/1). Newsreader https://github.com/productiontype/Newsreader (variable, intended for continuous on-screen reading; axes not stated on the page). Instrument Serif https://github.com/Instrument/instrument-serif (condensed display serif, display sizes only). Work Sans https://github.com/weiweihuanghuang/Work-Sans (grotesque, tuned for 14 to 48 px). Checks for implementer: subset to the glyphs needed for EN and PT-BR (accents), preload one font, `font-display: swap` with a metric-matched fallback, and confirm each file's licence file is shipped.
18. **Data physicalization catalogue (Dragicevic and Jansen)** http://dataphys.org/list/ . Verified (read, first 100k characters of 433 entries). Relevant objects: Mesopotamian clay tokens (quantities rearranged into columns for accounting), Chladni plates (sand settling on nodal lines), Galton board, quipus. Transfers: the oldest data objects are tactile bookkeeping, and the history of "mess becoming pattern" is physical. Do not copy: any specific historical object's appearance as ornament.

## Cross-cutting principles

1. One protagonist object, one control, one payoff (Polygons, Ciechanowski, Latente).
2. A control has a bounded range and a visible readout. Never an unbounded toy.
3. State what the model does not cover (Ciechanowski). This is how the exhibit keeps "model, not evidence".
4. Two to three colours with a fixed meaning per colour (Huxley, PDA, Monument, Ciechanowski red).
5. A real DOM under any canvas/WebGL layer so meaning survives without sight, motion or GPU.
6. Step navigation with a counter and keyboard (Pudding IVF) beats forced scrolling.
7. Design the edge states: empty, failed, 404, footer (Huxley). They carry brand more than heroes do.
8. Performance and accessibility are where winners are weakest; make them a strength.

## Anti-patterns to avoid

Purple or blue-violet gradients, glassmorphism, card grids, Inter-everywhere, KPI tiles, a dashboard of panels, scroll-jacked full-page pinning, auto-playing video, fake loaders, confetti, cursor-follower gimmicks without function, stock 3D blobs.

## Six visual territories (derived from this subject)

Shared constraints: the same synthetic workbook; the sheet is a real HTML table in the DOM; EN and PT-BR; light and dark are two independently composed worlds; 320 px upward; every interaction has a native control (range, button, listbox) and a no-motion equivalent; no analytics or upload; numbers labelled as a model.

### 1. Frottage (rubbed paper)
- Idea: the chaotic spreadsheet is an illegible graphite smear; understanding is revealed, not built.
- Typography: Newsreader for sentences, a monospaced OFL face (e.g. IBM Plex Mono, check licence) for cells; huge optically sized headline.
- Colour: warm bone paper, graphite, one oxblood correction ink. Dark world: blackboard with chalk and the same oxblood.
- Composition: a single full-bleed sheet, off-centre text column, generous margins, no chrome.
- Motion: only your stroke moves anything; idle is a slow paper grain drift.
- Rendering: Canvas 2D mask over a real table; seeded graphite texture; SVG filter for paper fibre.
- Defining interaction: rub a pencil (pointer, finger, or keyboard sweep buttons) across the graphite and the columns surface underneath with each recognised cell's source highlighted.
- Risks: pointer-only discovery; solve with a visible "Reveal row by row" button and auto-reveal at reduced motion.

### 2. Sorting Table (clay tokens)
- Idea: bookkeeping as handled objects, from clay tokens to ledgers; time to first value is the first sorted token.
- Typography: Work Sans for labels, Instrument Serif for the single claim.
- Colour: terracotta, slate, unglazed cream; one signal green for "matched". Dark: kiln-dark clay.
- Composition: top-down table, six bins in a row, tokens as flat discs with embossed glyphs. No cards.
- Motion: weighty snap and a small settle; stagger by 40 ms.
- Rendering: DOM and FLIP (no physics engine), CSS transforms; native drag with keyboard pick-and-place.
- Defining interaction: you sort one token into the right bin and the remaining tokens sort themselves, showing which ones the system was unsure about by leaving them on the table.
- Risks: toy feel; keep the rules honest and expose what stayed unsorted.

### 3. Darkroom (development)
- Idea: a print develops in a tray; uncertainty is how developed the image is.
- Typography: Instrument Serif for display, tabular figures in a plain sans for readouts.
- Colour: safelight amber on near black, fixer white. Light world: a bright contact sheet with grey strips.
- Composition: a single print in a tray with a ruled border, one caption line, a timer written as a plain measurement.
- Motion: slow tonal emergence with grain; nothing else moves.
- Rendering: WebGL fragment shader (or SVG feComponentTransfer) driving contrast from a real DOM table beneath; fallback to opacity steps.
- Defining interaction: press and hold "Develop" (or step the range input) and rows emerge from the print in order of certainty, so waiting visibly buys evidence and release stops it.
- Risks: invented timers; show the real elapsed work, label as a model.

### 4. The Seam (bound book)
- Idea: trust before commitment as a physical stitch, not a restart; registration is a seam the same page crosses.
- Typography: Fraunces with SOFT and opsz tuned per size, Work Sans small caps for marginalia.
- Colour: unbleached paper, black thread, a single red binding tape. Dark: black cloth cover, pale thread.
- Composition: a two-page spread whose gutter is the authentication boundary; asymmetric marginalia like a Japanese book.
- Motion: thread draws with stroke-dashoffset; cross-document view transition keeps the same sheet in place.
- Rendering: SVG, CSS scroll-driven animation, `@view-transition` for the account step; real HTML table spans the gutter.
- Defining interaction: pull a thread across the gutter and the same sheet, selections and answer remain exactly where they were, only the margin gains an account.
- Risks: a metaphor to learn; the thread must be explained by its result in one second.

### 5. Weighted Sentence (typographic specimen)
- Idea: the row becomes one factual sentence, and typography itself encodes confidence and relevance.
- Typography: a variable face with weight, width and optical-size axes (Fraunces for the serif world, or an OFL variable sans such as Archivo, licence to be checked); sentence at 15 to 30 vw.
- Colour: black on white, with one hot vermilion for the answer. Dark: inverse with warm grey.
- Composition: Swiss and Bauhaus type-as-image, three hairline rules, no boxes.
- Motion: axis interpolation only (weight 200 to 800), nothing travels across the screen.
- Rendering: pure CSS variable fonts and `font-variation-settings`, no canvas. Fastest and most accessible of the six.
- Defining interaction: choose a question from a native listbox and the words that answer it swell in weight while the rest thin to a whisper, with the source cell named in the margin.
- Risks: low discoverability; the question list must be visible at rest.

### 6. Chladni Plate (resonance)
- Idea: noise becomes structure when the right frequency is found; the sheet's real structure is the pattern.
- Typography: a condensed grotesque for numerals and a long serif paragraph for the thesis; mono for the readout.
- Colour: slate black plate, bone sand, one red nodal line. Light world: pale bone plate, black sand.
- Composition: a large square plate beside a single column of text, an engraved frequency scale along the edge.
- Motion: grains drift, then settle; settling is the only large motion.
- Rendering: WebGL2 particle sim (or Canvas 2D fallback with fewer grains), seeded; real table kept as the readable description and read by screen readers.
- Defining interaction: sweep a frequency dial (native range) and grains settle into the lines that mark the sheet's real columns exactly at the resonant value.
- Risks: reads as a pretty simulation; it must label each line with the column it maps to.

## Recommendation for the art director (not an approval)

Review captures of territories 1, 3 and 5 first: they have the clearest single moment, the smallest GPU or JS budget, and answer "memorable, not a dashboard" with the least metaphor learning. Prototype each only on a separate branch with the shared synthetic dataset, and capture desktop/mobile, EN/PT-BR, both themes and reduced motion before any selection. Studio references in item 13 must be seen in a real browser first.
