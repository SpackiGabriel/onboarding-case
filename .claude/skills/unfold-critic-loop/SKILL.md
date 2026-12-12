---
name: unfold-critic-loop
description: Generator–evaluator loop for Unfold creative prototypes. Use when a prototype branch needs independent screenshot-based critique, a rubric score, and a producer revision round.
---
# Unfold critic loop (after Anthropic's harness-design research)

1. **Producer** builds in its own worktree under `site/previews/<slug>/` (static, EN+PT-BR, synthetic data only).
2. **Capture**: `.venv/bin/python scripts/capture.py <url> artifacts/<slug>/rN [--script steps.json]` → desktop/mobile/320, light/dark, reduced motion, console errors, overflow.
3. **Critic** (agent `independent-critic`, Read-only, blind to rationale) receives ONLY image paths. Rubric, weighted: originality 30, design quality/composition 30, narrative clarity in 5 s 20, craft/mobile 10, interaction memorability 10. Penalize: dashboard layout, card grids, generic gradients, Inter/Space-Grotesk defaults, decoration without meaning, density.
4. Critic returns: per-criterion score with the screenshot that proves it, top 5 concrete defects, one "pivot or refine" verdict.
5. Producer revises (max 3 rounds), or the concept is **rejected** if the verdict is pivot twice. Keep the score history in `docs/critiques/<slug>.md`.
6. Scores are supporting evidence; the orchestrator's artistic judgment decides. Never optimize the score.
