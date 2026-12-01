# 09 – CI, Nexus, SonarQube, releases

## Nexus
- **Install** from the npm **group** repo (proxy of npmjs + hosted). Configured once in `common/config/rush/.npmrc` (monorepo) and `.npmrc` (starter / consumer apps):
  ```ini
  registry=https://nexus.<org>/repository/npm-group/
  @gic-forge-kit:registry=https://nexus.<org>/repository/npm-group/
  ```
- **Publish** to the npm **hosted** repo via `common/config/rush/.npmrc-publish`.
- Auth only through CI secrets (`NEXUS_NPM_AUTH`); developers use a personal token in their user-level `~/.npmrc`.
- Watch for: Nexus Firewall/IQ quarantining new package versions. Pinning versions in `common-versions.json` and a single lockfile make the set of packages small and predictable, so IQ policy reviews happen once per upgrade, not per developer.
- Make sure Nexus proxies the platform-specific binary packages used by esbuild, Lightning CSS, Rollup and Sass embedded (`@esbuild/linux-x64` etc.) – these are optionalDependencies and the most common "works on my machine" failure behind Nexus.

## SonarQube
- One Sonar project per library (`gic-forge-kit-styles`, `-js-utils`, `-ngx`) **or** one project with modules – recommend **one per library** so quality gates and ownership are clearer.
- Each package writes `coverage/lcov.info`; `sonar-project.properties` per package:
  ```properties
  sonar.projectKey=gic-forge-kit-ngx
  sonar.sources=src
  sonar.tests=src
  sonar.test.inclusions=**/*.spec.ts
  sonar.exclusions=**/*.stories.ts,**/*.mdx,**/public-api.ts
  sonar.javascript.lcov.reportPaths=coverage/lcov.info
  sonar.css.stylelint.reportPaths=reports/stylelint.json
  sonar.eslint.reportPaths=reports/eslint.json
  ```
- Quality gate: no new bugs/vulnerabilities, coverage on new code ≥ 85% (ngx) / 90% (js-utils), duplication < 3%.
- SonarQube scans **our** code; Nexus IQ scans **dependencies**. Keeping `styles` and `js-utils` dependency-free keeps IQ findings concentrated in dev tooling.

## Pipeline (Bitbucket Pipelines example)

```yaml
image: node:24
definitions:
  caches:
    rush-pnpm: common/temp/pnpm-store
  steps:
    - step: &verify
        name: Install, lint, test, build
        caches: [rush-pnpm]
        script:
          - node common/scripts/install-run-rush.js install
          - node common/scripts/install-run-rush.js change --verify   # PRs must have change files
          - node common/scripts/install-run-rush.js lint
          - node common/scripts/install-run-rush.js test
          - node common/scripts/install-run-rush.js build
        artifacts: [libraries/*/coverage/**, libraries/*/reports/**, apps/docs/storybook-static/**]
    - step: &sonar
        name: SonarQube
        script:
          - for p in styles js-utils ngx; do (cd libraries/$p && npx sonar-scanner); done
pipelines:
  pull-requests:
    '**': [ { step: *verify }, { step: *sonar } ]
  branches:
    main:
      - step: *verify
      - step: *sonar
      - step: { name: Deploy Storybook, script: [ "./tools/deploy-storybook.sh" ] }
  custom:
    release:
      - step: *verify
      - step:
          name: Version & publish
          script:
            - node common/scripts/install-run-rush.js version --bump
            - node common/scripts/install-run-rush.js publish --apply --publish --include-all --set-access-level restricted
            - git push --follow-tags
```

## Release flow
1. Every PR touching a published package runs `rush change` → change file in `common/changes/` (major/minor/patch + description).
2. Release (manual pipeline): `rush version --bump` consumes change files, bumps the lockstep version, writes `CHANGELOG.md` per package, tags `@gic-forge-kit/ngx_v1.2.0`.
3. `rush publish` publishes the three packages to Nexus hosted.
4. Docs site redeploys; starter-template bump PR is opened.

## Versioning policy
- SemVer, lockstep across the three packages.
- `ngx` **major** bumps when the supported Angular major changes (Angular releases a major ~every 6 months); we support the current Angular major and the previous one for 6 months via a `1.x` maintenance branch.
- CSS class names, token names and public TS exports are public API: renames are breaking.
