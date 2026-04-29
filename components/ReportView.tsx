import { ScanReport } from "@/lib/types";
import { ScoreBadge } from "./ScoreBadge";

export function ReportView({ report }: { report: ScanReport }) {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-line bg-panel/80 p-6 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-widest text-accent">Scan report</p>
            <h1 className="mt-2 text-3xl font-bold">{report.inputName}</h1>
            <p className="mt-2 max-w-3xl text-slate-300">{report.summary}</p>
          </div>
          <ScoreBadge report={report} />
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <Metric label="Detected type" value={report.kind} />
          <Metric label="Domains" value={String(report.domains.length)} />
          <Metric label="Piggybacks" value={String(report.piggybacks.length)} />
          <Metric label="Findings" value={String(report.findings.length)} />
        </div>
      </section>

      {report.floodlight.detected && (
        <section className="rounded-3xl border border-line bg-panel/70 p-6">
          <h2 className="text-xl font-bold">Floodlight details</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <Metric label="src" value={report.floodlight.src || "Not found"} />
            <Metric label="type" value={report.floodlight.type || "Not found"} />
            <Metric label="cat" value={report.floodlight.cat || "Not found"} />
            <Metric label="ord" value={report.floodlight.ord || "Not found"} />
          </div>
          <pre className="mt-4 overflow-auto rounded-2xl bg-ink p-4 text-xs text-slate-300">{JSON.stringify(report.floodlight.uVariables, null, 2)}</pre>
        </section>
      )}

      <section className="rounded-3xl border border-line bg-panel/70 p-6">
        <h2 className="text-xl font-bold">Piggybacked / non-primary calls</h2>
        {report.piggybacks.length ? <DomainTable domains={report.piggybacks} /> : <p className="mt-3 text-slate-400">No piggybacked/non-Google calls detected in the pasted code.</p>}
      </section>

      <section className="rounded-3xl border border-line bg-panel/70 p-6">
        <h2 className="text-xl font-bold">All detected domains</h2>
        {report.domains.length ? <DomainTable domains={report.domains} /> : <p className="mt-3 text-slate-400">No URLs detected.</p>}
      </section>

      <section className="rounded-3xl border border-line bg-panel/70 p-6">
        <h2 className="text-xl font-bold">Findings</h2>
        <div className="mt-4 space-y-3">
          {report.findings.length ? report.findings.map(f => (
            <div key={f.id} className="rounded-2xl border border-line bg-ink/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold">{f.title}</h3>
                <span className="rounded-full bg-panel2 px-3 py-1 text-xs uppercase text-slate-300">{f.severity} · +{f.scoreImpact}</span>
              </div>
              <p className="mt-2 text-sm text-slate-300"><b>Evidence:</b> {f.evidence}</p>
              <p className="mt-1 text-sm text-slate-400"><b>Recommendation:</b> {f.recommendation}</p>
            </div>
          )) : <p className="text-slate-400">No rule findings triggered.</p>}
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-panel/70 p-6">
        <h2 className="text-xl font-bold">Implementation notes</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-300">
          {report.implementationNotes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl border border-line bg-ink/60 p-4"><div className="text-xs uppercase tracking-wider text-slate-500">{label}</div><div className="mt-1 break-words text-lg font-semibold">{value}</div></div>;
}

function DomainTable({ domains }: { domains: ScanReport["domains"] }) {
  return (
    <div className="mt-4 overflow-auto rounded-2xl border border-line">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-ink text-slate-400"><tr><th className="p-3">Domain</th><th className="p-3">Source</th><th className="p-3">Risk</th><th className="p-3">Notes</th><th className="p-3">URL</th></tr></thead>
        <tbody>
          {domains.map((d, i) => <tr key={`${d.url}-${i}`} className="border-t border-line"><td className="p-3 font-semibold">{d.domain}</td><td className="p-3">{d.source}</td><td className="p-3">{d.risk}</td><td className="p-3 text-slate-400">{d.notes.join("; ")}</td><td className="max-w-md truncate p-3 text-slate-400">{d.url}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
