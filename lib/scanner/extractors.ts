import { DomainHit, FloodlightInfo } from "@/lib/types";
import { approvedMajorDomains, suspiciousTlds } from "@/lib/rules/defaultRules";

export function extractUrls(input: string): string[] {
  const urls = new Set<string>();
  const urlRegex = /https?:\/\/[^\s"'<>`)]+/gi;
  for (const match of input.matchAll(urlRegex)) urls.add(cleanUrl(match[0]));

  const protocolRelative = /\/\/[^\s"'<>`)]+/gi;
  for (const match of input.matchAll(protocolRelative)) {
    const v = match[0];
    if (!v.startsWith("///")) urls.add(cleanUrl("https:" + v));
  }
  return [...urls];
}

function cleanUrl(url: string): string {
  return url.replace(/[;,]+$/g, "").replace(/&amp;/g, "&");
}

export function domainFromUrl(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, "").toLowerCase(); } catch { return "invalid-url"; }
}

export function domainRisk(domain: string): { risk: DomainHit["risk"]; notes: string[] } {
  const notes: string[] = [];
  if (domain === "invalid-url") return { risk: "medium", notes: ["URL could not be parsed"] };
  const approved = approvedMajorDomains.some(d => domain === d || domain.endsWith("." + d));
  if (approved) return { risk: "low", notes: ["Known major ad/analytics domain"] };
  if (suspiciousTlds.some(t => domain.endsWith(t))) notes.push("Suspicious or abuse-prone TLD");
  if (/\d+\.\d+\.\d+\.\d+/.test(domain)) notes.push("Raw IP address used instead of domain");
  if (domain.split(".").length > 4) notes.push("Deep subdomain chain");
  return { risk: notes.length ? "high" : "medium", notes: notes.length ? notes : ["Unknown third-party domain"] };
}

export function classifyUrlSource(input: string, url: string): DomainHit["source"] {
  const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const before = new RegExp(`<script[^>]+src=["'][^"']*${escaped}|src=["'][^"']*${escaped}[^"']*["'][^>]*>`, "i");
  if (before.test(input) && /<script/i.test(input.slice(Math.max(0, input.indexOf(url) - 80), input.indexOf(url) + 20))) return "script";
  if (/<iframe/i.test(input.slice(Math.max(0, input.indexOf(url) - 120), input.indexOf(url) + 20))) return "iframe";
  if (/<img|new Image\(/i.test(input.slice(Math.max(0, input.indexOf(url) - 120), input.indexOf(url) + 20))) return "image";
  if (/<a/i.test(input.slice(Math.max(0, input.indexOf(url) - 120), input.indexOf(url) + 20))) return "anchor";
  return "inline";
}

export function extractDomains(input: string): DomainHit[] {
  return extractUrls(input).map(url => {
    const domain = domainFromUrl(url);
    const risk = domainRisk(domain);
    return { domain, url, source: classifyUrlSource(input, url), risk: risk.risk, notes: risk.notes };
  });
}

export function parseFloodlight(input: string): FloodlightInfo {
  const urls = extractUrls(input);
  const floodUrl = urls.find(u => /doubleclick\.net|googleadservices\.com/.test(u) && /(activityi|fls|ddm|ad\/N)/i.test(u));
  if (!floodUrl && !/(src=|type=|cat=|ord=)/i.test(input)) return { detected: false, uVariables: {} };

  const params: Record<string, string> = {};
  if (floodUrl) {
    try {
      const u = new URL(floodUrl);
      u.searchParams.forEach((v, k) => params[k] = v);
      const pathParts = u.pathname.split(/[;/?]/).join(";").split(";");
      for (const p of pathParts) {
        const [k, v] = p.split("=");
        if (k && v) params[k] = v;
      }
    } catch {}
  }
  const pairs = [...input.matchAll(/(?:^|[?;&\s])((?:src|type|cat|ord|u\d+|dc_[a-z_]+))=([^;&\s"'<>]+)/gi)];
  for (const [, k, v] of pairs) params[k] = v;
  const uVariables: Record<string, string> = {};
  Object.entries(params).forEach(([k, v]) => { if (/^u\d+$/i.test(k)) uVariables[k] = v; });
  return { detected: true, src: params.src, type: params.type, cat: params.cat, ord: params.ord, uVariables };
}
