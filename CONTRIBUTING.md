# Contributing

Use English for code, documentation, commits and pull requests.

## Development

Blackout is plain JavaScript, HTML and CSS, with no dependencies and no build step.

1. Clone the repository.
2. Open `brave://extensions`, turn on **Developer mode**, click **Load unpacked** and select the `extension` folder.
3. After a change, click the reload icon on the Blackout card, then reload the page you are testing.

Run the same checks as CI with Node.js 22 or later:

```bash
node scripts/check.mjs
scripts/check-commits.sh origin/main HEAD
```

The PNG icons in `extension/icons` are exported from the SVG files in `assets`, because Chromium doesn't support SVG icons for extensions. `icon` is used on the extensions page. The others are used in the toolbar: `on` and `off` are the states, `dark` and `light` the browser themes they are made for.

## Pull requests

1. Create a branch from `main`, such as `feat/short-description` or `fix/short-description`.
2. Follow [Conventional Commits](https://www.conventionalcommits.org) in every commit, for example `fix: keep dialogs dark`.
3. Add changes that users will notice to the `Unreleased` section of `CHANGELOG.md`.
4. Open a pull request to `main`.

Pull requests are merged with a merge commit, so every commit stays in the history. Keep each one focused and tidy up fixups before merging.

## Releases

The version lives in `extension/manifest.json` and follows [Semantic Versioning](https://semver.org). Browsers only accept numbers, so suffixes such as `-beta` aren't allowed.

| Change | Version |
| --- | --- |
| `fix` | Patch: `1.2.3` → `1.2.4` |
| `feat` | Minor: `1.2.3` → `1.3.0` |
| Breaking change (`!`) | Major: `1.2.3` → `2.0.0` |

Before `1.0.0`, breaking changes only bump the minor version.

1. Open a pull request named `chore(release): vX.Y.Z` that updates the version in the manifest and moves the `Unreleased` changes to a new section in `CHANGELOG.md`.
2. Merge it, then tag the merge commit:

   ```bash
   git switch main
   git pull
   git tag -a vX.Y.Z -m "vX.Y.Z"
   git push origin vX.Y.Z
   ```

3. GitHub Actions checks that the tag matches the manifest, then publishes a release with the zip file.
