# 开发指南

本插件是一个零依赖的 DSH bundle：让对话内容列把宿主实时列宽乘以 `1.0`，去掉 920px 上限与插件自己的边距。本文说明仓库结构、本地开发与验证方法；参与流程见 [CONTRIBUTING.md](../CONTRIBUTING.md)，仓库规则见 [AGENTS.md](../AGENTS.md)。

## 1. 环境

- **DSH**：`>=0.3.0-rc.4 <0.4.0`（`package.json` 的 `engines.dsh`）；当前实测环境是 Windows 上的 DSH Desktop 0.3.0-rc.4。
- **Node.js**：20+，只用于 `npm test` 和 `npm pack`。运行时不需要 Node 依赖，也无需 `npm install`。
- 插件本身是纯 ESM JavaScript，没有编译、打包或代码生成步骤。

## 2. 仓库结构

```text
dsh-widescreen-chat/
├─ client.js                 # 客户端入口：通过 ctx.effect 注入/清理样式
├─ index.js                  # 宿主入口：仅 export function apply() {}
├─ cordis.patch.yml          # bundle 补丁：插入 dsh-widescreen-chat 行
├─ locale/{en,zh}.json       # 插件标题、描述与 detail 文档路径
├─ docs/
│  ├─ DETAIL.md              # 插件详情页（英文，单图）
│  ├─ DETAIL.zh.md           # 插件详情页（中文，单图）
│  ├─ screenshots/           # 安装前后对比截图
│  ├─ development.md         # 本文
│  └─ releasing.md           # 发布指南
├─ test/plugin.test.mjs      # node:test：清单、生命周期、文档链接
├─ icon.svg                  # 插件图标
├─ package.json              # 包清单、dsh.bundle/client、engines.dsh
├─ README.md / README_ZH.md  # 英文 / 中文说明
├─ CHANGELOG.md / CHANGELOG_EN.md
└─ CONTRIBUTING.md / AGENTS.md
```

`package.json` 的 `files` 决定 npm tarball 的内容；`.github/`、`test/`、`CONTRIBUTING.md` 等开发文件不必发布到 npm，但会随 GitHub 仓库公开。

## 3. 工作原理

对话页在 `[data-conversation-content]` 上维护内容宽度变量 `--dsh-chat-content-width`。原实现是：

```
clamp(680px, 列宽 × 0.64, 920px)
```

宿主还用 `ResizeObserver` 把实时列宽以 px 写入 `--dsh-conversation-column-width`。`client.js` 把这个变量代回内容轴，倍率为 `CONTENT_SHARE = 1`：

```css
[data-conversation-content] {
  --dsh-chat-content-width: calc(
    var(--dsh-conversation-column-width, 100%) * 1
  ) !important;
}
```

宿主对内容轴做的 px 运算（`+32px`、`/2`、`×0.64`）因此仍成立，只是不再有上限。由于正文两侧的 10px 拖拽热区需要大于 96px 的间距才有可点区域，铺满后本就退化为 0 宽，插件同时用 `display: none` 隐藏 `[data-width-handle]`，不留无法操作的 `col-resize` 热区。

样式表由 `ctx.effect` 注入。卸载或关闭插件时 `ctx.effect` 的清理函数会移除 `<style>` 标签，宿主布局随即恢复。除这段样式与热区隐藏外，插件不修改任何主题轴或业务行为。

## 4. 本地开发

1. 修改源码或文档。
2. 运行 `npm test`，按需执行 `npm pack --dry-run` 检查打包清单。
3. 在 DSH 中加载本地 checkout。可以在所用 profile 的 `package.json` 依赖里链接目录（`"dsh-widescreen-chat": "link:/absolute/path/to/dsh-widescreen-chat"`），然后让 DSH 重新解析 profile；也可以在「插件」页从本地目录安装/重新启用。推荐在单独的临时 profile 中测试，不要弄脏日常 profile。
4. 打开任意对话，**刷新页面**（`Ctrl+R`）；若没有变化，完整重启应用。宿主插件行在启动时加载。
5. 在「插件」页关闭再打开插件，观察样式的注入与移除。

> 本地目录链接方式下 DSH 读取的是 checkout 中的文件；npm 发布版本则读取 tarball。改了 `package.json` 的 `files` 之后务必用 `npm pack --dry-run` 确认新文件真的会被发布。

## 5. 测试

### 自动化

```sh
npm test
```

`test/plugin.test.mjs` 使用 Node 内置的 `node:test` 与 `node:assert`，零依赖，覆盖：

- **Bundle 清单**：名称、入口导出、`dsh.bundle.patch`、`dsh.client`、`engines.dsh`、`files` 是否涵盖运行时文件、locale、`docs` 与截图；没有运行时依赖。
- **补丁一致性**：`cordis.patch.yml` 的 id 与名称，以及 `client.js` 的 `PLUGIN_ID` 与包名一致。
- **客户端生命周期**：在 `vm` 中用模拟的 `window` / `document` 执行 `client.js`，确认模块注册 id 正确、`apply(ctx)` 通过 `ctx.effect` 注入包含 `--dsh-chat-content-width` 计算规则和 `[data-width-handle]` 隐藏规则的样式标签，并在清理回调中把它移除。
- **宿主入口**：动态导入 `index.js`，确认导出 `apply` 函数。
- **本地化与 detail**：`locale/en.json`、`locale/zh.json` 的 `meta.title`、`meta.description`、`meta.detail` 非空；detail 文件存在且恰好是一行带 alt 文本的图片引用，图片路径可解析。
- **README 链接**：两个 README、贡献指南、changelogs 与 docs 下的 Markdown 文档中的相对链接都指向存在的文件；两个 README 互相链接语言版本，并引用两张前后对比截图。

测试不启动真实 DSH，也不启动浏览器。涉及真实布局、滚动条、缩放与卸载恢复的结论必须在真机上验证。

### 手动验证清单（改动 `client.js` 时）

- [ ] 宽窗口下内容列铺满；正文左缘贴列边，右缘到滚动条槽，无插件自己的留白。
- [ ] 输入框、停靠卡片、接管卡片与正文保持同宽；圆角贴边是预期结果。
- [ ] 缩放窗口、最大化、还原、分屏时，列宽立即跟随，无水平溢出。
- [ ] 内嵌对话视图按自己的列宽铺满。
- [ ] 之前通过拖拽保存的宽度在启用期间不生效；关闭插件后原宽度、920px 上限与拖拽光标恢复。
- [ ] 卸载/禁用后 `<style data-dsh-plugin="dsh-widescreen-chat">` 不再存在（可在开发者工具中确认）。
- [ ] 只有宽度轴变化；颜色、字体、行高、圆角等仍由宿主主题控制。

## 6. 改动守则

- **范围**：只改宽度轴。`CONTENT_SHARE` 默认为 `1`；文档允许用户自行改成 `0.94` 获得两侧约 3% 的呼吸空间。
- **无依赖/无联网/无存储**：不要给运行时增加依赖、网络请求、遥测或用户数据存储。Node 只用于开发期测试。
- **生命周期**：任何全局副作用都必须由 `ctx.effect` 持有并在返回的清理回调中撤销；不要在模块加载时直接改 DOM。
- **选择器**：尽量只覆盖 `[data-conversation-content]` 与 `[data-width-handle]`，并保留必要的 `!important` 来压过宿主声明；宿主 CSS 变量不是稳定公开 API，升级 DSH 后要重新验证。
- **元数据**：`locale` 的 `meta.title` / `meta.description` 要如实描述已实现并验证的行为；`meta.detail` 指向的文档遵循「恰好一张功能图」的 DSH 插件详情规范。
- **文档同步**：行为变化同步修改 `README.md`、`README_ZH.md`、`CHANGELOG.md`、`CHANGELOG_EN.md`，并更新 `locale/*.json` 的描述（仅当用户可见行为确实变化时）。
