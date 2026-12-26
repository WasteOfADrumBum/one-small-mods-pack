# Product principles: One Small ModsPack

What this product is for and how to decide when goals compete. Agents read this before changing behavior, scope or copy.

## Purpose

- One Small ModsPack (`one-small-modspack` on npm, version 2.0.1) is one set of **agents**, **skills** and **guards** for Claude Code, OpenAI Codex, GitHub Copilot and Gemini CLI, plus the `modspack` CLI that runs the same deterministic checks in CI with no AI model, no telemetry and no network (the dependency audit is opt-in).
- Audience: developers and small teams who use AI coding tools and want their project rules (accessibility, design tokens, secrets, privacy, quality, release readiness) held the same way inside the tool and in CI.
- The repo is also the `guardrail-mods` Claude Code plugin marketplace (four original mods, plus `privacy-guard` and `modspack-agents`).
- Owner: Joshua Small. Other One Small repos use it as their advisory release check (`modspack.yml`).

## Principles

Ranked: when two conflict, the higher one wins.

1. **Never report a pass that did not happen.** A missing tool is BLOCKED or NOT TESTED, never PASS; the status line says when a check is not running. This beats convenience and quiet output.
2. **Honest scope over bigger claims.** It does not certify HIPAA, WCAG or any compliance; per-platform support is stated per capability in `catalog/compatibility.json` with evidence (`docs/limitations.md`).
3. **CI is the enforced backstop.** Hooks inside AI tools can fail open or be bypassed; `modspack release-check` in CI decides (`docs/ci.md`).
4. **Never overwrite the user's files.** `modspack init` previews by default and needs `--yes`; `uninstall` removes only what it added.
5. **Deterministic and offline.** No model calls, no telemetry, no runtime dependencies; network only for the opt-in dependency audit.
6. **Vendor-neutral.** One source of agents and skills rendered to each platform's format (`src/adapters/render.ts`); stable agent IDs, customisable display names.

## Scope

- In scope:
  - CLI commands `inspect`, `init`, `doctor`, `uninstall`, `check`, `security`, `privacy`, `accessibility`, `release-check`, `hook`, `agents`, `validate` (`docs/cli.md`).
  - Claude Code mods in `mods/` (`wcag-enforcer`, `design-guardrail`, `qa-gate`, `secret-scrubber`, `privacy-guard`) and `modspack-agents` (6 agents, 12 skills).
  - The pre-write hook for Codex, Copilot and Gemini CLI (`src/commands/hook.ts`).
  - The static docs site (`site/build.mjs`) at https://one-small-mods-pack.vercel.app.
- Out of scope (and why):
  - Compliance certification and organisational safeguards: not assessable from code.
  - Judging shell commands in hooks: a command's effect is not knowable from its text.
  - Protecting Claude Code's own local transcript: outside what a mod can reach.
  - Plugin-directory submission and icons: waiting on owner artwork (ROADMAP R1).

## Quality bar

- `npm run check` passes (shared files, CLI typecheck, CLI tests, plugin validation, mod tests).
- `npm run site:check` passes for any site or docs change.
- The packed tarball matches `release/package-files.txt` and works in a clean consumer (`scripts/consumer-smoke.mjs`).
- `modspack security` stays free of false positives on its own source.
- Platform claims change only with recorded evidence (release verification records under `release/`).

## Decisions already made

- 2.0 grew the repo into a vendor-neutral toolkit; the `guardrail-mods` marketplace and its four mods stay unchanged.
- Hooks fail open, except `secret-scrubber`, which fails closed (withholds output if its scan throws).
- Releases are manual (`.github/workflows/release.yml`): dry run by default; publish needs the owner as actor, an exact authorization phrase, a signed manual acceptance record and `npm-publish` environment approval. The workflow never tags or creates GitHub releases.
- Docs hosting: Vercel, chosen by the owner on 2026-11-11 (`vercel.json`, ROADMAP R5).
- Claude Code mod typecheck stays manual until declarations can be obtained in CI without committing them (ROADMAP R4).
- Only the latest npm release is supported (`SECURITY.md`).

## Open questions

- Submit the plugins to a plugin directory once icons exist? (ROADMAP R1)
- When can live enforcement evidence for Codex, Copilot and Gemini CLI be gathered with the owner's signed-in accounts? (ROADMAP R2)
- Accept the manual mod typecheck permanently, or invest in a CI path? (ROADMAP R4)
- Has the one-time `NPM_TOKEN` in the `npm-publish` environment been deleted now that trusted publishing can be used? (`release.yml` comment says to delete it after first publish; unverified.)
