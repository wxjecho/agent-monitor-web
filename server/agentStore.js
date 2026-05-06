const { EventEmitter } = require("events");

const VALID_STATUSES = new Set([
  "running",
  "waiting_input",
  "idle",
  "finished",
  "error",
]);

class AgentStore extends EventEmitter {
  constructor() {
    super();
    this.agents = new Map();
  }

  list() {
    return Array.from(this.agents.values()).sort((left, right) => {
      return new Date(right.last_update).getTime() - new Date(left.last_update).getTime();
    });
  }

  summary() {
    const summary = {
      total: 0,
      running: 0,
      waiting_input: 0,
      idle: 0,
      finished: 0,
      error: 0,
    };

    for (const agent of this.agents.values()) {
      summary.total += 1;
      if (summary[agent.status] !== undefined) {
        summary[agent.status] += 1;
      }
    }

    return summary;
  }

  snapshot() {
    return {
      type: "snapshot",
      summary: this.summary(),
      agents: this.list(),
      emitted_at: new Date().toISOString(),
    };
  }

  upsert(payload) {
    const now = new Date().toISOString();
    const id = payload?.id || `agent-${Date.now()}`;

    const existing = this.agents.get(id);
    const status = VALID_STATUSES.has(payload?.status) ? payload.status : existing?.status || "idle";
    const logs = existing?.logs ? [...existing.logs] : [];
    const steps = existing?.steps ? [...existing.steps] : [];

    if (payload?.log) {
      logs.push({
        id: `${id}-${Date.now()}`,
        message: payload.log,
        created_at: now,
      });
    }

    while (logs.length > 100) {
      logs.shift();
    }

    if (payload?.step?.name) {
      const stepIndex = steps.findIndex((step) => step.name === payload.step.name);
      const nextStep = {
        name: payload.step.name,
        status: payload.step.status || "pending",
        updated_at: now,
      };

      if (stepIndex >= 0) {
        steps[stepIndex] = { ...steps[stepIndex], ...nextStep };
      } else {
        steps.push(nextStep);
      }
    }

    const agent = {
      id,
      name: payload?.name || existing?.name || id,
      session_id: payload?.session_id || existing?.session_id || id,
      status,
      task: payload?.task || existing?.task || "No active task",
      logs,
      steps,
      started_at: existing?.started_at || now,
      last_update: now,
    };

    this.agents.set(id, agent);
    this.emit("change", this.snapshot());

    return agent;
  }
}

module.exports = {
  AgentStore,
  VALID_STATUSES,
};
