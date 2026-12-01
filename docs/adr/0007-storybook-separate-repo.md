# ADR-0007: Storybook in a separate repository, hosted on a Linux VM

- Status: Accepted (2026-12-01)

Docs live in `gic-forge-kit-docs` and consume published packages from Nexus (pinned). Unreleased work is documented through `next` prereleases published from the monorepo's `main`; authors can link local builds. Releases are deployed as versioned static folders on a Linux VM and served with pm2 like other apps.
Trade-off: a component PR and its docs PR are separate; mitigated by the Definition of Done and the `next` channel.
