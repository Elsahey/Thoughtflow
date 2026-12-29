# 思流 · ThoughtFlow

[中文](#中文) · [English](#english) · 0.6.0-alpha.1

## 中文

思流在 DeepSeek Harness（DSH）对话右侧显示一张可以点击的地图。比如你在讨论产品方案时顺便问了一个技术问题，几十轮之后，可以从地图找到那段讨论，直接跳回原文。

### 0.6.0-alpha.1 更新 · 全景图与 DSH 兼容性

- 修复部分新版 DSH 已有对话却不显示地图的问题，同时保留旧版会话读取方式。
- 在 **话题 → 全景** 中，黑色节点的数字表示对应的起始轮次，空心节点表示分支。悬停可突出相邻讨论，缩小后优先显示话题名称。
- 在话题和目标全景中搜索当前图，点击节点查看原文。宽屏在左侧显示详情，窄屏在底部显示。长回答可展开阅读。

### 0.5.0-alpha.1 更新 · 会话摘录与聚类全景

- 在同一条提问或回答里选中文字，点 **划线** 直接摘录，或点 **写想法** 并保存。重复选择同一段、选取重叠片段都可以，每次独立保存。
- 点右侧缩略图旁的书签图标打开 **摘录**，按对话顺序查看、编辑想法或移除单条摘录。误删可立即撤销。点 **回到原文** 可定位已加载的内容。
- 摘录和想法按会话以明文保存在当前客户端的 localStorage，不自动发送给模型。共用设备时请注意隐私，清除站点数据可能丢失摘录。
- 全景中的 **话题** 与 **目标** 使用黑白聚类图。话题归纳讨论内容，目标是对意图的推测，请结合原文判断。

### 0.4.0-alpha.1 更新 · 时间全景

打开右侧地图，选择 **时间 → 全景**。左列是你的提问，右列是对应的 AI 回答。实线表示时间顺序和问答归属，虚线表示推断出的跨组关联。

- **对照阅读**　展开提问卡，同组回答会一起展开。悬停某一轮可高亮对应问答。点击提问明细定位原文，点击回答明细阅读完整文本。
- **整理分组**　拖一张提问卡到另一张上，可以跨轮次合并，回答摘要随之合并。将展开后的单轮提问拖到空白处即可拆出。也可以只合并同组回答卡，或点击「分开摘要」。支持撤销和重做。
- **浏览画布**　拖动空白处平移，按住 Ctrl 滚动缩放。点击「适应画布」看全局，点击「侧栏」返回。缩略图的视口拖动条与节点已分开。

时间全景按本地规则分组并摘录原文，不会自动调用模型。手动分组只在当前会话页面的内存中保留，重新加载、切换会话或载入更早消息时可能重置。原始对话不会被修改。

### 安装

在 DSH 的插件管理里选择「添加插件」→「安装第三方插件」，粘贴以下地址，核对插件名 `dsh-thoughtflow`，确认安装并启用。按提示重新加载 DSH。

```text
https://github.com/Elsahey/Thoughtflow.git
```

也可以复制下面这句话给有安装权限的 DSH 助手。

> 请从 https://github.com/Elsahey/Thoughtflow.git 安装并启用 DSH 插件 dsh-thoughtflow。请先核对来源，遇到权限或安全提示时让我确认。

如果 Git 安装失败，点击 GitHub 的 **Code → Download ZIP**，解压后在插件管理中输入包含 `package.json` 的文件夹绝对路径。使用本地安装时请保留该目录。停用或卸载可在插件管理中完成。

### 第一次使用

打开一段已有多轮消息的对话，在右侧小地图上试试以下操作。

| 操作 | 效果 |
| --- | --- |
| 悬停节点 | 预览讨论内容 |
| 单击节点或预览中的问题 | 跳到讨论起点或对应问题 |
| 拖动灰色视口条，或在小地图上滚动滚轮 | 同步滚动 DSH 对话 |
| 双击节点或点击展开按钮 | 打开详情侧栏 |
| 单击侧栏节点 | 定位原文，保持侧栏打开 |

侧栏默认按**时间**展示。可用下拉菜单切换到**话题**、**目标**或**关系**，再选择时间顺序或语义归组。地图只覆盖已加载的消息。找不到早期讨论时，先载入更早的消息。

当前为 Alpha 版。节点合并、目标分类和关联线可能不准确，请以原文为准。

### 数据与费用

基础功能在本地处理已加载的用户消息和助手回复，无需另填 API Key。插件按会话 ID 在本机保存视图与排列偏好。

打开「AI 增强」会向 DSH 查询可用模型。没有可用模型时，请先在自己的 DSH 登录或配置服务商。可预览待发送内容，点击「确认发送并分析」后，插件通过 DSH 将所选批次的用户文本片段和编号发送给选定模型。每批最多 24 段，每段最多 600 个 UTF-16 代码单元。服务商可能收费并按其政策处理数据。若预览含敏感信息，请勿发送。插件只在当前会话页面保留增强结果。

### 反馈

请在 [Issues](https://github.com/Elsahey/Thoughtflow/issues) 附上 DSH 版本、视图、复现步骤、预期和实际结果。请用虚构对话举例，不要公开真实会话、凭据或未打码的截图和日志。

## English

ThoughtFlow adds a clickable conversation map to the right side of DeepSeek Harness (DSH). If a side question came up during a long planning session, use the map to find that discussion and jump back to the original message.

### 0.6.0-alpha.1 update · Panorama and DSH compatibility

- Fixed missing maps on newer DSH versions while retaining support for the older conversation format.
- In **话题 → 全景** (Topics → Panorama), dark nodes show the starting turn number and outlined nodes mark branches. Hover to bring related discussions into focus. Zoom out to prioritize topic names.
- Search the current map in Topics or Goals. Select a node to read the original exchange on the left, or below the map on narrow screens. Expand long replies to read the remaining text.

### 0.5.0-alpha.1 update · Excerpts and cluster maps

- Select text within a question or reply. Choose **划线** (Highlight) to save it immediately, or **写想法** (Add a note) and save. Repeated and overlapping selections are independent.
- Open **摘录** (Excerpts) using the bookmark beside the minimap. Review excerpts in conversation order, edit notes, remove one entry or undo the last removal. **回到原文** jumps to a loaded passage.
- Excerpts and notes are stored in plain text per conversation in this client's localStorage. They are not automatically sent to a model. Take care on shared devices. Clearing site data can erase your excerpts.
- Topic and Goal panoramas now show monochrome clusters. Topics describe the discussion. Goals are inferred and may need verification.

### 0.4.0-alpha.1 update · Timeline panorama

Open the map and select **时间 → 全景** (Time → Panorama). Questions appear on the left and AI replies on the right. Solid lines show order and which replies belong to a question. Dashed lines suggest connections across groups.

- **Compare turns.** Expand a question card to open its replies. Hover over a turn to highlight the matching pair. Click a question row to jump to the original message or a reply row to read its full text.
- **Organize groups.** Drag one question card onto another, even across nonconsecutive turns. Their reply summaries merge too. Drag an individual question to empty space to split it out. You can also merge reply cards within a group or select **分开摘要** to separate them. Undo and redo are available.
- **Navigate.** Drag empty space to pan and use Ctrl + wheel to zoom. Choose **适应画布** to fit the map or **侧栏** to return. The minimap now has a separate viewport handle.

The timeline groups turns and extracts text locally without automatically calling a model. Manual edits stay in memory for the current session page and may reset on reload, session changes, or loading older messages. The original conversation stays intact.

### Install

In the DSH plugin manager, choose **Add plugin → Install a third-party plugin**. Paste the address below, check that the package is `dsh-thoughtflow`, then install and enable it. Reload DSH if prompted.

```text
https://github.com/Elsahey/Thoughtflow.git
```

If your DSH assistant has installation permissions, you can also send it this request.

> Please install and enable the DSH plugin dsh-thoughtflow from https://github.com/Elsahey/Thoughtflow.git. Check the source first and ask me to confirm any permission or security prompts.

If Git installation fails, choose **Code → Download ZIP** on GitHub. Extract the archive and enter the absolute path of the folder containing `package.json` in the plugin manager. Keep that folder in place for local installs. Use the plugin manager to disable or uninstall ThoughtFlow.

### First steps

Open a conversation with several turns. Try these actions on the map.

| Action | Result |
| --- | --- |
| Hover over a node | Preview a discussion |
| Click a node or a question in the preview | Jump to the discussion start or that question |
| Drag the gray viewport handle or use the wheel over the map | Scroll the DSH conversation |
| Double-click a node or click the expand button | Open the detail sidebar |
| Click a sidebar node | Jump to the message and keep the sidebar open |

The interface currently uses Chinese labels. The sidebar starts in **Time (时间)**. Choose **Topic (话题)**, **Goal (目标)** or **Relationship (关系)** in the dropdown, then switch between chronological order and semantic grouping. Only loaded messages appear on the map. Load earlier messages to include older discussions.

This is an alpha build. Grouping, inferred goals and links can be inaccurate. Check the original messages when in doubt.

### Data and costs

Basic mapping processes loaded user messages and assistant replies locally. No separate API key is required. The plugin stores view and ordering preferences locally by session ID.

Opening **AI 增强** asks DSH for available models. If none appear, sign in or configure a provider in your own DSH settings. Preview the batch before clicking **确认发送并分析**. Once confirmed, DSH sends the selected user text fragments and their numeric IDs to the chosen model. A batch contains up to 24 fragments of up to 600 UTF-16 code units each. Provider fees and data policies may apply. Skip sending if the preview includes sensitive information. The plugin keeps enhanced results only on the current session page.

### Feedback

Open an [issue](https://github.com/Elsahey/Thoughtflow/issues) with your DSH version, selected view, steps to reproduce, expected result and actual result. Use a fictional example. Keep real conversations, credentials, and unredacted screenshots or logs out of public reports.
