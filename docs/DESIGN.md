# Design principles: One Small ModsPack

How this product looks, reads and behaves. ModsPack is mostly a CLI, hook and file-format product; its one UI is the generated docs site. Agents read this before changing output, file formats or the site.

## Principles

1. **Every result has one status word.** PASS, FAIL, PARTIAL, SKIPPED, BLOCKED or NOT TESTED (`docs/cli.md`). This rules out vague output such as "looks fine" or silent skips.
2. **Tell the reader the next step.** Guard messages name the file, line, rule and the fix (the design token to use, the WCAG criterion). This rules out bare error codes.
3. **Same meaning everywhere.** One agent and skill source rendered per platform; the same checks in a hook, the CLI and CI.
4. **Plain HTML first** for the site: one stylesheet, one small script, works without JS.

## Visual language

- CLI: plain text, readable without color; status words carry meaning, not color.
- Status line (Claude Code mods): one short line with an emoji marker and a count, for example `♿ 2 WCAG failures in 2 files`, `🎨 design-guardrail idle: ...`, `✅ qa-gate: 2/2 passed`.
- Site: CSS custom properties defined inline in `site/build.mjs` (`--bg`, `--fg`, `--muted`, `--accent`, `--border`, `--ok`, `--warn`, `--bad`), light and dark through `prefers-color-scheme`, system fonts, 3 px `:focus-visible` outline, 44 px minimum button height. That file is the source of truth; there is no separate tokens file or design system package.

## Components and patterns

- **CLI interface:** commands and flags in `docs/cli.md`; exit codes 0 ok, 1 gate failed or NOT READY, 2 usage or config error, 3 a required check could not run (also in advisory mode). Keep these stable; CI configs depend on them.
- **Reports:** `release-check --write` writes reports under `.modspack/reports/` (git-ignored); summaries go to the job summary in CI.
- **File formats:** project config `modspack.config.json` validated by `schema/modspack.schema.json`; mod config `.claude/guardrail-mods/<mod>.json` with a `config.example.json` per mod; catalogs `catalog/guards.json` and `catalog/compatibility.json`; agents and skills as Markdown with front matter (Agent Skills format) under `mods/modspack-agents/`; identities in `mods/modspack-agents/identities.json`.
- **Hook replies:** each platform's own deny format (`src/commands/hook.ts`); masked values only, never the secret itself.
- **Site:** pages built from `README.md`, `docs/*.md` and the agent and skill files by `site/build.mjs`'s small Markdown renderer; skip link, `aria-current` nav, focusable scroll regions for tables and code.
- **Docs layout:** `docs/` has one topic per file (getting started, CLI, configuration, CI, limitations, troubleshooting, migration, verification, agent names); release records under `release/<version>/`.

## Content voice

- Direct, specific and modest. State what was and was not tested, with the version and date.
- Use NOT TESTED, NOT ASSESSED and BLOCKED literally. Avoid "compliant", "certified", "guaranteed".
- British spellings appear in existing docs ("customisable", "organisational"); keep a file consistent with itself.

## Accessibility bar

- Owner minimum: WCAG 2.2 AA including screen reader support, for the docs site and for any HTML or terminal output a person reads.
- Checked by `npm run site:check` (`scripts/site-browser-check.mjs`): axe tags `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`, `best-practice` in light and dark, 200% and 400% zoom reflow, text spacing, emulated forced colors, keyboard focus order and indicators, search, accessible names, reduced motion, no-JS. CI runs it in the `site` job.
- Manual checks (keyboard, screen reader) are recorded in `release/<version>/manual-acceptance.md`; automation does not replace them.
- CLI output must not rely on color alone and must stay readable by a screen reader (status words in text).

## Non-goals

- A web app, dashboard or account system.
- Colored-only or animated terminal output.
- Claiming WCAG conformance for projects that `wcag-enforcer` checks (static checks catch only part of WCAG).
