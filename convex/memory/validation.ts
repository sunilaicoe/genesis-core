/**
 * @module memory/validation
 * @description Inter-Agent Validation — agents can validate upstream output and request fixes
 * 
 * When Agent B receives output from Agent A, it can:
 * 1. Validate the output meets expected quality
 * 2. Check required fields are present
 * 3. Request regeneration if output is insufficient
 * 4. Pass with warnings if partial
 */

export interface ValidationResult {
  status: "ACCEPT" | "REJECT" | "WARN";
  agentId: string;
  upstreamAgentId: string;
  checks: ValidationCheck[];
  feedback: string[];
}

export interface ValidationCheck {
  field: string;
  status: "PASS" | "FAIL" | "WARN";
  detail: string;
  minLength?: number;
  mustContain?: string[];
}

/**
 * Validate upstream agent output
 */
export function validateUpstreamOutput(args: {
  upstreamAgentId: string;
  output: string;
  expectedFields: string[];
  qualityChecks: Array<{
    field: string;
    minLength?: number;
    mustContain?: string[];
  }>;
}): ValidationResult {
  const checks: ValidationCheck[] = [];
  const feedback: string[] = [];

  for (const check of qualityChecks) {
    const fieldValue = extractField(args.output, check.field);

    if (!fieldValue) {
      checks.push({
        field: check.field,
        status: "FAIL",
        detail: `Field "${check.field}" not found in output`,
      });
      feedback.push(`Missing field: ${check.field}`);
      continue;
    }

    // Check min length
    if (check.minLength && fieldValue.length < check.minLength) {
      checks.push({
        field: check.field,
        status: "WARN",
        detail: `Field "${check.field}" too short: ${fieldValue.length} chars (min: ${check.minLength})`,
        minLength: check.minLength,
      });
      feedback.push(`Field ${check.field} too short`);
      continue;
    }

    // Check must contain
    if (check.mustContain) {
      const missing = check.mustContain.filter(
        (keyword) => !fieldValue.toLowerCase().includes(keyword.toLowerCase())
      );
      if (missing.length > 0) {
        checks.push({
          field: check.field,
          status: "WARN",
          detail: `Field "${check.field}" missing keywords: ${missing.join(", ")}`,
          mustContain: check.mustContain,
        });
        feedback.push(`Field ${check.field} missing: ${missing.join(", ")}`);
        continue;
      }
    }

    checks.push({
      field: check.field,
      status: "PASS",
      detail: `Field "${check.field}" validated`,
    });
  }

  const failures = checks.filter((c) => c.status === "FAIL");
  const warnings = checks.filter((c) => c.status === "WARN");

  const status = failures.length > 0 ? "REJECT" : warnings.length > 0 ? "WARN" : "ACCEPT";

  return {
    status,
    agentId: "",
    upstreamAgentId: args.upstreamAgentId,
    checks,
    feedback,
  };
}

/**
 * Extract a field from output text
 * Simple heuristic: look for heading + content
 */
function extractField(output: string, fieldName: string): string | null {
  const regex = new RegExp(`(?:^|\\n)#{1,3}\\s*${fieldName}[\\s\\n]+(.*?)(?=\\n#{1,3}|$)`, "is");
  const match = output.match(regex);
  return match ? match[1].trim() : null;
}
