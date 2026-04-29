import crypto from "crypto";
import { ScanReport, Finding, PixelKind, Classification, DomainHit } from "@/lib/types";
import { jsPatternRules } from "@/lib/rules/defaultRules";
import { extractDomains, parseFloodlight } from "./extractors";

function kindFromInput(input: string): PixelKind {
  if (/doubleclick\.net|googleadservices\.com|activityi|fls\/d/i.test(input)) return "Floodlight";
  if (/googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]+/i.test(input)) return "GTM";
  if (/<script|<iframe|<img|https?:\/\//i.test(input)) return "Standalone Pixel";
  return "Unknown Tag";
}

function classify(score: number): Classification {
  if (score >= 70) return "Blocked";
  if (score >= 35) return "Needs Review";
  return "Approved";
}

function dedupeDomains(domains: DomainHit[]): DomainHit[] {
  const m = new Map<string, DomainHit>();
  for (const d of domains) {
    const key = `${d.domain}|${d.url}`;
    if (!m.has(key)) m.set(key, d);
  }
  return [...m.values()];
}

function findingsFromPatterns(input: string): Finding[] {
  const findings: Finding[] = [];
  for (const rule of jsPatternRules) {
    const match = input.match(rule.regex);
    if (match) {
      findings.push({
        id: rule.id,
        title: rule.title,
        severity: rule.severity,
        scoreImpact: rule.scoreImpact,
        evidence: match[0].slice(0, 160),
        recommendation: rule.recommendation,
        area: rule.area
      });
    }
  }
  return findings;
}

function domainFindings(domains: DomainHit[], kind: PixelKind): Finding[] {
  const findings: Finding[] = [];
  const unknown = domains.filter(d => d.risk === "medium" || d.risk === "high" || d.risk === "critical");
  if (unknown.length) {
    findings.push({
      id: "unknown-domains",
      title: "Unknown third-party domains detected",
      severity: unknown.some(d => d.risk === "high") ? "high" : "medium",
      scoreImpact: Math.min(28, unknown.length * 7),
      evidence: unknown.map(d => d.domain).join(", ").slice(0, 240),
      recommendation: "Validate vendor ownership, purpose, data sent, and contractual approval before implementation.",
      area: kind === "Floodlight" ? "piggyback" : "standalone"
    });
  }
  const externalScripts = domains.filter(d => d.source === "script");
  if (externalScripts.length > 1) {
    findings.push({
      id: "script-chain",
      title: "External script chaining detected",
      severity: "medium",
      scoreImpact: Math.min(20, externalScripts.length * 5),
      evidence: externalScripts.map(d => d.url).join(" | ").slice(0, 260),
      recommendation: "Map the complete chain and approve each downstream vendor, not only the first tag.",
      area: "network"
    });
  }
  return findings;
}

export async function scanPixel(input: string, inputName = "Untitled scan"): Promise<ScanReport> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const kind = kindFromInput(input);
  const floodlight = parseFloodlight(input);
  const domains = dedupeDomains(extractDomains(input));
  const piggybacks = kind === "Floodlight"
    ? domains.filter(d => !/(doubleclick\.net|googleadservices\.com|googletagmanager\.com)$/.test(d.domain))
    : [];
  const findings = [...findingsFromPatterns(input), ...domainFindings(domains, kind)];

  if (kind === "Floodlight" && piggybacks.length > 0) {
    findings.push({
      id: "piggyback-present",
      title: "Piggybacked/dynamic tags detected with Floodlight",
      severity: piggybacks.some(p => p.risk === "high") ? "high" : "medium",
      scoreImpact: Math.min(30, 10 + piggybacks.length * 5),
      evidence: piggybacks.map(p => `${p.domain} (${p.source})`).join(", "),
      recommendation: "Approve the Floodlight only after each piggybacked vendor domain and data transfer is reviewed.",
      area: "piggyback"
    });
  }

  if (floodlight.detected && Object.keys(floodlight.uVariables).length) {
    const riskyVars = Object.entries(floodlight.uVariables).filter(([, v]) => /(email|phone|name|user|cust|sha|hash|mobile|msisdn)/i.test(v));
    if (riskyVars.length) {
      findings.push({
        id: "floodlight-uvar-pii",
        title: "Floodlight custom variable may carry PII or identifiers",
        severity: "medium",
        scoreImpact: 12,
        evidence: riskyVars.map(([k, v]) => `${k}=${v}`).join(", "),
        recommendation: "Confirm variables are consented, hashed when required, and not raw PII.",
        area: "pii"
      });
    }
  }

  const score = Math.min(100, findings.reduce((acc, f) => acc + f.scoreImpact, 0));
  const classification = classify(score);
  const summary = kind === "Floodlight"
    ? `Detected a Floodlight tag with ${domains.length} total domain call(s) and ${piggybacks.length} piggybacked/non-Google call(s).`
    : `Detected a ${kind.toLowerCase()} with ${domains.length} domain call(s) and ${findings.length} finding(s).`;

  const implementationNotes = [
    classification === "Approved" ? "Can be implemented after standard consent and business-owner approval." : "Do not publish until findings are reviewed and resolved.",
    kind === "Floodlight" ? "Review CM360 dynamic tags/piggybacks separately from the main Floodlight container." : "For standalone pixels, validate vendor ownership and data collection purpose.",
    "Run this scanner again when the vendor changes the tag, URL, or cachebuster logic."
  ];

  return { id, createdAt, inputName, kind, classification, score, summary, floodlight, domains, piggybacks, findings, implementationNotes, rawLength: input.length };
}
