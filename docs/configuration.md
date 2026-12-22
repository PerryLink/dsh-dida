# dsh-dida 完整配置参考

所有可调项均为 Schemastery `Config` 字段，可在 profile patch 或插件页的 TickTick 配置卡中设置（`token`、`tokenFile`、`mcpUrl`、`protectedTaskIds` 修改即时生效，无需重启）。

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `token` | `''` | 配置卡 secret 字段里的 Bearer 令牌；优先级最高 |
| `tokenFile` | `''` | 存放令牌的文本文件路径；留空默认 `$DSH_HOME/.ticktick-token` |
| `mcpUrl` | `https://mcp.dida365.com` | 滴答官方 MCP 端点（国际版端点未实测） |
| `toolCallTimeoutMs` | `30000` | 单次 `tools/call` 超时上限（毫秒，范围 1000–300000） |
| `protectedTaskIds` | `[]` | 受保护任务 ID 列表；变更操作在发网前直接拒绝 |
| `tools.projects` | `''` | 清单列表工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.tasks` | `''` | 未完成任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.create` | `''` | 创建任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.complete` | `''` | 完成任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.remove` | `''` | 删除任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.update` | `''` | 更新任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.move` | `''` | 移动任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.completed` | `''` | 已完成任务查询工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.search` | `''` | 任务搜索工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.getTask` | `''` | 按 ID 查询任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
| `tools.batchAdd` | `''` | 批量创建任务工具原始 MCP 名称钉住；`''` 按模式自动发现 |
