import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ message: "Reports are stored in browser localStorage in the Vercel MVP. Add Vercel KV for shared persistent history." });
}
