import { Finding } from "@/lib/types";

export const approvedMajorDomains = [
  "googleadservices.com",
  "doubleclick.net",
  "googletagmanager.com",
  "google-analytics.com",
  "facebook.net",
  "facebook.com",
  "tiktok.com",
  "analytics.tiktok.com",
  "snapchat.com",
  "licdn.com",
  "linkedin.com",
  "twitter.com",
  "x.com"
];

export const suspiciousTlds = [".zip", ".mov", ".top", ".xyz", ".icu", ".click", ".country"];

export const jsPatternRules: Array<Omit<Finding, "id" | "evidence"> & { id: string; regex: RegExp }> = [
  { id: "eval", regex: /\beval\s*\(/i, title: "Dynamic eval execution", severity: "high", scoreImpact: 22, recommendation: "Block unless vendor provides a clean non-eval implementation.", area: "standalone" },
  { id: "new-function", regex: /new\s+Function\s*\(/i, title: "Dynamic function constructor", severity: "high", scoreImpact: 20, recommendation: "Request vendor justification or alternative implementation.", area: "standalone" },
  { id: "document-write", regex: /document\.write\s*\(/i, title: "document.write usage", severity: "medium", scoreImpact: 10, recommendation: "Prefer async script insertion; review whether it injects third-party code.", area: "main" },
  { id: "base64-decode", regex: /atob\s*\(|fromCharCode\s*\(/i, title: "Possible obfuscation/encoded payload", severity: "high", scoreImpact: 18, recommendation: "Decode and inspect payload before approval.", area: "standalone" },
  { id: "cookie-access", regex: /document\.cookie/i, title: "Cookie access detected", severity: "medium", scoreImpact: 12, recommendation: "Confirm cookie purpose, consent gating, and whether identifiers are transmitted.", area: "pii" },
  { id: "localstorage", regex: /localStorage|sessionStorage/i, title: "Browser storage access", severity: "medium", scoreImpact: 10, recommendation: "Validate storage keys and retention against governance policy.", area: "pii" },
  { id: "fingerprint", regex: /navigator\.|screen\.|canvas|getContext\(|AudioContext|webgl/i, title: "Fingerprinting-like signals", severity: "high", scoreImpact: 16, recommendation: "Review with privacy/security before implementation.", area: "pii" },
  { id: "redirect", regex: /location\.href|location\.replace|window\.open|meta\s+http-equiv=["']refresh/i, title: "Redirect behavior", severity: "high", scoreImpact: 18, recommendation: "Verify destination and block if redirect is not expected.", area: "network" },
  { id: "hidden-iframe", regex: /<iframe[^>]*(display\s*:\s*none|width=["']?0|height=["']?0|visibility\s*:\s*hidden)/i, title: "Hidden iframe", severity: "high", scoreImpact: 18, recommendation: "Require vendor disclosure of iframe purpose and downstream calls.", area: "piggyback" },
  { id: "pii-keys", regex: /(email|e-mail|phone|mobile|fname|lname|first_name|last_name|name|user_id|customer_id|transaction_id|msisdn|sha256|hashed)/i, title: "PII or identifier parameter risk", severity: "medium", scoreImpact: 12, recommendation: "Ensure consent, hashing policy, and no raw PII transmission.", area: "pii" }
];
