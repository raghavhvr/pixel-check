import { NextRequest, NextResponse } from "next/server";
import { scanPixel } from "@/lib/scanner/engine";

export const runtime = "nodejs";
export const maxDuration = 10;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const pixel = String(body.pixel || "");
    const inputName = String(body.inputName || "Untitled scan");
    if (!pixel.trim()) return NextResponse.json({ error: "Pixel/script input is required" }, { status: 400 });
    if (pixel.length > 150000) return NextResponse.json({ error: "Input too large for MVP scanner" }, { status: 413 });
    const report = await scanPixel(pixel, inputName);
    return NextResponse.json(report);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Scan failed" }, { status: 500 });
  }
}
