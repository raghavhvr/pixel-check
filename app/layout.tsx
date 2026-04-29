import type { Metadata } from "next";
import "./globals.css";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "PixelGuard Agent",
  description: "Pre-implementation governance scanner for Floodlight and marketing pixels"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#12345d_0%,#07111f_38%,#050912_100%)]">
          <header className="border-b border-line/70 bg-ink/70 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
              <Link href="/scan" className="flex items-center gap-3">
                <div className="rounded-2xl bg-accent/15 p-2 text-accent"><ShieldCheck size={24} /></div>
                <div>
                  <div className="text-lg font-bold">PixelGuard Agent</div>
                  <div className="text-xs text-slate-400">Floodlight & pixel pre-flight scanner</div>
                </div>
              </Link>
              <nav className="flex gap-4 text-sm text-slate-300">
                <Link href="/scan" className="hover:text-white">Scan</Link>
                <Link href="/history" className="hover:text-white">History</Link>
                <Link href="/rules" className="hover:text-white">Rules</Link>
                <Link href="/settings" className="hover:text-white">Settings</Link>
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
