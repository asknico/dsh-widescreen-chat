<div align="center">
  <img src="./icon.svg" width="56" height="56" alt="dsh-widescreen-chat 图标" />
  <h1>dsh-widescreen-chat</h1>
  <p><b>真正更宽的 DeepSeek Harness 对话页——开箱即用的宽屏布局，没有 920px 上限、无需配置，关闭插件即可恢复官方宽度</b></p>

  <p>
    <a href="https://www.npmjs.com/package/dsh-widescreen-chat"><img alt="npm version" src="https://img.shields.io/npm/v/dsh-widescreen-chat" /></a>
    <a href="https://www.npmjs.com/package/dsh-widescreen-chat"><img alt="npm downloads" src="https://img.shields.io/npm/dm/dsh-widescreen-chat" /></a>
    <a href="https://github.com/asknico/dsh-widescreen-chat/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/asknico/dsh-widescreen-chat/actions/workflows/ci.yml/badge.svg" /></a>
    <a href="https://github.com/asknico/dsh-widescreen-chat/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/asknico/dsh-widescreen-chat" /></a>
    <a href="https://opensource.org/licenses/MIT"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg" /></a>
    <a href="https://www.npmjs.com/package/@deepseek-ai/dsh?activeTab=versions"><img alt="支持的 DSH 版本：0.3.0-rc.4+" src="https://img.shields.io/badge/DSH-0.3.0--rc.4%2B-4d6bfe" /></a>
  </p>

  <p>
    🌏 <a href="./README.md">English</a> · <a href="./README_ZH.md"><b>中文</b></a>
  </p>

  <p>
    <a href="#-功能">功能</a> ·
    <a href="#-安装">安装</a> ·
    <a href="#-工作原理">工作原理</a> ·
    <a href="#-使用与限制">使用与限制</a> ·
    <a href="#-参与贡献">参与贡献</a>
  </p>
</div>

> **想回到原来的宽度？** 在「插件」页关闭 **dsh-widescreen-chat** 即可。你之前拖出来的宽度会被保留，并在关闭后重新生效。

## 安装前后对比

两张截图来自同一尺寸（1920×1048）的 DSH 桌面端窗口。

**安装前**——对话列受 920px 上限约束，两侧留出大片空白：

![安装前：对话内容列有 920px 上限，左右留白](docs/screenshots/install_before_window.png)

**安装后**——正文、输入框和停靠卡片铺满整列，只剩滚动区为滚动条保留的槽：

![安装后：对话内容铺满整列](docs/screenshots/install_after_window.png)

## ✨ 功能

- **对话铺满整列**——内容轴按实时列宽的 `1.0` 倍计算，没有 920px 上限，也没有插件自己设置的边距。
- **一个轴，全部跟随**——正文、输入框卡片、停靠卡片、接管卡片都读取 `--dsh-chat-content-width`；窗口缩放、最大化或分屏时保持对齐。
- **零配置**——没有设置项、按钮、账号、网络请求、遥测或依赖；只有一个注入少量样式的客户端模块。
- **干净地关闭**——样式由插件上下文持有，卸载时自动移除；原有的自适应宽度、拖拽热区和之前拖出来的宽度都会回来。
- **内嵌视图同样铺满**——内嵌对话共用 `[data-conversation-content]` 标记，按各自的列宽计算，铺满但不会溢出。

## 🚀 安装

要求：**DSH 0.3.x 系列，版本不低于 0.3.0-rc.4**（已在 DSH 桌面端 0.3.0-rc.4 验证）。宿主 CSS 内部变量不是稳定的公开 API，后续宿主版本可能需要插件适配。Node.js 20+ 仅用于可选的自动化测试。

Web / CLI profile：

```sh
dsh plugin --profile web add dsh-widescreen-chat
```

在 DSH 桌面端，请在 **插件** 页安装 **dsh-widescreen-chat**（桌面端 profile 由应用管理）。如果使用其他 CLI profile，把 `web` 换成对应名称即可。

安装后**刷新页面**（`Ctrl+R`）；若正文没变化，完整重启一次应用——宿主插件行在启动时加载。

本地开发时，也可以在 profile 的 `package.json` 依赖里链接本目录：
`"dsh-widescreen-chat": "link:/absolute/path/to/dsh-widescreen-chat"`。

## 🧭 工作原理

对话页把「内容宽度」集中在一个 CSS 变量 `--dsh-chat-content-width` 上。原实现是自适应的，但有一个上限：

```
clamp(680px, column × 0.64, 920px)
```

宿主同时用 `ResizeObserver` 把实时列宽以 px 写进 `--dsh-conversation-column-width`。本插件用 `1.0` 的倍率、按这个实时列宽重新计算内容轴：

```
column × 1.0
```

结果仍然是长度（px），所以宿主基于它的所有派生关系（`+32px`、`/2`、`×0.64`）都照常成立。没有上限，窗口缩放时布局立刻跟随。

正文两侧原本还有两条 10px 的拖拽调宽热区。它们需要大于 96px 的间距才有可点区域；铺满后本来就退化成 0 宽，所以插件把残留的 `col-resize` 光标区域隐藏，避免留下一个无法操作的拖拽热区。

<details>
<summary><b>📁 目录结构</b></summary>

| 路径 | 用途 |
| --- | --- |
| `client.js` | 客户端入口——通过 `ctx.effect` 注入并清理样式表 |
| `index.js` | 宿主入口——只导出 `apply()`，布局修改全部在客户端模块 |
| `cordis.patch.yml` | Bundle 补丁——插入 `dsh-widescreen-chat` 行 |
| `locale/*.json` | 插件标题、描述与 detail 文档路径（中 / 英） |
| `docs/DETAIL*.md` | 插件管理器显示的单图 detail 文档 |
| `docs/screenshots/` | 安装前后对比截图 |
| `docs/development.md`、`docs/releasing.md` | 开发与发布指南 |
| `test/plugin.test.mjs` | 使用内置 `node:test` 的检查（清单、客户端生命周期、文档） |

</details>

## 📖 使用与限制

1. 刷新页面（`Ctrl+R`）。若正文没变化，完整重启一次应用。
2. 进入任意对话即可，没有设置项，也没有按钮。

- **「铺满」指不再有装饰性边距。** 正文左边缘贴列边，右边缘贴着滚动条（滚动区保留了约 10px 的滚动条槽，属于布局本身）。
- 输入框卡片和停靠卡片同样顶到边缘，圆角会贴着窗口边界。这是铺满的直接结果。
- **只改宽度这一个轴。** 颜色、字体、行高、圆角、间距仍由宿主主题决定。
- **长行会很长。** 这是「无上限、不留白」的代价。想要一点呼吸空间：把 `client.js` 里的 `CONTENT_SHARE` 从 `1` 改成 `0.94`（两侧各约 3%），改完重启应用。
- 内嵌对话视图也按自己的列宽铺满；之前通过拖拽保存的宽度不会删除，但插件启用期间不生效。
- 关闭或移除本插件后，原布局（含 920px 上限与拖拽热区）立即恢复。
- 兼容范围限定为 DSH 0.3.x 且不低于 0.3.0-rc.4；已在桌面端 0.3.0-rc.4 验证。后续 DSH 版本中的宿主 CSS 自定义属性可能发生变化。

## 🆕 最近更新

### v1.0.1 — 统一插件显示名

- 所有面向用户的名称统一为 `dsh-widescreen-chat`：中英文插件管理器标题、安装与关闭指引、详情图替代文本以及 bundle 行 id。

### v1.0.0 — 首个公开版本

- 对话铺满整列：去掉 920px 上限与插件自己的两侧留白。
- 干净的样式生命周期：只由插件上下文持有一份样式表，卸载即移除。
- 中英文 README、插件详情页单图预览、安装前后对比截图、变更日志与内置测试。
- 已在 DSH 桌面端 0.3.0-rc.4 验证。

完整历史：[CHANGELOG.md](./CHANGELOG.md) · [CHANGELOG_EN.md (English)](./CHANGELOG_EN.md)。

## 🤝 参与贡献

欢迎提交 Issue 和 PR。Issue 请使用模板，并附上 DSH 版本、插件版本、系统/浏览器与窗口宽度；有截图更好。提 PR 前请运行：

```sh
npm test
npm pack --dry-run   # 改动打包内容时运行，并检查文件清单
```

PR 应保持小而聚焦，只改动宽度这一条轴。行为变化请同步更新中英文 README 与两份变更日志。详见 [CONTRIBUTING.md](./CONTRIBUTING.md)、[AGENTS.md](./AGENTS.md) 与 [docs/development.md](./docs/development.md)。

## 📄 许可证

[MIT](./LICENSE) © 2026 dsh-widescreen-chat contributors

## 收录声明

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库并展示插件信息。

<div align="center">
  <sub>DeepSeek Harness 社区插件，并非 DeepSeek 官方产品。</sub>
</div>
