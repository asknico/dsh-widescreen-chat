<div align="center">
  <img src="./icon.svg" width="56" height="56" alt="dsh-widescreen-chat icon" />
  <h1>dsh-widescreen-chat</h1>
  <p><b>A genuinely wider chat view for DeepSeek Harness — an out-of-the-box widescreen layout with no 920px ceiling, zero configuration, and one-switch fallback to the official width</b></p>

  <p>
    <a href="https://www.npmjs.com/package/dsh-widescreen-chat"><img alt="npm version" src="https://img.shields.io/npm/v/dsh-widescreen-chat" /></a>
    <a href="https://www.npmjs.com/package/dsh-widescreen-chat"><img alt="npm downloads" src="https://img.shields.io/npm/dm/dsh-widescreen-chat" /></a>
    <a href="https://github.com/asknico/dsh-widescreen-chat/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/asknico/dsh-widescreen-chat/actions/workflows/ci.yml/badge.svg" /></a>
    <a href="https://github.com/asknico/dsh-widescreen-chat/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/asknico/dsh-widescreen-chat" /></a>
    <a href="https://opensource.org/licenses/MIT"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg" /></a>
    <a href="https://www.npmjs.com/package/@deepseek-ai/dsh?activeTab=versions"><img alt="Supported DSH versions: 0.3.0-rc.4+" src="https://img.shields.io/badge/DSH-0.3.0--rc.4%2B-4d6bfe" /></a>
  </p>

  <p>
    🌏 <a href="./README.md"><b>English</b></a> · <a href="./README_ZH.md">中文</a>
  </p>

  <p>
    <a href="#-features">Features</a> ·
    <a href="#-installation">Installation</a> ·
    <a href="#-how-it-works">How it works</a> ·
    <a href="#-usage-and-limitations">Usage &amp; limitations</a> ·
    <a href="#-contributing">Contributing</a>
  </p>
</div>

> **Want the old width back?** Turn **dsh-widescreen-chat** off on the **Plugins** page. A width you dragged before is kept and becomes active again.

## Before and after

Both screenshots show the same 1920×1048 DSH Desktop window.

**Before** — the column is capped at 920px, leaving large empty margins on both sides:

![Before: the conversation column is capped at 920px, with wide empty margins on both sides](docs/screenshots/install_before_window.png)

**After** — transcript, composer and dock cards fill the column; only the scrollbar's own slot remains:

![After: the conversation content fills the whole column](docs/screenshots/install_after_window.png)

## ✨ Features

- **Full-width conversation** — the content axis is derived from the live column width at a share of `1.0`, so there is no 920px cap and no gutter of the plugin's own.
- **One axis, everything follows** — the transcript, composer card, dock cards and takeover cards all read `--dsh-chat-content-width`; they stay aligned as the window is resized, maximized or snapped.
- **Zero configuration** — no settings, buttons, accounts, network requests, telemetry or dependencies. It is a single client module injecting a small stylesheet.
- **Clean off switch** — styles are owned by the plugin context and removed on unload. The original adaptive width, drag handles and any width you dragged before come back.
- **Also fills embedded views** — embedded conversations share the same `[data-conversation-content]` marker and are sized against their own column, so they fill it too without overflowing.

## 🚀 Installation

Requirements: **DSH 0.3.0-rc.4+ on the 0.3.x line** (verified on DSH Desktop 0.3.0-rc.4). Host CSS internals are not a stable public API, so a later host release may need a plugin update. Node.js 20+ is needed only for the optional tests.

Web / CLI profile:

```sh
dsh plugin --profile web add dsh-widescreen-chat
```

In DSH Desktop, install **dsh-widescreen-chat** from the **Plugins** page instead (the desktop profile is managed by the app). For another CLI profile, replace `web` with its name.

Refresh the page (`Ctrl+R`); if the transcript has not changed, fully restart the app — the host plugin row is loaded at startup.

For local development, link the checkout in your profile's `package.json` dependencies instead:
`"dsh-widescreen-chat": "link:/absolute/path/to/dsh-widescreen-chat"`.

## 🧭 How it works

The conversation page keeps content width in one CSS variable, `--dsh-chat-content-width`. The stock implementation is adaptive but capped:

```
clamp(680px, column × 0.64, 920px)
```

The host also publishes the live column width as `--dsh-conversation-column-width` from a `ResizeObserver`. This plugin resolves the content axis against that live width with a share of `1.0`:

```
column × 1.0
```

The result is still a length (px), so every derivation the host makes from it (`+32px`, `/2`, `×0.64`) keeps working. There is no cap, and resizing the window updates the layout immediately.

The host also places two 10px drag-to-resize hit areas beside the transcript. They need more than 96px of gap to have a hit area; once the column fills its width they collapse to nothing, so the plugin hides the leftover `col-resize` zone instead of leaving a handle that cannot do anything.

<details>
<summary><b>📁 Project structure</b></summary>

| Path | Purpose |
| --- | --- |
| `client.js` | Client entry — injects and removes the stylesheet through `ctx.effect` |
| `index.js` | Host entry — only exports `apply()`; the client module owns the layout change |
| `cordis.patch.yml` | Bundle patch that inserts the `dsh-widescreen-chat` row |
| `locale/*.json` | Plugin title, description and detail-document paths (en / zh) |
| `docs/DETAIL*.md` | Single-image detail document shown by Plugin Manager |
| `docs/screenshots/` | Before / after screenshots |
| `docs/development.md`, `docs/releasing.md` | Contributor and release guides |
| `test/plugin.test.mjs` | Built-in `node:test` checks (manifest, client lifecycle, docs) |

</details>

## 📖 Usage and limitations

1. Refresh the page (`Ctrl+R`). If the transcript is unchanged, fully restart the app.
2. Open any conversation — there are no settings or buttons to turn on.

- **"Full width" means no decorative gutter.** The transcript's left edge meets the column edge; its right edge meets the scrollbar (the scroll area keeps about a 10px scrollbar slot, which belongs to the layout itself).
- Composer and dock cards reach the edges too, so their rounded corners sit against the window boundary. That is the direct result of filling the column.
- **Only the width axis changes.** Colours, fonts, line height, corner radii and spacing still come from the host theme.
- **Long lines get long.** That is the trade-off of no cap and no gutter. For a little breathing room, change `CONTENT_SHARE` in `client.js` from `1` to `0.94` (about 3% per side) and restart the app.
- Embedded conversations fill their own column too. A width saved from dragging is not deleted, but it is inactive while the plugin is enabled.
- Turning the plugin off or removing it restores the original layout at once, including the 920px cap and drag handles.
- Compatibility is scoped to DSH 0.3.x from 0.3.0-rc.4; tested on DSH Desktop 0.3.0-rc.4. Host CSS custom properties may change in a later DSH line.

## 🆕 What's new

### v1.0.1 — One canonical plugin name

- Every user-facing name now uses exactly `dsh-widescreen-chat`: plugin-manager titles in both locales, installation and off-switch instructions, detail-image alt text and the bundle row id.

### v1.0.0 — Initial public release

- Full-width conversation: removes the 920px ceiling and the plugin's own side gutter.
- Clean styling lifecycle: a single stylesheet owned by the plugin context and removed on unload.
- Bilingual README, a single-image plugin detail document, before/after screenshots, changelog and built-in tests.
- Verified on DSH Desktop 0.3.0-rc.4.

Full history: [CHANGELOG_EN.md](./CHANGELOG_EN.md) · [CHANGELOG.md (中文)](./CHANGELOG.md).

## 🤝 Contributing

Issues and pull requests are welcome. Please use the issue form and include your DSH version, plugin version, OS/browser and window width; screenshots help a lot. Before opening a PR run:

```sh
npm test
npm pack --dry-run   # when package contents change; review the included file list
```

Pull requests should stay small and scoped to the width axis. If behaviour changes, update the English and Chinese READMEs and both changelogs. See [CONTRIBUTING.md](./CONTRIBUTING.md), [AGENTS.md](./AGENTS.md) and [docs/development.md](./docs/development.md) for details.

## 📄 License

[MIT](./LICENSE) © 2026 dsh-widescreen-chat contributors

## Listing

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

<div align="center">
  <sub>Community plugin for <a href="https://github.com/deepseek-ai/deepseek-harness">DeepSeek Harness</a>, not an official DeepSeek product.</sub>
</div>
