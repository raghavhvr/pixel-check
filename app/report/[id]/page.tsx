"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ScanReport } from "@/lib/types";
import { ReportView } from "@/components/ReportView";

export default function ReportPage() {
  const params = useParams<{ id: string }>();
  const [report, setReport] = useState<ScanReport | null>(null);
  useEffect(() => {
    const history: ScanReport[] = JSON.parse(localStorage.getItem("pixelguard-history") || "[]");
    setReport(history.find(r => r.id === params.id) || null);
  }, [params.id]);
  if (!report) return <div className="rounded-3xl border border-line bg-panel/70 p-6 text-slate-300">Report not found in this browser. In production, connect Vercel KV or a database for shared persistent reports.</div>;
  return <ReportView report={report} />;
}
