# Chladni plate: design notes

**Concept.** Territory 6. The synthetic rent roll is a vibrating plate. Sweeping a native range dial (also drag on the plate, arrow keys, or tune buttons) pulls sand into the sheet's real structure: columns, rows, and owners (the two same-name "M. Okafor" lines peel apart). A decoy resonance draws a classic curved Chladni figure that the deterministic check refuses. Grains near ambiguous cells keep jittering (a gap in the line, a "?" ring) until the human answers; answers are an overlay on the table and can be undone. Three answers produce a first reading (model numbers) and a simulated handoff dialog.

**Why this form.** Settling is the one large motion and it IS the thesis: structure exists before commitment, only residue needs a human. The poster opens by auto-tuning to columns with one red line.

**Decisions.** WebGL2 transform-feedback sim (48k grains desktop, 24k small), Canvas2D fallback, seeded, fixed 60 Hz step, DPR cap 2, pauses hidden, adaptive grain count, context-loss falls back to 2D. Reduced motion: no loop; physics fast-forwarded and the settled plate drawn. Real HTML table sits under the plate with column widths matched to plate lines. Fonts Big Shoulders Display, Newsreader, IBM Plex Mono (OFL, licences in fonts/). Pages generated from one template (generator not kept in repo), EN/PT parity.

**Honesty.** Line positions are computed from the table geometry; the sand dramatises, it does not discover. Stated in the Investigation section.

**Known weaknesses.** Left column is dense at 1280x720 and below (plate is sticky). The metaphor may cost more to learn than a table. Frequencies are arbitrary model numbers. Screen-reader behaviour not tested with real AT. Performance measured only under software GL (SwiftShader), not on a real GPU. Owner-mode labels are crowded at narrow widths.
