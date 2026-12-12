# Unfold — The Psychology of Getting Started

*Problems Worth Thinking About / 002* — Gabriel Spacki.

An independent design engineering investigation into delivering meaningful value before commitment. The initial research explores an onboarding design grounded in the user's existing spreadsheet, continuity across authentication, and the engineering that makes simplicity possible. It is not a product landing page, a validated conversion claim, or a completed visual experience.

## Start locally

Node 22, Python 3.13. No production services, credentials or customer data required.

```sh
npm ci
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-test.lock
python -m playwright install chromium
npm run serve
# In a separate terminal:
npm run verify
```

Use `/onboarding-case/` to exercise project hosting. `CHROMIUM_PATH` optionally selects an installed Chromium. The browser matrix checks EN/PT-BR, light/dark, responsive widths, keyboard access, reduced motion, assets, representative contrast and JavaScript-free navigation. Not full WCAG conformance.

## Preparation

- [Case brief](docs/case-brief.md)
- [Research](docs/research.md)
- [Design](DESIGN.md) — alternatives, none approved
- [Architecture](docs/architecture.md), [evidence](docs/evidence.md), [validation](docs/validation.md), [engineering log](docs/engineering-log.md)
- [Agent guidance](AGENTS.md)

## Publishing

In Settings → Pages select GitHub Actions; restrict the `github-pages` environment to `main`. The workflow validates pushes and PRs; only a main push or explicit main manual publish can deploy after successful verification. See [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

MIT for newly authored public materials only. No proprietary product source or private data is redistributed. All demonstrations must use independent synthetic fixtures.
