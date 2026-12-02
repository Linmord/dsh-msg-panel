# dsh-msg-panel

DSH 消息面板插件。左栏入口 + 主区面板，汇总 X / YouTube / GitHub / B站 / 健康 / 饮食等消息。

B站两栏（推荐 / 消息）由 `bilicli.mjs` 提供：推荐流匿名可用；消息（私信+回复+赞）需要登录态，凭据在 `~/.dsh/state/bili-auth.json`，可用 `bilicli login` 扫码，或从 PiliPlus 客户端导出的账号 JSON 导入。

## 结构

| 文件 | 作用 |
| --- | --- |
| lib/index.js | 宿主半：串行 spawn feedcli，暴露 /msg-panel-api 路由（/data、/refresh、/page、/relogin） |
| lib/client.js | 客户端半：注册三个槽（conversation.view 会话 Tab、main 主区面板、sidebar.panellist 左栏图标） |
| lib/page.html | 独立页面 /msg-panel-api/page，纯 HTML 面板 |
| cordis.patch.yml | 插件注入补丁（dsh-msg-panel 节点） |

## 依赖

宿主会先 spawn 本机的 feedcli.mjs 抓取并写 feed-panel.json，插件只负责排队调度与把快照/运行状态转成 JSON。

## 配置（环境变量，均有默认值）

| 变量 | 默认值 |
| --- | --- |
| DSH_MSG_PANEL_PANEL | ~/.dsh/state/feed-panel.json |
| DSH_MSG_PANEL_FEEDCLI | 本机 x-account 的 feedcli.mjs 路径 |
| DSH_MSG_PANEL_NODE | process.execPath |
| DSH_MSG_PANEL_ROUTE | /msg-panel-api |
| DSH_MSG_PANEL_RELOGIN | 本机 relogin.ps1 路径 |
| DSH_MSG_PANEL_RELOGIN_LOG | ~/.dsh/state/relogin.log |
| DSH_MSG_PANEL_PSEXE | Windows PowerShell 路径 |

## 安全

/msg-panel-api 所有路由都校验来源：仅接受 localhost / 127.0.0.1 / ::1 的同源请求，跨站 Origin 一律拒绝。

## 许可

MIT
