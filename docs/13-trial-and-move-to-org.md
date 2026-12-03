# 13 – Trial on GitHub, then move to the organisation

## Trial setup (personal GitHub, free services)

| Piece | Trial | Organisation |
|---|---|---|
| Source | 3 GitHub repos | 3 Bitbucket repos |
| Library CI | GitHub Actions (`.github/workflows/ci.yml`): install, build, test, pack tarballs as artifacts | Jenkins (doc 09) |
| Packages | `.tgz` files committed in `vendor/` of the docs and starter repos (`npm run sync-kit`) | JFrog npm local repo (`rush publish`) |
| npm registry | registry.npmjs.org | JFrog npm virtual repo |
| Docs hosting | GitHub Pages (`gic-forge-kit-docs/.github/workflows/pages.yml`) | Linux VM + pm2 (doc 07, 12) |
| Starter | GitHub *template repository* (“Use this template”) or `git clone` | Bitbucket repo, clone + `npm run init` |
| App CI/CD | GitHub Actions builds, tests and uploads the release tarball | Jenkins → JFrog → pm2 deploy (starter `Jenkinsfile`) |
| Code quality | – (coverage lcov is produced) | SonarQube (`sonar-project.properties` included) |

Updating the docs/starter with a new library build during the trial:

```bash
cd gic-forge-kit && rush build && rush publish --pack --include-all --publish --release-folder dist-packages
cd ../gic-forge-kit-docs && npm run sync-kit && git commit -am "chore: update kit" && git push
cd ../gic-forge-kit-starter && npm run sync-kit && git commit -am "chore: update kit" && git push
```

## Moving to the organisation – checklist

1. **Repos:** push the three repos to Bitbucket (`git remote set-url origin … && git push --all`), and change `repository.url` in `libraries/*/package.json` and `tools/create-app/package.json` from the GitHub trial URL to Bitbucket.
2. **Registry:**
   - monorepo `common/config/rush/.npmrc` → JFrog npm virtual repo; `.npmrc-publish` → JFrog npm local repo (doc 02);
   - docs and starter `.npmrc` → uncomment the JFrog lines.
3. **Publish the libraries:** `rush publish --apply --publish --include-all` (Jenkins release stage). This also publishes `@gic-forge-kit/create-app`; first change `DEFAULT_TEMPLATE` in `tools/create-app/index.mjs` to the Bitbucket starter URL.
4. **Replace vendor tarballs:** in docs and starter `package.json` change `"file:vendor/…tgz"` to `"^0.1.0"`, delete `vendor/` and `scripts/sync-kit.mjs`, run `npm install` to refresh the lockfile.
5. **CI:** create Jenkins multibranch jobs. Monorepo and starter `Jenkinsfile`s exist (fill in tool names, credential IDs, JFrog URL/repos, VM hosts); the docs repo pipeline is described in doc 09 §2 but not written yet. Run the monorepo job first with `SONAR` and `PUBLISH_NEXT` off. Delete `.github/` once Jenkins is green.
6. **Docs hosting:** deploy `storybook-static` to the docs VM; serve with the starter’s `server/` + an `ecosystem.config.cjs` (same model as apps).
7. **SonarQube:** create the projects; keys are in `sonar-project.properties` (starter) and doc 09 (libraries).
8. **Lerna/Nx check:** none used – Rush + pnpm only.
