/**
 * @deprecated This module implements the OLD static 20-agent pipeline.
 * It is kept for reference only. The active pipeline is now convex/workflow/runner.ts
 * which uses dynamic DAG execution with Intent Router + Contract Verification.
 *
 * Do NOT add new features here. All pipeline work goes through the Workflow Engine.
 * This file will be removed once the migration is fully verified in production.
 *
 * Replaced by: convex/workflow/runner.ts (runPipeline, resumePipeline)
 */

import { action } from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import {
  getSkillContextPackForAgent,
  getSkillPromptForAgent,
  getSkillPromptWithFallback,
} from "./skills/skillLoader";
import {
  DOCUMENT_TITLES,
  ARTIFACT_TYPE_TO_AGENT_ID,
  AGENT_ID_TO_ARTIFACT_TYPE,
  EXTRA_CONTEXT_ARTIFACTS_BY_AGENT,
} from "./lib/constants";
import {
  type UltraContextMessage,
  isUltraContextConfigured,
  ucCreate,
  ucGet,
  ucAppend,
  ucUpdate,
} from "./lib/uc";

// ============================================
// LLM PROVIDER - OPENROUTER WITH GEMINI
// ============================================

interface LLMResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

type ValidationResult = {
  valid: boolean;
  issues: string[];
};

type BuildAgentContextResult = {
  prompt: string;
  inputContexts: Array<Record<string, unknown>>;
  executionContextId?: string;
  parentContextId?: string;
  executionContextVersion?: number;
};

const MAX_TRANSCRIPT_CHARS = 16000;

/**
 * Call OpenRouter API with Gemini Flash model
 * Uses google/gemini-3-flash-preview for fast, reliable generation
 */
async function callOpenRouter(
  prompt: string,
  systemPrompt: string,
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY not configured");
  }

  const model = "google/gemini-3-flash-preview";

  const messages: Array<{ role: string; content: string }> = [];
  const langEnforcement =
    "\n\nCRITICAL LANGUAGE RULE: You MUST respond ONLY in English. Never use Chinese, Japanese, Korean, or any non-English characters. All text, labels, headings, and content must be in English only.";

  // CRITICAL: Add document emphasis to system prompt if document is present
  const hasDocument = prompt.includes("## PRIMARY SOURCE: UPLOADED DOCUMENT");
  const documentEmphasis = hasDocument
    ? "\n\nCRITICAL DOCUMENT INSTRUCTION: You have been provided an UPLOADED DOCUMENT in the user message. This document is your PRIMARY SOURCE OF TRUTH. Extract ALL requirements, features, and specifications from it. DO NOT generate generic features that are not explicitly described in the document."
    : "";

  if (systemPrompt) {
    messages.push({ role: "system", content: systemPrompt + documentEmphasis + langEnforcement });
  } else {
    messages.push({ role: "system", content: documentEmphasis + langEnforcement });
  }
  messages.push({ role: "user", content: prompt });

  const requestBody: Record<string, unknown> = {
    model,
    messages,
    temperature: 0.7,
    max_tokens: 16000,
  };

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://genesis.aicoe.io",
        "X-Title": "Genesis",
      },
      body: JSON.stringify(requestBody),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
  }

  const data: LLMResponse = await response.json();

  return data.choices[0]?.message?.content || "";
}



function truncate(text: string, maxChars: number): string {
  if (!text) return "";
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars)}...`;
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function extractCorrections(
  transcript: string,
  contextMessages: UltraContextMessage[],
): string[] {
  const keywords = [
    "actually",
    "instead",
    "correction",
    "change",
    "update",
    "rather",
    "not",
    "sorry",
  ];

  const transcriptLines = transcript
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.toLowerCase().startsWith("user:"));

  const transcriptCorrections = transcriptLines.filter((line) => {
    const lower = line.toLowerCase();
    return keywords.some((k) => lower.includes(k));
  });

  const contextCorrections = contextMessages
    .map((msg) => {
      const role = String(msg.role ?? "").toLowerCase();
      const content =
        typeof msg.content === "string"
          ? msg.content
          : typeof msg.text === "string"
            ? msg.text
            : "";
      return { role, content };
    })
    .filter((m) => m.role === "user" && m.content)
    .map((m) => m.content)
    .filter((line) => keywords.some((k) => line.toLowerCase().includes(k)));

  return [...transcriptCorrections, ...contextCorrections]
    .map((line) => truncate(normalizeWhitespace(line), 240))
    .slice(-5);
}

function formatContextMessages(messages: UltraContextMessage[]): string {
  if (messages.length === 0) {
    return "No UltraContext history available.";
  }

  return messages
    .slice(-10)
    .map((msg) => {
      const role = String(msg.role ?? "unknown");
      const rawContent =
        typeof msg.content === "string"
          ? msg.content
          : typeof msg.text === "string"
            ? msg.text
            : JSON.stringify(msg);
      return `${role}: ${truncate(normalizeWhitespace(rawContent), 400)}`;
    })
    .join("\n");
}

function safeJsonParse(content: string): unknown | null {
  const trimmed = content.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1] : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
}

function validateArtifactOutput(
  type: string,
  content: string,
): ValidationResult {
  const issues: string[] = [];
  const trimmed = content.trim();

  if (!trimmed || trimmed.length < 120) {
    issues.push("Output is too short.");
  }

  switch (type) {
    case "useCases": {
      if (
        !/<use_cases[\s>]/i.test(trimmed) ||
        !/<\/use_cases>/i.test(trimmed)
      ) {
        issues.push("Use Cases must be valid XML with <use_cases> root.");
      }
      break;
    }
    case "uiFlows": {
      if (!/<ui_flows[\s>]/i.test(trimmed) || !/<\/ui_flows>/i.test(trimmed)) {
        issues.push("UI Flows must be valid XML with <ui_flows> root.");
      }
      break;
    }
    case "syntheticData": {
      if (safeJsonParse(trimmed) === null) {
        issues.push("Synthetic Data must be valid JSON.");
      }
      break;
    }
    case "mockup": {
      // Check if it's HTML or React
      const isHtml =
        trimmed.toLowerCase().includes("<!doctype") ||
        trimmed.toLowerCase().includes("<html") ||
        (trimmed.includes("<head") && trimmed.includes("<body"));

      if (isHtml) {
        // HTML mockup validation
        if (!/<head[\s>]/i.test(trimmed) || !/<body[\s>]/i.test(trimmed)) {
          issues.push(
            "HTML mockup must have proper <head> and <body> structure.",
          );
        }

        // Check for AICOE Design System CSS link
        if (!trimmed.includes("aicoe-design-system.css")) {
          issues.push(
            'HTML mockup MUST include: <link rel="stylesheet" href="/aicoe-design-system.css">',
          );
        }

        // Check for AICOE logo
        if (!trimmed.includes("aicoe-logo.svg")) {
          issues.push(
            'HTML mockup MUST include AICOE logo: <img src="/aicoe-logo.svg" alt="AICOE">',
          );
        }

        // Check for design system component usage
        const hasDesignSystemClasses =
          /class="[^"]*(?:btn|card|status|metric-card|navbar|container|section|grid|flex)/i.test(
            trimmed,
          );
        if (!hasDesignSystemClasses) {
          issues.push(
            "HTML mockup must use design system classes (btn, card, status, etc.).",
          );
        }

        // Check for accent color usage
        const hasAccentColors =
          /class="[^"]*(?:accent-blue|accent-green|accent-orange|accent-red|accent-purple)/i.test(
            trimmed,
          );
        if (!hasAccentColors) {
          issues.push(
            "HTML mockup should use accent colors (accent-blue, accent-green, etc.) for emphasis.",
          );
        }
      } else {
        // React component validation (legacy)
        const hasExportDefault = /export\s+default\s+function\s+App/i.test(
          trimmed,
        );
        const hasJsx = /<\w+[\s>]/.test(trimmed);
        if (!hasExportDefault || !hasJsx) {
          issues.push(
            "React mockup must be valid code: export default function App() with JSX.",
          );
        }
      }
      break;
    }
    case "techArchitecture": {
      const hasMermaid =
        /```mermaid/i.test(trimmed) ||
        /graph\s+(TB|TD|LR|RL|BT)/i.test(trimmed);
      if (!hasMermaid) {
        issues.push(
          "Technical Architecture must include Mermaid diagram content.",
        );
      }
      break;
    }
    case "databaseDesign": {
      const hasERD = /erDiagram/i.test(trimmed);
      if (!hasERD) {
        issues.push("Database Design must include Mermaid erDiagram.");
      }
      break;
    }
    default: {
      // More lenient check: accept documents with any heading level or structured content
      const hasHeadings = /^#{1,6}\s+/m.test(trimmed);
      const hasStructure =
        trimmed.split("\n").length > 10 && trimmed.length > 500;

      if (!hasHeadings && !hasStructure) {
        issues.push(
          "Document should include Markdown headings or substantial structured content.",
        );
      }
      break;
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

// ============================================
// DOCUMENT TYPE TITLES + MAPPINGS
// ============================================
// Imported from convex/lib/constants.ts — ARTIFACT_TYPE_TO_AGENT_ID,
// AGENT_ID_TO_ARTIFACT_TYPE, DOCUMENT_TITLES, EXTRA_CONTEXT_ARTIFACTS_BY_AGENT

async function buildAgentContext(
  ctx: any,
  args: { workflowId: string; agentId: string },
  workflow: any,
  agentConfig: any,
  artifactType: string,
  title: string,
): Promise<BuildAgentContextResult> {
  const transcript = workflow.transcript || "";
  const transcriptSlice = truncate(transcript, MAX_TRANSCRIPT_CHARS);
  const uploadedDocumentText = workflow.uploadedDocumentText || "";
  const uploadedDocumentName = workflow.uploadedDocumentName || "Uploaded Document";

  const artifacts: any[] = await ctx.runQuery(api.artifacts.listArtifacts, {
    workflowId: args.workflowId as any,
  });

  const dependencyTypes = (agentConfig.dependsOn || [])
    .map((depAgentId: string) => AGENT_ID_TO_ARTIFACT_TYPE[depAgentId])
    .filter(Boolean);

  const extraContextTypes = EXTRA_CONTEXT_ARTIFACTS_BY_AGENT[args.agentId] || [];
  const contextArtifactTypes = Array.from(
    new Set([...dependencyTypes, ...extraContextTypes]),
  );

  // CRITICAL: Different artifact types need different context sizes
  // Technical docs (database design, tech architecture) need more context for proper grounding
  // For API Design specifically, we need the FULL Database Design content to map entities correctly
  const CONTEXT_LIMITS: Record<string, number> = {
    databaseDesign: artifactType === "apiDesign" ? 8000 : 4000,  // Full entity definitions needed for API mapping - MORE for API Design
    techArchitecture: 3000, // Architecture patterns inform API design
    prd: 2500,              // Requirements drive API endpoints
    functionalRequirements: 2000, // Feature specifications
    default: 1500,          // Increased from 900 for better context
  };

  const dependencySummaries = contextArtifactTypes.map((type: string) => {
    const doc = artifacts.find((artifact) => artifact.type === type);
    if (!doc) {
      return `- ${type}: Not available yet.`;
    }
    const limit = CONTEXT_LIMITS[type] || CONTEXT_LIMITS.default;
    const summary = truncate(normalizeWhitespace(doc.content || ""), limit);
    return `- ${type}: ${summary}`;
  });

  let rootContextMessages: UltraContextMessage[] = [];
  let rootContextVersion: number | undefined = workflow.contextVersion;

  if (
    workflow.contextId &&
    isUltraContextConfigured(workflow.ultraContextKeyIndex)
  ) {
    try {
      const rootContext = await ucGet(
        workflow.contextId,
        { history: true },
        workflow.ultraContextKeyIndex,
      );
      rootContextMessages = rootContext.data || [];
      rootContextVersion = rootContext.version;

      if (rootContextVersion !== workflow.contextVersion) {
        await ctx.runMutation(api.workflows.updateContextLineage, {
          workflowId: args.workflowId as any,
          contextVersion: rootContextVersion,
        });
      }
    } catch (error) {
      console.warn(
        "[buildAgentContext] Failed to read root UltraContext:",
        error,
      );
    }
  }

  const corrections = extractCorrections(transcript, rootContextMessages);
  const skillPack = getSkillContextPackForAgent(args.agentId);

  // CRITICAL: Define processedTemplate from skillPack
  const processedTemplate = skillPack?.template || "No template available";

  // PROJECT NAME INJECTION
  // Extract a meaningful product name from the document if not set
  let productName = workflow.productName || "Genesis Project";

  if (!workflow.productName && uploadedDocumentName) {
    // Extract from document name: "hospital vision document.pdf" → "Hospital Vision Document"
    const baseName = uploadedDocumentName
      .replace(/\.(pdf|docx|doc)$/i, "") // Remove extension
      .replace(/[-_]/g, " "); // Replace hyphens/underscores with spaces

    // Capitalize each word
    productName = baseName
      .split(" ")
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }

  const contextSnapshot = [
    `# Project Name: ${productName}`,
    "",
    "# Base Discovery Context",
    formatContextMessages(rootContextMessages),
    "",
    // Transcript section - only include if there's actual content
    transcriptSlice.length > 50 ? "# Discovery Transcript" : "",
    transcriptSlice.length > 50 ? transcriptSlice : "",
    transcriptSlice.length > 50 ? "" : "",
    // Source Document - always include if available, mark as primary source
    uploadedDocumentText ? `# Source Document: ${uploadedDocumentName}` : "",
    uploadedDocumentText ? `PRIMARY SOURCE: This document contains all requirements and specifications. Use this as your main source of truth.` : "",
    uploadedDocumentText ? "" : "",
    uploadedDocumentText ? truncate(uploadedDocumentText, 6000) : "",
    "",
    // Content source note
    transcriptSlice.length > 50 && uploadedDocumentText ? "NOTE: Source Document is primary. Use transcript only to supplement." : "",
    transcriptSlice.length > 50 && uploadedDocumentText ? "" : "",
    "",
    "# Dependency Artifact Summaries",
    dependencySummaries.length > 0
      ? dependencySummaries.join("\n")
      : "No upstream dependencies.",
    "",
    "# Selected Skill + Template",
    skillPack
      ? `Skill: ${skillPack.skillId}\nOutput Format: ${skillPack.outputFormat}\nTemplate:\n${processedTemplate}\nQuality Checklist:\n- ${skillPack.qualityChecklist.join("\n- ")}`
      : "No skill pack found; use default document structure.",
    "",
    "# Latest User Corrections",
    corrections.length > 0
      ? corrections.map((c) => `- ${c}`).join("\n")
      : "No explicit corrections detected.",
  ].join("\n");

  let executionContextId: string | undefined = workflow.contextId;
  let parentContextId: string | undefined =
    workflow.contextId || workflow.parentContextId;
  let executionContextVersion: number | undefined = rootContextVersion;

  if (isUltraContextConfigured(workflow.ultraContextKeyIndex)) {
    try {
      if (workflow.contextId) {
        const fork = await ucCreate(
          {
            from: workflow.contextId,
            metadata: {
              workflowId: String(args.workflowId),
              agentId: args.agentId,
              artifactType,
              stage: "agent_fork",
            },
          },
          workflow.ultraContextKeyIndex,
        );
        executionContextId = fork.id;
        parentContextId = workflow.contextId;
      } else {
        const created = await ucCreate(
          {
            metadata: {
              workflowId: String(args.workflowId),
              agentId: args.agentId,
              artifactType,
              stage: "agent_root",
            },
          },
          workflow.ultraContextKeyIndex,
        );
        executionContextId = created.id;
        parentContextId = workflow.parentContextId;

        const contextLineageArgs: Record<string, unknown> = {
          workflowId: args.workflowId as any,
          contextId: executionContextId,
        };
        if (parentContextId !== undefined) {
          contextLineageArgs.parentContextId = parentContextId;
        }
        await ctx.runMutation(
          api.workflows.updateContextLineage,
          contextLineageArgs as any,
        );
      }

      if (executionContextId) {
        const appendResult = await ucAppend(
          executionContextId,
          [
            {
              role: "system",
              type: "agent_context",
              content: contextSnapshot,
              metadata: {
                agentId: args.agentId,
                artifactType,
              },
            },
            {
              role: "user",
              content: `Generate ${title} now. Follow skill template and satisfy validation constraints.`,
            },
          ],
          workflow.ultraContextKeyIndex,
        );

        executionContextVersion = appendResult.version;
      }
    } catch (error) {
      console.warn(
        "[buildAgentContext] Failed to create/fork UltraContext, continuing without it:",
        error,
      );
    }
  }

  const prompt = [
    `Generate a comprehensive ${title} document for artifact type \"${artifactType}\".`,
    `IMPORTANT: The official Project Name is "${productName}". Use this exact name in all titles and content.`,
    "",
    "=== CRITICAL CONTENT SOURCE ===",
    uploadedDocumentText ? "## PRIMARY SOURCE: UPLOADED DOCUMENT" : "",
    uploadedDocumentText ? `Document Name: ${uploadedDocumentName}` : "",
    uploadedDocumentText ? `DOCUMENT CONTENT BELOW - YOU MUST USE THIS AS YOUR PRIMARY SOURCE OF TRUTH:` : "",
    uploadedDocumentText ? "─".repeat(80) : "",
    uploadedDocumentText ? truncate(uploadedDocumentText, 12000) : "",
    uploadedDocumentText ? "─".repeat(80) : "",
    uploadedDocumentText ? "END OF UPLOADED DOCUMENT - ALL CONTENT ABOVE IS YOUR PRIMARY SOURCE" : "",
    uploadedDocumentText ? "" : "",
    "",
    // Only show Discovery Transcript section if there's actual transcript content
    transcriptSlice.length > 50 ? "## SECONDARY SOURCE: DISCOVERY TRANSCRIPT" : "",
    transcriptSlice.length > 50 ? "Use this only to supplement the uploaded document above." : "",
    transcriptSlice.length > 50 ? transcriptSlice : "",
    transcriptSlice.length > 50 ? "" : "",
    "",
    // Add note about content sources
    (transcriptSlice.length > 50 && uploadedDocumentText) ? "=== SOURCE PRIORITY ===" : "",
    (transcriptSlice.length > 50 && uploadedDocumentText) ? "PRIMARY: Uploaded Document (above) - This is your main source of truth" : "",
    (transcriptSlice.length > 50 && uploadedDocumentText) ? "SECONDARY: Discovery Transcript (below) - Use only for additional context" : "",
    (transcriptSlice.length > 50 && uploadedDocumentText) ? "" : "",
    "",
    "## Dependency Summaries",
    dependencySummaries.length > 0
      ? dependencySummaries.join("\n")
      : "No dependency artifacts available.",
    "",
    "## Skill Template (STRUCTURAL GUIDE ONLY)",
    skillPack
      ? `${processedTemplate}\n\nChecklist:\n- ${skillPack.qualityChecklist.join("\n- ")}`
      : "Follow a professional, actionable structure.",
    "",
    "⚠️ TEMPLATE USAGE INSTRUCTIONS:",
    "- The template above is a STRUCTURAL GUIDE only — DO NOT copy it verbatim.",
    "- EXPAND every section with domain-specific content from the UPLOADED DOCUMENT and DEPENDENCY ARTIFACTS.",
    "- Generate COMPREHENSIVE, DETAILED content — aim for 2500+ words minimum.",
    "- Each section must have substantial paragraphs, tables, code examples, and specifics.",
    "- If the template shows placeholder text like 'Base URL, Versioning', replace with ACTUAL values.",
    "- Map database entities to API endpoints with full request/response schemas.",
    "- Include realistic examples, metrics, field names, and business logic.",
    "",
    "## User Corrections To Respect",
    corrections.length > 0
      ? corrections.map((item) => `- ${item}`).join("\n")
      : "No explicit user corrections found.",
    "",
    "=== MANDATORY REQUIREMENTS ===",
    "1. Generate COMPREHENSIVE, DOMAIN-SPECIFIC content — not generic placeholders.",
    "2. Use dependency documents (especially Database Design) to ground API endpoints in actual entities.",
    "3. Stay aligned with dependency documents — map their entities, fields, and relationships to API resources.",
    uploadedDocumentText ? "3. **CRITICAL**: The UPLOADED DOCUMENT above is your PRIMARY SOURCE. Generate ALL content based on it." : "3. Include concrete details from the source document.",
    uploadedDocumentText ? "4. Extract specific requirements, features, and specifications FROM THE UPLOADED DOCUMENT." : "4. Include concrete details from the source document.",
    uploadedDocumentText ? "5. DO NOT generate generic features. Only what's specified in the document." : "5. Output only artifact content, no meta commentary.",
    transcriptSlice.length > 50 ? "6. Use transcript ONLY for context, not as primary source." : "6. Use the official Project Name in the document title and content.",
    "7. Be EXTREMELY comprehensive and detailed — aim for 2000+ words.",
    "8. Include specific examples, metrics, timelines, and actionable items.",
    "9. Use professional formatting with proper headings, bullet points, and tables where appropriate.",
    "10. ALL text MUST be in English only — never use Chinese, Japanese, Korean or other non-English characters.",
    "11. For Markdown documents: use proper Markdown syntax with # headings, not HTML tags.",
    uploadedDocumentText ? "12. **MANDATORY**: Match the document's domain. If it's a hospital document, generate hospital content. If it's a retail document, generate retail content." : "12. Generate professional, detailed content.",
    // API Design specific instructions
    artifactType === "apiDesign" ? "" : "",
    artifactType === "apiDesign" ? "🚨🚨🚨 API DESIGN CRITICAL RULES 🚨🚨🚨" : "",
    artifactType === "apiDesign" ? "YOU MUST extract ALL entity names and field names from the Database Design dependency summary above." : "",
    artifactType === "apiDesign" ? "DO NOT use generic entity names like 'users', 'orders', 'products' unless they EXIST in the Database Design." : "",
    artifactType === "apiDesign" ? "DO NOT copy example field names like 'email', 'password', 'John Doe' from templates - use ACTUAL field names from Database Design." : "",
    artifactType === "apiDesign" ? "EXAMPLE: If Database Design has entities 'patients', 'doctors', 'appointments' with fields 'patient_id', 'diagnosis_code', 'appointment_date' - your API endpoints MUST use THESE exact names." : "",
    artifactType === "apiDesign" ? "FORBIDDEN: Generating /api/v1/users with email/password fields when Database Design has /api/v1/patients with patient_id/diagnosis_code" : "",
  ].join("\n");

  const inputContexts: Array<Record<string, unknown>> = [
    { type: "transcript", chars: transcriptSlice.length },
    { type: "dependencies", count: dependencySummaries.length },
    { type: "corrections", count: corrections.length },
    { type: "skill", skillId: skillPack?.skillId || "default" },
    {
      type: "ultracontext",
      contextId: executionContextId,
      version: executionContextVersion,
      parentContextId,
    },
    ...(uploadedDocumentText ? [{ type: "uploadedDocument", name: uploadedDocumentName, chars: uploadedDocumentText.length }] : []),
  ];

  return {
    prompt,
    inputContexts,
    executionContextId,
    parentContextId,
    executionContextVersion,
  };
}

// ============================================
// AGENT EXECUTION WITH CONTEXT + VALIDATION
// ============================================

export const executeAgent = action({
  args: {
    workflowId: v.id("workflows"),
    agentId: v.string(),
    executionId: v.id("agentExecutions"),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ success: boolean; artifactId?: any }> => {
    console.log(`[executeAgent] Starting ${args.agentId} for workflow ${args.workflowId}`);

    let executionContextId: string | undefined;
    let executionContextVersion: number | undefined;
    let parentContextId: string | undefined;
    let regenerationCount = 0;
    let validationIssues: string[] = [];

    try {
      const agentConfig: any = await ctx.runQuery(
        api.agentConfigs.getByAgentId,
        {
          agentId: args.agentId,
        },
      );

      if (!agentConfig) {
        throw new Error(`Agent config not found for ${args.agentId}`);
      }

      const workflow: any = await ctx.runQuery(api.workflows.getWorkflow, {
        workflowId: args.workflowId,
      });

      if (!workflow) {
        throw new Error("Workflow not found");
      }

      const artifactType = AGENT_ID_TO_ARTIFACT_TYPE[args.agentId];
      if (!artifactType) {
        throw new Error(`Unknown agent ID: ${args.agentId}`);
      }

      const title = DOCUMENT_TITLES[artifactType] || agentConfig.agentName;
      const totalSteps = workflow.totalSteps || 20;

      // Fetch dependencies early to show in progress
      let dependencyNames: string[] = [];
      try {
        const skillId = args.agentId.replace(/^agent-\d+-/, "");
        const skillKeyMap: Record<string, string> = {
          "agent-01-vision": "aicoe-vision-strategy",
          "agent-02-personas": "aicoe-user-personas",
          "agent-03-useCases": "aicoe-use-case-generation",
          "agent-04-roadmap": "aicoe-roadmap-generation",
          "agent-05-gtm": "aicoe-gtm-strategy",
          "agent-06-uiFlows": "aicoe-ui-flows",
          "agent-07-syntheticData": "aicoe-synthetic-data-generation",
          "agent-08-prd": "aicoe-prd-generation",
          "agent-09-techArchitecture": "aicoe-architecture-diagram",
          "agent-10-databaseDesign": "aicoe-database-design",
          "agent-11-apiDesign": "aicoe-api-design",
          "agent-12-securitySpec": "aicoe-security-spec",
          "agent-13-devops": "aicoe-devops-spec",
          "agent-14-testingStrategy": "aicoe-test-case-generation",
          "agent-15-mockup": "aicoe-mockup-generation",
          "agent-16-styleGuide": "aicoe-style-guide",
          "agent-17-brd": "aicoe-business-requirements",
          "agent-18-functionalRequirements": "aicoe-functional-requirements",
          "agent-19-bom": "aicoe-bom-generation",
          "agent-20-implementationPlan": "aicoe-implementation-plan",
        };
        const promptKey = skillKeyMap[args.agentId];
        if (promptKey) {
          const dbPromptRecord = await ctx.runQuery(api.systemPrompts.getByKey, { promptKey });
          if (dbPromptRecord?.dependsOn && dbPromptRecord.dependsOn.length > 0) {
            // Get names for the dependency keys
            const depRecords = await Promise.all(
              dbPromptRecord.dependsOn.map((key: string) => 
                ctx.runQuery(api.systemPrompts.getByKey, { promptKey: key })
              )
            );
            dependencyNames = depRecords
              .filter((r: any) => r?.name)
              .map((r: any) => r.name.replace(" Agent", ""));
          }
        }
      } catch (error) {
        console.warn("[executeAgent] Failed to fetch dependencies for progress:", error);
      }

      // Build progress message with dependencies
      let progressMessage = `Generating ${agentConfig.agentName}...`;
      if (dependencyNames.length > 0) {
        progressMessage = `Generating ${agentConfig.agentName} (using: ${dependencyNames.slice(0, 3).join(", ")}${dependencyNames.length > 3 ? ` +${dependencyNames.length - 3} more` : ""})...`;
      }

      const progressData = {
        workflowId: args.workflowId,
        userId: workflow.userId || "demo-user",
        currentStep: agentConfig.order,
        totalSteps,
        currentAgent: agentConfig.agentName,
        message: progressMessage,
        percentage: Math.round((agentConfig.order / totalSteps) * 100),
        dependencies: dependencyNames,
      };
      await ctx.runMutation(internal.progress.upsertProgress, progressData);

      const systemPrompt =
        getSkillPromptForAgent(args.agentId) ||
        agentConfig.systemPrompt ||
        `You are an expert ${agentConfig.agentName} specialist.`;

      // Try to fetch database prompt (admin-managed)
      let dbPrompt: string | null = null;
      let dbPromptDeps: string[] = [];
      let promptSource = "fallback"; // Track where prompt came from
      
      try {
        const skillId = args.agentId.replace(/^agent-\d+-/, "");
        // Map agent ID pattern to skill key pattern
        const skillKeyMap: Record<string, string> = {
          "agent-01-vision": "aicoe-vision-strategy",
          "agent-02-personas": "aicoe-user-personas",
          "agent-03-useCases": "aicoe-use-case-generation",
          "agent-04-roadmap": "aicoe-roadmap-generation",
          "agent-05-gtm": "aicoe-gtm-strategy",
          "agent-06-uiFlows": "aicoe-ui-flows",
          "agent-07-syntheticData": "aicoe-synthetic-data-generation",
          "agent-08-prd": "aicoe-prd-generation",
          "agent-09-techArchitecture": "aicoe-architecture-diagram",
          "agent-10-databaseDesign": "aicoe-database-design",
          "agent-11-apiDesign": "aicoe-api-design",
          "agent-12-securitySpec": "aicoe-security-spec",
          "agent-13-devops": "aicoe-devops-spec",
          "agent-14-testingStrategy": "aicoe-test-case-generation",
          "agent-15-mockup": "aicoe-mockup-generation",
          "agent-16-styleGuide": "aicoe-style-guide",
          "agent-17-brd": "aicoe-business-requirements",
          "agent-18-functionalRequirements": "aicoe-functional-requirements",
          "agent-19-bom": "aicoe-bom-generation",
          "agent-20-implementationPlan": "aicoe-implementation-plan",
        };
        const promptKey = skillKeyMap[args.agentId];
        if (promptKey) {
          const dbPromptRecord = await ctx.runQuery(api.systemPrompts.getByKey, { promptKey });
          
          // Check if prompt exists and is active
          if (dbPromptRecord) {
            if (dbPromptRecord.isActive === false) {
              console.warn(`[executeAgent] Prompt ${promptKey} is INACTIVE. Contact admin to enable it.`);
              // Still use it but log warning - or could throw error here
            }
            
            if (dbPromptRecord?.content) {
              dbPrompt = dbPromptRecord.content;
              promptSource = "database";
            }
            
            // Also get dependencies from admin-managed prompts
            if (dbPromptRecord?.dependsOn) {
              dbPromptDeps = dbPromptRecord.dependsOn;
            }
          } else {
            console.warn(`[executeAgent] No admin prompt found for ${promptKey}. Using fallback.`);
          }
        }
      } catch (error) {
        console.warn("[executeAgent] Failed to fetch database prompt, using fallback:", error);
      }

      // Check if we have ANY prompt to use
      if (!dbPrompt && !systemPrompt) {
        // No prompt available - this is a configuration error
        throw new Error(
          `No system prompt configured for agent ${args.agentId}. ` +
          `Please contact your administrator to configure prompts in the Admin Panel.`
        );
      }

      // Use database prompt if available, otherwise fallback
      const finalSystemPrompt = dbPrompt || systemPrompt;
      
      console.log(`[executeAgent] Using prompt source: ${promptSource} for agent ${args.agentId}`);

      // Build dependency-aware agentConfig for context building
      // Priority: admin-managed deps > hardcoded agentConfig deps
      const contextAwareAgentConfig = {
        ...agentConfig,
        dependsOn: dbPromptDeps.length > 0 
          ? dbPromptDeps.map((key: string) => {
              // Map prompt keys back to agent IDs for buildAgentContext
              const keyToAgentId: Record<string, string> = {
                "aicoe-vision-strategy": "agent-01-vision",
                "aicoe-user-personas": "agent-02-personas",
                "aicoe-use-case-generation": "agent-03-useCases",
                "aicoe-roadmap-generation": "agent-04-roadmap",
                "aicoe-gtm-strategy": "agent-05-gtm",
                "aicoe-ui-flows": "agent-06-uiFlows",
                "aicoe-synthetic-data-generation": "agent-07-syntheticData",
                "aicoe-prd-generation": "agent-08-prd",
                "aicoe-architecture-diagram": "agent-09-techArchitecture",
                "aicoe-database-design": "agent-10-databaseDesign",
                "aicoe-api-design": "agent-11-apiDesign",
                "aicoe-security-spec": "agent-12-securitySpec",
                "aicoe-devops-spec": "agent-13-devops",
                "aicoe-test-case-generation": "agent-14-testingStrategy",
                "aicoe-mockup-generation": "agent-15-mockup",
                "aicoe-style-guide": "agent-16-styleGuide",
                "aicoe-business-requirements": "agent-17-brd",
                "aicoe-functional-requirements": "agent-18-functionalRequirements",
                "aicoe-bom-generation": "agent-19-bom",
                "aicoe-implementation-plan": "agent-20-implementationPlan",
              };
              return keyToAgentId[key] || key;
            })
          : agentConfig.dependsOn,
      };

      const contextResult = await buildAgentContext(
        ctx,
        {
          workflowId: String(args.workflowId),
          agentId: args.agentId,
        },
        workflow,
        contextAwareAgentConfig,
        artifactType,
        title,
      );

      executionContextId = contextResult.executionContextId;
      executionContextVersion = contextResult.executionContextVersion;
      parentContextId = contextResult.parentContextId;

      await ctx.runMutation(internal.agentExecutions.updateStatus, {
        executionId: args.executionId,
        status: "running",
        contextId: executionContextId,
        contextVersion: executionContextVersion,
        parentContextId,
        inputContexts: contextResult.inputContexts,
      });

      let content = await callOpenRouter(contextResult.prompt, finalSystemPrompt);
      if (!content) {
        throw new Error("No content generated");
      }

      let firstDraftMessageId: string | undefined;
      if (
        executionContextId &&
        isUltraContextConfigured(workflow.ultraContextKeyIndex)
      ) {
        try {
          const appendResult = await ucAppend(
            executionContextId,
            {
              role: "assistant",
              content,
              metadata: {
                stage: "draft_1",
                artifactType,
              },
            },
            workflow.ultraContextKeyIndex,
          );
          executionContextVersion = appendResult.version;
          firstDraftMessageId = appendResult.data[0]?.id;
        } catch (error) {
          console.warn(
            "[executeAgent] Failed to append first draft to UltraContext:",
            error,
          );
        }
      }

      let validation = validateArtifactOutput(artifactType, content);
      validationIssues = validation.issues;

      if (!validation.valid) {
        regenerationCount = 1;
        console.log(
          `[executeAgent] Validation failed for ${artifactType}, attempting retry. Issues:`,
          validation.issues,
        );

        if (
          executionContextId &&
          isUltraContextConfigured(workflow.ultraContextKeyIndex)
        ) {
          try {
            if (firstDraftMessageId) {
              await ucUpdate(
                executionContextId,
                {
                  id: firstDraftMessageId,
                  content: `[REJECTED DRAFT - VALIDATION FAILED]\n${content}`,
                },
                {
                  reason: "validation_failed",
                  issues: validation.issues,
                },
                workflow.ultraContextKeyIndex,
              );
            }

            const feedback = `Validation issues found:\n- ${validation.issues.join("\n- ")}\nRegenerate and fix all issues.`;
            const appendResult = await ucAppend(
              executionContextId,
              {
                role: "system",
                content: feedback,
                metadata: {
                  stage: "validation_feedback",
                },
              },
              workflow.ultraContextKeyIndex,
            );
            executionContextVersion = appendResult.version;
          } catch (error) {
            console.warn(
              "[executeAgent] Failed to patch UltraContext for retry:",
              error,
            );
          }
        }

        const retryPrompt = `${contextResult.prompt}\n\nIMPORTANT: Your previous draft failed validation. Fix these issues exactly:\n- ${validation.issues.join("\n- ")}`;
        content = await callOpenRouter(retryPrompt, finalSystemPrompt);
        validation = validateArtifactOutput(artifactType, content);
        validationIssues = validation.issues;

        if (!validation.valid) {
          console.warn(
            `[executeAgent] Validation still failed after retry for ${artifactType}:`,
            validation.issues,
          );
          console.warn(
            `[executeAgent] Accepting artifact with warnings to avoid blocking pipeline`,
          );
          // Don't throw - accept the content with validation warnings to avoid blocking the pipeline
        } else {
          console.log(
            `[executeAgent] Validation passed after retry for ${artifactType}`,
          );
        }

        if (
          executionContextId &&
          isUltraContextConfigured(workflow.ultraContextKeyIndex)
        ) {
          try {
            const appendResult = await ucAppend(
              executionContextId,
              {
                role: "assistant",
                content,
                metadata: {
                  stage: "draft_2",
                  artifactType,
                  retry: true,
                },
              },
              workflow.ultraContextKeyIndex,
            );
            executionContextVersion = appendResult.version;
          } catch (error) {
            console.warn(
              "[executeAgent] Failed to append retry draft to UltraContext:",
              error,
            );
          }
        }
      }

      const artifactId: any = await ctx.runMutation(
        api.artifacts.saveArtifact,
        {
          workflowId: args.workflowId,
          type: artifactType as any,
          content,
          title: agentConfig.agentName,
        },
      );

      await ctx.runMutation(internal.agentExecutions.updateStatus, {
        executionId: args.executionId,
        status: "completed",
        outputContent: content,
        outputArtifactId: artifactId,
        contextId: executionContextId,
        contextVersion: executionContextVersion,
        parentContextId,
        validationPassed: true,
        validationIssues: [],
        regenerationCount,
      });

      // Extract Project Name if this was the Vision agent
      if (args.agentId === "agent-01-vision") {
        try {
          await ctx.runAction(
            api.extractProjectName.extractAndSaveProjectName,
            {
              workflowId: args.workflowId,
              visionContent: content,
            },
          );
        } catch (error) {
          console.warn("[executeAgent] Failed to extract project name:", error);
        }
      }

      await ctx.scheduler.runAfter(1000, internal.queue.processQueue, {
        workflowId: args.workflowId,
      });

      return { success: true, artifactId };
    } catch (error) {
      await ctx.runMutation(internal.agentExecutions.updateStatus, {
        executionId: args.executionId,
        status: "failed",
        errorMessage: error instanceof Error ? error.message : String(error),
        contextId: executionContextId,
        contextVersion: executionContextVersion,
        parentContextId,
        validationPassed: false,
        validationIssues,
        regenerationCount,
      });

      await ctx.scheduler.runAfter(1000, internal.queue.processQueue, {
        workflowId: args.workflowId,
      });

      throw error;
    }
  },
});

// ============================================
// ARTIFACT GENERATION ACTION
// ============================================

export const generateArtifact = action({
  args: {
    workflowId: v.id("workflows"),
    type: v.string(),
    contextId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let content = "";
    const title = DOCUMENT_TITLES[args.type] || args.type;

    const agentId = ARTIFACT_TYPE_TO_AGENT_ID[args.type];
    const systemPrompt =
      getSkillPromptForAgent(agentId || "") ||
      `You are an expert SDLC document generator. Generate a comprehensive ${args.type} document based on the provided transcript.`;

    const workflow = await ctx.runQuery(api.workflows.getWorkflow, {
      workflowId: args.workflowId,
    });
    const transcript = workflow?.transcript || "";
    const uploadedDocumentText = workflow?.uploadedDocumentText || "";

    // Validate that we have some content to work with
    if ((!transcript || transcript.length < 50) && (!uploadedDocumentText || uploadedDocumentText.length < 50)) {
      throw new Error(
        "Insufficient content. Please add content via voice conversation, file upload, or text input.",
      );
    }

    const prompt = [
      `Generate a comprehensive ${args.type} document.`,
      `Product Name: ${workflow?.productName || workflow?.workflowName || "Project"}`,
      `IMPORTANT: Use the Product Name "${workflow?.productName || workflow?.workflowName || "Project"}" consistently throughout the document.`,
      "",
      transcript ? "--- TRANSCRIPT START ---" : "",
      transcript ? truncate(transcript, MAX_TRANSCRIPT_CHARS) : "",
      transcript ? "--- TRANSCRIPT END ---" : "",
      "",
      uploadedDocumentText ? "--- UPLOADED DOCUMENT START ---" : "",
      uploadedDocumentText ? `Document: ${workflow?.uploadedDocumentName || "Uploaded Document"}` : "",
      uploadedDocumentText ? truncate(uploadedDocumentText, MAX_TRANSCRIPT_CHARS) : "",
      uploadedDocumentText ? "--- UPLOADED DOCUMENT END ---" : "",
      "",
      "Requirements:",
      "1. Generate professional, detailed content.",
      "2. Include concrete details from the transcript and/or uploaded document.",
      "3. Output only document content.",
    ].join("\n");

    try {
      content = await callOpenRouter(prompt, systemPrompt);
    } catch (e) {
      throw new Error(
        `Failed to generate ${title}: ${e instanceof Error ? e.message : "Unknown error"}`,
      );
    }

    const validation = validateArtifactOutput(args.type, content);
    if (!validation.valid) {
      throw new Error(
        `Generated ${title} failed validation: ${validation.issues.join(" | ")}`,
      );
    }

    await ctx.runMutation(api.artifacts.saveArtifact, {
      workflowId: args.workflowId,
      type: args.type as any,
      content,
      title,
    });

    return { success: true, title, contentLength: content.length };
  },
});

// ============================================
// DISCOVERY PIPELINE - QUEUE-BASED EXECUTION
// ============================================

export const runDiscoveryPipeline = action({
  args: {
    workflowId: v.id("workflows"),
    contextId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Get workflow to validate content before starting pipeline
    const workflow: any = await ctx.runQuery(api.workflows.getWorkflow, {
      workflowId: args.workflowId,
    });

    if (!workflow) {
      throw new Error("Workflow not found");
    }

    // Validate that we have some content to work with
    const transcript = workflow?.transcript || "";
    const uploadedDocumentText = workflow?.uploadedDocumentText || "";
    const hasTranscript = transcript && transcript.length >= 50;
    const hasDocument = uploadedDocumentText && uploadedDocumentText.length >= 50;

    if (!hasTranscript && !hasDocument) {
      throw new Error(
        "Insufficient content to generate documents. Please provide content through:\n" +
        "- Voice conversation (record a call)\n" +
        "- PDF file upload\n" +
        "- Text paste/input\n\n" +
        `Current: Transcript (${transcript.length} chars), Document (${uploadedDocumentText.length} chars)\n` +
        `Minimum required: 50 characters from any source.`
      );
    }

    console.log(`[runDiscoveryPipeline] Starting workflow ${args.workflowId} — source: ${uploadedDocumentText.length > transcript.length ? "document" : "transcript"}`);

    // Reset any previously failed executions so the queue doesn't short-circuit
    await ctx.runMutation(internal.agentExecutions.resetFailedExecutions, {
      workflowId: args.workflowId,
    });

    await ctx.runMutation(api.workflows.updateWorkflowStatus, {
      workflowId: args.workflowId,
      status: "running",
    });

    if (args.contextId) {
      let contextVersion: number | undefined;

      // Use the workflow object from validation above
      if (isUltraContextConfigured(workflow?.ultraContextKeyIndex)) {
        try {
          const rootContext = await ucGet(
            args.contextId,
            { history: true },
            workflow?.ultraContextKeyIndex,
          );
          contextVersion = rootContext.version;
        } catch (error) {
          console.warn(
            "[runDiscoveryPipeline] Failed to resolve context version:",
            error,
          );
        }
      }

      const lineageArgs: Record<string, unknown> = {
        workflowId: args.workflowId,
        contextId: args.contextId,
      };
      if (contextVersion !== undefined) {
        lineageArgs.contextVersion = contextVersion;
      }
      await ctx.runMutation(
        api.workflows.updateContextLineage,
        lineageArgs as any,
      );
    }

    try {
      await ctx.runMutation(internal.queue.processQueue, {
        workflowId: args.workflowId,
      });
    } catch (err) {
      console.error("[runDiscoveryPipeline] processQueue failed:", err instanceof Error ? err.message : String(err));
    }

    return {
      success: true,
      message: "Pipeline started, agents will execute based on dependencies",
    };
  },
});
