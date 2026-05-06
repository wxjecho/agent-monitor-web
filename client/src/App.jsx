import { useEffect, useMemo, useState } from "react";
import AgentList from "./components/AgentList";
import AgentDetail from "./components/AgentDetail";
import SummaryBar from "./components/SummaryBar";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";
const WS_BASE = import.meta.env.VITE_WS_BASE || "ws://localhost:4000";

function formatSnapshot(snapshot) {
  return {
    agents: snapshot?.agents || [],
    summary: snapshot?.summary || {
      total: 0,
      running: 0,
      waiting_input: 0,
      idle: 0,
      finished: 0,
      error: 0,
    },
    emittedAt: snapshot?.emitted_at || null,
  };
}

export default function App() {
  const [agents, setAgents] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    running: 0,
    waiting_input: 0,
    idle: 0,
    finished: 0,
    error: 0,
  });
  const [selectedAgentId, setSelectedAgentId] = useState(null);
  const [connectionState, setConnectionState] = useState("connecting");
  const [clock, setClock] = useState(Date.now());

  useEffect(() => {
    let disposed = false;

    async function loadSnapshot() {
      const response = await fetch(`${API_BASE}/api/agents`);
      const snapshot = formatSnapshot(await response.json());

      if (!disposed) {
        setAgents(snapshot.agents);
        setSummary(snapshot.summary);
        setSelectedAgentId((current) => current || snapshot.agents[0]?.id || null);
      }
    }

    loadSnapshot().catch((error) => {
      console.error("Failed to load initial agents snapshot", error);
    });

    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    const socket = new WebSocket(WS_BASE);

    socket.addEventListener("open", () => {
      setConnectionState("live");
    });

    socket.addEventListener("close", () => {
      setConnectionState("offline");
    });

    socket.addEventListener("error", () => {
      setConnectionState("error");
    });

    socket.addEventListener("message", (event) => {
      try {
        const snapshot = formatSnapshot(JSON.parse(event.data));
        setAgents(snapshot.agents);
        setSummary(snapshot.summary);
        setSelectedAgentId((current) => {
          if (current && snapshot.agents.some((agent) => agent.id === current)) {
            return current;
          }

          return snapshot.agents[0]?.id || null;
        });
      } catch (error) {
        console.error("Failed to parse WebSocket payload", error);
      }
    });

    return () => {
      socket.close();
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedAgent = useMemo(() => {
    return agents.find((agent) => agent.id === selectedAgentId) || null;
  }, [agents, selectedAgentId]);

  return (
    <main className="grid-pattern min-h-screen px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="panel panel-strong shadow-panel rounded-3xl px-6 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.35em] text-cyan-400">
                Multi AI Agent Session Monitor
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Local Dashboard MVP</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Watch Claude Code, Codex, and other coding agents in one browser tab with realtime state updates.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-full border border-slate-800/80 bg-slate-950/70 px-4 py-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  connectionState === "live"
                    ? "bg-emerald-400"
                    : connectionState === "connecting"
                      ? "bg-amber-400"
                      : "bg-rose-400"
                }`}
              />
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-slate-300">{connectionState}</span>
            </div>
          </div>
        </header>

        <SummaryBar summary={summary} />

        <section className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
          <AgentList
            agents={agents}
            selectedAgentId={selectedAgentId}
            onSelectAgent={setSelectedAgentId}
            now={clock}
          />
          <AgentDetail agent={selectedAgent} now={clock} />
        </section>
      </div>
    </main>
  );
}
