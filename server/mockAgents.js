const BASE_URL = process.env.AGENT_MONITOR_API || "http://localhost:4000/api/agents/update";

const agentProfiles = [
  {
    id: "agent-001",
    name: "Claude Code - HCI module",
    session_id: "cc-hci-001",
    tasks: [
      "analyzing logs",
      "reviewing component state flow",
      "patching keyboard navigation",
      "writing regression tests",
    ],
    steps: ["scan codebase", "trace issue", "write patch", "run tests"],
  },
  {
    id: "agent-002",
    name: "Codex - Billing API",
    session_id: "cx-billing-002",
    tasks: [
      "debugging webhook retries",
      "reading payment adapter",
      "stabilizing idempotency logic",
      "cleaning mock fixtures",
    ],
    steps: ["inspect endpoint", "reproduce bug", "update service", "verify fixes"],
  },
  {
    id: "agent-003",
    name: "Claude Code - Design system",
    session_id: "cc-ds-003",
    tasks: [
      "refactoring tokens",
      "generating button variants",
      "reviewing storybook output",
      "polishing dark theme",
    ],
    steps: ["load theme files", "update tokens", "review snapshots", "document changes"],
  },
  {
    id: "agent-004",
    name: "Codex - Docs pipeline",
    session_id: "cx-docs-004",
    tasks: [
      "updating markdown parser",
      "repairing build warnings",
      "rewriting docs nav",
      "checking release notes",
    ],
    steps: ["scan docs", "update parser", "build preview", "publish summary"],
  },
];

const statusPool = ["running", "waiting_input", "idle", "finished", "error"];
const statusWeights = [
  "running",
  "running",
  "running",
  "waiting_input",
  "idle",
  "finished",
  "error",
];

const logTemplates = {
  running: [
    "正在扫描最近改动并整理上下文",
    "正在分析依赖关系与调用链",
    "发现可疑逻辑，继续向下追踪",
    "已进入编码阶段，正在更新实现",
  ],
  waiting_input: [
    "等待用户确认方案细节",
    "需要补充环境变量后继续",
    "等待测试账号或样例数据",
  ],
  idle: [
    "当前任务已暂停，等待下一步调度",
    "暂无新事件，保持空闲状态",
    "上一个步骤已完成，等待下一项任务",
  ],
  finished: [
    "任务已完成，正在整理结果输出",
    "全部步骤结束，等待新的分配",
    "修复已完成，准备提交总结",
  ],
  error: [
    "执行测试时出现异常，需要人工检查",
    "依赖安装失败，任务暂时中断",
    "访问外部服务超时，等待重试",
  ],
};

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

async function sendRandomUpdate() {
  const agent = pick(agentProfiles);
  const status = pick(statusWeights);
  const task = pick(agent.tasks);
  const stepName = pick(agent.steps);
  const stepStatus =
    status === "finished" ? "completed" : status === "error" ? "error" : status === "waiting_input" ? "blocked" : "running";

  const payload = {
    id: agent.id,
    name: agent.name,
    session_id: agent.session_id,
    status,
    task,
    log: pick(logTemplates[status]),
    step: {
      name: stepName,
      status: stepStatus,
    },
  };

  try {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const delay = 1000 + Math.floor(Math.random() * 2000);
    console.log(`[mock] updated ${payload.id} -> ${status} (${task}), next tick in ${delay}ms`);
    setTimeout(sendRandomUpdate, delay);
  } catch (error) {
    console.error(`[mock] failed to update agent: ${error.message}`);
    setTimeout(sendRandomUpdate, 3000);
  }
}

console.log(`[mock] sending updates to ${BASE_URL}`);
sendRandomUpdate();
