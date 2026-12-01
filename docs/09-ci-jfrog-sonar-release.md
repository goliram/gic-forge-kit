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
- SonarQube scans **our** code; Xray (or the org's dependency scanner) scans **dependencies**. Keeping `styles` and `js-utils` dependency-free keeps IQ findings concentrated in dev tooling.

## Jenkins

Three repos, three `Jenkinsfile`s, all **Multibranch Pipeline** jobs with the Bitbucket Branch Source plugin (PRs are built automatically).

Jenkins prerequisites: NodeJS 24 tool (or a `node:24` Docker agent), SonarQube Scanner tool + `SonarQube` server configured, credentials `jfrog-npm-token` (secret text, npm install/publish), `jfrog-deploy` (Artifactory user/token for generic uploads) and `deploy-ssh` (SSH key for VMs), plugins: Pipeline, Bitbucket Branch Source, SonarQube Scanner, SSH Agent, JFrog (or the `jf` CLI on the agent).

### 1. Monorepo `gic-forge-kit/Jenkinsfile`

```groovy
pipeline {
  agent { label 'linux-node' }
  tools { nodejs 'node-24' }
  options { timestamps(); disableConcurrentBuilds(); buildDiscarder(logRotator(numToKeepStr: '30')) }
  parameters { booleanParam(name: 'RELEASE', defaultValue: false, description: 'Version, publish and tag a release (main only)') }
  environment {
    RUSH = 'node common/scripts/install-run-rush.js'
    PNPM_STORE = "${env.HOME}/.rush-pnpm-store"          // persists between builds on the agent
  }
  stages {
    stage('Install') {
      steps {
        withCredentials([string(credentialsId: 'jfrog-npm-token', variable: 'JFROG_NPM_TOKEN')]) {
          sh "$RUSH install --max-install-attempts 3"
        }
      }
    }
    stage('Change files') {
      when { changeRequest() }
      steps { sh "git fetch origin ${env.CHANGE_TARGET}:${env.CHANGE_TARGET} && $RUSH change --verify --target-branch ${env.CHANGE_TARGET}" }
    }
    stage('Lint')  { steps { sh "$RUSH lint" } }
    stage('Test')  { steps { sh "$RUSH test" } }
    stage('Build') { steps { sh "$RUSH build" } }
    stage('SonarQube') {
      steps {
        script {
          def scanner = tool 'SonarScanner'
          ['styles', 'js-utils', 'ngx'].each { p ->
            dir("libraries/${p}") { withSonarQubeEnv('SonarQube') { sh "${scanner}/bin/sonar-scanner" } }
          }
        }
        timeout(time: 10, unit: 'MINUTES') { waitForQualityGate abortPipeline: true }
      }
    }
    stage('Publish next') {
      when { allOf { branch 'main'; not { expression { params.RELEASE } } } }
      steps {
        withCredentials([string(credentialsId: 'jfrog-npm-token', variable: 'JFROG_NPM_TOKEN')]) {
          sh "$RUSH publish --publish --include-all --prerelease-name next.${env.BUILD_NUMBER} --tag next"
        }
      }
    }
    stage('Release') {
      when { allOf { branch 'main'; expression { params.RELEASE } } }
      steps {
        input message: 'Publish a new release of @gic-forge-kit/* to JFrog?'
        withCredentials([string(credentialsId: 'jfrog-npm-token', variable: 'JFROG_NPM_TOKEN')]) {
          sh "$RUSH version --bump"
          sh "$RUSH publish --apply --publish --include-all"
          sh 'git push origin HEAD:main --follow-tags'
        }
      }
    }
  }
  post {
    always { junit allowEmptyResults: true, testResults: '**/reports/junit*.xml'
             archiveArtifacts allowEmptyArchive: true, artifacts: 'libraries/*/coverage/lcov.info' }
  }
}
```
(Confirm the exact `rush publish` prerelease flags against the Rush version pinned in `rush.json` during Phase 0.)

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

## Release flow
1. Every PR touching a published package runs `rush change` → change file in `common/changes/` (major/minor/patch + description).
2. Release (manual pipeline): `rush version --bump` consumes change files, bumps the lockstep version, writes `CHANGELOG.md` per package, tags `@gic-forge-kit/ngx_v1.2.0`.
3. `rush publish` publishes the three packages to the JFrog npm local repo.
4. Docs site redeploys; starter-template bump PR is opened.

## Versioning policy
- SemVer, lockstep across the three packages.
- `ngx` **major** bumps when the supported Angular major changes (Angular releases a major ~every 6 months); we support the current Angular major and the previous one for 6 months via a `1.x` maintenance branch.
- CSS class names, token names and public TS exports are public API: renames are breaking.
