"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ScanReport } from "@/lib/types";
import { ScoreBadge } from "@/components/ScoreBadge";

export default function HistoryPage() {
  const [items, setItems] = useState<ScanReport[]>([]);
  useEffect(() => { setItems(JSON.parse(localStorage.getItem("pixelguard-history") || "[]")); }, []);
  return <div className="space-y-6"><h1 className="text-3xl font-bold">Scan history</h1>{items.length ? <div className="space-y-3">{items.map(r => <Link key={r.id} href={`/report/${r.id}`} className="block rounded-3xl border border-line bg-panel/70 p-5 hover:border-accent"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-semibold">{r.inputName}</h2><p className="mt-1 text-sm text-slate-400">{new Date(r.createdAt).toLocaleString()} · {r.kind} · {r.domains.length} domains · {r.piggybacks.length} piggybacks</p></div><ScoreBadge report={r}/></div></Link>)}</div> : <p className="rounded-3xl border border-line bg-panel/70 p-6 text-slate-400">No scans yet. Run a scan first.</p>}</div>;
}
