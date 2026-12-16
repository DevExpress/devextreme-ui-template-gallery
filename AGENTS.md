## Dependency audit alerts

Notes for the `resolve-audit-alerts` skill: fixing `pnpm audit` alerts with lockfile updates and scoped overrides.

### Conventions
- Commit message and PR title: `security: Fix pnpm audit alerts`, or something more specific for a single change, e.g. `security: Update semver (GHSA-rfgr-cjwv-66j6)`.
- PR: assign it to yourself, with no reviewers or labels. CODEOWNERS requests reviews.

### Checks CI runs
- Build: `pnpm run build` in `packages/angular`, `packages/react` and `packages/vue`, plus `pnpm run build-shell` in `packages/shell`.
- Lint, when lint tooling moved: `pnpm run lint-angular`, `lint-react`, `lint-vue` and `lint-js` at the root. `lint-css` and `lint-html` are needed only if stylelint or prettier moved. `lint-html` runs `prettier --write`, so revert anything it rewrites.

### Updating
- It's a workspace: use `pnpm update -r --no-save --depth Infinity <pkg>`.
- Compare `pnpm peers check` with `master` after every `pnpm update -r`. On 2026-12-16, every update, whatever it targeted, moved the auto-installed `devextreme` peer of devextreme-angular/react/vue 26.1.6 to 26.1.7 (the newest match for the root's `devextreme: ~26.1.6`), although they require exactly 26.1.6. If that happens, go back to the lockfile from before the update, then move only the vulnerable package. To do that, add a temporary override for its vulnerable range, bounded to the major you're fixing (e.g. `"semver@>=5.0.0 <5.7.3": ^5.7.3`), and run `pnpm i`. Then remove the override and run `pnpm i` again.
- `pnpm update` also re-resolves other auto-installed peers, e.g. the `@typescript-eslint/utils` peer of `@angular-eslint/*` (8.72.0 → 8.72.1 on 2026-11-02). That's fine within range; mention it in the PR.
- Angular: update `"@angular/*"` together with only the `@angular-devkit/*` packages listed directly (`build-angular`, `architect`, `schematics`). Broad `@angular-devkit/*` or `@schematics/*` globs also re-resolve the old 19.x/20.x copies pulled in by devextreme-schematics and devextreme-angular, which links chokidar 5 into them and adds unmet peers.

### Overrides
- `esbuild`, `sass` and `vite` are compatibility pins, not security overrides. `vite` is pinned exactly: bump the pin instead of adding another entry.
- Security overrides that must stay (2026-12-16), and what still needs them:
  - `semver@>=7.0.0 <7.8.6`: `@angular-eslint/schematics` 21.4.0 (the latest 21.x) pins 7.7.4, and `testcafe-hammerhead` 31.7.9 pins 7.5.3.
  - `terser@>=5.0.0 <5.51.3` and `http-proxy-middleware@>=4.0.0 <4.2.2`: `@angular-devkit/build-angular` 22.3.1 pins terser 5.51.2 and http-proxy-middleware 4.2.1.
  - `minimatch@>=9.0.0 <11.0.1`: `@vue/language-core` 2.x, `editorconfig` 1.x and `@typescript-eslint/*` 6.x use minimatch 9 or 10, which have no fix.
  - `glob@>=7.0.0 <9.0.0` and `js-beautify>glob`: glob is fixed only in 14.0.6.
  - `del@>=3.0.0 <4.0.0`: added together with the glob override in #580, to replace del 3 (→ globby 6 → glob 7). `testcafe` 3.7.9 still depends on `del ^3`, so keep or remove it together with the glob override.
  - `uuid@<11.1.1` and `unzipper@>=0.10.0 <0.12.4`: `exceljs` 3.x and 4.x.
