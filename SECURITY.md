# Security policy

This is the source of [one-small-modspack](https://www.npmjs.com/package/one-small-modspack), a CLI plus agents, skills and guards for AI coding tools, maintained by one person. Reports are welcome and read, but there is no security team, no on-call rota and no bug bounty.

## Reporting a vulnerability

Please report privately, not in a public issue or pull request:

1. Open [Report a vulnerability](https://github.com/WasteOfADrumBum/one-small-mods-pack/security/advisories/new) (GitHub's private advisory form). Only the maintainer can see what you send.
2. Say what is affected, how to reproduce it, and what an attacker could do with it.

The form works once private vulnerability reporting is turned on for this repository. If it is not available, open a public issue that says only that you have a security report and would like a private channel. Leave out every detail of the problem.

## Scope

In scope:

- The published npm package and its `modspack` CLI.
- The mods (hooks, guards, agents and skills) in `mods/`, including a guard that can be bypassed or a hook that leaks what it should hide.
- The docs site and this repository's GitHub Actions workflows and release pipeline.

Also welcome: a real secret, personal data or injection risk that `modspack security` misses (a false negative), since other projects rely on it as a gate.

Out of scope:

- The AI tools ModsPack plugs into (Claude Code, Codex, Copilot, Gemini CLI) except where ModsPack's own configuration of them is at fault.
- Synthetic test credentials in `test/` and `mods/*/tests/`, which exist on purpose to prove detection works.
- Reports that need a compromised device or social engineering.

## Supported versions

Only the latest published release on npm is supported. Older versions are not patched.

## What to expect

- Acknowledgement and a first assessment on a best-effort basis, usually within about 7 days.
- Fixes ship through the normal pull request, CI and provenance-signed release process. You are credited in the advisory if you would like to be.
- There is no bounty or payment for reports.
