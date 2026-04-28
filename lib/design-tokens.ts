// ============================================
// CONSOLIDATED DESIGN TOKENS
// ============================================
// Single source of truth for all Genesis design system values.
// Referenced by both the frontend (Tailwind/CSS) and Convex agent prompts.

export const COLORS = {
  primary: "#000000",
  accent: "#FF0000",
  background: "#FFFFFF",
  text: "#1A1A1A",
  secondary: "#F5F5F5",
  // Extended palette for renderers
  surface: "#FAFAFA",
  border: "#E5E5E5",
  muted: "#6B7280",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",
} as const;

export const COLORS_DARK = {
  primary: "#FFFFFF",
  accent: "#FF0000",
  background: "#000000",
  text: "#E5E5E5",
  secondary: "#111111",
  surface: "#0A0A0A",
  border: "rgba(255,255,255,0.1)",
  muted: "#9CA3AF",
  success: "#34D399",
  warning: "#FBBF24",
  error: "#F87171",
  info: "#60A5FA",
} as const;

export const FONTS = {
  heading: "'ReplicaLL', system-ui, sans-serif",
  body: "'ReplicaLL', system-ui, sans-serif",
  mono: "'ReplicaLLMono', 'Fira Code', monospace",
} as const;

export const SPACING = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  xxl: "48px",
} as const;

export const BORDER_RADIUS = {
  sm: "4px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  full: "9999px",
} as const;

export const SHADOWS = {
  sm: "0 1px 2px rgba(0,0,0,0.05)",
  md: "0 4px 6px rgba(0,0,0,0.1)",
  lg: "0 10px 15px rgba(0,0,0,0.1)",
} as const;

// ============================================
// ARTIFACT TYPE METADATA
// ============================================
// Canonical info for each artifact type used by renderers & UI

export type ArtifactRenderFormat = "markdown" | "mermaid" | "mockup" | "styleGuide" | "xml" | "json" | "html";

export const ARTIFACT_TYPE_META: Record<string, {
  label: string;
  format: ArtifactRenderFormat;
  category: "strategy" | "planning" | "technical" | "design";
}> = {
  vision:                 { label: "Vision & Strategy",       format: "markdown",   category: "strategy" },
  personas:               { label: "User Personas",           format: "markdown",   category: "strategy" },
  roadmap:                { label: "Product Roadmap",         format: "markdown",   category: "strategy" },
  gtm:                    { label: "Go-to-Market Strategy",   format: "markdown",   category: "strategy" },
  useCases:               { label: "Use Cases",               format: "xml",        category: "planning" },
  uiFlows:                { label: "UI Flows",                format: "xml",        category: "planning" },
  syntheticData:          { label: "Synthetic Data",          format: "json",       category: "planning" },
  prd:                    { label: "Product Requirements",    format: "markdown",   category: "planning" },
  techArchitecture:       { label: "Technical Architecture",  format: "mermaid",    category: "technical" },
  databaseDesign:         { label: "Database Design",         format: "mermaid",    category: "technical" },
  apiDesign:              { label: "API Design",              format: "markdown",   category: "technical" },
  securitySpec:           { label: "Security Specification",  format: "markdown",   category: "technical" },
  testingStrategy:        { label: "Testing Strategy",        format: "markdown",   category: "technical" },
  devops:                 { label: "DevOps Specification",    format: "markdown",   category: "technical" },
  mockup:                 { label: "UI Mockup",               format: "mockup",     category: "design" },
  styleGuide:             { label: "Style Guide",             format: "styleGuide", category: "design" },
  brd:                    { label: "Business Requirements",   format: "markdown",   category: "planning" },
  functionalRequirements: { label: "Functional Requirements", format: "markdown",   category: "planning" },
  bom:                    { label: "Bill of Materials",       format: "markdown",   category: "planning" },
  implementationPlan:     { label: "Implementation Plan",     format: "markdown",   category: "planning" },
} as const;

// Helper to get format for a given artifact type
export function getArtifactFormat(type: string): ArtifactRenderFormat {
  return ARTIFACT_TYPE_META[type]?.format ?? "markdown";
}

// Helper to get display label for a given artifact type
export function getArtifactLabel(type: string): string {
  return ARTIFACT_TYPE_META[type]?.label ?? type.replace(/([A-Z])/g, " $1").trim();
}

