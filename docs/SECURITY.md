# Threat model: One Small ModsPack

What this project protects, from whom, and how. Agents use it to calibrate security work: keep every control listed here, and do not add friction for threats marked accepted or out of scope. Vulnerability reporting: see the root [`SECURITY.md`](../SECURITY.md).

## System summary

- `one-small-modspack` on npm: a bundled CLI (`dist/modspack.mjs`, built by `scripts/build.mjs`) with no runtime dependencies, plus mods, agents, skills, catalogs and schema files.
- Runs on developer machines and in users' CI with the user's own permissions: reads the project tree and git history, runs project scripts (`qa-gate`, `check`), `gitleaks` and `npm audit` when asked.
- Claude Code mods run inside Claude Code as plugins installed from this repo's `guardrail-mods` marketplace. The `modspack hook` command runs as a pre-write hook in Codex, Copilot and Gemini CLI.
- Docs site: static HTML from `site/build.mjs`, hosted on Vercel at https://one-small-mods-pack.vercel.app (`vercel.json`). No backend or data store.
- CI and release: GitHub Actions (`ci.yml`, `release.yml`, `pages.yml`, `checkpoint.yml`).

## Assets

| Asset | Why it matters |
| --- | --- |
| npm package `one-small-modspack` and its tarballs | Runs with users' permissions on their machines and CI. |
| `guardrail-mods` marketplace (`.claude-plugin/marketplace.json`, `mods/`) | Users install it into Claude Code; hooks see tool output and file writes. |
| Secrets and personal data in users' projects | `secret-scrubber`, `privacy-guard` and `modspack security` exist to keep them out of model context and commits. |
| Correctness of guard verdicts | Downstream projects (including other One Small repos) gate releases on them. |
| Release pipeline, `npm-publish` environment, maintainer GitHub and npm accounts | Control what ships under the package name. |

## Actors

- User running the CLI or mods on their own project (trusted, but their repo may hold untrusted content).
- Untrusted content inside a scanned project: file names, package.json script names, config values, third-party code, text crafted to evade or abuse scanners.
- AI agent in the user's tool: may be steered by prompt injection to write secrets or bypass guards.
- Outside contributor sending PRs; compromised dependency or GitHub Action.

## Entry points and trust boundaries

- Project files and git history read by `security`, `privacy`, `accessibility` and `release-check` (`src/checks/`).
- `package.json` script names and `modspack.config.json` values that decide what the CLI runs (`src/checks/project.ts`, `src/core/config.ts`).
- Tool-call JSON on stdin to `modspack hook <platform>` (`src/commands/hook.ts`).
- Tool output, attachments and mentions that `secret-scrubber` intercepts in Claude Code.
- Agent and skill Markdown that AI tools load as instructions.
- PRs and Dependabot updates into CI; Vercel builds of `main`.

## Threats and controls

| Threat | Control | Enforced in | Status |
| --- | --- | --- | --- |
| Command injection through script names or arguments on Windows `.cmd` shims | Run tools by their JS entry with Node; otherwise use the shell only when every argument matches `SHELL_SAFE` | `src/core/exec.ts` | in place |
| Command injection in git and scanner calls | `execFileSync`/`spawnSync` with argument arrays, no shell | `src/checks/secrets.ts`, `src/checks/privacy.ts`, `src/checks/gates.ts` | in place |
| Secret leaks into model context | `secret-scrubber` redacts tool output, attachments and mentions; fails closed if its scan throws | `mods/secret-scrubber/hooks/` | in place (Claude Code transcript still holds raw output: accepted) |
| AI tool writes a secret or personal data into a file | Pre-write deny in Claude Code mods and `modspack hook`; masked values in messages | `mods/privacy-guard/hooks/`, `src/commands/hook.ts` | partial (hooks fail open; Codex and Gemini need folder trust; Copilot and Gemini enforcement NOT TESTED) |
| Guard bypass through the shell | `design-guardrail` refuses direct shell writes to UI files and checks changed files; CI `release-check` is the backstop | `mods/design-guardrail/hooks/bash-writes.ts`, `docs/ci.md` | partial (hooks do not judge arbitrary commands) |
| Scanner false negatives | Pattern sets with positive-control tests; gitleaks run alongside in this repo | `test/security.test.mjs`, `mods/*/tests/`, `.github/workflows/ci.yml` `secrets` job | partial (pattern based) |
| Prompt injection via scanned content or shipped skills | CLI calls no model; agents and skills are reviewed Markdown; skills carry Safety sections | `mods/modspack-agents/skills/*/SKILL.md` | partial (depends on the host AI tool) |
| Unwanted files in the tarball | Pack with `--ignore-scripts`; contents must equal `release/package-files.txt`; consumer smoke | `.github/workflows/release.yml`, `scripts/consumer-smoke.mjs` | in place |
| Malicious or unauthorized release | Manual dispatch, dry run default, candidate on `main`, CI green on the SHA, owner-only actor, exact phrase, signed manual acceptance, environment approval, sha256 of the verified tarball, provenance | `.github/workflows/release.yml` | in place |
| Compromised dependency | No runtime deps; lockfile with `npm ci`; `npm audit` (runtime low, dev high) on release; Dependabot weekly | `package.json`, `release.yml`, `.github/dependabot.yml` | in place |
| Compromised or mutable GitHub Action or CI tool | Actions pinned to full SHAs; gitleaks binary checksum-verified | `.github/workflows/*.yml` | partial (some CI installs use version ranges; some jobs keep default checkout credentials) |
| Secrets committed here | gitleaks on full history plus `modspack security` on itself; synthetic test keys allowlisted by path | `ci.yml`, `.gitleaks.toml`, `modspack.config.json` | in place |
| Docs site injection or framing | Static HTML, text escaped by the site's renderer, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy | `site/build.mjs`, `vercel.json` | partial (no CSP header) |

## Secrets and configuration

- No application secrets at runtime.
- GitHub Actions: `NPM_TOKEN` in the `npm-publish` environment (optional, first publication only; `release.yml` says to delete it once trusted publishing is set up). Otherwise only the per-run `GITHUB_TOKEN`.
- Local and CI variables read: `CHROMIUM_PATH` (site check), `npm_execpath`, `PATH`, `PATHEXT`, `NODE_OPTIONS`; the CLI sets `CI=true` for project scripts.

## Accepted risks

- Hooks fail open (except `secret-scrubber`). Reason: a broken guard must not block all work; CI is the backstop. Review 2027-06.
- Claude Code's own transcript keeps raw tool output. Reason: outside a mod's reach; documented in `docs/limitations.md`.
- `qa-gate` and `check` run the project's own scripts. Reason: that is the feature; they run with the user's permissions in their own repo.
- Synthetic credentials in `test/` and `mods/*/tests/`. Reason: positive controls for detection.

## Out of scope

- Vulnerabilities in Claude Code, Codex, Copilot or Gemini CLI themselves.
- Reports that need a compromised device or social engineering.
- Compliance certification.

## Guidance for agents

- Free to change without extra review: docs copy, site styling that keeps `npm run site:check` green, new detection patterns with tests, Dependabot bumps that pass CI.
- Never weaken: `SHELL_SAFE` and argument-array process calls, `secret-scrubber` fail-closed behavior, masking in hook messages, the "missing tool is never a pass" rule, `release.yml` gates (dry-run default, owner actor, authorization phrase, manual acceptance, package file list, checksum), gitleaks and `modspack security` in CI, SHA-pinned actions. Never publish, tag or create releases; those are owner actions.

## Review log

- 2026-12-26: first version, written from the code at 785ac29.
