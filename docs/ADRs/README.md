# Decision Records

Architecture decision records for `contentful-experience-delivery.js`. One file
per decision, named `YYYY-MM-DD-<kebab-case-title>.md`.

- [2026-12-14 — Pass an explicit SDK version to Fern instead of `--version AUTO`](./2026-12-14-pass-explicit-sdk-version-to-fern.md): workaround for Fern's auto-versioning bug, and when to revisit it.
- [2026-08-25 — Preserve hand-maintained files across Fern regeneration with `.fernignore`](./2026-08-25-preserve-hand-maintained-files-across-fern-regeneration.md): why `.fernignore` is an explicit allowlist, and why `.fern/replay.lock` is not a substitute for it.
