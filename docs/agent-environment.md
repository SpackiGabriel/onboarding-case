# Agent environment (validated 2026-12-12)

Recovered from the sibling *Once, Maybe* repository (agents, `.mcp.json`, 18-skill lock, installer) and re-verified here.

- **Skills**: `python3 scripts/install-agent-skills.py --agent claude` then `--check` → `18/18 entrypoints verified` (animate, awwwards, blender-by-parts, blender-to-web, clone-site, deep-research, design-md, design-taste-frontend-v1, dom-clone, gemini-frontend-design, hallmark, impeccable, jury, modern-web-guidance, nano-banana-parallax, oil-motion, remix-site, shader-extract). Installed copies are git-ignored; the lock pins upstream commits. This repo's earlier lock listed only 7; it now matches the full 18 (the installer's hard-coded count was updated to 18).
- **Project skill (tracked)**: `unfold-critic-loop` — generator/evaluator procedure.
- **Subagents** (`.claude/agents/`): researcher, art-director, narrative-architect, creative-dev, frontend-interaction, evidence-guardian, a11y-perf, independent-critic (Read-only, blind to rationale).
- **MCP** (`.mcp.json`, JSON-RPC `tools/list` probed): playwright 0.0.87 → 25 tools; chrome-devtools 1.16.0 → 37 tools; shadcn 4.24.1 → 7 tools (unused unless needed). **blender** (`mcp-for-blender` 2.5.2) is configured but was *not* connected to a running Blender; not validated. The host also provides `agent-browser`.
- **Test browser**: `python3 -m venv .venv && .venv/bin/pip install -r requirements-test.lock`; Playwright 1.57 launches Chromium from the shared cache. Use `PATH=$PWD/.venv/bin:$PATH npm run verify`.
- **Capture for critics**: `scripts/capture.py` (desktop/mobile/320 × light/dark × reduced motion; console + overflow report).
- Skills execution honesty: a skill counts as *executed* only where a research or critique document says so.
