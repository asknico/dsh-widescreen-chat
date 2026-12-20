# Changelog

> Release history of dsh-widescreen-chat. The Chinese [CHANGELOG.md](./CHANGELOG.md) is the authoritative record; this file is its English summary. Where they disagree, the Chinese document is current.

### v1.0.1

- 🏷️ **One exact, user-facing plugin name — `dsh-widescreen-chat`**: `meta.title` in `locale/en.json` and `locale/zh.json` no longer uses `Widescreen chat` / `宽屏对话`. The installation and off-switch wording in both READMEs, detail-image alt text, and the bundle row id in `cordis.patch.yml` now all use the exact package name. `PLUGIN_ID` in `client.js`, the package name and the bundle identity now agree completely.
- 🧪 **Naming regression tests**: tests require every locale's `meta.title` to equal the `package.json` `name` exactly and both the id and name in the bundle patch to use the full package name. Submitted plugin-market entries are aligned to `dsh-widescreen-chat` as well.

### v1.0.0

- ✨ **Initial public release: full-width conversation** — removes the conversation column's `clamp(680px, column × 0.64, 920px)` ceiling and resolves the content axis `--dsh-chat-content-width` against the host's live `--dsh-conversation-column-width` at a share of `1.0`. The transcript, composer card, dock cards and takeover cards now fill the column as the window is resized, maximized or snapped, with no decorative side gutter; the only inset left is the roughly 10px the scroll area reserves for its scrollbar.
- 🧹 **Reversible style lifecycle** — a single client module injects a small stylesheet through `ctx.effect` and hides the leftover `col-resize` cursor on `[data-width-handle]`, which is meaningless once the content fills the column. Unloading removes the stylesheet and restores the host's adaptive width, the 920px cap, the drag handles and any width dragged earlier.
- 🖼️ **Before/after comparison and plugin details** — adds before and after screenshots taken in the same 1920×1048 window, plus localized single-image detail documents (`docs/DETAIL.md` / `docs/DETAIL.zh.md`) and a rewritten English/Chinese README pair.
- 🧪 **Quality** — adds zero-dependency `node:test` coverage (`test/plugin.test.mjs`) for the bundle manifest, patch/client ID consistency, style injection and cleanup, localized detail documents and README relative links; `npm pack --dry-run` checks the packed file list. Verified on DSH Desktop 0.3.0-rc.4 on Windows.
- 📚 **Open-source repository tidy-up** — adds the MIT license file, bilingual READMEs and changelogs, contributing guide, repository rules, `.editorconfig`, `.gitignore`, an issue form and GitHub Actions CI; release steps live in [docs/releasing.md](./docs/releasing.md).
- 🏷️ **One repository voice** — standardizes the GitHub title on `dsh-widescreen-chat` and aligns both README taglines, the npm description and the GitHub About text around the same "genuinely wider chat view" positioning. Copy-ready About text and topics live in [docs/releasing.md](./docs/releasing.md).
