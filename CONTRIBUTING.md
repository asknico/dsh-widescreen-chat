# Contributing to dsh-widescreen-chat

Thanks for taking the time to help. This is a small, zero-dependency plugin: one client module injects a stylesheet that lets the DeepSeek Harness conversation column follow the window width. Keeping it small and focused is a feature.

## Ways to help

- **Report a bug** — use the [issue form](https://github.com/asknico/dsh-widescreen-chat/issues/new?template=issue_report.yml). Include DSH version, plugin version, OS/browser, window width (or screen size), and a before/after screenshot if the layout is wrong. Please say whether the problem disappears when the plugin is turned off.
- **Suggest an improvement** — open an issue first so the scope can be agreed. Changes to colours, fonts, spacing or other theme axes are out of scope; this plugin only changes conversation width.
- **Fix or document** — pull requests for code, tests, docs and translations are welcome. By contributing you agree that your contribution is licensed under the MIT License.

## Before you start

- Node.js 20+ is needed for the tests (`node --test`). There is nothing to `npm install`: the package has no dependencies and no build step.
- Read [AGENTS.md](./AGENTS.md) for repository rules and [docs/development.md](./docs/development.md) for how the width patch works and how to verify it in a real DSH.
- The supported host line is DSH `>=0.3.0-rc.4 <0.4.0`; the current implementation was verified on DSH Desktop 0.3.0-rc.4.

## Development workflow

1. Fork the repository and create a topic branch from `master`: `feat/...`, `fix/...`, `docs/...`, `test/...` or `chore/...`.
2. Make a small change. For `client.js`, keep the stylesheet owned by `ctx.effect` so unloading removes it, and keep `PLUGIN_ID` in sync with `package.json` and `cordis.patch.yml`.
3. Run the checks:

   ```sh
   npm test
   npm pack --dry-run   # when package contents or package.json files change
   ```

   Confirm the dry-run pack list contains the runtime files, icon, both locale files and `docs/` (including the detail documents and screenshots), and does not contain local paths, `.tgz` files or `node_modules/`.
4. If `client.js` changed, verify in DSH: the transcript, composer and dock cards fill the column; resizing/maximizing keeps them aligned; embedded conversations fill without overflowing; turning the plugin off restores the original width and drag handles. Put the DSH version and what you checked in the PR description.
5. Commit with a clear message (Conventional Commits prefixes such as `feat:`, `fix:`, `docs:`, `test:` and `chore:` are encouraged), push your branch and open a pull request against `master`.

## Pull request checklist

- [ ] The change is scoped to the width axis and follows the host boundary in [AGENTS.md](./AGENTS.md).
- [ ] `npm test` passes locally.
- [ ] If package contents changed, `npm pack --dry-run` shows the expected files.
- [ ] If `client.js` changed, the manual DSH checks above were done (state the host version).
- [ ] User-visible changes update **both** `README.md` / `README_ZH.md` (if behaviour or usage changed) and **both** `CHANGELOG.md` / `CHANGELOG_EN.md`.
- [ ] Version bumps are left to the maintainer unless a release was requested.

## Code and docs style

- JavaScript is plain ESM: two-space indentation, single quotes, no semicolons, no runtime dependencies. Existing code in `client.js` is the reference.
- Keep CSS overrides narrow and tied to host data attributes (`[data-conversation-content]`, `[data-width-handle]`). Use `!important` only where it is needed to override a host declaration.
- Markdown: keep the two READMEs in sync and use relative links for repository files. Screenshots and the detail documents live under `docs/`.
- Do not commit editor settings, local profile paths, logs, environment files or generated tarballs.

## Security

This plugin does not modify DSH source files, makes no network requests and stores no data; it only injects a stylesheet. If you find a security concern in the repository or in a published package, please report it privately to the maintainer rather than opening a public exploit issue.
