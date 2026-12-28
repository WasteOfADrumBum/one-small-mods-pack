<!-- generated from .engineering/state.json (revision 4) -->

# Handoff: one-small-mods-pack

Read this, then **verify against GitHub** (branch head, open PRs, CI) before continuing. Nothing below is independently verified.

- Checkpoint: revision 4, `handoff-refresh-2026-12-28`, 2026-12-28T16:14:09Z by Claude Code (claude-opus-5-5)
- Written by: a local edit that the agent then pushed; confirm the branch head matches
- Uncommitted work outside this checkpoint: **none**

## Continue with

Trust GitHub over this file. Context docs: docs/PRODUCT.md, docs/DESIGN.md, docs/SECURITY.md (threat model), .claude/skills/verify/SKILL.md. Read release/README.md before anything release related. Do not publish, tag or dispatch publish.

## Unfinished

- Owner: npm trusted publisher for release.yml and environment npm-publish, then delete NPM_TOKEN from that environment
- Owner: publish 2.0.1 when ready (agents never publish)
- Owner: Protect main ruleset (none on this repo, checked 2026-12-28)
- Manual acceptance rows stay DEFERRED-BY-OWNER; do not call the package accessibility-verified
- Codex, Copilot and Gemini CLI live enforcement still unverified (ROADMAP R2, needs his signed-in accounts)

## Blockers

- npm publish needs the owner's trusted publisher or token

## Decisions

- [agent] Agent proposed b0ff54a (merge of PR #5) as the 2.0.0 package candidate. Main later moved to 26b5ccd (PRs #6, #7) without shipped-file changes; the release is cut from the owner's sign-off commit, whose tarball must equal b0ff54a's. Owner accepts by releasing.
- [agent] Node 20 support claim kept for the CLI runtime (smoke and 82 non-site tests pass); dev-only site tests need Node >=22.22.2 (jsdom 30) and are excluded on Node 20 in CI.
- [human] Owner postponed manual accessibility testing on 2026-10-29; nothing marked passed. (docs/release-verification.md, section "Scope decision (2026-10-29, owner)")
- [agent] Release-closure records go in non-shipped files (release/, ROADMAP.md, .engineering/) so the 2.0.0 tarball stays identical to the verified b0ff54a artifact; catalog update for Claude Code agent evidence is roadmap R3.
- [agent] The 2026-11-11 Release (npm) run failed after a successful upload because confirm waited about 60 seconds. Commit 6926801 on main already waits five minutes and warns. This change does not edit the workflow.

## Constraints

- npm publish, tags, GitHub releases, website deployment and release approval are owner actions.
- Website must not be deployed and the package must not be called accessibility-verified until manual accessibility checks are done.
- Do not mark manual or platform checks passed without a person running them.

## Unresolved decisions

- Ship with Codex, Copilot and Gemini runtime unverified (rows P1 to P3 deferred by owner) or test them first
- Plugin icon artwork before any plugin directory submission (ROADMAP R1)
- Manual mod typecheck: accept permanently or add a CI path (ROADMAP R4)
