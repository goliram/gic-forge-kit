// Organisation pipeline for the monorepo (Jenkins multibranch + Bitbucket). Not used during the GitHub trial.
// Rush and pnpm are NOT installed on the agent: install-run-rush.js downloads the versions pinned in rush.json
// from the registry in common/config/rush/.npmrc (the JFrog npm virtual repo) and caches them in common/temp.
//
// Agent needs: Node.js 22.22.3+ or 24.15+ (tool 'node-24'), git, access to the JFrog npm virtual repo.
// Credentials: 'jfrog-npm-token' (secret text). SonarQube: tool 'SonarScanner' + server 'SonarQube'.
// SONAR and PUBLISH_NEXT are off by default so the first organisation build only installs, builds, lints and tests.
// Turn them on (or change their defaults) once doc 13 steps 2 and 7 are done.
pipeline {
  agent { label 'linux-node' }
  tools { nodejs 'node-24' }
  options { timestamps(); disableConcurrentBuilds(); buildDiscarder(logRotator(numToKeepStr: '30')) }
  parameters {
    booleanParam(name: 'SONAR', defaultValue: false, description: 'Run SonarQube analysis and wait for the quality gate')
    booleanParam(name: 'PUBLISH_NEXT', defaultValue: false, description: 'On main: publish x.y.z-next.<build> to JFrog (dist-tag next)')
    booleanParam(name: 'RELEASE', defaultValue: false, description: 'On main: version, publish and tag a release (doc 14)')
  }
  environment {
    RUSH = 'node common/scripts/install-run-rush.js'
    RUSH_PNPM_STORE_PATH = "${env.HOME}/.rush-pnpm-store"   // reused between builds on the agent
  }
  stages {
    stage('Environment') {
      steps { sh 'node --version && git --version' }
    }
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
    stage('Build') { steps { sh "$RUSH build" } }
    stage('Lint')  { steps { sh "$RUSH lint" } }
    stage('Test')  { steps { sh "$RUSH test" } }
    stage('Pack') {
      steps {
        sh "rm -rf dist-packages && $RUSH publish --pack --include-all --publish --release-folder dist-packages"
        archiveArtifacts artifacts: 'dist-packages/*.tgz'
      }
    }
    stage('SonarQube') {
      when { expression { params.SONAR } }
      steps {
        script {
          def scanner = tool 'SonarScanner'
          ['libraries/styles', 'libraries/js-utils', 'libraries/ngx', 'tools/create-app'].each { p ->
            dir(p) { withSonarQubeEnv('SonarQube') { sh "${scanner}/bin/sonar-scanner" } }
          }
        }
        timeout(time: 10, unit: 'MINUTES') { waitForQualityGate abortPipeline: true }
      }
    }
    stage('Publish next') {
      when { allOf { branch 'main'; expression { params.PUBLISH_NEXT }; not { expression { params.RELEASE } } } }
      steps {
        withCredentials([string(credentialsId: 'jfrog-npm-token', variable: 'JFROG_NPM_TOKEN')]) {
          sh "$RUSH publish --publish --include-all --prerelease-name next.${env.BUILD_NUMBER} --tag next"
        }
      }
    }
    stage('Release') {
      when { allOf { branch 'main'; expression { params.RELEASE } } }
      steps {
        input message: 'Publish a new release of @gic-forge-kit/* to JFrog? (check nextBump in version-policies.json first – doc 14)'
        withCredentials([string(credentialsId: 'jfrog-npm-token', variable: 'JFROG_NPM_TOKEN')]) {
          sh "$RUSH version --bump"
          sh "$RUSH publish --apply --publish --include-all"
          sh 'git push origin HEAD:main --follow-tags'
        }
      }
    }
  }
  post {
    always {
      archiveArtifacts allowEmptyArchive: true, artifacts: 'libraries/*/coverage/lcov.info,libraries/ngx/coverage/ngx/lcov.info'
    }
  }
}
