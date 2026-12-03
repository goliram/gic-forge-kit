# 09 – CI, JFrog, SonarQube, releases

## JFrog Artifactory (the only registry)
- **Install** from the npm **virtual** repo (`npm-virtual` = npmjs proxy + our local packages). Configured once in `common/config/rush/.npmrc` (monorepo) and `.npmrc` (docs repo, starter, apps):
  ```ini
  registry=https://<org>.jfrog.io/artifactory/api/npm/npm-virtual/
  //<org>.jfrog.io/artifactory/api/npm/npm-virtual/:_authToken=${JFROG_NPM_TOKEN}
  ```
- **Publish** `@gic-forge-kit/*` to the npm **local** repo via `common/config/rush/.npmrc-publish` (doc 02).
- **Upload** app release tarballs and Storybook builds to **generic** repos with the JFrog CLI (`jf rt upload`).
- Auth only through Jenkins credentials (`JFROG_NPM_TOKEN`, `jfrog-deploy`); developers use a personal identity token in their user-level `~/.npmrc`.
- Make sure the remote repo can fetch the platform-specific binary packages used by esbuild, Lightning CSS, Rollup and Sass embedded (`@esbuild/linux-x64` etc.) – these are optionalDependencies and the most common "works on my machine" failure behind a proxy registry.
- If the org runs **JFrog Xray**, attach the npm repos to a watch so dependencies are scanned; pinning versions in `common-versions.json` and a single lockfile keep the reviewed set small and predictable. Publishing with `--build-name/--build-number` (build info) lets Xray trace each release.

## SonarQube
- One Sonar project per library (`gic-forge-kit-styles`, `-js-utils`, `-ngx`) **or** one project with modules – recommend **one per library** so quality gates and ownership are clearer.
- Each package has its own `sonar-project.properties` (`libraries/styles`, `libraries/js-utils`, `libraries/ngx`, `tools/create-app`) with sources, tests and the lcov path (`coverage/lcov.info`; ngx: `coverage/ngx/lcov.info`). ngx scans the package root, because entry points are root folders. Confirm the project keys with your SonarQube admins.
- Quality gate: no new bugs/vulnerabilities, coverage on new code ≥ 85% (ngx) / 90% (js-utils), duplication < 3%.
- SonarQube scans **our** code; Xray (or the org's dependency scanner) scans **dependencies**. Keeping `styles` and `js-utils` dependency-free keeps IQ findings concentrated in dev tooling.

## Jenkins

Three repos, three `Jenkinsfile`s, all **Multibranch Pipeline** jobs with the Bitbucket Branch Source plugin (PRs are built automatically).

Jenkins prerequisites: NodeJS 24 tool (or a `node:24` Docker agent), SonarQube Scanner tool + `SonarQube` server configured, credentials `jfrog-npm-token` (secret text, npm install/publish), `jfrog-deploy` (Artifactory user/token for generic uploads) and `deploy-ssh` (SSH key for VMs), plugins: Pipeline, Bitbucket Branch Source, SonarQube Scanner, SSH Agent, JFrog (or the `jf` CLI on the agent).

### 1. Monorepo `gic-forge-kit/Jenkinsfile`

The real file is `Jenkinsfile` in the monorepo root. Stages: Environment (`node --version`) → Install (`install-run-rush.js install`, no global Rush) → Change files (PRs) → Build → Lint → Test → Pack (tarballs archived) → SonarQube (parameter `SONAR`) → Publish next (parameter `PUBLISH_NEXT`, main) → Release (parameter `RELEASE`, main, manual approval).

`SONAR` and `PUBLISH_NEXT` default to off so the first organisation build only installs, builds and tests; switch them on once JFrog publishing and the Sonar projects exist (doc 13). The pnpm store is shared between builds through `RUSH_PNPM_STORE_PATH`.

### 2. Docs repo `gic-forge-kit-docs/Jenkinsfile`
Stages: Install (JFrog) → Storybook tests (`test-storybook`, a11y + play functions) → `build-storybook` → Deploy:
- branch `next` → deploy as `next-<date>.<build>` and move the `next` symlink;
- tag `v*` (created when the docs repo bumps to a new release) → deploy as `<version>`, add `v<version>` symlink, move `latest`;
- upload = `jf rt upload storybook-static.tgz gfk-docs-local/<ver>/`;
- deploy = `sshagent(['deploy-ssh'])`, on the VM download `<ver>` from `gfk-docs-local`, extract to `/opt/gfk-docs/releases/<ver>/`, symlink swap, `pm2 reload gfk-docs`.

### 3. Starter / app `Jenkinsfile` (copied into every new project)
Stages: Install → Lint → Test (lcov) → SonarQube + quality gate → Build → `npm run package` → **Upload to JFrog Artifactory** →
- **Deploy DEV** automatically on `develop`/`main`,
- **Deploy UAT** and **Deploy PROD** behind `input` approval steps,
each running the steps in doc 12 over `sshagent` and finishing with a `/health` smoke test; on failure the stage rolls the symlink back and reloads pm2.

Upload stage (JFrog CLI; the plain `curl -T` REST upload works too):
```groovy
stage('Upload to Artifactory') {
  when { anyOf { branch 'main'; branch 'develop'; buildingTag() } }
  steps {
    withCredentials([usernamePassword(credentialsId: 'jfrog-deploy', usernameVariable: 'JF_USER', passwordVariable: 'JF_PASSWORD')]) {
      sh '''
        jf rt upload "release/*.tgz" "${JFROG_REPO}/${APP_NAME}/${APP_VERSION}/" \
          --url "${JFROG_URL}" --user "$JF_USER" --password "$JF_PASSWORD" \
          --build-name "${APP_NAME}" --build-number "${BUILD_NUMBER}"
      '''
    }
  }
}
```
`JFROG_URL`, `JFROG_REPO` (a generic repo, e.g. `frontend-releases-local`) and `APP_NAME` are set in the Jenkinsfile `environment` block; the deploy stages download the same file by version, so what was tested is what is deployed.

## Where artifacts go
| Artifact | Repository |
|---|---|
| npm dependencies (install) | JFrog `npm-virtual` |
| `@gic-forge-kit/*` library packages (+ `next` prereleases, `create-app`) | JFrog `npm-local` |
| App release tarballs (starter-based apps) | **JFrog Artifactory** generic repo |
| Storybook docs builds | JFrog `gfk-docs-local` → deployed to the docs VM |

## Release flow and versioning
See doc 14 for the rules (SemVer, what is breaking, how `nextBump` is chosen, support window). In short: every PR touching a published package adds a change file; the manual `RELEASE` run bumps the lock-step version (`rush version --bump`), writes the changelogs, tags, publishes all packages to the JFrog npm local repo; then the docs site redeploys and the starter is tagged with the same version.
