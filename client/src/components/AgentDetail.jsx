const stepStyles = {
  running: "border-cyan-500/40 bg-cyan-500/10 text-cyan-200",
  completed: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
  blocked: "border-amber-500/40 bg-amber-500/10 text-amber-200",
  error: "border-rose-500/40 bg-rose-500/10 text-rose-200",
  pending: "border-slate-700 bg-slate-900/60 text-slate-300",
};

function formatTimestamp(value) {
  if (!value) return "--";
  return new Date(value).toLocaleString();
}

function formatDuration(startedAt, now) {
  if (!startedAt) return "--";
  const diffSeconds = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const hours = String(Math.floor(diffSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(diffSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export default function AgentDetail({ agent, now }) {
  if (!agent) {
    return (
      <aside className="panel rounded-3xl p-5 shadow-panel">
        <div className="flex h-full min-h-[480px] items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/35 px-6 text-center text-sm text-slate-500">
          Pick an agent card to inspect logs, steps, timestamps, and runtime.
        </div>
      </aside>
    );
  }

  return (
    <aside className="panel rounded-3xl p-5 shadow-panel">
      <div className="border-b border-slate-800/70 pb-4">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-cyan-400">Agent Details</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">{agent.name}</h2>
        <p className="mt-2 text-sm text-slate-400">{agent.task}</p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-800 bg-slate-950/50 px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Session ID</p>
          <p className="mt-2 text-sm text-slate-200">{agent.session_id}</p>
        </article>
        <article className="rounded-2xl border border-slate-800 bg-slate-950/50 px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Runtime</p>
          <p className="mt-2 text-sm text-slate-200">{formatDuration(agent.started_at, now)}</p>
        </article>
        <article className="rounded-2xl border border-slate-800 bg-slate-950/50 px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Started At</p>
          <p className="mt-2 text-sm text-slate-200">{formatTimestamp(agent.started_at)}</p>
        </article>
        <article className="rounded-2xl border border-slate-800 bg-slate-950/50 px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">Last Update</p>
          <p className="mt-2 text-sm text-slate-200">{formatTimestamp(agent.last_update)}</p>
        </article>
      </div>

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Steps</h3>
          <span className="font-mono text-xs text-slate-500">{agent.steps?.length || 0} tracked</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(agent.steps?.length ? agent.steps : [{ name: "No steps reported yet", status: "pending" }]).map((step) => (
            <div
              key={step.name}
              className={`rounded-full border px-3 py-1.5 text-sm ${stepStyles[step.status] || stepStyles.pending}`}
            >
              <span className="font-medium">{step.name}</span>
              <span className="ml-2 font-mono text-xs uppercase opacity-80">{step.status}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Recent Logs</h3>
          <span className="font-mono text-xs text-slate-500">{agent.logs?.length || 0} entries</span>
        </div>
        <div className="max-h-[420px] space-y-2 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950/50 p-3">
          {(agent.logs?.length ? [...agent.logs].reverse() : []).map((entry) => (
            <div key={entry.id} className="rounded-xl border border-slate-800/70 bg-slate-900/50 px-3 py-2">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-xs text-slate-500">{formatTimestamp(entry.created_at)}</p>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-200">{entry.message}</p>
            </div>
          ))}
          {!agent.logs?.length && (
            <p className="px-2 py-10 text-center text-sm text-slate-500">No logs have been reported for this agent yet.</p>
          )}
        </div>
      </section>
    </aside>
  );
}
