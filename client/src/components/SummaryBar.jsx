const summaryCards = [
  { key: "total", label: "Total Agents", valueClassName: "text-white" },
  { key: "running", label: "Running", valueClassName: "text-emerald-400" },
  { key: "waiting_input", label: "Waiting", valueClassName: "text-amber-400" },
  { key: "error", label: "Error", valueClassName: "text-rose-400" },
  { key: "finished", label: "Finished", valueClassName: "text-slate-300" },
];

export default function SummaryBar({ summary }) {
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {summaryCards.map((card) => (
        <article key={card.key} className="panel rounded-2xl px-5 py-4 shadow-panel">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-slate-500">{card.label}</p>
          <p className={`mt-3 text-3xl font-semibold ${card.valueClassName}`}>{summary[card.key] ?? 0}</p>
        </article>
      ))}
    </section>
  );
}
