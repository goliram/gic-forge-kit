# ADR-0001: Use Rush (with pnpm) as the monorepo tool

- Status: Proposed
- Date: 2026-12-01

## Context
Three published libraries plus a docs app and a playground in one repo. The org cannot use Nx because of registry (Nexus) and SonarQube issues. Candidates: Lerna, Rush, pnpm workspaces + Changesets.

## Findings
- `lerna@10.1.3` depends on `nx >=23.1.0 <25` and `@nx/devkit`. Lerna therefore brings Nx into the dependency tree; the original constraint applies to it too.
- Rush 5.182 is actively maintained by Microsoft, has no Nx dependency, and supports pnpm, phased builds, build cache, change files, lockstep and individual version policies, and publishing to custom registries.
- pnpm workspaces + Changesets is lighter but leaves policy (consistent versions, isolation checks, publishing rules) to custom scripts.

## Decision
Rush + pnpm, lockstep version policy for the three public packages.

## Consequences
- + No Nx; one lockfile; strict deps; standard release flow (`rush change` → `rush version --bump` → `rush publish`).
- − Team learns a few Rush commands (`rush install`, `rush build`, `rushx`, `rush change`).
- − `rush.json` must list every project.
