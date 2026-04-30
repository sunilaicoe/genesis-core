/**
 * @module intentRouter/entities
 * @description Entity extraction from user input using pattern matching
 * 
 * Extracts structured entities from voice transcripts or text input:
 * product name, target audience, compliance requirements, tech stack, etc.
 */

import type { ExtractedEntities } from "./types";

// ============================================
// COMPLIANCE PATTERNS
// ============================================

const COMPLIANCE_PATTERNS: Record<string, RegExp[]> = {
  HIPAA: [
    /\bhipaa\b/i,
    /\bhealth\s*insurance\s*portability\b/i,
    /\bprotected\s*health\s*information\b/i,
    /\bphi\b(?=\s+(data|information|record|handling))/i,
  ],
  "PCI-DSS": [
    /\bpci[\s-]*dss\b/i,
    /\bpayment\s*card\s*industry\b/i,
    /\bcardholder\s*data\b/i,
  ],
  GDPR: [
    /\bgdpr\b/i,
    /\bgeneral\s*data\s*protection\b/i,
    /\bdata\s*protection\s*regulation\b/i,
  ],
  SOC2: [
    /\bsoc\s*2\b/i,
    /\bsoc2\b/i,
    /\bservice\s*organization\s*control\b/i,
  ],
  ISO27001: [
    /\biso\s*27001\b/i,
    /\biso\/iec\s*27001\b/i,
  ],
};

// ============================================
// CLOUD PROVIDER PATTERNS
// ============================================

const CLOUD_PATTERNS: Record<string, RegExp[]> = {
  aws: [/\baws\b/i, /\bamazon\s*web\s*services\b/i, /\belastic\s*beanstalk\b/i],
  gcp: [/\bgcp\b/i, /\bgoogle\s*cloud\b/i, /\bfirebase\b/i],
  azure: [/\bazure\b/i, /\bmicrosoft\s*azure\b/i],
  oracle: [/\boracle\s*cloud\b/i, /\boci\b/i],
};

// ============================================
// TECH STACK PATTERNS
// ============================================

const TECH_PATTERNS: Record<string, RegExp[]> = {
  react: [/\breact\b/i, /\breactjs\b/i, /\breact\.js\b/i],
  node: [/\bnode\.?js\b/i, /\bexpress\b/i],
  python: [/\bpython\b/i, /\bdjango\b/i, /\bflask\b/i, /\bfastapi\b/i],
  typescript: [/\btypescript\b/i, /\bts\b(?=\s+project)/i],
  postgresql: [/\bpostgres(?:ql)?\b/i, /\bpsql\b/i],
  mongodb: [/\bmongo(?:db)?\b/i],
  redis: [/\bredis\b/i],
  docker: [/\bdocker\b/i, /\bcontainer/i],
  kubernetes: [/\bk8s\b/i, /\bkubernetes\b/i],
  graphql: [/\bgraphql\b/i, /\bgql\b/i],
  rest: [/\brest\s*api\b/i, /\brestful\b/i],
};

// ============================================
// MAIN EXTRACTION FUNCTION
// ============================================

/**
 * Extract entities from user input text
 */
export function extractEntities(text: string): ExtractedEntities {
  const entities: ExtractedEntities = {};

  // Extract product name (first "build/create/develop X" pattern)
  entities.productName = extractProductName(text);

  // Extract target audience
  entities.targetAudience = extractTargetAudience(text);

  // Extract compliance requirements
  entities.compliance = extractCompliance(text);

  // Extract cloud provider
  entities.cloudProvider = extractCloudProvider(text);

  // Extract tech stack
  entities.techStack = extractTechStack(text);

  // Extract constraints
  entities.constraints = extractConstraints(text);

  // Extract integrations
  entities.integrations = extractIntegrations(text);

  return entities;
}

// ============================================
// PRODUCT NAME EXTRACTION
// ============================================

function extractProductName(text: string): string | undefined {
  const patterns = [
    /(?:build|create|develop|design|make)\s+(?:a|an|the)\s+(.+?)(?:\s+that|\s+for|\s+with|\s+which|$)/i,
    /(?:i\s+want|need)\s+(?:a|an|the)\s+(.+?)(?:\s+that|\s+for|\s+with|\s+which|$)/i,
    /(?:my|our)\s+(.+?)(?:\s+app|\s+platform|\s+system|\s+product|\s+solution)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/[.!?]+$/, "");
    }
  }

  return undefined;
}

// ============================================
// TARGET AUDIENCE EXTRACTION
// ============================================

function extractTargetAudience(text: string): string | undefined {
  const patterns = [
    /(?:for|targeting|aimed at|designed for)\s+(.+?)(?:\s+who|\s+that|\s+with|\s+\.|$)/i,
    /(?:audience|users?|customers?|patients?)\s+(?:are|is|will be)\s+(.+?)(?:\s+\.|$)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().replace(/[.!?]+$/, "");
    }
  }

  return undefined;
}

// ============================================
// COMPLIANCE EXTRACTION
// ============================================

function extractCompliance(text: string): string[] {
  const found: string[] = [];

  for (const [standard, patterns] of Object.entries(COMPLIANCE_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        found.push(standard);
        break;
      }
    }
  }

  return Array.from(new Set(found));
}

// ============================================
// CLOUD PROVIDER EXTRACTION
// ============================================

function extractCloudProvider(
  text: string
): "aws" | "gcp" | "azure" | "oracle" | "multi-cloud" | undefined {
  const matches: string[] = [];

  for (const [provider, patterns] of Object.entries(CLOUD_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        matches.push(provider);
        break;
      }
    }
  }

  if (matches.length > 1) return "multi-cloud";
  if (matches.length === 1) return matches[0] as "aws" | "gcp" | "azure" | "oracle";
  return undefined;
}

// ============================================
// TECH STACK EXTRACTION
// ============================================

function extractTechStack(text: string): string[] {
  const found: string[] = [];

  for (const [tech, patterns] of Object.entries(TECH_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        found.push(tech);
        break;
      }
    }
  }

  return Array.from(new Set(found));
}

// ============================================
// CONSTRAINTS EXTRACTION
// ============================================

function extractConstraints(text: string): string[] {
  const constraints: string[] = [];

  const patterns = [
    /(?:must|should|need to|have to|require)\s+(.+?)(?:\.|,|$)/gi,
    /(?:constraint|limitation|restriction|requirement):\s*(.+?)(?:\.|,|$)/gi,
    /(?:budget|timeline|deadline|scope)\s+(?:is|of|set to)\s+(.+?)(?:\.|,|$)/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      if (match[1]) {
        constraints.push(match[1].trim());
      }
    }
  }

  return Array.from(new Set(constraints));
}

// ============================================
// INTEGRATIONS EXTRACTION
// ============================================

function extractIntegrations(text: string): string[] {
  const integrations: string[] = [];

  const integrationKeywords = [
    "stripe", "paypal", "shopify", "salesforce", "hubspot",
    "slack", "discord", "twilio", "sendgrid", "mailgun",
    "google analytics", "mixpanel", "amplitude",
    "aws", "gcp", "azure", "firebase",
    "github", "gitlab", "jira", "linear",
    "notion", "airtable", "google sheets",
  ];

  for (const keyword of integrationKeywords) {
    const pattern = new RegExp(`\\b${keyword}\\b`, "i");
    if (pattern.test(text)) {
      integrations.push(keyword);
    }
  }

  return Array.from(new Set(integrations));
}
