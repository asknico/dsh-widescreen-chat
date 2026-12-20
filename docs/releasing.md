# 发布指南

本仓库采用手动发布：维护者在本地运行门禁、发布 npm 包，再打 tag 建 GitHub Release。CI 只负责测试与打包清单检查，不自动发布。仓库地址按 `https://github.com/asknico/dsh-widescreen-chat` 配置；如果更换账号或仓库名，请同步替换 `package.json` 的 `repository` / `homepage` / `bugs`、两个 README 中的 badges 链接、`CONTRIBUTING.md` 的 issue 表单链接与本文件中的命令。

## 1. 发布前检查

- [ ] 工作树干净，位于 `master`，且与远端同步。
- [ ] 更新 `package.json` 的 `version`（SemVer，如 `1.0.1`、`1.1.0`）；`engines.dsh` 仍与实测宿主版本一致。
- [ ] `CHANGELOG.md`（中文权威）与 `CHANGELOG_EN.md` 增加对应版本段落；用户可见变化已列入。
- [ ] 行为或用法变化时，同步更新 `README.md` / `README_ZH.md` 的「What's new / 最近更新」，以及 `locale/*.json`、截图或 detail 文档（如适用）。
- [ ] 运行 `npm test`。
- [ ] 运行 `npm pack --dry-run`，确认清单包含 `index.js`、`client.js`、`cordis.patch.yml`、`locale/*.json`、`icon.svg`、`docs/`（含 detail 与 screenshots）、README 与 LICENSE；不包含 `test/`、`.github/`、本地文件、`.tgz` 或 `node_modules/`。
- [ ] 如果 `client.js` 改了，在真实 DSH 上完成 [docs/development.md](./development.md) 的手动验证清单。
- [ ] 用 npm 账号登录：`npm login --registry https://registry.npmjs.org/`，并用 `npm whoami --registry https://registry.npmjs.org/` 确认身份。

## 2. 发布到 npm

`package.json` 已声明 `publishConfig.access = "public"` 与 registry；`prepublishOnly` 会再跑一次测试。

```sh
npm test
npm pack --dry-run
npm publish --dry-run     # 最后检查
npm publish               # 发布到 registry.npmjs.org
```

发布后验证：

```sh
npm view dsh-widescreen-chat version dist.tarball
```

npm 上的同版本号不可覆盖：发现问题请修好代码、提升版本号后重新发布；需要提醒用户时使用 `npm deprecate dsh-widescreen-chat@X.Y.Z "原因与建议版本"`。

## 3. 打 tag 与 GitHub Release

```sh
git tag -a vX.Y.Z -m "vX.Y.Z — 中文摘要 / English summary"
git push origin master
git push origin vX.Y.Z
```

然后在 GitHub 上基于该 tag 创建 Release（也可用 `gh release create vX.Y.Z --verify-tag --title "vX.Y.Z — ..." --notes-file <notes.md>`）。Release 说明建议中英双语、面向用户，写明安装要求（DSH 0.3.0-rc.4+，0.3.x）、安装命令与更新内容。本仓库没有自动发布 workflow，GitHub Release 不会触发 npm 发布。

### GitHub 仓库资料

GitHub 仓库卡片、README 顶部与 `package.json` 的 `description` 使用同一套文案；仓库名与 README 主标题保持为包名：

| 字段 | 文案 |
| --- | --- |
| 仓库名 / 主标题 | `dsh-widescreen-chat` |
| 英文副标题（`README.md`） | A genuinely wider chat view for DeepSeek Harness — an out-of-the-box widescreen layout with no 920px ceiling, zero configuration, and one-switch fallback to the official width |
| 中文副标题（`README_ZH.md`） | 真正更宽的 DeepSeek Harness 对话页——开箱即用的宽屏布局，没有 920px 上限、无需配置，关闭插件即可恢复官方宽度 |
| GitHub About 描述（中英双语，直接复制） | 真正更宽的 DeepSeek Harness 对话页——开箱即用的宽屏布局，没有 920px 上限、无需配置，关闭插件即可恢复官方宽度 ｜ A genuinely wider chat view for DeepSeek Harness — an out-of-the-box widescreen layout with no 920px ceiling, zero configuration, and one-switch fallback to the official width. |
| Topics | `dsh`、`deepseek`、`deepseek-harness`、`dsh-plugin`、`dsh-plugins`、`widescreen`、`chat`、`ui` |

GitHub About 限 350 个字符，上表的中英双语描述共 246 个字符。修改定位或副标题时，请同步更新两份 README、`package.json`、本表与测试的期望文案，再运行 `npm test`。README 内的营销文案不替代包内 plugin 文案：`package.json` 的 `description` 面向 npm 与仓库，`locale/*.json` 仍面向插件管理器。命名没有本地化例外：`locale/*.json` 的 `meta.title`、README 中的插件名、详情页替代文本以及各市场条目的展示名一律严格使用完整包名 `dsh-widescreen-chat`；不要写成 `Widescreen chat`、`宽屏对话`、`Dsh Widescreen Chat` 或带副标题的变体。

## 4. 提交到插件市场 / 索引

npm 包发布后，再按各市场当前的收录格式提交条目（索引仓库 PR 或站点提交页）。核心字段来自 npm 包本身：

```json
{
  "name": "dsh-widescreen-chat",
  "description": "A genuinely wider chat view for DeepSeek Harness — an out-of-the-box widescreen layout with no 920px ceiling, zero configuration, and one-switch fallback to the official width.",
  "version": "X.Y.Z",
  "npm": "dsh-widescreen-chat",
  "keywords": ["widescreen", "chat", "layout"]
}
```

具体索引格式与提交入口以各市场最新文档为准（例如 dsh-market 的索引仓库、awesome-dsh-plugin 的索引提交页等）；发布前不要填写不存在的版本或 404 的仓库链接。

## 5. 回滚

- npm 包已发布且有问题：发布新的 patch/minor 版本修复，不修改已发布版本。
- 仅在本地尚未发布时可以删除本地 tag；已推送的 tag 视为不可变历史。
- GitHub Release 说明写错可以直接编辑说明，不需要重新发布 npm 包。

## 6. 版本同步清单

| 文件 | 更新内容 |
| --- | --- |
| `package.json` | `version`、必要的 `engines.dsh` |
| `CHANGELOG.md` | 新增 `### vX.Y.Z` 中文段落（权威） |
| `CHANGELOG_EN.md` | 对应的英文摘要段落 |
| `README.md` / `README_ZH.md` | What's new / 最近更新、安装或兼容性说明（如变化） |
| `locale/*.json` | 功能或限制变化后的 `meta.title` / `meta.description`（如变化） |
| `docs/screenshots/`、`docs/DETAIL*.md` | 界面变化后的截图与替代文本（如变化） |
| npm、GitHub tag / Release、市场索引 | 发布后创建并验证版本号一致 |
