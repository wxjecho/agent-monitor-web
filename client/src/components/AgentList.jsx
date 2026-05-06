import AgentCard from "./AgentCard";

export default function AgentList({ agents, selectedAgentId, onSelectAgent, now }) {
  return (
    <section className="panel rounded-3xl p-4 shadow-panel">
      <div className="flex items-center justify-between border-b border-slate-800/70 px-2 pb-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Agents</h2>
          <p className="text-sm text-slate-400">Realtime sessions, status, recent logs, and active work.</p>
        </div>
        <div className="rounded-full border border-slate-800 bg-slate-950/70 px-3 py-1.5 font-mono text-xs text-slate-400">
          {agents.length} tracked
        </div>
      </div>

      <div className="mt-4 flex max-h-[70vh] flex-col gap-3 overflow-y-auto pr-1">
        {agents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 px-5 py-12 text-center text-sm text-slate-500">
            No agents yet. Start the server and send updates to <code>/api/agents/update</code>.
          </div>
        ) : (
          agents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              now={now}
              selected={agent.id === selectedAgentId}
              onClick={() => onSelectAgent(agent.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}
