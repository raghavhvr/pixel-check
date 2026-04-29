import { ScanReport } from "@/lib/types";

export function ScoreBadge({ report }: { report: Pick<ScanReport, "score" | "classification"> }) {
  const color = report.classification === "Approved" ? "bg-good/15 text-good border-good/30" : report.classification === "Needs Review" ? "bg-warn/15 text-warn border-warn/30" : "bg-bad/15 text-bad border-bad/30";
  return <div className={`inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold ${color}`}>{report.classification} · {report.score}/100</div>;
}
