import { NextResponse } from "next/server";
import { jsPatternRules, approvedMajorDomains, suspiciousTlds } from "@/lib/rules/defaultRules";
export async function GET() {
  return NextResponse.json({ jsPatternRules: jsPatternRules.map(({ regex, ...r }) => ({ ...r, pattern: regex.source })), approvedMajorDomains, suspiciousTlds });
}
