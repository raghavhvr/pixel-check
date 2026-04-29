export type Classification = "Approved" | "Needs Review" | "Blocked";
export type PixelKind = "Floodlight" | "GTM" | "Standalone Pixel" | "Unknown Tag";
export type Severity = "info" | "low" | "medium" | "high" | "critical";

export interface Finding {
  id: string;
  title: string;
  severity: Severity;
  scoreImpact: number;
  evidence: string;
  recommendation: string;
  area: "main" | "piggyback" | "standalone" | "network" | "pii";
}

export interface DomainHit {
  domain: string;
  url: string;
  source: "script" | "iframe" | "image" | "anchor" | "inline" | "resolved";
  risk: Severity;
  notes: string[];
}

export interface FloodlightInfo {
  detected: boolean;
  src?: string;
  type?: string;
  cat?: string;
  ord?: string;
  uVariables: Record<string, string>;
}

export interface ScanReport {
  id: string;
  createdAt: string;
  inputName: string;
  kind: PixelKind;
  classification: Classification;
  score: number;
  summary: string;
  floodlight: FloodlightInfo;
  domains: DomainHit[];
  piggybacks: DomainHit[];
  findings: Finding[];
  implementationNotes: string[];
  rawLength: number;
}
