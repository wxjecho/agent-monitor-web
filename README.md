# Multi AI Agent Monitor Web Dashboard

一个本地运行的多 AI Agent 会话监控面板 MVP，支持：

- Web Dashboard 实时查看多个 agent 状态
- HTTP API 上报 agent 状态
- WebSocket 实时推送状态变化
- Agent 详情面板查看日志与步骤
- `npm run mock` 模拟多个 agent 持续更新

## 技术栈

- Backend: Node.js, Express, ws
- Frontend: React, Vite, Tailwind CSS

## 项目结构

```text
agent-monitor-web/
  package.json
  README.md
  server/
    index.js
    agentStore.js
    mockAgents.js
  client/
    package.json
    index.html
    vite.config.js
    tailwind.config.js
    postcss.config.js
    src/
      main.jsx
      App.jsx
      index.css
      components/
        SummaryBar.jsx
        AgentList.jsx
        AgentCard.jsx
        AgentDetail.jsx
```

## 运行方式

在项目根目录执行：

```bash
npm install
npm run dev
```

启动后：

- Dashboard: `http://localhost:3000`
- Backend API / WebSocket: `http://localhost:4000`

另开一个终端执行模拟脚本：

```bash
npm run mock
```

## 开发脚本

- `npm run dev` 同时启动后端和前端开发服务
- `npm run dev:server` 启动 Express + WebSocket 服务
- `npm run dev:client` 启动 Vite 前端
- `npm run mock` 随机模拟多个 agent 状态变化

## API

### `POST /api/agents/update`

请求示例：

```json
{
  "id": "agent-001",
  "name": "Claude Code - HCI module",
  "status": "running",
  "task": "analyzing logs",
  "log": "正在分析 src/control-plane 目录",
  "step": {
    "name": "scan codebase",
    "status": "running"
  }
}
```

行为说明：

- agent 不存在时自动创建
- `started_at` 仅首次创建时写入
- `last_update` 每次更新自动刷新
- `logs` 最多保留最近 100 条
- `step` 会按名称更新或新增到步骤列表

### `GET /api/agents`

获取当前所有 agent 快照。

## 当前 MVP 能力

- 深色监控面板，顶部展示总览指标
- 状态颜色区分：`running` / `waiting_input` / `idle` / `finished` / `error`
- 点击 agent 卡片查看详情、完整日志、步骤和运行时长
- WebSocket 自动同步列表，不用刷新页面

## 后续扩展建议

- 接入 Claude Code hooks，把任务切换直接上报到 `/api/agents/update`
- 接入 Codex CLI 会话解析和 token 使用统计
- 增加消息通知、声音提醒、桌面悬浮窗封装
- 持久化存储到 SQLite / Redis，支持历史回放
