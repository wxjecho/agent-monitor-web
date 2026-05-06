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

## 当前数据来源

默认情况下，Dashboard 不会自动识别你机器上正在运行的 Claude Code / Codex 会话。

- 启动 `npm run mock` 时，页面展示的是模拟数据
- 不启动 `mock` 时，只有真实调用 `/api/agents/update` 的 agent 才会显示
- `Total Agents / Running / Waiting / Error / Finished` 都来自后端内存中的 agent 列表统计

也就是说，这个 MVP 当前采用的是：

- agent 主动上报
- dashboard 被动展示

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

## 手动测试真实上报

如果你想先不接 hooks，直接验证真实上报链路，可以执行：

```bash
curl -X POST http://localhost:4000/api/agents/update \
  -H "Content-Type: application/json" \
  -d '{
    "id": "codex-real-001",
    "name": "Codex - Billing API",
    "session_id": "codex-session-001",
    "status": "running",
    "task": "reading billing service",
    "log": "正在分析 src/services/billing.js",
    "step": {
      "name": "scan codebase",
      "status": "running"
    }
  }'
```

执行后，浏览器中的 Dashboard 会立刻出现这个 agent。

## 接入真实 Claude Code / Codex

最简单的接入方式不是去扫描系统进程，而是在 agent 生命周期里主动上报状态。

推荐在这些时机调用 `POST /api/agents/update`：

- 会话启动时：上报 `running`
- 进入新任务时：更新 `task`
- 等待用户输入时：上报 `waiting_input`
- 暂时空闲时：上报 `idle`
- 完成任务时：上报 `finished`
- 出现错误时：上报 `error`

推荐字段约定：

- `id`: 当前 agent 的唯一标识，建议固定不变
- `name`: 页面展示名，例如 `Claude Code - HCI module`
- `session_id`: 对应 CLI 或会话 id
- `status`: `running | waiting_input | idle | finished | error`
- `task`: 当前任务描述
- `log`: 最近一条日志
- `step`: 当前步骤，例如 `scan codebase`

### 通用 Shell 上报示例

你可以先准备一个通用上报脚本，例如 `scripts/report-agent.sh`：

```bash
#!/usr/bin/env bash

AGENT_MONITOR_URL="${AGENT_MONITOR_URL:-http://localhost:4000/api/agents/update}"

ID="$1"
NAME="$2"
STATUS="$3"
TASK="$4"
LOG="$5"
STEP_NAME="$6"
STEP_STATUS="$7"
SESSION_ID="${8:-$1}"

curl -s -X POST "$AGENT_MONITOR_URL" \
  -H "Content-Type: application/json" \
  -d "{
    \"id\": \"$ID\",
    \"name\": \"$NAME\",
    \"session_id\": \"$SESSION_ID\",
    \"status\": \"$STATUS\",
    \"task\": \"$TASK\",
    \"log\": \"$LOG\",
    \"step\": {
      \"name\": \"$STEP_NAME\",
      \"status\": \"$STEP_STATUS\"
    }
  }"
```

调用示例：

```bash
bash scripts/report-agent.sh \
  "claude-hci-001" \
  "Claude Code - HCI module" \
  "running" \
  "reviewing interaction flow" \
  "正在分析 components/HciPanel.jsx" \
  "scan codebase" \
  "running" \
  "claude-session-001"
```

### Claude Code hooks 接入思路

如果你在使用 Claude Code hooks，可以在 hooks 触发时调用上面的上报脚本。

推荐映射关系：

- `session start` -> 上报 `running`
- `prompt submitted` -> 更新 `task`
- `waiting for user` -> 上报 `waiting_input`
- `task complete` -> 上报 `finished`
- `hook error` / `tool error` -> 上报 `error`

伪代码示例：

```bash
bash scripts/report-agent.sh \
  "claude-${SESSION_ID}" \
  "Claude Code - ${WORKSPACE_NAME}" \
  "running" \
  "${CURRENT_TASK}" \
  "${HOOK_MESSAGE}" \
  "${STEP_NAME}" \
  "running" \
  "${SESSION_ID}"
```

接入要点：

- `id` 最好基于 Claude 会话 id，确保同一个会话持续更新同一张卡片
- `task` 用当前正在做的事情
- `log` 用 hook 返回的最近事件描述
- 当 Claude 等你输入时，记得切到 `waiting_input`

### Codex CLI 接入思路

Codex CLI 也可以用同一套上报接口，不需要改后端。

推荐做法：

- 在启动 Codex 会话时生成一个固定 `SESSION_ID`
- 在每次进入新任务、输出关键日志、等待输入、完成任务时调用上报脚本
- 如果后面要做 token 使用统计，可以额外扩展后端字段

调用示例：

```bash
bash scripts/report-agent.sh \
  "codex-billing-001" \
  "Codex - Billing API" \
  "running" \
  "debugging webhook retries" \
  "正在分析 payment adapter" \
  "trace issue" \
  "running" \
  "codex-session-001"
```

## 接入建议

为了避免页面上 agent 越积越多，真实接入时建议这样做：

- 每个会话固定一个 `id`
- 同一个会话不要每次随机生成新 `id`
- 一个任务结束后可以上报 `finished`，而不是创建新 agent
- 如果以后要做自动清理，可以给长时间未更新的 agent 增加过期策略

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
