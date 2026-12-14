# Pass an explicit SDK version to Fern instead of `--version AUTO`

- **Date:** 2026-12-14
- **Status:** Accepted (temporary; revisit when Fern confirms its fix is live)
- **Ticket:** AIS-1397

## Context

Regeneration PRs are produced by the workflow in `sdk-generation-config`
(`generate-experience-delivery-js-sdk.yml`), which used to run
`fern generate --version AUTO`. This SDK ships pre-releases as
`1.0.0-dev.N`.

For [PR #100](https://github.com/contentful/contentful-experience-delivery.js/pull/100)
(Fern CLI 5.223.1), `AUTO` picked `1.1.0` instead of `1.0.0-dev.14`. Earlier
regenerations (CLI 5.151.4) had advanced the dev counter correctly. The CI log
shows the build going through Fern's remote auto-versioning service
(`Submitting sdk-gen-api build`, then `AUTO versioning picked new version:
1.1.0`). Fern confirmed this is a bug in that service, not a result of the CLI
upgrade, and said they are fixing it.

We corrected the version by hand on the PR branch (`package.json`,
`src/version.ts`, `.fern/metadata.json`, `.fern/replay.lock`). Replay recorded
those edits as patches, because commits from anyone other than `fern-api[bot]`
that touch generated files become patches. Several patches in `.fern/replay.lock`
still hold `placeholder → dev.N` and `1.1.0 → dev.N` version hunks.

## Decision

Until Fern confirms the fix, the regeneration workflow passes an explicit
version (`--version 1.0.0-dev.<N+1>`, computed from the latest `v*` tag in this
repo, with an optional `workflow_dispatch` input to override it). Fern's guidance
is that an explicit version keeps Replay from treating the version as a manual
edit.

Do not correct a wrong version by hand on a regeneration PR. If a version patch
is recorded, run `fern replay status` to find its ID and `fern replay forget
<patch-id>` to remove and tombstone it, then commit `.fern/replay.lock`.

## Consequences

- `--version AUTO` also wrote the commit message, PR description, and
  `changelog.md` entry. With an explicit version those are generic, so changelog
  entries are written by hand (`changelog.md` is in `.fernignore`).
- When a stable release exists, the workflow fails and asks for the `version`
  input instead of guessing.
- Revisit when Fern confirms the fix: drop the compute step in
  `sdk-generation-config` and pass `AUTO` again, after one test regeneration.
- Renovate bumps recorded as Replay patches are a separate problem, tracked in
  AIS-1082, and are not changed by this decision.
