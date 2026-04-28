/**
 * Mockup Service
 *
 * Service to generate mockup React project files from workflow artifacts.
 * Integrates with the Convex artifact system to automatically generate
 * React mockup projects when all prerequisites are complete.
 */

import { MockupGenerator, UseCase } from "./mockupGenerator";
import {
  writeFileSync,
  mkdirSync,
  existsSync,
  readFileSync,
  readdirSync,
} from "fs";
import { join } from "path";

interface Artifact {
  type: string;
  content: string;
  title?: string;
}

interface MockupGenerationResult {
  success: boolean;
  mockupFiles: string[];
  indexPath?: string;
  folderPath: string;
  error?: string;
}

interface SyntheticUserRow {
  name: string;
  email: string;
  role: string;
  status: string;
  lastSeen: string;
}

interface SyntheticMetricRow {
  label: string;
  value: string;
  change: string;
  up: boolean;
}

interface ParsedSyntheticSignals {
  users: SyntheticUserRow[];
  metrics: SyntheticMetricRow[];
}

// UltraContext integration types
export interface UltraContextMessage {
  id: string;
  index: number;
  metadata: Record<string, unknown>;
  role?: string;
  content?: string;
  timestamp?: number;
}

export interface UltraContextData {
  messages: UltraContextMessage[];
  version: number;
}

interface ConversationInsights {
  designPreferences: string[];
  userCorrections: string[];
  conversationTone: "formal" | "casual" | "technical" | "friendly";
  priorityFeatures: string[];
  mentionedBrands: string[];
  industryKeywords: string[];
}

/**
 * Extract insights from UltraContext conversation to enhance mockup generation
 * Analyzes raw conversation for design preferences, corrections, and priorities
 */
function extractConversationInsights(
  ultraContextData: UltraContextData | null,
): ConversationInsights {
  if (!ultraContextData?.messages?.length) {
    return {
      designPreferences: [],
      userCorrections: [],
      conversationTone: "friendly",
      priorityFeatures: [],
      mentionedBrands: [],
      industryKeywords: [],
    };
  }

  const insights: ConversationInsights = {
    designPreferences: [],
    userCorrections: [],
    conversationTone: "friendly",
    priorityFeatures: [],
    mentionedBrands: [],
    industryKeywords: [],
  };

  // Extract insights from all conversation messages
  for (const msg of ultraContextData.messages) {
    const content = String(msg.content || "").toLowerCase();

    // Extract design preferences
    if (
      content.includes("modern") ||
      content.includes("clean") ||
      content.includes("minimal") ||
      content.includes("sleek")
    ) {
      if (!insights.designPreferences.includes("modern"))
        insights.designPreferences.push("modern");
    }
    if (content.includes("professional") || content.includes("corporate")) {
      if (!insights.designPreferences.includes("professional"))
        insights.designPreferences.push("professional");
    }
    if (
      content.includes("friendly") ||
      content.includes("approachable") ||
      content.includes("warm")
    ) {
      if (!insights.designPreferences.includes("friendly"))
        insights.designPreferences.push("friendly");
    }
    if (content.includes("dark mode") || content.includes("dark theme")) {
      if (!insights.designPreferences.includes("dark-mode"))
        insights.designPreferences.push("dark-mode");
    }

    // Extract user corrections (important for accuracy)
    if (
      content.includes("actually") ||
      content.includes("no,") ||
      content.includes("i meant") ||
      content.includes("instead of") ||
      content.includes("sorry,") ||
      content.includes("correction:")
    ) {
      insights.userCorrections.push(String(msg.content));
    }

    // Extract priority features
    if (
      content.includes("important") ||
      content.includes("priority") ||
      content.includes("must have") ||
      content.includes("critical") ||
      content.includes("essential")
    ) {
      insights.priorityFeatures.push(String(msg.content));
    }

    // Extract mentioned brands (for styling reference)
    const brandPatterns = [
      "like airbnb",
      "like uber",
      "like slack",
      "like notion",
      "like figma",
      "like stripe",
    ];
    for (const pattern of brandPatterns) {
      if (
        content.includes(pattern) &&
        !insights.mentionedBrands.includes(pattern)
      ) {
        insights.mentionedBrands.push(pattern);
      }
    }

    // Extract industry keywords
    const industryKeywords = [
      "healthcare",
      "fintech",
      "ecommerce",
      "saas",
      "enterprise",
      "startup",
      "b2b",
      "b2c",
    ];
    for (const keyword of industryKeywords) {
      if (
        content.includes(keyword) &&
        !insights.industryKeywords.includes(keyword)
      ) {
        insights.industryKeywords.push(keyword);
      }
    }
  }

  // Determine overall conversation tone
  const allContent = ultraContextData.messages
    .map((m) => String(m.content || ""))
    .join(" ")
    .toLowerCase();

  if (
    allContent.includes("enterprise") ||
    allContent.includes("business") ||
    allContent.includes("corporate")
  ) {
    insights.conversationTone = "formal";
  } else if (
    allContent.includes("startup") ||
    allContent.includes("innovative") ||
    allContent.includes("creative")
  ) {
    insights.conversationTone = "casual";
  } else if (
    allContent.includes("api") ||
    allContent.includes("integration") ||
    allContent.includes("technical") ||
    allContent.includes("developers")
  ) {
    insights.conversationTone = "technical";
  } else {
    insights.conversationTone = "friendly";
  }

  return insights;
}

/**
 * Parse React/JSX components from mockup artifact content
 * Extracts JSX/React code blocks from the agent's markdown response
 */
function parseReactFromMockupContent(
  mockupContent: string,
): { filename: string; content: string }[] {
  const reactFiles: { filename: string; content: string }[] = [];

  // Pattern 1: Look for markdown code blocks with jsx/tsx/react
  const jsxBlockRegex = /```(?:jsx|tsx|javascript|js|react)\s*([\s\S]*?)```/gi;
  const matches = Array.from(mockupContent.matchAll(jsxBlockRegex));

  if (matches.length > 0) {
    console.log(`[MockupService] Found ${matches.length} React code blocks`);

    matches.forEach((match, index) => {
      const jsxContent = match[1].trim();

      // Try to extract component name from the code
      const componentMatch = jsxContent.match(
        /export\s+default\s+function\s+(\w+)/,
      );
      const filenameBase = componentMatch
        ? componentMatch[1]
        : `MockupScreen${index + 1}`;

      const filename = `${filenameBase}.jsx`;
      reactFiles.push({ filename, content: jsxContent });
    });
  }

  // Pattern 2: Look for React component code without code fences (starts with import or function)
  if (reactFiles.length === 0) {
    const trimmed = mockupContent.trim();
    if (
      trimmed.startsWith("import ") ||
      trimmed.includes("export default function") ||
      trimmed.includes("React.useState") ||
      trimmed.includes("className=")
    ) {
      console.log("[MockupService] Found inline React component code");
      const componentMatch = trimmed.match(
        /export\s+default\s+function\s+(\w+)/,
      );
      const name = componentMatch ? componentMatch[1] : "App";
      reactFiles.push({ filename: `${name}.jsx`, content: trimmed });
    }
  }

  // Pattern 3: Detect legacy HTML output but do not treat it as canonical.
  // Phase-1 contract is React-project generation; if only HTML is present,
  // we fall back to use case-driven screen generation below.
  if (reactFiles.length === 0) {
    const htmlRegex = /<!DOCTYPE html>[\s\S]*?<\/html>/gi;
    const htmlMatches = Array.from(mockupContent.matchAll(htmlRegex));

    if (htmlMatches.length > 0) {
      console.warn(
        `[MockupService] Found ${htmlMatches.length} legacy HTML block(s); ignoring for canonical React generation.`,
      );
    }
  }

  if (reactFiles.length === 0) {
    console.log(
      "[MockupService] No React or HTML found in content, will generate from use cases",
    );
  }

  return reactFiles;
}

/**
 * Sanitize text from artifacts - remove unwanted XML/component tags
 * This fixes issues where AI-generated content contains tags like </component>
 */
function sanitizeText(text: string | undefined): string {
  if (!text) return "";
  return text
    .replace(/<\/?[A-Za-z][A-Za-z0-9]*[^>]*>/g, "")
    .replace(/&lt;\/?component&gt;/g, "")
    .replace(/&lt;\/?[A-Za-z][A-Za-z0-9]*[^>]*&gt;/g, "")
    .trim();
}

/**
 * Parse use cases from use-cases.xml artifact content
 */
function parseUseCasesFromXML(xmlContent: string): UseCase[] {
  const useCases: UseCase[] = [];

  // Simple XML parser - extract use case data
  const useCaseMatches =
    xmlContent.match(/<UseCase[^>]*>[\s\S]*?<\/UseCase>/gi) || [];

  useCaseMatches.forEach((ucBlock, index) => {
    const idMatch = ucBlock.match(/id=['"]([^'"]+)['"]/);
    const titleMatch = ucBlock.match(/<Title[^>]*>([^<]+)<\/Title>/);
    const descriptionMatch = ucBlock.match(
      /<Description[^>]*>([^<]+)<\/Description>/,
    );

    // Extract actors
    const actorMatches = ucBlock.match(/<Actor[^>]*>([^<]+)<\/Actor>/gi) || [];
    const actors = actorMatches.map((a) =>
      sanitizeText(a.replace(/<Actor[^>]*>([^<]+)<\/Actor>/, "$1")),
    );

    // Extract steps
    const stepMatches = ucBlock.match(/<Step[^>]*>[\s\S]*?<\/Step>/gi) || [];
    const steps = stepMatches.map((step, stepIndex) => {
      const actionMatch = step.match(/<Action[^>]*>([^<]+)<\/Action>/);
      const responseMatch = step.match(/<Response[^>]*>([^<]+)<\/Response>/);
      return {
        stepNumber: stepIndex + 1,
        action: sanitizeText(actionMatch?.[1]) || `Step ${stepIndex + 1}`,
        expectedResponse: responseMatch ? sanitizeText(responseMatch[1]) : undefined,
      };
    });

    if (idMatch || titleMatch) {
      useCases.push({
        id: idMatch ? idMatch[1] : `UC${String(index + 1).padStart(3, "0")}`,
        title: sanitizeText(titleMatch?.[1]) || `Use Case ${index + 1}`,
        description: sanitizeText(descriptionMatch?.[1]) || "",
        actors: actors.length > 0 ? actors : ["User"],
        steps:
          steps.length > 0
            ? steps
            : [
                {
                  stepNumber: 1,
                  action: "User action",
                  expectedResponse: "System response",
                },
              ],
      });
    }
  });

  return useCases;
}

/**
 * Parse use cases from PRD markdown content
 */
function parseUseCasesFromPRD(prdContent: string): UseCase[] {
  const useCases: UseCase[] = [];

  // Look for use case sections in markdown
  const sections = prdContent.split(/\n##+/g);

  sections.forEach((section, index) => {
    if (section.toLowerCase().includes("use case") || section.match(/^UC\d+/)) {
      const lines = section.trim().split("\n");
      const titleMatch = lines[0].match(/^(UC\d+[:\s-]+)?(.+)/);
      const title = sanitizeText(titleMatch?.[2]) || `Use Case ${index + 1}`;

      // Extract description (first paragraph)
      const descriptionMatch = section.match(
        /(?:^|\n)([^#\n]+(?:\n[^#\n]+){0,2})/,
      );
      const description = sanitizeText(descriptionMatch?.[1]) || "";

      useCases.push({
        id: `UC${String(index + 1).padStart(3, "0")}`,
        title,
        description,
        actors: ["User", "System"],
        steps: [
          {
            stepNumber: 1,
            action: "Initialize workflow",
            expectedResponse: "System ready",
          },
          {
            stepNumber: 2,
            action: "User completes task",
            expectedResponse: "Task completed",
          },
        ],
      });
    }
  });

  return useCases;
}

/**
 * Extract project name from PRD
 */
function extractProjectName(prdContent: string): string {
  const titleMatch = prdContent.match(/^#\s+(.+)$/m);
  return titleMatch ? titleMatch[1].trim() : "Genesis Project";
}

/**
 * Main service function to generate mockups from artifacts.
 * ALWAYS generates a multi-screen React project by combining:
 *  1. The agent's mockup component (Dashboard / main screen)
 *  2. Auto-generated screens from use cases, PRD, UI flows, personas etc.
 *  3. Common app screens (analytics, settings, notifications, etc.)
 */
export async function generateMockupsFromArtifacts(
  artifacts: Artifact[],
  workflowId: string,
  docsPath: string = join(process.cwd(), "docs"),
  ultraContextData?: UltraContextData, // NEW: Direct UltraContext integration
): Promise<MockupGenerationResult> {
  try {
    console.log(
      "[MockupService] Starting multi-screen React mockup generation for workflow:",
      workflowId,
    );

    // NEW: Extract conversation insights from UltraContext for better output quality
    const conversationInsights = extractConversationInsights(
      ultraContextData || null,
    );
    console.log("[MockupService] Conversation insights:", {
      designPreferences: conversationInsights.designPreferences,
      tone: conversationInsights.conversationTone,
      corrections: conversationInsights.userCorrections.length,
      priorityFeatures: conversationInsights.priorityFeatures.length,
    });

    // Ensure docs directory exists
    if (!existsSync(docsPath)) {
      mkdirSync(docsPath, { recursive: true });
    }

    // ─── 1. Collect agent-provided React components ─────────────────────
    const mockupArtifact = artifacts.find((a) => a.type === "mockup");
    let agentComponents: { filename: string; content: string }[] = [];

    if (mockupArtifact) {
      console.log(
        "[MockupService] Found mockup artifact, extracting components…",
      );
      agentComponents = parseReactFromMockupContent(mockupArtifact.content);
    }

    // ─── 2. Parse use cases from all available sources ──────────────────
    let useCases: UseCase[] = [];

    const useCasesArtifact = artifacts.find(
      (a) =>
        a.type === "useCases" || a.title?.toLowerCase().includes("use case"),
    );
    const visionArtifact = artifacts.find((a) => a.type === "vision");
    const brdArtifact = artifacts.find((a) => a.type === "brd");
    const functionalRequirementsArtifact = artifacts.find(
      (a) => a.type === "functionalRequirements",
    );
    const prdArtifact = artifacts.find(
      (a) =>
        a.type === "prd" ||
        a.title?.toLowerCase().includes("prd") ||
        a.title?.toLowerCase().includes("product requirements"),
    );
    const uiFlowsArtifact = artifacts.find((a) => a.type === "uiFlows");
    const personasArtifact = artifacts.find((a) => a.type === "personas");
    const syntheticDataArtifact = artifacts.find(
      (a) => a.type === "syntheticData",
    );

    if (useCasesArtifact) {
      useCases = parseUseCasesFromXML(useCasesArtifact.content);
      if (useCases.length === 0) {
        useCases = parseUseCasesFromMarkdown(useCasesArtifact.content);
      }
    }
    if (useCases.length === 0 && prdArtifact) {
      useCases = parseUseCasesFromPRD(prdArtifact.content);
    }

    // Extract extra screen ideas from UI flows
    const extraScreens = uiFlowsArtifact
      ? parseScreensFromUIFlows(uiFlowsArtifact.content)
      : [];

    // Extract personas for user-management screen
    const personaNames = personasArtifact
      ? parsePersonaNames(personasArtifact.content)
      : [];

    // Extract project name
    const projectName = prdArtifact
      ? extractProjectName(prdArtifact.content)
      : "Genesis Project";

    // Extract features from PRD for dynamic screen content
    const features = prdArtifact
      ? parseFeaturesFromPRD(prdArtifact.content)
      : [];

    // Extract detailed UI flow data
    const flowDetails = uiFlowsArtifact
      ? parseUIFlowDetails(uiFlowsArtifact.content)
      : [];

    // Extract additional context signals from other artifacts
    const visionThemes = visionArtifact
      ? parseVisionThemes(visionArtifact.content)
      : [];
    const businessRequirements = brdArtifact
      ? parseRequirementLines(brdArtifact.content, "BR")
      : [];
    const functionalRequirements = functionalRequirementsArtifact
      ? parseRequirementLines(functionalRequirementsArtifact.content, "FR")
      : [];
    const syntheticSignals = syntheticDataArtifact
      ? parseSyntheticSignals(syntheticDataArtifact.content)
      : { users: [], metrics: [] };

    console.log(
      `[MockupService] Collected: ${agentComponents.length} agent components, ${useCases.length} use cases, ${extraScreens.length} UI flow screens, ${personaNames.length} personas, ${features.length} PRD features, ${flowDetails.length} flow details, ${businessRequirements.length} BR items, ${functionalRequirements.length} FR items, ${visionThemes.length} vision themes, ${syntheticSignals.users.length} synthetic users, ${syntheticSignals.metrics.length} synthetic metrics`,
    );

    // ─── 3. Build the complete React project ────────────────────────────
    const workflowFolderPath = join(docsPath, workflowId, "mockups");
    const srcPath = join(workflowFolderPath, "src");
    const componentsPath = join(srcPath, "components");
    const pagesPath = join(srcPath, "pages");
    if (!existsSync(componentsPath))
      mkdirSync(componentsPath, { recursive: true });
    if (!existsSync(pagesPath)) mkdirSync(pagesPath, { recursive: true });

    // All page entries: { id, label, componentName, filename }
    const pages: {
      id: string;
      label: string;
      componentName: string;
      filename: string;
    }[] = [];

    // ─── 3a. Save agent's component as "Dashboard" page ─────────────────
    if (agentComponents.length > 0) {
      agentComponents.forEach((comp, idx) => {
        let compName = comp.filename.replace(".jsx", "");
        // Handle reserved component names by renaming both file and component
        let filename = comp.filename;
        if (RESERVED_COMPONENT_NAMES.has(compName)) {
          compName = `${compName}View`;
          filename = `${compName}.jsx`;
          // Also rename the component function inside the file
          const oldPattern = new RegExp(`export default function ${comp.filename.replace('.jsx', '')}`, 'g');
          const newDecl = `export default function ${compName}`;
          comp.content = comp.content.replace(oldPattern, newDecl);
        }
        const filePath = join(pagesPath, filename);
        writeFileSync(filePath, comp.content, "utf-8");
        pages.push({
          id: idx === 0 ? "dashboard" : `page-${idx}`,
          label:
            idx === 0
              ? "Dashboard"
              : compName.replace(/([A-Z])/g, " $1").trim(),
          componentName: compName,
          filename: filename,
        });
      });
    }

    // ─── 3b. Generate screens from use cases ────────────────────────────
    if (useCases.length > 0) {
      useCases.forEach((uc, idx) => {
        const compName = toComponentName(uc.title) || `UseCase${idx + 1}`;
        const filename = `${compName}.jsx`;
        const code = buildUseCaseScreen(uc, compName, projectName);
        writeFileSync(join(pagesPath, filename), code, "utf-8");
        pages.push({
          id: uc.id,
          label: uc.title,
          componentName: compName,
          filename,
        });
      });
    }

    // ─── 3c. Generate common app screens ────────────────────────────────
    // Only generate screens that don't duplicate existing use case titles
    const existingLabels = new Set(pages.map((p) => p.label.toLowerCase()));

    const commonScreens = [
      {
        id: "analytics",
        label: "Analytics",
        gen: () =>
          buildAnalyticsScreen(projectName, features, useCases, {
            visionThemes,
            businessRequirements,
            functionalRequirements,
            syntheticMetrics: syntheticSignals.metrics,
          }),
      },
      {
        id: "users",
        label: "User Management",
        gen: () =>
          buildUserManagementScreen(
            projectName,
            personaNames,
            syntheticSignals.users,
          ),
      },
      {
        id: "settings",
        label: "Settings",
        gen: () =>
          buildSettingsScreen(
            projectName,
            features,
            functionalRequirements,
            businessRequirements,
            visionThemes,
          ),
      },
      {
        id: "notifications",
        label: "Notifications",
        gen: () =>
          buildNotificationsScreen(
            projectName,
            features,
            useCases,
            businessRequirements,
          ),
      },
    ];

    // Add UI-flow derived screens (with detailed flow steps)
    extraScreens.forEach((screen, idx) => {
      if (!existingLabels.has(screen.toLowerCase())) {
        const flowData = flowDetails.find((f) =>
          f.name.toLowerCase().includes(screen.toLowerCase().split(" ")[0]),
        );
        commonScreens.push({
          id: `flow-${idx}`,
          label: screen,
          gen: () =>
            buildGenericScreen(
              screen,
              projectName,
              flowData?.steps || [],
              functionalRequirements,
              businessRequirements,
            ),
        });
      }
    });

    for (const screen of commonScreens) {
      if (existingLabels.has(screen.label.toLowerCase())) continue;
      const compName = toComponentName(screen.label);
      const filename = `${compName}.jsx`;
      writeFileSync(join(pagesPath, filename), screen.gen(), "utf-8");
      pages.push({
        id: screen.id,
        label: screen.label,
        componentName: compName,
        filename,
      });
      existingLabels.add(screen.label.toLowerCase());
    }

    // If we still have no pages at all, create one default dashboard
    if (pages.length === 0) {
      const code = buildFallbackDashboard(projectName);
      writeFileSync(join(pagesPath, "Dashboard.jsx"), code, "utf-8");
      pages.push({
        id: "dashboard",
        label: "Dashboard",
        componentName: "Dashboard",
        filename: "Dashboard.jsx",
      });
    }

    console.log(`[MockupService] Total pages: ${pages.length}`);

    // ─── 3d. Write App.jsx with sidebar navigation ──────────────────────
    writeAppShell(srcPath, pages, projectName);

    // ─── 3e. Write project scaffolding files ────────────────────────────
    writeProjectScaffold(workflowFolderPath, srcPath, projectName);

    const files = getAllProjectFiles(workflowFolderPath);

    console.log(
      `[MockupService] Multi-screen React project complete! ${files.length} files generated.`,
    );

    return {
      success: true,
      mockupFiles: files,
      indexPath: `docs/${workflowId}/mockups/index.html`,
      folderPath: workflowFolderPath,
    };
  } catch (error) {
    console.error("[MockupService] Error generating mockups:", error);
    return {
      success: false,
      mockupFiles: [],
      folderPath: join(docsPath, workflowId, "mockups"),
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * Get all files in the project folder recursively
 */
function getAllProjectFiles(folderPath: string): string[] {
  if (!existsSync(folderPath)) return [];
  const results: string[] = [];
  const entries = readdirSync(folderPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (entry.name === "node_modules") continue;
      const subFiles = getAllProjectFiles(join(folderPath, entry.name));
      results.push(...subFiles.map((f) => `${entry.name}/${f}`));
    } else {
      results.push(entry.name);
    }
  }
  return results;
}

/**
 * Check if mockups exist for a workflow
 */
export function checkMockupsExist(
  workflowId: string,
  docsPath: string = join(process.cwd(), "docs"),
): boolean {
  const workflowFolderPath = join(docsPath, workflowId, "mockups");
  if (!existsSync(workflowFolderPath)) return false;
  // Check for index.html, .jsx files, or package.json
  const files = readdirSync(workflowFolderPath);
  return files.some(
    (f) =>
      f === "index.html" ||
      f.endsWith(".jsx") ||
      f.endsWith(".html") ||
      f === "package.json",
  );
}

/**
 * Get list of mockup files for a workflow
 */
export function getMockupFiles(
  workflowId: string,
  docsPath: string = join(process.cwd(), "docs"),
): string[] {
  const workflowFolderPath = join(docsPath, workflowId, "mockups");
  if (!existsSync(workflowFolderPath)) return [];
  return getAllProjectFiles(workflowFolderPath);
}

// ─── Additional parsers ─────────────────────────────────────────────────

/** Parse use cases from generic markdown (bullet lists, numbered lists) */
function parseUseCasesFromMarkdown(content: string): UseCase[] {
  const useCases: UseCase[] = [];
  // Match "## UC001: Title" or "### Title" patterns
  const sectionRegex = /^#{2,3}\s+(?:UC\d+[:\s-]+)?(.+)$/gm;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = sectionRegex.exec(content)) !== null) {
    const title = sanitizeText(match[1]?.trim());
    if (!title || title.length < 3) continue;
    // grab text after heading up to next heading
    const start = match.index + match[0].length;
    const nextHeading = content.indexOf("\n##", start);
    const block = content
      .slice(start, nextHeading === -1 ? undefined : nextHeading)
      .trim();
    const bullets = block.match(/^[-*]\s+(.+)$/gm) || [];
    const steps = bullets.slice(0, 6).map((b, si) => ({
      stepNumber: si + 1,
      action: sanitizeText(b.replace(/^[-*]\s+/, "").trim()),
    }));
    useCases.push({
      id: `UC${String(++idx).padStart(3, "0")}`,
      title,
      description: sanitizeText(block.split("\n")[0]) || title,
      actors: ["User", "System"],
      steps: steps.length > 0 ? steps : [{ stepNumber: 1, action: title }],
    });
  }
  return useCases;
}

/** Extract screen / page names from UI Flows markdown */
function parseScreensFromUIFlows(content: string): string[] {
  const screens = new Set<string>();
  // Match "Screen: X" or "Page: X" or "--> X Screen"
  const patterns = [
    /(?:screen|page|view)\s*[:—–-]\s*(.+)/gi,
    /-->\s*(.+?)\s*(?:screen|page|view)/gi,
    /^#{2,3}\s+(.+?)\s*(?:screen|page|view)?$/gm,
  ];
  for (const pat of patterns) {
    let m: RegExpExecArray | null;
    while ((m = pat.exec(content)) !== null) {
      const name = sanitizeText(m[1]?.trim());
      if (name && name.length > 2 && name.length < 50) screens.add(name);
    }
  }
  return Array.from(screens).slice(0, 8);
}

/** Extract persona names from Personas artifact */
function parsePersonaNames(content: string): string[] {
  const names: string[] = [];
  const patterns = [
    /^#{2,3}\s+(?:Persona\s*\d*[:\s-]+)?(.+)$/gm,
    /\*\*Name\*\*\s*[:—–-]\s*(.+)/gi,
    /Name\s*:\s*(.+)/gi,
  ];
  for (const pat of patterns) {
    let m: RegExpExecArray | null;
    while ((m = pat.exec(content)) !== null) {
      const name = sanitizeText(m[1]?.trim());
      if (name && name.length > 1 && name.length < 40 && !names.includes(name))
        names.push(name);
    }
  }
  return names.slice(0, 6);
}

function normalizeLabel(input: string): string {
  return input
    .replace(/<\/?[A-Za-z][A-Za-z0-9]*[^>]*>/g, "")
    .replace(/&lt;\/?component&gt;/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function parseRequirementLines(content: string, prefix: "BR" | "FR"): string[] {
  const lines = content.split("\n");
  const collected = new Set<string>();
  const headingRegex = new RegExp(
    `^#{2,5}\\s*${prefix}\\s*[- ]?\\d+\\s*[:.-]\\s*(.+)$`,
    "i",
  );
  const boldRegex = new RegExp(
    `^[-*]\\s*\\*\\*${prefix}\\s*[- ]?\\d+\\*\\*\\s*[:.-]\\s*(.+)$`,
    "i",
  );
  const plainRegex = new RegExp(
    `^${prefix}\\s*[- ]?\\d+\\s*[:.-]\\s*(.+)$`,
    "i",
  );

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const match =
      line.match(headingRegex) ||
      line.match(boldRegex) ||
      line.match(plainRegex);
    if (!match?.[1]) continue;
    const normalized = match[1]
      .replace(/[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (normalized.length >= 4 && normalized.length <= 120) {
      collected.add(normalized);
    }
  }

  return Array.from(collected).slice(0, 12);
}

function parseVisionThemes(content: string): string[] {
  const themes = new Set<string>();
  const lines = content.split("\n");

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const headingMatch = line.match(/^#{2,4}\s+(.+)$/);
    if (headingMatch) {
      const heading = headingMatch[1].replace(/[*_`]/g, "").trim();
      if (
        /(vision|mission|pillar|objective|value|strategy|north star|goal)/i.test(
          heading,
        )
      ) {
        themes.add(heading);
      }
      continue;
    }

    const bulletMatch = line.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      const bullet = bulletMatch[1]
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (bullet.length >= 8 && bullet.length <= 120 && !bullet.includes("|")) {
        themes.add(bullet);
      }
    }
  }

  return Array.from(themes).slice(0, 10);
}

function tryParseJsonPayload(content: string): unknown | null {
  const trimmed = content.trim();
  if (!trimmed) return null;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
}

function collectObjectRecords(
  input: unknown,
  records: Array<Record<string, unknown>>,
): void {
  if (Array.isArray(input)) {
    for (const item of input) {
      collectObjectRecords(item, records);
    }
    return;
  }

  if (!input || typeof input !== "object") return;

  const obj = input as Record<string, unknown>;
  const values = Object.values(obj);
  if (values.some((v) => typeof v === "string" || typeof v === "number")) {
    records.push(obj);
  }

  for (const value of values) {
    collectObjectRecords(value, records);
  }
}

function parseSyntheticSignals(content: string): ParsedSyntheticSignals {
  const parsed = tryParseJsonPayload(content);
  if (!parsed) {
    return { users: [], metrics: [] };
  }

  const records: Array<Record<string, unknown>> = [];
  collectObjectRecords(parsed, records);
  if (records.length === 0) {
    return { users: [], metrics: [] };
  }

  const users: SyntheticUserRow[] = [];
  const lastSeenValues = [
    "Just now",
    "12 min ago",
    "1 hour ago",
    "Yesterday",
    "2 days ago",
  ];
  const statusValues = ["Active", "Active", "Active", "Inactive", "Pending"];

  for (let i = 0; i < records.length && users.length < 8; i += 1) {
    const row = records[i];
    const name =
      (row.name as string) ||
      (row.fullName as string) ||
      (row.full_name as string) ||
      (row.userName as string) ||
      (row.username as string) ||
      (row.customerName as string) ||
      "";

    const email =
      (row.email as string) ||
      (row.userEmail as string) ||
      (row.user_email as string) ||
      "";

    const role = ((row.role as string) || (row.userRole as string) || "Member")
      .toString()
      .trim();

    if (!name && !email) continue;

    const finalName = name
      ? normalizeLabel(String(name))
      : String(email).split("@")[0];
    const finalEmail =
      email ||
      `${finalName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@example.com`;

    users.push({
      name: finalName,
      email: finalEmail,
      role: role || "Member",
      status: statusValues[users.length % statusValues.length],
      lastSeen: lastSeenValues[users.length % lastSeenValues.length],
    });
  }

  const numericFields = new Map<string, number>();
  for (const row of records.slice(0, 20)) {
    for (const [key, value] of Object.entries(row)) {
      if (typeof value === "number" && Number.isFinite(value)) {
        if (!numericFields.has(key)) {
          numericFields.set(key, value);
        }
      }
    }
  }

  const metricTrends = ["+8.4%", "+4.1%", "-1.8%", "+12.2%", "+2.9%"];
  const metrics: SyntheticMetricRow[] = Array.from(numericFields.entries())
    .slice(0, 6)
    .map(([key, value], idx) => ({
      label: normalizeLabel(key),
      value: Number.isInteger(value)
        ? value.toLocaleString()
        : value.toFixed(2),
      change: metricTrends[idx % metricTrends.length],
      up: !metricTrends[idx % metricTrends.length].startsWith("-"),
    }));

  return { users, metrics };
}

/** Extract key features / capabilities from PRD */
function parseFeaturesFromPRD(content: string): string[] {
  const features: string[] = [];
  // Bullet points under "Features" / "Capabilities" / "Key Features" headings
  const featureSection = content.match(
    /#{2,3}\s+(?:key\s+)?(?:features|capabilities|core\s+features)[\s\S]*?(?=\n#{2,3}\s|$)/i,
  );
  if (featureSection) {
    const bullets = featureSection[0].match(/^[-*]\s+(.+)$/gm) || [];
    bullets.forEach((b) => {
      const text = b
        .replace(/^[-*]\s+/, "")
        .replace(/\*\*/g, "")
        .trim();
      if (text.length > 3 && text.length < 80) features.push(text);
    });
  }
  // Also try numbered lists
  if (features.length === 0) {
    const numbered = content.match(/^\d+\.\s+(.+)$/gm) || [];
    numbered.forEach((b) => {
      const text = b
        .replace(/^\d+\.\s+/, "")
        .replace(/\*\*/g, "")
        .trim();
      if (text.length > 3 && text.length < 80) features.push(text);
    });
  }
  return features.slice(0, 10);
}

/** Extract flow details: { name, steps[] } from UI Flows */
function parseUIFlowDetails(
  content: string,
): { name: string; steps: string[] }[] {
  const flows: { name: string; steps: string[] }[] = [];
  const sections = content.split(/\n#{2,3}\s+/);
  sections.forEach((sec) => {
    const lines = sec.trim().split("\n");
    const name = lines[0]?.replace(/[*_`#]/g, "").trim();
    if (!name || name.length < 3) return;
    const steps: string[] = [];
    for (const line of lines.slice(1)) {
      const cleaned = line
        .replace(/^[-*]\s+/, "")
        .replace(/^\d+\.\s+/, "")
        .replace(/-->/g, "→")
        .trim();
      if (cleaned.length > 3 && cleaned.length < 100) steps.push(cleaned);
    }
    if (steps.length > 0) flows.push({ name, steps: steps.slice(0, 8) });
  });
  return flows;
}

// ─── Screen builders ────────────────────────────────────────────────────

/** Reserved identifiers that would clash with React globals in the generated App shell */
const RESERVED_COMPONENT_NAMES = new Set([
  'React', 'Component', 'Fragment', 'App', 'AppShell',
]);

function toComponentName(title: string): string {
  // First sanitize the title to remove any unwanted tags
  const sanitized = normalizeLabel(title);
  const name = sanitized
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
  if (RESERVED_COMPONENT_NAMES.has(name)) return `${name}Page`;
  return name;
}

function esc(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/`/g, "\\`")
    .replace(/\n/g, " ");
}

function buildUseCaseScreen(
  uc: UseCase,
  compName: string,
  _projectName: string,
): string {
  const stepsJsx = uc.steps
    .map(
      (s, i) => `
            <div key={${i}} className={\`flex gap-4 p-4 rounded-lg border cursor-pointer transition-all \${activeStep===${i}?'bg-blue-50 border-blue-300 shadow-sm':'bg-white border-gray-200 hover:border-gray-300'}\`} onClick={()=>setActiveStep(${i})}>
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">${s.stepNumber}</div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">${esc(s.action)}</p>
                ${s.expectedResponse ? `<p className="text-sm text-gray-500 mt-1">${esc(s.expectedResponse)}</p>` : ""}
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 mt-1" />
            </div>`,
    )
    .join("\n");

  return `import React from 'react';
import { ChevronRight, Users, Layers, CheckCircle2 } from 'lucide-react';

export default function ${compName}() {
  const [activeStep, setActiveStep] = React.useState(0);
  const progress = Math.round(((activeStep + 1) / ${uc.steps.length}) * 100);

  return (
    <div className="space-y-6 p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-700 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-sm font-semibold">${uc.id}</span>
          <span className="text-sm text-gray-300">${uc.steps.length} Steps</span>
        </div>
        <h1 className="text-2xl font-bold mb-2">${esc(uc.title)}</h1>
        <p className="text-gray-300 text-sm">${esc(uc.description)}</p>
      </div>

      {/* Progress */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Workflow Progress</span>
          <span className="text-sm font-bold text-blue-600">{progress}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full transition-all" style={{width: progress + '%'}} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Steps */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2"><Layers className="w-5 h-5" /> Workflow Steps</h2>
${stepsJsx}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Users className="w-4 h-4" /> Actors</h3>
            <div className="flex flex-wrap gap-2">
              ${uc.actors.map((a) => `<span className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700">${esc(a)}</span>`).join("\n              ")}
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Success Criteria</h3>
            <p className="text-sm text-green-700">All ${uc.steps.length} workflow steps completed successfully with expected system responses.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
`;
}

function buildAnalyticsScreen(
  projectName: string,
  features: string[],
  useCases: UseCase[],
  context: {
    visionThemes: string[];
    businessRequirements: string[];
    functionalRequirements: string[];
    syntheticMetrics: SyntheticMetricRow[];
  },
): string {
  const contextSignals = [
    ...features,
    ...useCases.map((u) => u.title),
    ...context.businessRequirements,
    ...context.functionalRequirements,
    ...context.visionThemes,
  ];
  const uniqueSignals = Array.from(
    new Set(contextSignals.map((s) => s.trim()).filter(Boolean)),
  );

  const metricItems: string[] = [];
  context.syntheticMetrics.slice(0, 4).forEach((metric, idx) => {
    const icons = ["TrendingUp", "BarChart3", "Users", "Clock"];
    metricItems.push(
      `  { label: '${esc(metric.label)}', value: '${esc(metric.value)}', change: '${esc(metric.change)}', up: ${metric.up}, icon: ${icons[idx % 4]} }`,
    );
  });

  uniqueSignals.slice(0, 4 - metricItems.length).forEach((signal, i) => {
    const short = signal.length > 25 ? signal.slice(0, 22) + "…" : signal;
    const values = [
      "2,847",
      "1,429",
      "94.2%",
      "3.8s",
      "856",
      "12.5K",
      "$48.2K",
      "342",
    ][i % 8];
    const changes = ["+12.5%", "-3.2%", "+8.7%", "-1.4%"][i % 4];
    const icons = ["TrendingUp", "BarChart3", "Users", "Clock"];
    metricItems.push(
      `  { label: '${esc(short)}', value: '${values}', change: '${changes}', up: ${i % 3 !== 1}, icon: ${icons[i % 4]} }`,
    );
  });

  if (metricItems.length === 0) {
    metricItems.push(
      "  { label: 'Total Users', value: '2,847', change: '+12.5%', up: true, icon: Users }",
      "  { label: 'Active Sessions', value: '1,429', change: '+5.7%', up: true, icon: BarChart3 }",
    );
  }

  // Build top pages from use cases, requirements, and major features
  const topPageSources =
    useCases.length > 0
      ? useCases.map((uc) => uc.title)
      : uniqueSignals.slice(0, 5);
  const topPageItems = topPageSources.slice(0, 5).map((name, i) => {
    const slug =
      "/" +
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 20);
    const views = [8420, 6190, 4850, 2340, 1920][i % 5];
    const bounce = ["24%", "31%", "28%", "45%", "18%"][i % 5];
    return `  { page: '${slug}', label: '${esc(name.length > 30 ? name.slice(0, 27) + "…" : name)}', views: ${views}, bounce: '${bounce}' }`;
  });
  if (topPageItems.length === 0) {
    topPageItems.push(
      "  { page: '/dashboard', label: 'Dashboard', views: 8420, bounce: '24%' }",
    );
  }

  return `import React from 'react';
import { TrendingUp, BarChart3, Users, Clock, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const metrics = [
${metricItems.join(",\n")}
];

const chartData = [
  { month: 'Jul', value: 65 }, { month: 'Aug', value: 72 }, { month: 'Sep', value: 58 },
  { month: 'Oct', value: 84 }, { month: 'Nov', value: 91 }, { month: 'Dec', value: 78 },
  { month: 'Jan', value: 95 },
];

const topPages = [
${topPageItems.join(",\n")}
];

export default function Analytics() {
  const [period, setPeriod] = React.useState('7d');
  const maxVal = Math.max(...chartData.map(d => d.value));

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">${esc(projectName)} Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Performance overview across key areas</p>
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {['24h', '7d', '30d', '90d'].map(p => (
            <button key={p} onClick={() => setPeriod(p)} className={\`px-3 py-1.5 text-xs font-medium rounded-md transition-colors \${period === p ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}\`}>{p}</button>
          ))}
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(metricItems.length, 4)} gap-4">
        {metrics.map(m => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <Icon className="w-5 h-5 text-gray-400" />
                <span className={\`inline-flex items-center gap-0.5 text-xs font-semibold \${m.up ? 'text-green-600' : 'text-red-500'}\`}>
                  {m.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {m.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{m.value}</p>
              <p className="text-xs text-gray-500 mt-1">{m.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Usage Trend</h2>
          <div className="flex items-end gap-3 h-48">
            {chartData.map(d => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-500 font-medium">{d.value}</span>
                <div className="w-full bg-blue-500 rounded-t transition-all hover:bg-blue-600" style={{ height: (d.value / maxVal * 100) + '%' }} />
                <span className="text-xs text-gray-400">{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top areas */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Areas</h2>
          <div className="space-y-3">
            {topPages.map((p, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.label}</p>
                  <p className="text-xs text-gray-400">{p.views.toLocaleString()} interactions</p>
                </div>
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{p.bounce}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
`;
}

function buildUserManagementScreen(
  projectName: string,
  personaNames: string[],
  syntheticUsers: SyntheticUserRow[] = [],
): string {
  const sampleUsers =
    syntheticUsers.length > 0
      ? syntheticUsers.map(
          (user) =>
            `{ name: '${esc(user.name)}', email: '${esc(user.email)}', role: '${esc(user.role)}', status: '${esc(user.status)}', lastSeen: '${esc(user.lastSeen)}' }`,
        )
      : personaNames.length > 0
        ? personaNames.map(
            (name, i) =>
              `{ name: '${esc(name)}', email: '${name.toLowerCase().replace(/\s/g, ".")}@example.com', role: '${["Admin", "Manager", "Editor", "Viewer"][i % 4]}', status: '${i % 3 === 0 ? "Inactive" : "Active"}', lastSeen: '${["2 hours ago", "Just now", "Yesterday", "3 days ago"][i % 4]}' }`,
          )
        : [
            "{ name: 'Sarah Chen', email: 'sarah.chen@example.com', role: 'Admin', status: 'Active', lastSeen: 'Just now' }",
            "{ name: 'James Wilson', email: 'james.w@example.com', role: 'Manager', status: 'Active', lastSeen: '2 hours ago' }",
            "{ name: 'Priya Sharma', email: 'priya.s@example.com', role: 'Editor', status: 'Active', lastSeen: 'Yesterday' }",
            "{ name: 'Alex Kim', email: 'alex.kim@example.com', role: 'Viewer', status: 'Inactive', lastSeen: '5 days ago' }",
            "{ name: 'Maria Garcia', email: 'maria.g@example.com', role: 'Editor', status: 'Active', lastSeen: '1 hour ago' }",
          ];

  return `import React from 'react';
import { Search, Plus, MoreVertical, Filter, Mail, Shield, User } from 'lucide-react';

const users = [
  ${sampleUsers.join(",\n  ")}
];

export default function UserManagement() {
  const [search, setSearch] = React.useState('');
  const [roleFilter, setRoleFilter] = React.useState('All');
  const roles = ['All', 'Admin', 'Manager', 'Editor', 'Viewer'];

  const filtered = users.filter(u =>
    (roleFilter === 'All' || u.role === roleFilter) &&
    (u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">{users.length} team members</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {roles.map(r => (
            <button key={r} onClick={() => setRoleFilter(r)} className={\`px-3 py-1.5 text-xs font-medium rounded-md transition-colors \${roleFilter === r ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}\`}>{r}</button>
          ))}
        </div>
      </div>

      {/* User table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">User</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Role</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-3">Last Seen</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center text-sm font-bold text-gray-600">{u.name.split(' ').map(n => n[0]).join('')}</div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4"><span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600"><Shield className="w-3 h-3" />{u.role}</span></td>
                <td className="px-6 py-4"><span className={\`inline-block px-2 py-0.5 rounded-full text-xs font-medium \${u.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}\`}>{u.status}</span></td>
                <td className="px-6 py-4 text-sm text-gray-500">{u.lastSeen}</td>
                <td className="px-6 py-4 text-right"><button className="p-1 text-gray-400 hover:text-gray-600"><MoreVertical className="w-4 h-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
`;
}

function buildSettingsScreen(
  projectName: string,
  features: string[],
  functionalRequirements: string[] = [],
  businessRequirements: string[] = [],
  visionThemes: string[] = [],
): string {
  const settingSignals = Array.from(
    new Set([
      ...features,
      ...functionalRequirements,
      ...businessRequirements,
      ...visionThemes,
    ]),
  );

  // Build integration items from product/context signals
  const integrationItems = settingSignals.slice(0, 5).map((f, i) => {
    const short = f.length > 30 ? f.slice(0, 27) + "…" : f;
    return `{ label: '${esc(short)}', enabled: ${i < 3}, desc: 'Configure ${esc(f.toLowerCase())}' }`;
  });
  if (integrationItems.length === 0) {
    integrationItems.push(
      "{ label: 'Email Notifications', enabled: true, desc: 'Configure email alerts' }",
      "{ label: 'API Access', enabled: true, desc: 'Manage API endpoints' }",
      "{ label: 'Webhooks', enabled: false, desc: 'Configure webhooks' }",
    );
  }

  return `import React from 'react';
import { User, Bell, Shield, Palette, Globe, Key, Save, ChevronRight, Settings2, ToggleLeft, ToggleRight } from 'lucide-react';

const sections = [
  { id: 'general', label: 'General', icon: Settings2, desc: '${esc(projectName)} configuration and platform defaults' },
  { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Configure alerts and email preferences' },
  { id: 'security', label: 'Security', icon: Shield, desc: 'Password, 2FA, and session management' },
  { id: 'appearance', label: 'Appearance', icon: Palette, desc: 'Theme, language, and display settings' },
  { id: 'integrations', label: 'Integrations', icon: Globe, desc: 'Connected services and modules' },
  { id: 'api', label: 'API Keys', icon: Key, desc: 'Manage API access tokens' },
];

const featureToggles = [
  ${integrationItems.join(",\n  ")}
];

export default function Settings() {
  const [active, setActive] = React.useState('general');
  const [saved, setSaved] = React.useState(false);
  const [toggles, setToggles] = React.useState(featureToggles.map(f => f.enabled));
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const flipToggle = (idx) => { const next = [...toggles]; next[idx] = !next[idx]; setToggles(next); };

  return (
    <div className="flex h-full">
      {/* Settings sidebar */}
      <div className="w-64 border-r border-gray-200 p-4 space-y-1">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">${esc(projectName)} Settings</h2>
        {sections.map(s => {
          const Icon = s.icon;
          return (
            <button key={s.id} onClick={() => setActive(s.id)} className={\`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors \${active === s.id ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}\`}>
              <Icon className="w-4 h-4" />
              <span>{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Settings content */}
      <div className="flex-1 p-8 max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{sections.find(s => s.id === active)?.label}</h1>
        <p className="text-sm text-gray-500 mb-8">{sections.find(s => s.id === active)?.desc}</p>

        {active === 'general' && (
          <div className="space-y-6">
            {[{ label: 'Project Name', value: '${esc(projectName)}' }, { label: 'Environment', value: 'Production' }, { label: 'Region', value: 'US-East-1' }, { label: 'Timezone', value: 'UTC' }].map(f => (
              <div key={f.label}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                <input defaultValue={f.value} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
          </div>
        )}

        {active === 'integrations' && (
          <div className="space-y-4">
            {featureToggles.map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <button onClick={() => flipToggle(i)} className="text-gray-400">
                  {toggles[i] ? <ToggleRight className="w-8 h-8 text-blue-600" /> : <ToggleLeft className="w-8 h-8" />}
                </button>
              </div>
            ))}
          </div>
        )}

        {active === 'notifications' && (
          <div className="space-y-4">
            {['Email notifications', 'Push notifications', 'Weekly summary', 'Error alerts', 'Security alerts'].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-gray-100">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item}</p>
                  <p className="text-xs text-gray-500">Receive {item.toLowerCase()}</p>
                </div>
                <button className={\`w-10 h-6 rounded-full transition-colors \${i < 3 ? 'bg-blue-600' : 'bg-gray-200'}\`}>
                  <div className={\`w-4 h-4 bg-white rounded-full shadow transition-transform \${i < 3 ? 'translate-x-5' : 'translate-x-1'}\`} />
                </button>
              </div>
            ))}
          </div>
        )}

        {active === 'security' && (
          <div className="space-y-4">
            {[{ label: 'Change Password', desc: 'Last changed 30 days ago' }, { label: 'Two-Factor Authentication', desc: 'Enabled via authenticator app' }, { label: 'Active Sessions', desc: '3 devices currently logged in' }].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            ))}
          </div>
        )}

        {!['general', 'integrations', 'notifications', 'security'].includes(active) && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg font-medium">Coming Soon</p>
            <p className="text-sm mt-1">This section is under development.</p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-200">
          <button onClick={handleSave} className={\`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors \${saved ? 'bg-green-600 text-white' : 'bg-gray-900 text-white hover:bg-gray-800'}\`}>
            <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
`;
}

function buildNotificationsScreen(
  projectName: string,
  features: string[],
  useCases: UseCase[],
  businessRequirements: string[] = [],
): string {
  // Build notification items dynamically from features & use cases
  const notifItems: string[] = [];
  useCases.slice(0, 3).forEach((uc, i) => {
    const types = ["success", "info", "alert"];
    const times = ["5 min ago", "1 hour ago", "3 hours ago"];
    notifItems.push(
      `  { id: ${i + 1}, type: '${types[i % 3]}', title: '${esc(uc.title)} completed', desc: 'Workflow "${esc(uc.title)}" has been processed with ${uc.steps.length} steps.', time: '${times[i]}', read: false }`,
    );
  });
  features.slice(0, 3).forEach((f, i) => {
    const types = ["info", "alert", "success"];
    const times = ["Yesterday", "2 days ago", "3 days ago"];
    notifItems.push(
      `  { id: ${notifItems.length + 1}, type: '${types[i % 3]}', title: '${esc(f)} update', desc: 'The ${esc(f.toLowerCase())} module has been updated with new configuration.', time: '${times[i]}', read: true }`,
    );
  });
  businessRequirements.slice(0, 2).forEach((br, i) => {
    notifItems.push(
      `  { id: ${notifItems.length + 1}, type: '${i % 2 === 0 ? "info" : "success"}', title: 'Business requirement update', desc: '${esc(br.length > 90 ? br.slice(0, 87) + "…" : br)}', time: '${i === 0 ? "Today" : "Yesterday"}', read: ${i !== 0} }`,
    );
  });
  if (notifItems.length === 0) {
    notifItems.push(
      `  { id: 1, type: 'alert', title: '${esc(projectName)} maintenance scheduled', desc: 'Scheduled maintenance window coming up.', time: '5 min ago', read: false }`,
      `  { id: 2, type: 'success', title: 'Deployment completed', desc: 'Latest version has been deployed to production.', time: '1 hour ago', read: false }`,
      `  { id: 3, type: 'info', title: 'Weekly report ready', desc: 'Your ${esc(projectName)} weekly analytics report is now available.', time: '2 days ago', read: true }`,
    );
  }

  return `import React from 'react';
import { Bell, Check, CheckCheck, AlertCircle, Info, Package, User, Clock } from 'lucide-react';

const notifications = [
${notifItems.join(",\n")}
];

const typeConfig = {
  alert: { icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-50' },
  success: { icon: Check, color: 'text-green-500', bg: 'bg-green-50' },
  info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-50' },
};

export default function Notifications() {
  const [items, setItems] = React.useState(notifications);
  const [filter, setFilter] = React.useState('all');
  const unread = items.filter(n => !n.read).length;

  const markAllRead = () => setItems(items.map(n => ({ ...n, read: true })));
  const markRead = (id) => setItems(items.map(n => n.id === id ? { ...n, read: true } : n));

  const filtered = filter === 'all' ? items : filter === 'unread' ? items.filter(n => !n.read) : items.filter(n => n.read);

  return (
    <div className="space-y-6 p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">${esc(projectName)} Notifications</h1>
          {unread > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unread}</span>}
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium">
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
        {[['all', 'All'], ['unread', 'Unread'], ['read', 'Read']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)} className={\`px-4 py-1.5 text-xs font-medium rounded-md transition-colors \${filter === val ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}\`}>{label}</button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No notifications</p>
          </div>
        ) : filtered.map(n => {
          const cfg = typeConfig[n.type] || typeConfig.info;
          const Icon = cfg.icon;
          return (
            <div key={n.id} onClick={() => markRead(n.id)} className={\`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all \${n.read ? 'bg-white border-gray-100 opacity-70' : 'bg-white border-gray-200 shadow-sm hover:shadow-md'}\`}>
              <div className={\`w-10 h-10 rounded-full flex items-center justify-center \${cfg.bg}\`}><Icon className={\`w-5 h-5 \${cfg.color}\`} /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={\`text-sm \${n.read ? 'text-gray-600' : 'text-gray-900 font-semibold'}\`}>{n.title}</p>
                  {!n.read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{n.desc}</p>
                <p className="text-xs text-gray-400 mt-2 flex items-center gap-1"><Clock className="w-3 h-3" />{n.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
`;
}

function buildGenericScreen(
  screenName: string,
  projectName: string,
  flowSteps: string[] = [],
  functionalRequirements: string[] = [],
  businessRequirements: string[] = [],
): string {
  const compName = toComponentName(screenName);
  const requirementSignals = [
    ...functionalRequirements,
    ...businessRequirements,
  ];

  // Build items from actual flow steps or generate contextual placeholders
  const itemEntries =
    flowSteps.length > 0
      ? flowSteps.map((step, i) => {
          const statuses = [
            "Active",
            "Pending",
            "Active",
            "Completed",
            "Active",
          ];
          const priorities = ["High", "Medium", "Low", "High", "Medium"];
          return `  { id: ${i + 1}, title: '${esc(step)}', status: '${statuses[i % 5]}', date: 'Feb ${10 - i}, 2026', priority: '${priorities[i % 5]}' }`;
        })
      : requirementSignals.length > 0
        ? requirementSignals.slice(0, 5).map((req, i) => {
            const statuses = [
              "Active",
              "Pending",
              "Active",
              "Completed",
              "Active",
            ];
            const priorities = ["High", "Medium", "Low", "High", "Medium"];
            return `  { id: ${i + 1}, title: '${esc(req)}', status: '${statuses[i % 5]}', date: 'Feb ${10 - i}, 2026', priority: '${priorities[i % 5]}' }`;
          })
        : [1, 2, 3, 4, 5].map((i) => {
            const statuses = [
              "Active",
              "Pending",
              "Active",
              "Completed",
              "Active",
            ];
            const priorities = ["High", "Medium", "Low", "High", "Medium"];
            return `  { id: ${i}, title: '${esc(screenName)} — Task ${i}', status: '${statuses[i % 5]}', date: 'Feb ${10 - i}, 2026', priority: '${priorities[i % 5]}' }`;
          });

  const hasSteps = flowSteps.length > 0;
  const hasRequirementSignals = requirementSignals.length > 0;
  const descText = hasSteps
    ? `${flowSteps.length} workflow steps for ${esc(screenName)}`
    : hasRequirementSignals
      ? `${Math.min(requirementSignals.length, 5)} requirement-driven items for ${esc(screenName)}`
      : `Manage ${esc(screenName.toLowerCase())} items`;

  return `import React from 'react';
import { Search, Filter, Plus, ChevronRight, MoreVertical, Layers } from 'lucide-react';

const items = [
${itemEntries.join(",\n")}
];

const statusColors = { Active: 'bg-green-100 text-green-700', Pending: 'bg-amber-100 text-amber-700', Completed: 'bg-gray-100 text-gray-600' };

export default function ${compName}() {
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('All');
  const statuses = ['All', ...new Set(items.map(i => i.status))];
  const filtered = items.filter(i =>
    (statusFilter === 'All' || i.status === statusFilter) &&
    i.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">${esc(screenName)}</h1>
          <p className="text-sm text-gray-500 mt-1">${descText}</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800"><Plus className="w-4 h-4" /> Add New</button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search ${esc(screenName.toLowerCase())}..." className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {statuses.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)} className={\`px-3 py-1.5 text-xs font-medium rounded-md transition-colors \${statusFilter === s ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}\`}>{s}</button>
          ))}
        </div>
      </div>

      ${
        hasSteps
          ? `{/* Flow Overview */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <h2 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2"><Layers className="w-4 h-4" /> Flow Steps</h2>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-2 flex-shrink-0">
              <div className={\\\`px-3 py-1.5 rounded-full text-xs font-medium border \\\${item.status === 'Completed' ? 'bg-green-50 border-green-200 text-green-700' : item.status === 'Active' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-200 text-gray-600'}\\\`}>
                {item.title.length > 25 ? item.title.slice(0, 22) + '…' : item.title}
              </div>
              {i < items.length - 1 && <ChevronRight className="w-3 h-3 text-gray-300" />}
            </div>
          ))}
        </div>
      </div>`
          : ""
      }

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {filtered.map(item => (
          <div key={item.id} className="flex items-center justify-between px-6 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{item.title}</p>
              <p className="text-xs text-gray-400 mt-0.5">{item.date} · Priority: {item.priority}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={\`px-2 py-0.5 rounded-full text-xs font-medium \${statusColors[item.status] || 'bg-gray-100 text-gray-600'}\`}>{item.status}</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
`;
}

function buildFallbackDashboard(projectName: string): string {
  return `import React from 'react';
import { LayoutDashboard, TrendingUp, Users, Package, Clock } from 'lucide-react';

export default function Dashboard() {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold text-gray-900">${esc(projectName)} Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[{ label: 'Total Users', value: '2,847', icon: Users }, { label: 'Active Orders', value: '184', icon: Package }, { label: 'Revenue', value: '$48.2K', icon: TrendingUp }, { label: 'Avg Response', value: '1.2s', icon: Clock }].map(m => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="bg-white border border-gray-200 rounded-xl p-5">
              <Icon className="w-5 h-5 text-gray-400 mb-3" />
              <p className="text-2xl font-bold text-gray-900">{m.value}</p>
              <p className="text-xs text-gray-500 mt-1">{m.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
`;
}

// ─── App shell & project scaffold ───────────────────────────────────────

function writeAppShell(
  srcPath: string,
  pages: {
    id: string;
    label: string;
    componentName: string;
    filename: string;
  }[],
  projectName: string,
): void {
  const imports = pages
    .map((p) => `import ${p.componentName} from './pages/${p.filename.replace('.jsx', '')}';`)
    .join("\n");
  const tabEntries = pages
    .map(
      (p) =>
        `  { id: '${p.id}', label: '${esc(p.label)}', Component: ${p.componentName} }`,
    )
    .join(",\n");

  const appCode = `import React from 'react';
import { LayoutDashboard, ChevronRight, Menu, X } from 'lucide-react';
${imports}

const pages = [
${tabEntries}
];

export default function AppShell() {
  const [activePage, setActivePage] = React.useState(pages[0]?.id || '');
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const ActiveComponent = pages.find(p => p.id === activePage)?.Component || (() => <div className="p-8 text-gray-400">Select a page</div>);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top navbar */}
      <nav className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 hover:bg-gray-100 rounded-lg lg:hidden">
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <LayoutDashboard className="w-6 h-6 text-gray-900" />
          <h1 className="text-lg font-bold text-gray-900">${esc(projectName)}</h1>
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full hidden sm:inline">v1.0</span>
        </div>
        <div className="text-sm text-gray-500">{pages.length} Screens</div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={\`\${sidebarOpen ? 'w-60' : 'w-0 overflow-hidden'} bg-white border-r border-gray-200 transition-all duration-200 flex-shrink-0\`}>
          <div className="p-4">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Pages</h2>
            <nav className="space-y-1">
              {pages.map(page => (
                <button
                  key={page.id}
                  onClick={() => setActivePage(page.id)}
                  className={\`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center justify-between transition-colors \${
                    activePage === page.id ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                  }\`}
                >
                  <span className="truncate">{page.label}</span>
                  {activePage === page.id && <ChevronRight className="w-4 h-4 flex-shrink-0" />}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          <ActiveComponent />
        </main>
      </div>
    </div>
  );
}
`;

  writeFileSync(join(srcPath, "App.jsx"), appCode, "utf-8");
}

function writeProjectScaffold(
  projectRoot: string,
  srcPath: string,
  projectName: string,
): void {
  // package.json - optimized for fast install with pinned versions
  const pkg = {
    name: projectName.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-mockups",
    version: "1.0.0",
    private: true,
    type: "module",
    scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
    dependencies: {
      react: "18.2.0",
      "react-dom": "18.2.0",
      "lucide-react": "0.294.0",
    },
    devDependencies: {
      "@vitejs/plugin-react": "4.2.0",
      vite: "5.0.0",
      tailwindcss: "3.4.0",
      postcss: "8.4.32",
      autoprefixer: "10.4.16",
    },
  };
  writeFileSync(
    join(projectRoot, "package.json"),
    JSON.stringify(pkg, null, 2),
    "utf-8",
  );

  // .npmrc for faster installs
  writeFileSync(
    join(projectRoot, ".npmrc"),
    `registry=https://registry.npmmirror.com
prefer-offline=true
fetch-retries=5
fetch-retry-mintimeout=5000
fetch-retry-maxtimeout=30000
`,
    "utf-8",
  );

  writeFileSync(
    join(projectRoot, "vite.config.js"),
    `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nexport default defineConfig({ plugins: [react()], server: { port: 3000, open: true } });\n`,
  );

  writeFileSync(
    join(projectRoot, "tailwind.config.js"),
    `export default {\n  content: ["./index.html", "./src/**/*.{js,jsx}"],\n  theme: { extend: { fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] } } },\n  plugins: [],\n};\n`,
  );

  writeFileSync(
    join(projectRoot, "postcss.config.js"),
    `export default { plugins: { tailwindcss: {}, autoprefixer: {} } };\n`,
  );

  writeFileSync(
    join(srcPath, "index.css"),
    `@tailwind base;\n@tailwind components;\n@tailwind utilities;\nbody { margin: 0; font-family: 'Inter', sans-serif; }\n`,
  );

  writeFileSync(
    join(srcPath, "index.jsx"),
    `import React from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App';\nimport './index.css';\ncreateRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);\n`,
  );

  writeFileSync(
    join(projectRoot, "index.html"),
    `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>${projectName} Mockups</title>\n  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">\n</head>\n<body>\n  <div id="root"></div>\n  <script type="module" src="/src/index.jsx"></script>\n</body>\n</html>\n`,
  );
}
