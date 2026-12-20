# dsh-widescreen-chat 仓库规则（AGENTS）

> 这里只放**每次动手必守的规则**与**文档目录**；细节一律放在 [docs/](docs/) 与 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 必守

- **宿主边界**：只通过 `cordis.patch.yml` + profile 挂载，**禁止修改 DSH 源码**。插件只调整对话页的宽度轴，不接管主题、字体、间距或业务交互。`engines.dsh` 声明的兼容线为 `>=0.3.0-rc.4 <0.4.0`，当前仅在 DSH 0.3.0-rc.4 实测。
- **零依赖、无构建**：运行时代码只有 `index.js` 与 `client.js`（纯 ESM，浏览器可直接执行）；不引入 `dependencies`、构建步骤或安装脚本，不发网络请求，不读取或持久化用户数据。
- **单一实现来源**：`client.js` 只通过 `ctx.effect` 注入并清理一份样式表；`PLUGIN_ID` 必须等于 `package.json` 的 `name`。`cordis.patch.yml` 的 id/name、各 `locale/*.json` 的 `meta.title`、README 中面向用户的插件名与市场投稿的展示名都必须严格使用完整包名 `dsh-widescreen-chat`，不得本地化、缩写或另起营销名，并持续与测试对齐；`locale/*.json` 的描述要和实际行为保持一致。卸载后必须恢复宿主原布局。
- **文档同步**：`README.md`（英）与 `README_ZH.md`（中）内容对应；用户可见变化同时写入 `CHANGELOG.md`（中文权威）与 `CHANGELOG_EN.md`。版本号只在 `package.json` 维护，发版时同步更新两份 changelog 与 README 的 What's new。`locale/*.json` 的 `meta.detail` 只能指向恰好包含一张功能图的 detail 文档（遵循 DSH 插件详情规范）。
- **门禁**：改动后跑 `npm test`；改动打包内容时跑 `npm pack --dry-run` 并核对文件列表；改 `client.js` 须在真实 DSH 里检查铺满、缩放、内嵌视图和关闭插件后的恢复。无法真机验证时，在交付说明中写明哪些尚未验证。
- **不提交本地/生成物**：绝对路径、个人 profile 配置、临时截图、`.tgz`、`node_modules/`、日志与 `.env*` 不入库（见 `.gitignore`）。`package.json` 的 `files` 只保留插件运行、元数据与文档所需的文件。
- **Issue 模板**位于 `.github/ISSUE_TEMPLATE/issue_report.yml`。PR 描述请写清动机、行为变化、验证方式与关联 issue。

## 文档目录

| 想找什么 | 去哪 |
| --- | --- |
| 参与方式、PR 流程 | [CONTRIBUTING.md](CONTRIBUTING.md) |
| 本地开发、测试、手动验证 | [docs/development.md](docs/development.md) |
| 发版、npm 发布、GitHub Release 与市场索引 | [docs/releasing.md](docs/releasing.md) |
| 中英文 README | [README.md](README.md) · [README_ZH.md](README_ZH.md) |
| 发布历史 | [CHANGELOG.md](CHANGELOG.md) · [CHANGELOG_EN.md](CHANGELOG_EN.md) |
| 插件详情页（单图） | [docs/DETAIL.md](docs/DETAIL.md) · [docs/DETAIL.zh.md](docs/DETAIL.zh.md) |
