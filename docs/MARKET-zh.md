# dsh-dida — 滴答清单任务桥

在 DeepSeek Harness 会话头部直接管理滴答清单（TickTick / Dida365）待办：清单筛选、快速新增、勾选完成、修改截止日期与拖拽排序，同时向模型提供 11 个 `ticktick_*` 工具。

## 核心亮点

- **会话头部任务面板**：打开即可查看未完成/已完成待办、全文搜索、带日期快加与拖拽排序，未配置令牌时支持在面板内一步粘贴保存。
- **11 个只读与写入工具**：覆盖连接状态、清单列表、任务查询、已完成查询、搜索、单个/批量创建、完成、删除、改期与排序。
- **热重读与防误改**：每次请求动态读取令牌、遇 401 自动重置连接；`protectedTaskIds` 可在发网前拦下对关键任务的任何变更。

## 30 秒上手

1. 安装：`dsh plugin --profile web add dsh-dida`，然后重启 `dsh web`。
2. 在滴答网页版生成 `dp_` API 令牌，并在 **Plugins → TickTick → Configure** 的 `token` 字段、环境变量 `DIDA365_TOKEN` 或 `$DSH_HOME/.ticktick-token` 中配置。
3. 点击会话头部 `ticktick` 按钮或调用 `ticktick_lists` 验证连接。

## 安全边界与权限

- 声明权限：`browser:local-storage`、`settings:read`、`settings:write`，外部网络仅连接官方滴答 MCP 端点 `mcp.dida365.com`。
- 令牌仅保存在本地设置或令牌文件，字段标记 `role('secret')` 由宿主遮罩，不建本地任务数据库。
- 国际版 TickTick MCP 端点尚未实测；卸载前可在配置卡一键清除保存的凭据。
