---
name: verify
description: Verifies a change to One Small ModsPack (the modspack CLI, its mods, agents and skills, and the docs site) with the repo's real checks and deployment steps; use after any code, content or config change and before opening or merging a pull request.
---

# Verify a change to One Small ModsPack

Run the steps that apply to the change. Report each as passed, failed or not run (with the reason), quoting the command and its summary line. Never skip or weaken a check to get green. Node 20 or newer (22 recommended; site tests need 22.22+ or 24).

1. **Install:** `npm ci`.
2. **Build:** `npm run build` (bundles `dist/modspack.mjs`).
3. **Static checks:** `npm run typecheck:cli` (CLI types) and `npm run shared` (shared files in sync). `npm run typecheck` (mods) needs Claude Code's declarations (`npm run types`); list it as not run if they are absent. No lint or format script exists.
4. **Tests:** `npm run test:cli` (`node --test test/*.test.mjs`), then `npm run validate` and `npm test` (mod validation and tests; need Claude Code installed, CI pins `@anthropic-ai/claude-code@2.1.304`; they report BLOCKED without it). `npm run check` runs all of steps 3 and 4. Add a test for changed behavior.
5. **Self-scan:** `node dist/modspack.mjs security` must report no findings on this repo. For release-relevant changes also run `node dist/modspack.mjs release-check`.
6. **Package:** `npm pack --dry-run` and `npm run smoke` (packed tarball in a clean consumer). If shipped files change, update `release/package-files.txt` to match.
7. **Site and accessibility:** `npm run site:check` (builds `site/dist`, then `scripts/site-browser-check.mjs`: axe WCAG 2.2 AA in light and dark, zoom reflow, text spacing, forced colors, keyboard, no-JS). Needs Playwright Chromium (`npx playwright install --with-deps chromium`, or set `CHROMIUM_PATH`).
8. **Manual accessibility:** for site changes, a keyboard-only pass (skip link, nav, search, tables) and a screen reader pass (NVDA or VoiceOver) of changed pages; for CLI output changes, confirm meaning does not depend on color. List each as not run if you could not do it.
9. **Pull request CI:** `.github/workflows/ci.yml` jobs `secrets`, `cli`, `node-compat` (Node 20, 24, macOS 22), `site`, `mods`, `windows` must pass, plus `checkpoint.yml`.
10. **Live deployment:**
    - Site: Vercel deploys from `vercel.json` (`npm ci`, `npm run site`, output `site/dist`). A PR gets a Vercel preview deployment linked on the PR. After merge, check https://one-small-mods-pack.vercel.app loads the changed pages. `pages.yml` ("Website (build check)") can be dispatched with a `candidate_sha` on `main` to rerun the browser check; it does not deploy.
    - npm: never publish. `release.yml` is owner-only; an agent may dispatch it in `dry-run` mode only if asked.

## Report format

One line per step:

- `4 test:cli`: passed, `npm run test:cli` ("# pass 142, # fail 0")
- `4 validate`: not run, Claude Code not installed here (BLOCKED, exit 3)
- `8 Screen reader pass`: not run, no screen reader available

End with the commit SHA tested and any check you could not run.
