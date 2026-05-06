const statusStyles = {
  running: "bg-emerald-500/18 text-emerald-300 ring-emerald-500/30",
  waiting_input: "bg-amber-500/18 text-amber-300 ring-amber-500/30",
  idle: "bg-sky-500/18 text-sky-300 ring-sky-500/30",
  finished: "bg-slate-500/18 text-slate-300 ring-slate-500/30",
  error: "bg-rose-500/18 text-rose-300 ring-rose-500/30",
};

function formatRelativeTime(value, now) {
  if (!value) return "never";
  const diffSeconds = Math.max(0, Math.floor((now - new Date(value).getTime()) / 1000));
  if (diffSeconds < 60) return `${diffSeconds}s ago`;
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  return `${Math.floor(diffSeconds / 3600)}h ago`;
}

function formatDuration(startedAt, now) {
  if (!startedAt) return "--";
  const diffSeconds = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const hours = String(Math.floor(diffSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(diffSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export default function AgentCard({ agent, now, selected, onClick }) {
  const latestLog = agent.logs?.[agent.logs.length - 1]?.message || "No logs yet";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
        selected
          ? "border-cyan-500/60 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.18)]"
          : "border-slate-800/90 bg-slate-950/45 hover:border-slate-700 hover:bg-slate-900/65"
      }`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h3 className="truncate text-lg font-semibold text-white">{agent.name}</h3>
            <span className={`rounded-full px-2.5 py-1 font-mono text-[11px] uppercase ring-1 ${statusStyles[agent.status]}`}>
              {agent.status}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-500">session {agent.session_id}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm text-slate-400 lg:text-right">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Updated</p>
            <p>{formatRelativeTime(agent.last_update, now)}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Runtime</p>
            <p>{formatDuration(agent.started_at, now)}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-500">Current Task</p>
          <p className="mt-1 text-sm text-slate-200">{agent.task}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-500">Recent Log</p>
          <p className="mt-1 truncate text-sm text-slate-300">{latestLog}</p>
        </div>
      </div>
    </button>
  );
}
