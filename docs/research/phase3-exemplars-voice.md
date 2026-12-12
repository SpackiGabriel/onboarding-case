# Phase 3 research: exemplars of choreographed attention, and a voice rulebook

Date: 2026-12-12. Status: research input, not an approved art direction (AGENTS.md). Extends `visual-references.md`; items already there (Ciechanowski, Nicky Case, Pudding, Bret Victor, Awwwards pages, Pitch, Lenis, data physicalization) are not repeated.
Principles only. No expression, copy, layout, asset or code is to be copied.

## Method and limits

Pages were read through a text-only fetcher, so this confirms what a page says and how its copy is written. It does NOT confirm rendered motion, timing, WebGL or feel. Every entry carries a tag:

- VERIFIED-TEXT: the page or document was opened and the quoted facts read in this pass.
- SECONDARY: the claim comes from press, interviews or blogs, not from the owner. The primary was not reachable.
- UNVERIFIED: could not be opened or confirmed. Listed only so nobody cites it by accident.

Not verified at all in this pass, so deliberately not cited as exemplars: Notion first-run, Monzo onboarding, Bear, Muji (muji.net did not resolve from the fetcher), Awwwards Site of the Year 2025 (only scraped listing pages suggested a winner; no official page read), Apple's setup assistant (no page read), Edward Gorey (no instructive claim found, dropped). Any art director use of these needs a real-browser look first.

---

## Part A. Exemplars (15)

### A1. Product and onboarding

**1. Duolingo, lesson before account.** VERIFIED-TEXT (First Round Review interview) https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker
- Moment: you do a lesson, and only then are asked to save progress. Duolingo's VP of Growth is quoted: "Simply moving the sign-up screen back a few steps led to about a 20% increase in DAUs." That is the vendor's own account of an A/B test, not independently audited; do not repeat the number as our evidence.
- Principle: the first minute returns something; the ask comes after proof. This is exactly the Unfold thesis, so we may cite it as an inherited public report, not as a result of ours.
- Do not copy: gamified mascot, streak pressure.

**2. Wise, quote before registration.** VERIFIED-TEXT (developer docs, not the consumer UI) https://docs.wise.com/guides/product/send-money/quotes/unauthenticated-quote
- Moment: the docs describe an unauthenticated quote so partners can show rate and fees before an account exists. Docs state these quotes are "for illustrative purposes only" and that the rate is locked only after login (30 minutes).
- Principle: show a real number early, and label exactly what is not yet binding. Same honesty shape as "a model, not a result".
- Not verified: how the consumer pre-signup screen looks. Do not copy: finance trust-badge styling.

**3. Arc, the unboxing first-run.** SECONDARY (Input interview, critiques) https://www.inverse.com/input/design/the-browser-company-arc-design-interview and https://deceptive.design/articles/arc-browsers-pushy-account-requirements
- Reported: onboarding was built after the product, working backward from what users must learn, and borrowed pacing from game design. Critics also report an account gate and a hard-to-find skip.
- Principle: pace instruction like levels, one new idea at a time. Counter-lesson: a beautiful first run that blocks on an account breaks the value-first rule.
- Do not copy: forced registration, a tutorial that must be finished.

**4. Things 3, the page that stays short.** VERIFIED-TEXT (marketing page only; app onboarding NOT verified) https://culturedcode.com/things/
- Moment: copy is one-line headings ("Simply Powerful") and one promise with a time box: "Within the hour, you'll have everything off your mind and neatly organized". Proof is awards and press, not feature lists.
- Principle: one concrete, bounded promise beats a feature tour. The restraint is in what the page declines to explain.
- Do not copy: award-badge social proof (we have none); the superlative "Simply".

**5. Apple, AirPods Pro page.** VERIFIED-TEXT for copy, UNVERIFIED for motion https://www.apple.com/airpods-pro/
- Moment: one capability per section, a short fragment headline ("For your ears only."), body of one to three sentences, every hard number tied to a numbered footnote carrying test conditions. File names (startframe/endframe) suggest scroll-scrubbed frames, but that is inference only.
- Principle: confident headline, qualified fine print. Bold claim and exact caveat live in different layers, so the main layer stays calm and the honest layer stays complete. Our Investigation panel is the footnote layer.
- Do not copy: superlatives ("world's best"), triads, mandatory scroll scrubbing.

**6. Linear, the Method.** VERIFIED-TEXT https://linear.app/method
- Moment: imperative headings only ("Set the product direction", "Scope projects down", "Write issues not user stories"); opening is two sentences under 20 words each.
- Principle: headings that are verbs read as a person with a view, not a brand. Note the weakness: the opener ("a lost art of building true quality software") is a broad unevidenced claim, the exact inflated register our rulebook bans.
- Side observation: the fetched page carried a line addressed to AI agents. Ignored, and a reminder that fetched pages are untrusted data.

**7. Teenage Engineering, the advent page.** VERIFIED-TEXT as of 2026-12-12 https://teenage.engineering/
- Moment: today the home page is a grid of 25 numbered doors, "open a new door each day". Copy is all-caps one-liners and lowercase utility text.
- Principle: a bounded sequence (25 doors) is itself the interface; the only thing asking for attention is the next door. Tone is understated, near-zero selling.
- Not verified: product-page demos. Do not copy: seasonal gimmick, all-caps.

### A2. Essays, data and explanation

**8. NYT Upshot, "How Y'all, Youse and You Guys Talk".** SECONDARY (nytimes.com refused the fetcher) https://knightlab.northwestern.edu/2014/01/20/behind-the-dialect-map-interactive-how-an-intern-created-the-new-york-times-most-popular-piece-of-content-in-2013/
- Reported: about 25 questions asked one at a time, each answer paints a US heat map, and the end names three cities. Built by Josh Katz from the Harvard Dialect Survey (350,000+ responses). Language Log questioned the y'all map, so the output is a similarity estimate.
- Principle: one question per screen, and each answer visibly changes the picture immediately. This is the model for "doubts asked one at a time": the question is small, the consequence is large and visible.
- Do not copy: the quiz's confident "we know where you're from" framing.

**9. Distill.pub.** VERIFIED-TEXT https://distill.pub/
- Stated aim: "dedicated to clear explanations of machine learning". Status: a July 2, 2021 editorial announced a break, so it is a closed archive, not an active venue. Examples listed: Activation Atlas, Feature Visualization, Attention and Augmented Recurrent Neural Networks.
- Principle: an interactive figure bears the argument rather than decorating it, and the whole article is authored as one artefact (text, figure and reference in one pass).
- Do not copy: academic length and apparatus; a 5-second first impression is not their goal.

**10. Tufte, small multiples.** VERIFIED-TEXT (Wikipedia citing *Envisioning Information*, Graphics Press 1990, p. 67) https://en.wikipedia.org/wiki/Small_multiple
- Principle: same axes, same scale, many slices, so the eye compares instead of reading. The quoted question: "Compared to what?"
- For us: if three states of the plate are shown (scattered, settled, with doubts), keep geometry identical and let only the one thing under discussion differ. Attention is directed by what does not change.
- Do not copy: grids of identical cards (anti-pattern in `visual-references.md`).

**11. Oliver Byrne, Euclid (1847).** VERIFIED-TEXT https://en.wikipedia.org/wiki/The_First_Six_Books_of_the_Elements_of_Euclid
- Moment: coloured shapes embedded in the proof replace letter labels, so the reader does not shuttle between text and figure. Tufte's phrase for the alternative: "alphabet macaroni". Commercially a failure at 25 shillings, revived later.
- Principle: put the reference inside the sentence. Our "Columns / Rows / Owners" key should be the colour or mark itself, not a legend one must decode.
- Do not copy: the primary-colour De Stijl look.

### A3. Staging and craft

**12. Saul Bass, title sequences.** VERIFIED-TEXT, partial https://en.wikipedia.org/wiki/Saul_Bass
- Quoted aim: "try to reach for a simple, visual phrase that tells you what the picture is all about." Examples read: the cut-out arm in *The Man with the Golden Arm* (1955); credits that become a skyscraper in *North by Northwest* (1959). The page did not describe staging in detail, so the specific timing is not claimed here.
- Principle: the opening is one image that already states the whole film. Our first frame should be the thesis as a picture (noise that will settle), with one line of text.
- Do not copy: cut-paper style, kinetic type for its own sake.

**13. Dieter Rams, ten principles.** VERIFIED-TEXT https://www.vitsoe.com/gb/about/good-design
- Used principles: "Good design makes a product understandable", "is unobtrusive", "is honest", "is thorough down to the last detail", "is as little design as possible".
- Principle: "thorough down to the last detail" is the engineering the visitor should perceive without being told. "Honest" is already our evidence boundary.
- Do not copy: Braun product aesthetics.

**14. teamLab Borderless, the museum without a map.** VERIFIED-TEXT (official) https://www.teamlab.art/e/tokyo/ ; presence-responsive claim SECONDARY https://www.nippon.com/en/guide-to-japan/gu900322/
- Official: "a world of art without boundaries, a museum without a map"; no map, no set route; works keep moving, so the same room differs each time. Press reports that visitors' presence changes light patterns. About 70 artworks (official FAQ).
- Principle: the visitor is not told where to look; the environment makes one thing worth looking at. Do not interpret as "no guidance": here the guidance is the art itself.
- Do not copy: immersive scale, ambient light, the app.

**15. Stripe Sessions page, as a counter-example.** VERIFIED-TEXT https://stripesessions.com/
- What it is: a conventional event funnel (hero, reasons to attend, speakers, price, agenda, FAQ) with a repeated Register button. Copy: "Join the people shaping what's next in commerce, technology, and AI."
- Why included: Stripe is often cited for craft, but this page choreographs a conversion path, not attention to a single thing. Honest note: a prior brief assumed Stripe Sessions was a model of restraint; the page read here is not. Do not cite it as one without viewing Stripe's other work.
- Do not copy: repeated CTA, pricing-first structure.

### Cross-exemplar principles (for the art director)

1. One thing asks for attention at a time. Sequence is bounded and visible (doors, quiz steps, lesson).
2. Value precedes the ask (Duolingo, Wise quote).
3. Each answer changes the picture immediately (Upshot, Bass opening image).
4. The loud layer is short; the honest layer is complete and one step away (Apple footnotes, Wise "illustrative", our Investigation panel).
5. Reference lives inside the thing (Byrne), not in a legend.
6. Constants make change legible (small multiples: only the variable moves).
7. The depth is shown by consequence, never by describing it. If the visitor must be told "our engine is smart", the staging failed.
8. Accessibility is not delivered by any exemplar here as far as could be verified; it stays a project differentiator.

### How "feeling the intelligence" could be staged (hypothesis, to test, not a claim)

Hypothesis H-A: perceived intelligence comes from visible restraint, i.e. the system deliberately not asking. Candidate beats for a prototype: (1) frame one, plate noisy, one sentence; (2) the visitor tunes, structure appears, and a short readout names what was found; (3) four doubts exist, but only the first is ever shown, the others are a quiet count; (4) answering changes the plate visibly at once; (5) handoff, one line. Measure by blind review, never by claiming a usability result.

---

## Part B. Writing

### B1. Sources, with what each does and does not support

| Source | Tag | Use |
|---|---|---|
| Orwell, "Politics and the English Language" https://www.orwell.ru/library/essays/politics/english/e_polit | VERIFIED-TEXT | Six rules (verbatim below). Dying metaphors, verbal false limbs, pretentious diction, meaningless words. |
| Wikipedia:Signs of AI writing https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing | VERIFIED-TEXT, first 100k of 252k characters read | EXISTS. A WikiProject AI Cleanup advice page, not policy. Categories: inflated significance ("stands as", "a testament to"), superficial trailing "-ing" clauses, vague attribution ("Experts argue"), "not just X, but also Y", lists of three, "delve/tapestry/pivotal/showcasing/underscore", chatbot leftovers. States the limits: signs are observations not proof; vocabulary shifts across model generations; human judges perform "close to chance"; fixing surface signs is not enough. |
| Kobak et al., Science Advances 11(27), eadt3813, 2025, "Delving into LLM-assisted writing in biomedical publications through excess vocabulary" https://arxiv.org/abs/2406.07016 | VERIFIED via search result snippets, paper body not read | 15M+ PubMed abstracts, 2010 to 2024; excess-word method; "delves" ratio 28.0, "showcasing" 10.2, "underscores" 10.9; at least 13.5% of 2024 abstracts LLM-processed. Word-level, abstracts only, so it does not transfer wholesale to UI microcopy. |
| Russell, Karpinska, Iyyer, ACL 2025, "People who frequently use ChatGPT for writing tasks are accurate and robust detectors of AI-generated text" https://arxiv.org/abs/2501.15654 | VERIFIED via search result snippets | 5 heavy-LLM-user annotators, majority vote erred on 1 of 300 English non-fiction articles; light users did poorly; cues were "AI vocabulary" plus formality, originality, clarity. Implication for us: our likely reviewers are exactly these heavy users. |
| Apple HIG, Writing https://developer.apple.com/design/human-interface-guidelines/writing | VERIFIED-TEXT (the .md rendering) | "Be clear... Check each word to be sure it needs to be there"; buttons: "Send" beats "Let's do it!"; avoid "we" (prefer "Unable to load content" to "We're having trouble..."); "oops!" and "uh-oh" "can sound insincere"; use possessives sparingly; read aloud. |
| Apple WWDC25 session 404, "Make a big impact with small writing changes" https://developer.apple.com/videos/play/wwdc2025/404/ | VERIFIED-TEXT | Cut filler adverbs; drop interjections; remove repetition; lead with the why ("To get reservation updates, enter your phone number"); keep a word list; read aloud. |
| Mailchimp Content Style Guide, voice and tone https://styleguide.mailchimp.com/voice-and-tone/ | VERIFIED-TEXT | Voice stays, tone adapts to the reader's state; "it's always more important to be clear than entertaining"; forced humour "can be worse than none"; no fluffy metaphors or hyperbole. |
| GOV.UK content design guidance https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/ | PARTIAL: the guideline index loaded, the "use clear language" rules (word list, sentence length) did NOT. | Cite only that GOV.UK maintains a plain-language standard. Specific limits (for example 25 words) are not confirmed here. |
| Basecamp, Shape Up ch. 4 https://basecamp.com/shapeup/1.3-chapter-04 | VERIFIED-TEXT | Tangential: "We'll use words for everything instead of pictures" in breadboards; rough sketches avoid false precision. Supports writing the beat list in plain words before any copy. |
| Stripe docs voice | NOT verified; not cited. | |
| Local skills (read from disk): humanizer v4.0.0 (MIT), ce-noslop (compound-engineering 3.38.1), humanizar v1.7.0 (Apache 2.0, ft.ia.br) | read | Rule source, below. |

### B2. What the local skills say (extracted)

- **humanizer v4.0.0.** Thesis: a model writes the most likely next thing, so it picks what fits the widest reader. Tells grouped: staging instead of stating (strongest, act on one sighting), rhythm by rule (triads, dashes everywhere), inflation (significance, sales language, borrowed authority), formatting by rule, chat leftovers, wrong reader. Specifics: "not X but Y" including split across sentences and clipped tails ("no guessing"); one-line closers ("That distinction matters."); depth sayings ("at its core", "the real question"); staged run-ups ("Let's dive in", "Honestly?"); arguing with no one ("A tempting approach would be..."); stock words (landscape, tapestry, pivotal, robust, showcase, underscore, interplay, crucial). Test for each sentence: does it add something the reader did not already have.
- **ce-noslop.** Seven tests: mechanism (what it does, not how it feels), portability (could it move to another project unchanged), actor, one idea, density (one device proves nothing, three or more in a passage is a finding), decision first, reader (can someone without the context act). "Text free of tells but still dense has failed."
- **humanizar v1.7.0 (PT-BR).** Mandatory factual lock (never invent anecdote, number, benefit, apology to add warmth). PT-only patterns: gerundismo ("vou estar enviando"), conclusive gerund tails (", destacando a importância de..."), legal archaisms in casual text ("outrossim", "destarte", "doravante"), plus profiles. Its "Português Simplificado" profile suggests 13 to 18 words per sentence and a 25 maximum, referencing PorSimples (NILC/USP) and Lei 15.263/2025; I did not verify that law or PorSimples independently, so treat that as the skill's claim. Its "Enxuto" profile: error described by cause and fix, no "Ops", no narrating one's own action.
- Both note that detection tools are unreliable and the aim is a better text, not evasion. We adopt that.

### B3. Why microcopy reads as LLM-generated (synthesis, labelled as such)

Sources agree on a mechanism: the default word is the one that fits every reader, so the sentence carries weight but no fact. Observed in the current prototype text (`site/previews/chladni/index.html`), as examples of the problem, not as blame:
- Restatement: "Tune the plate and the noise settles into it; only what cannot be resolved needs you. Tune in. Only what cannot settle needs you." The same claim three times.
- The same boilerplate on every question: "Your answer is an overlay. The original cell is never changed." appears on all three doubts.
- Scaffolding that explains the metaphor: "Your spreadsheet already has a structure." is a thesis assertion, not an observation about the visitor's sheet.
- Footer paragraph describing the work ("independent interactive essay... inspired by the public ideas behind Soleira... Frontend engineering · interaction design · WebGL/CSS · accessibility · research") is a CV list, which reads as marketing even when true.

What reads as human, per the sources: a specific noun (a cell reference, a number), a short sentence with a named actor, a verb on the button, uneven rhythm, and silence where the picture already says it.

### B4. Voice rulebook for Unfold

Scope: all visible copy, EN and PT-BR, including aria labels and Investigation panel summary lines. Code, cell values and evidence labels are exempt from style rules but not from accuracy.

**Core rules**
1. **Say what the plate did, not what it means.** Name the cell, the number, the column. "E7 reads 0,08." beats any sentence about ambiguity.
2. **No "not X, but Y" in any form**, including split across two sentences and clipped tails ("no guessing"). Allowed only when the negative half corrects something the reader is actually assuming, and then only once on the page.
3. **No triads and no closers.** Never three parallel items for rhythm; never a one-line sentence after a point that repeats it. Say it once, stop.
4. **Banned words:** journey, landscape, tapestry, seamless, effortless, unlock, empower, leverage, robust (figurative), crucial, pivotal, intelligent, smart, magic, "under the hood", "dive in", "let's", "simply", "just", "quickly". Also the PT equivalents, see B6.
5. **Actor and verb.** Say who does what: "You pick one." "The plate holds three rows." No "it is being resolved". The visitor is "you" at most once per beat; never lecture ("you should", "remember that").
6. **One idea per sentence, 14 words or fewer on average, 22 hard max.** Buttons: one verb, two words max ("Keep both", "Undo"). Lead with the reason when there is a condition (Apple: "To get X, do Y").
7. **Never explain the metaphor and never announce the page.** No "Welcome to", no "In this essay", no "Here's how it works". Do not write the second sentence of a point the picture already made.
8. **Say each thing once.** The overlay/never-edited assurance appears in one place (first answer), then lives in the Investigation panel; later questions get no repeat. Labels (Demonstration, Hypothesis) stay in place because they are evidence boundaries, not prose.
9. **Honest numbers only.** No measured claims about us; label models. If a claim needs a number we do not have, delete the claim.
10. **Em dashes at most one per screen**; no semicolons in UI text; sentence case; straight rhythm over parallelism. Read aloud (Apple, Orwell rule 3: if a word can be cut, cut it).
11. Orwell's last rule applies: break any rule sooner than write something barbarous.

(The ten-plus rules above are the master list; the report names the core 8: 1, 2, 3, 4, 5, 6, 7, 8.)

**Length budget per beat** (a beat is one thing on screen the visitor reads at once)

| Beat | Max words | Notes |
|---|---|---|
| Title | 6 | A noun phrase or a plain statement. |
| Lead under title | 20 | One sentence. Zero if the plate carries it. |
| Instruction for the control | 10 | Native label plus one hint. |
| Live readout while tuning | 8 | Numbers and a column name, not prose. |
| Doubt prompt (one at a time) | 18 | Cell reference, the value, the question. |
| Answer option labels | 3 each | Verb or short noun. |
| Result line after an answer | 12 | What changed on the plate. |
| Handoff | 20 | What is kept, what is simulated. |
| Evidence label | 6 | Fixed vocabulary only. |
| Whole first screen, all text | 35 | Everything above plus chrome. |
| Investigation panel | free but each paragraph 60 | It is opt-in and may be dense. |

### B5. Ten before/after examples for this project

All "before" lines are taken from or modelled on the current prototype; every "after" keeps the same facts (no invented numbers or claims). Cell references (E7, F7, F8, F11) and keys (PK-4471, PK-9026) come from the synthetic dataset.

1. **Lead paragraph (restates three times).**
   Before: "Your spreadsheet already has a structure. Tune the plate and the noise settles into it; only what cannot be resolved needs you. Tune in. Only what cannot settle needs you."
   After: "Turn the dial. The grains find the columns. A few won't settle, and those are yours."
   (Rules 3, 6, 8. Alternatively cut to zero and let the plate speak.)

2. **Title.**
   Before: "Your sheet already has a shape."
   After: "A sheet, settling." (or keep the original; it is a plain statement and short. Flag for the owner: it asserts something about the visitor's sheet, which is a demonstration here, not a claim.)

3. **Doubt prompt, ambiguous number.**
   Before: "Cell E7 reads “0,08”. Is that 8 % or 0.08 %? One value, asked on its own."
   After: "E7 says 0,08. Is that 8 % or 0.08 %?"
   (Drops the trailing explainer, rule 7. The one-at-a-time principle is shown by there being one.)

4. **Doubt prompt, three empty cells.**
   Before: "The due day is empty in 3 rows (F7, F8, F11). One answer fills all three. One empty field, asked once for the whole column."
   After: "Due day is empty in F7, F8 and F11. One answer covers them."
   (Remove the repeated closing clause; the cell list carries the specificity.)

5. **Doubt prompt, same name, two keys.**
   Before: "“M. Okafor” holds two payout keys, PK-4471 and PK-9026. One person or two? A warning, not a blocker. Your call."
   After: "M. Okafor has two payout keys, PK-4471 and PK-9026. Same person?"
   (Cuts "not X, a blocker" and the permission-giving "Your call". The options already say it.)

6. **Per-question boilerplate.**
   Before (on every question): "Your answer is an overlay. The original cell is never changed. Undo this answer"
   After (first answer only): "Kept beside the sheet. The cell stays as it was." Then a bare "Undo" on each later answer.
   (Rule 8.)

7. **Answer options.**
   Before: "Two owners, keep apart" / "One owner, two keys" / "Leave empty"
   After: "Two people" / "One person" / "Leave blank"
   (Rule 6: three words max.)

8. **Handoff.**
   Before (typical pattern to avoid): "Your work is now seamlessly handed off, and nothing is lost along the way."
   After: "Sent as a simulation. Your three answers go with it."
   (Concrete count from the exhibit; rule 1, rule 9. If the count changes, the line must be computed, not typed.)

9. **Footer / authorship.**
   Before: "An independent interactive essay by Gabriel Spacki on why onboarding should return value before it asks for commitment, inspired by the public ideas behind Soleira. Frontend engineering · interaction design · WebGL/CSS · accessibility · research. Everything here is a synthetic demonstration: no upload, no account, no network."
   After: "By Gabriel Spacki. The data is made up. Nothing leaves your browser."
   (Keep the Soleira attribution and role list on a separate About view if the owner wants them; they are credits, not intro copy. This also preserves the existing "independent" framing in AGENTS.md.)

10. **Evidence caption under the plate.**
   Before: "Demonstration · synthetic data. The sand is a model; its lines are read from the table below."
   After: "Demonstration. Synthetic data. The lines come from the table below."
   (Keep the label; drop the sentence that apologises for the metaphor. The honest limit, that line positions are computed from table geometry, stays in the Investigation panel per `DESIGN.md`.)

### B6. PT-BR notes

Principles verified from the humanizar skill (read from disk); application to Unfold is my synthesis.
- **Write PT, do not translate EN.** The tells are different. Literal EN-to-PT patterns that read as machine: "Sua planilha já tem uma estrutura" (possessive "sua" everywhere; Apple HIG also advises sparing possessives), "Vamos mergulhar" (from "dive in"), "É importante notar que", "No cenário atual", "jornada" (journey; also banned by rule 4), "paisagem" for landscape, "desbloquear" (unlock), "sem costura" (seamless), "experiência fluida". These are my judgment, partially covered by the skill's patterns; the skill itself does not list "jornada" in the part I read.
- **Gerundismo:** "vou estar enviando" is a call-centre tell. Our handoff should be "Enviado" or "Vou enviar". Never "estaremos processando".
- **Conclusive gerund tails:** ", destacando a importância de..." / ", reforçando que..." Cut them.
- **Legal and academic register in casual UI:** "outrossim", "destarte", "doravante", "no âmbito de" belong in contracts. Use "e", "então", "a partir de agora".
- **Pronouns:** natural UI PT-BR uses "você" lightly and often drops the subject entirely ("Está vazio em F7, F8 e F11"). "A gente" suits chatty copy but is probably wrong for a precise exhibit; recommended register is neutral-warm, imperative buttons ("Manter", "Desfazer").
- **Decimal comma.** The dataset already shows "0,08". In PT-BR copy the question can use the same format on both sides ("8 % ou 0,08 %"). In EN it is "8 % or 0.08 %". Check that the PT strings do not mix commas and points, since the doubt is literally about that.
- **Length.** PT usually runs longer than EN. Apply the same word budget to PT, and expect to trim sentences rather than relax the budget; check 320 px.
- **Examples (EN to PT-BR), same facts:**
  - "E7 says 0,08. Is that 8 % or 0.08 %?" to "E7 diz 0,08. Isso é 8 % ou 0,08 %?"
  - "Due day is empty in F7, F8 and F11. One answer covers them." to "O dia de vencimento está vazio em F7, F8 e F11. Uma resposta vale para os três."
  - "M. Okafor has two payout keys. Same person?" to "M. Okafor tem duas chaves de repasse. É a mesma pessoa?" (Terminology "payout key / chave de repasse" is my choice; the dataset's own PT label should win. Check `site/previews/chladni/pt.html`.)
  - "Sent as a simulation. Your three answers go with it." to "Enviado como simulação. Suas três respostas vão junto."
  - "The data is made up. Nothing leaves your browser." to "Os dados são inventados. Nada sai do seu navegador."
- **A native reviewer is required.** I cannot judge idiom or regional register with confidence; the PT lines above are drafts for a native speaker (the owner) to correct.

### B7. Limits of this section

- A rulebook reduces tells; it does not make text "human", and the sources say detectors and non-expert human judges are unreliable. Expert heavy users (Russell et al.) are the realistic audience, and they reportedly use vocabulary plus formality and originality, so concrete specifics matter more than avoided words.
- The banned-word list will age (Wikipedia notes the overused words shift between model generations); the structural rules (no staging, no closers, say it once) are the durable part.
- Do not run the rulebook as a pass/fail linter on its own. A proposed lint is cheap (grep for banned words, "not .* but", ", -ing" tails, word count per beat) but a human read-aloud remains the real check.
- Every "after" line above is a draft for the owner's ear, not approved copy.
