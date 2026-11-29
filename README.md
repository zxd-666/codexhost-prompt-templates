# 提示词模板 · Prompt Templates

在 CodexHost 的聊天输入框左下角搜索并插入常用提示词，适用于 Codex Desktop 和 CH Web。

![输入框左下角的提示词模板弹窗](assets/composer.png)

## 安装

需要支持 `manifestVersion: 2`、`page`、`widget` 和 `backend` 的 CodexHost。标签筛选已在 CodexHost `0.27.0` 的 Desktop 和 CH Web 环境验证。内置模板编辑、删除、撤销及升级保留在 `0.29.2` 的 Web 开发实例验证，Desktop 本次未实机验证。

从 [GitHub Release](https://github.com/zxd-666/codexhost-prompt-templates/releases/latest) 下载插件 ZIP。

| 客户端 | 导入并启用 | 打开独立页面 |
| --- | --- | --- |
| Codex Desktop | 设置 → 插件 → 导入插件 → 本地 `.zip` → 安装并启用 | 插件卡片的「打开页面」，或设置左侧「插件页面 → 提示词模板」 |
| CH Web | 左侧「插件」→ 插件中心 → 导入插件 → 本地 `.zip` → 上传 ZIP → 安装并启用 | 插件工作区顶部切页栏的「提示词模板」，或插件卡片的「打开页面」 |

安装后回到对话输入框，点击「添加文件」旁边的模板图标。Web 插件中心需要通过启用访问认证的 Host 打开。

如果已通过本地 ZIP 安装旧版，在插件中心卸载旧版后导入新版并启用。本次已在 codexhost `0.29.2` 的 Web 开发实例验证：标准卸载再导入会保留模板及内置模板修改、删除记录。

## 使用

- **搜索和插入**。结果只显示模板名称，支持按名称、标签或正文搜索。点选模板或按 `Enter` 插入草稿，`↑` `↓` 在列表里移动，按 `Esc` 关闭。已有文字会保留，发送使用宿主原有操作。
- **序号直接发送**。每条模板在管理页标题左侧、会话弹窗名称左侧显示相同序号，序号跟随完整模板库的排序，搜索和标签筛选不会改变它。弹窗打开时输入一个或多个数字，再按 `Enter` 直接发送对应提示词。相邻数字间隔小于 5 秒会合并：例如按 `1` 后 1～2 秒按 `2`，发送第 12 条；按 `2` 后等待 10 秒再按 `1`，发送第 1 条。间隔达到 5 秒会清空已输入数字。直接发送仍要求输入框没有草稿和附件，且当前不在生成。仅输入数字不会触发搜索或插入；未输入数字时，原来的搜索及 `Enter` 插入行为不变。
- **打开弹窗的快捷键**。默认在会话页按 `Alt + P` 打开选择提示词弹窗。管理页右上方的设置图标里有快捷键入口，点击当前快捷键后按下新组合，再点「保存快捷键」。支持字母、数字和 F1–F12，可组合 `⌘`、`⌃`、`⌥`、`Shift`；设置保存在 Host 中，连接同一 Host 的 Desktop 和 Web 共用。输入过程中不会被写入会话草稿。
- **原地新建**。点击弹窗搜索框右侧的「＋」，填写名称、可选标签和正文。标签使用下拉框多选，可搜索已有标签；输入新名称后点「新建」即可新增并选中。保存后回到模板列表，新模板可以立即选用。从文档或网页复制的正文粘贴进正文框时，会保留原有的分段和换行。
- **列表操作**。鼠标移到某条模板上时整行高亮。每条模板右侧可编辑、插入输入框或直接发送。点击模板标题也会插入输入框。内置模板也能直接编辑保存。直接发送适用于输入框没有草稿和附件的情况。
- **弹窗标签筛选**。搜索框下方有一排小号标签，点击某个标签只显示该标签下的模板，点「全部」恢复。标签较多时可横向滑动，鼠标滚轮也能左右滚动。每次打开弹窗都从「全部」开始，搜索会在当前标签内进一步筛选。
- **标签排序**。在管理页筛选栏长按标签约半秒后拖动，松手保存顺序；「全部」固定在第一位。普通点击仍用于筛选，拖动不会切换当前筛选。聚焦标签后也可按 `Alt + ← / →` 调整。顺序同步用于管理页筛选、聊天弹窗筛选、新建/编辑的标签下拉框、已选标签和模板卡片的标签；同一 Host 的不同客户端共用并保留到下次打开、升级后。未使用或隐藏的标签保留原有位置，新标签默认排在已排序标签之后。
- **标签筛选**。在管理页点击筛选栏或模板卡片上的标签，可查看该标签下的模板。搜索可以进一步缩小结果，点击「全部模板」清除标签筛选。新建和编辑模板时，标签使用下拉框多选，收起时只显示已选标签。展开后可搜索、勾选或取消已有标签；输入新名称后点「新建」即可新增并选中。新标签随模板保存后会出现在后续模板的可选标签中。
- **管理和排序**。在管理页点「新建模板」或模板卡片上的编辑图标，在弹窗里填写名称、标签和正文，`⌘ Enter`（Windows 为 `Ctrl + Enter`）保存，`Esc` 取消。名称和正文必填，没填会在对应字段下方提示。删除不再二次确认，删除后顶部提示里有「撤销」，6 秒内点它会把模板放回原来的位置。右上方设置图标里的「显示内置模板」开关可隐藏内置模板。拖动模板左侧的六点手柄后松手即可保存顺序，聚焦手柄时也可用上下方向键移动。管理页和输入框弹窗使用同一顺序。在管理页内按 `/` 可直接聚焦搜索框。
- **内置模板与更新**。内置模板和自定义模板一样可编辑、删除，删除后同样可撤销，撤销会恢复到删除前的状态。用户修改和删除记录独立保存在 Host 的插件数据中：更新插件不会覆盖已修改的名称、标签和正文，也不会让已删除的模板重新出现；未修改的内置模板会使用新版内容，新增的内置模板会正常加入。编辑过的内置模板即使后来从插件默认库移除，用户保存的内容也会保留。
- **多端同时编辑**。如果你在编辑时这条模板已在另一端被修改，保存会被拒绝，弹窗顶部会说明情况，草稿保持不变。点「载入最新内容」用最新版本替换草稿，核对后再保存。模板已在另一端删除时，可以改为另存成新模板。
- **Excel 导出和导入**。在管理页点「导出 Excel」，按当前顺序把自定义模板和已编辑的内置模板导出为 `.xlsx`，表格含「名称」「标签」「提示词正文」三列，正文保留换行。未修改的内置模板不导出。没有自定义模板或内置模板修改时，导出的文件只有表头，可以直接当导入模板填写。点「导入 Excel」选择 `.xlsx` 文件，插件读取第一个工作表，第一行为表头，需包含名称列和正文列，标签列可选。表头也可写作「标题」「内容」或英文 Name、Tags、Prompt text。导入的模板按表格顺序排在列表最前面。缺名称或正文、超出长度、与已有模板完全相同的行会跳过，并显示导入和跳过的条数。文件不能超过 10 MB，单次最多 1000 条，不支持旧版 `.xls`。
- **双端共享**。连接同一个 CodexHost Host 的 Desktop 和 Web 共享模板。模板保存在该 Host 的插件数据中，共享后端通过 Host 的存储接口读写模板和排序。

![模板管理页按标签筛选](assets/library.png)

## Tag selection

Both editors use a searchable multi-select dropdown. The collapsed field shows only selected tags. Open it to select or deselect tags, or enter a new name and choose Create. New tags become available for other templates after saving.

Hold and drag a tag in the management filter bar to save its display order. All stays first; a normal click still filters. The same order is used by both filter bars, both tag dropdowns, selected-tag summaries, and card tags. Focus a tag and press Alt + Left/Right to reorder with the keyboard. The order is shared by clients on the same Host and retained when reinstalling or updating.

## Built-in templates and updates

Built-ins can be edited directly or deleted, with deletion undo available in the management page. Updates preserve edited names, tags, text, and deletions. Untouched built-ins receive the latest defaults, and newly shipped templates appear normally. Edited templates remain available even if their default is removed in a later release. Excel exports include custom templates and edited built-ins.

## 界面规范

- 插件图标沿用规范的浅色底座配色：浅绿底、白色纸面、品牌绿的 Lucide 风格文档线条。`assets/icon.svg` 为矢量源，`assets/icon.png` 为插件使用的 256×256 PNG。
- 管理页是独立整页，按《张张设计规范》产品族底座 1.2（2026-11-25）实现，产品类型为工具型，前缀 `pt-`。底座令牌复制在 `page/style.css` 开头，只挂在 `.pt-root` 上，不写到 `:root`。按张张的决定只做浅色：宿主切到深色时管理页仍保持浅色，并设置 `color-scheme: light`。
- 输入框左下角的挂件和弹窗嵌在宿主界面里，颜色只用宿主的 `--cx-page-*` 变量，图标尺寸（14px、线宽 1.4px）和按钮尺寸对齐宿主工具栏，深浅色跟随宿主。
- 两处图标都是打包进插件的 Lucide 线性图标（`shared/icons.mjs`），不从 CDN 加载。

## 打包

在包含 `manifest.json` 的源码目录运行以下命令。修改清单中的版本号后，使用对应版本的新 ZIP 文件名。ZIP 输出到 `releases/`，该目录不纳入 git。

```sh
version=$(node -p 'require("./manifest.json").version')
mkdir -p releases
zip -rX "releases/prompt-templates-${version}.zip" manifest.json page widget shared assets backend
unzip -t "releases/prompt-templates-${version}.zip"
```

`manifest.json` 位于 ZIP 根。`page/index.mjs` 与 `widget/index.mjs` 分别导出 `mount(root, api)`，各自跨端复用，通过相对导入共享模板逻辑。挂件根据两端原生输入框的 DOM 标记定位，在可编辑的聊天输入框左侧工具组中占位。

## 发布到 GitHub

1. 将本目录中的源码、素材、测试、README 和根级 `manifest.json` 提交并推送到本仓库的 `main` 分支。
2. 在通过校验的提交上创建与清单版本一致的 `v<版本>` 标签，并在 GitHub 的 **Releases → Draft a new release** 使用该标签。
3. 运行测试和 ZIP 校验后，上传对应版本的插件 ZIP，并将 `icon.png`、`composer.png`、`library.png` 作为独立附件上传，再发布 Release。用户可以下载 ZIP 本地导入，也可以从「导入插件 → GitHub」粘贴公开仓库地址。

功能参考 [dsh-prompt](https://github.com/FeatherHunter/dsh-prompt)。扩展契约见 [codexhost 官方开发规范](https://github.com/BytePioneer-AI/codex-host/blob/main/.agents/skills/codexhost-add-desktop-extension/SKILL.md)。

## 数据兼容与验证

用户自定义模板仍存在 `templates`，内置模板的修改和删除存入 `presetChanges`。每条记录使用原有 `preset:<id>`，保存名称、标签、正文以及 `deleted` 状态。读取时先应用用户记录，再合并当前版本的默认模板；插件启动和升级不重写用户记录。旧版缺少 `presetChanges` 时按空列表处理。

内置模板 ID 是长期数据标识，发布后不可改名或复用于其他模板。更正文案只改原 ID 的默认内容，新模板使用新 ID。保存、删除和撤销均使用共享后端串行队列与原值校验；内置模板请求携带界面语言，以便核对用户打开时的原始内容。

运行回归测试：`node --test tests/*.test.mjs`。覆盖内置模板编辑、删除、撤销、多端冲突、旧数据兼容及默认库更新后的数据保留、标签排序与并发校验，以及快捷键持久化、稳定序号、数字组合和 5 秒超时重置。

标签展示顺序保存在 `tagOrder`，使用规范化的标签名称作为键。变更时核对用户拖动前的可见标签顺序，保留隐藏与暂未使用标签的位置，不修改模板原始标签字段。所有展示入口使用共享排序逻辑；Excel 仍导出模板标签原文。
