# One Small ModsPack 2.0.1

A patch release from running ModsPack's own checks on eleven real repositories. Every high finding
there was a false positive, and one real exposure was missed. 2.0.1 fixes both.

## Fixed

- **Workflows:** only `run:` and `script:` values count as script injection. `concurrency` groups
  and pull request numbers are no longer flagged.
- **Secrets:** logins for `localhost` and CI service containers are test credentials; an env file of
  plain settings is low; the hooks and the scanner share one placeholder list; reported lines point
  at the secret itself.
- **Build output:** only what a browser can download is scanned. Server bundles, Next.js manifests
  and `*.nft.json` trace lists are skipped.
- **Contrast:** translucent and `color-mix()` backgrounds no longer fail at about 1:1.
- **Contrast:** text inside `aria-hidden` elements, such as a drawn logo, is skipped as decorative (WCAG 1.4.3 exempts logotypes).
- **Installer:** `init` and `uninstall` never write or delete through a symbolic link.
- **`init --ci`:** the workflow pins actions to commit SHAs and keeps no credentials.

## Added

- **Privacy:** Google Drive, Docs and Sheets file and folder IDs (`cloud-file-id`).

## Upgrade

```text
npm install --save-dev one-small-modspack@2.0.1
```

Mod versions: `secret-scrubber` 0.1.2, `wcag-enforcer` 0.1.2, `privacy-guard` 2.0.1; the others are
unchanged. Full list: `CHANGELOG.md`.
