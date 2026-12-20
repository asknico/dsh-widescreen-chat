# Changelog

> 本文档收录 dsh-widescreen-chat 的发布历史。中文为权威记录，英文摘要见 [CHANGELOG_EN.md](./CHANGELOG_EN.md)。

### v1.0.1

- 🏷️ **所有面向用户的插件名统一为 `dsh-widescreen-chat`**：`locale/en.json` 与 `locale/zh.json` 的 `meta.title` 不再使用 `Widescreen chat` / `宽屏对话`；中英文 README 的安装、关闭指引，插件详情图替代文本，以及 `cordis.patch.yml` 的插件行 id 全部改用精确包名。`client.js` 的 `PLUGIN_ID`、包名与 bundle 身份现在完全一致。
- 🧪 **命名回归测试**：测试断言每种 locale 的 `meta.title` 必须与 `package.json` 的 `name` 完全相等，并要求 bundle 补丁的 id/name 都使用完整包名。各插件市场已提交条目的展示名也同步为 `dsh-widescreen-chat`。

### v1.0.0

- ✨ **首个公开版本：对话列铺满整列**：去掉对话内容列原有的 `clamp(680px, 列宽 × 0.64, 920px)` 上限，把内容轴 `--dsh-chat-content-width` 改为按宿主实时公布的 `--dsh-conversation-column-width` 乘以 `1.0` 计算。正文、输入框卡片、停靠卡片与接管卡片随窗口缩放、最大化和分屏同步铺满整列，不再留装饰性边距；唯一保留的内缩是滚动区为滚动条预留的约 10px 槽位。
- 🧹 **可逆的样式生命周期**：只由一个客户端模块通过 `ctx.effect` 注入小段样式表，并隐藏铺满后已无意义的 `[data-width-handle]` 拖拽热区光标。卸载插件时样式自动移除，宿主原本的自适应宽度、920px 上限、拖拽热区以及此前拖出来的宽度全部恢复。
- 🖼️ **安装前后对比与插件详情**：新增同一 1920×1048 窗口下的安装前后截图；插件详情页提供中英文单图预览（`docs/DETAIL.md` / `docs/DETAIL.zh.md`），中英文 README 同步改写。
- 🧪 **质量**：新增零依赖的 `node:test` 测试（`test/plugin.test.mjs`），覆盖 bundle 清单、补丁与客户端 ID 一致性、样式注入与卸载清理、本地化 detail 文档及 README 相对链接；`npm pack --dry-run` 检查打包清单。已在 Windows 的 DSH 桌面端 0.3.0-rc.4 上实测。
- 📚 **开源仓库整理**：补充 MIT 许可证、中英文 README 与变更日志、贡献指南、仓库规则、`.editorconfig`、`.gitignore`、Issue 表单与 GitHub Actions CI；发布步骤整理到 [docs/releasing.md](./docs/releasing.md)。
- 🏷️ **统一仓库品牌文案**：GitHub 仓库与 README 主标题统一为 `dsh-widescreen-chat`；中英文副标题、`package.json` 描述与 GitHub About 采用同一套「真正更宽的 DeepSeek Harness 对话页」定位。可直接粘贴的 About 文案与 topics 见 [docs/releasing.md](./docs/releasing.md)。
