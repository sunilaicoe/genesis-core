"use client";

import React from "react";
import {
  getArtifactFormat,
  type ArtifactRenderFormat,
} from "@/lib/design-tokens";
import MarkdownRenderer from "./MarkdownRenderer";
import MermaidRenderer from "./MermaidRenderer";
import MockupRenderer from "./MockupRenderer";
import HtmlRenderer from "./HtmlRenderer";
import StyleGuideRenderer from "./StyleGuideRenderer";
import XmlRenderer from "./XmlRenderer";
import JsonRenderer from "./JsonRenderer";
import type { RendererProps } from "./MarkdownRenderer";

export type { RendererProps };

// ─── Content preprocessing ─────────────────────────────────────────────
// AI models frequently wrap output in markdown code fences (```markdown...```)
// or produce escaped newlines. Clean these before rendering.

/**
 * Strip wrapping markdown code fences from AI-generated content.
 * Handles: ```markdown\n...\n```, ```md\n...\n```, ```xml\n...\n```, ```\n...\n```
 * Also handles cases where fences appear anywhere in the content (not just at start/end).
 */
function stripCodeFences(content: string): string {
  let trimmed = content.trim();
  
  // First try: exact match at start and end
  const openFenceExact =
    /^```(?:markdown|md|html|json|xml|text|plaintext)?[ \t]*\r?\n/i;
  const closeFenceExact = /\r?\n```\s*$/;

  if (openFenceExact.test(trimmed) && closeFenceExact.test(trimmed)) {
    // The entire content is wrapped in a code fence - extract it
    const extracted = trimmed.replace(openFenceExact, "").replace(closeFenceExact, "");
    return extracted;
  }
  
  // Second try: find xml code fence anywhere and extract content
  // This handles cases where AI adds text before/after the fence
  // BUT: Only do this if the XML is the main content (not embedded in markdown)
  if (!trimmed.includes('# ') && !trimmed.includes('## ')) {
    const xmlFenceMatch = trimmed.match(/```xml[ \t]*\r?\n([\s\S]*?)\r?\n```/i);
    if (xmlFenceMatch) {
      return xmlFenceMatch[1].trim();
    }
    
    // Third try: find generic code fence anywhere (for JSON, etc.)
    // Only if there are no markdown headings
    const genericFenceMatch = trimmed.match(/```(?:json|html)?[ \t]*\r?\n([\s\S]*?)\r?\n```/i);
    if (genericFenceMatch) {
      const inner = genericFenceMatch[1].trim();
      // Only return if the inner content looks like the target format
      if (inner.startsWith('{') || inner.startsWith('<') || inner.startsWith('<!')) {
        return inner;
      }
    }
  }
  
  return content;
}

/**
 * Normalize content: fix escaped newlines, trim, strip fences.
 * Applied before format detection and rendering.
 */
export function normalizeContent(content: string): string {
  if (!content) return content;
  let c = content;

  // Fix double-escaped newlines: literal \n (two chars) → actual newline
  // This happens when content passes through extra JSON serialization layers
  if (!c.includes("\n") && c.includes("\\n")) {
    c = c.replace(/\\n/g, "\n");
  }

  // Strip wrapping code fences
  c = stripCodeFences(c);

  return c;
}

// ─── Content-based format detection ────────────────────────────────────
// When the declared format is "markdown" (the catch-all default) the actual
// content may be HTML, XML, JSON, or Mermaid.  These helpers detect the real
// format so the correct renderer is selected.

/** Detect standalone HTML (full document or significant HTML structure) */
function looksLikeHtml(content: string): boolean {
  const t = content.trim().toLowerCase();
  // Full HTML documents
  if (t.startsWith("<!doctype") || t.startsWith("<html")) return true;
  if (t.includes("<head") && t.includes("<body")) return true;
  // Significant HTML: must start with a tag AND contain a substantial closing tag structure
  // Require at least 2 distinct HTML structural elements to avoid false positives
  // with markdown that happens to start with a single HTML tag
  if (t.startsWith("<") && t.length > 500) {
    const structuralTags = [
      "<nav",
      "<header",
      "<main",
      "<section",
      "<footer",
      "<article",
    ];
    const matchCount = structuralTags.filter((tag) => t.includes(tag)).length;
    // Require at least 2 structural tags + proper closing tags to be confident it's HTML
    if (matchCount >= 2) return true;
    // Single structural tag that wraps the entire content (starts and ends with same tag)
    const rootMatch = t.match(
      /^<(nav|header|main|section|div|article)\b[^>]*>/i,
    );
    if (rootMatch) {
      const closeTag = `</${rootMatch[1].toLowerCase()}>`;
      if (t.endsWith(closeTag) || t.trimEnd().endsWith(closeTag)) return true;
    }
  }
  return false;
}

/** Detect XML content (tags like <use_case>, <actors>, etc.) */
function looksLikeXml(content: string): boolean {
  const t = content.trim();
  // Starts with XML declaration or a custom XML root tag (not HTML)
  if (t.startsWith("<?xml")) return true;
  
  // Check first line for XML root tag
  const firstLine = t.split('\n')[0].trim();
  const rootMatch = firstLine.match(/^<(\w[\w.-]*)/);
  if (rootMatch) {
    const tag = rootMatch[1].toLowerCase();
    const htmlTags = new Set([
      "html",
      "head",
      "body",
      "div",
      "span",
      "p",
      "a",
      "table",
      "nav",
      "header",
      "main",
      "section",
      "footer",
      "article",
      "aside",
      "ul",
      "ol",
      "li",
      "img",
      "form",
      "input",
      "button",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
    ]);
    if (!htmlTags.has(tag)) return true;
  }
  
  // Also check if content contains known XML structures (use_cases, ui_flows, etc.)
  // This handles cases where there might be some leading text
  const knownXmlPatterns = [
    /<use_cases[\s>]/i,
    /<ui_flows[\s>]/i,
    /<data_entities[\s>]/i,
    /<\?xml/i,
  ];
  
  // Check first 500 characters for XML patterns
  const sample = t.substring(0, 500);
  for (const pattern of knownXmlPatterns) {
    if (pattern.test(sample)) return true;
  }
  
  return false;
}

/** Detect JSON content */
function looksLikeJson(content: string): boolean {
  const t = content.trim();
  // Starts with { or [ and likely parseable
  if (
    (t.startsWith("{") || t.startsWith("[")) &&
    (t.endsWith("}") || t.endsWith("]"))
  ) {
    try {
      JSON.parse(t);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Auto-detect the actual content format, overriding the declared format
 * when the content clearly isn't markdown.
 */
function detectContentFormat(
  declaredFormat: ArtifactRenderFormat,
  content: string,
  artifactType?: string,
): ArtifactRenderFormat {
  // API Design should ALWAYS be rendered as markdown - it contains JSON code blocks
  // but the document structure is markdown
  if (artifactType === "apiDesign") {
    return "markdown";
  }
  
  // Trust explicit non-markdown declarations
  if (declaredFormat !== "markdown") return declaredFormat;

  // Check content to see if it's really something else
  if (looksLikeHtml(content)) return "html";
  if (looksLikeJson(content)) return "json";
  if (looksLikeXml(content)) return "xml";

  return "markdown";
}

/**
 * ArtifactRenderer — the router component.
 * Selects the correct renderer based on the artifact type's declared format
 * AND the actual content format (auto-detected as a fallback).
 */
export default function ArtifactRenderer(props: RendererProps) {
  // Normalize content: strip code fences, fix escaped newlines, etc.
  const cleanContent = React.useMemo(
    () => normalizeContent(props.content),
    [props.content],
  );

  const declaredFormat = getArtifactFormat(props.type);
  const format = detectContentFormat(declaredFormat, cleanContent, props.type);

  // Format detection is handled automatically

  // Handle text selection for commenting
  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      // We could dispatch a custom event here that the parent component listens to
      // to show a "Add Comment" tooltip button near the selection
      const event = new CustomEvent("text-selection", {
        detail: {
          text: selection.toString(),
          rect,
          range,
        },
      });
      window.dispatchEvent(event);
    }
  };

  const cleanProps = { ...props, content: cleanContent };

  return (
    <div onMouseUp={handleMouseUp}>
      {(() => {
        switch (format) {
          case "mermaid":
            return <MermaidRenderer {...cleanProps} />;
          case "mockup":
            return <MockupRenderer {...cleanProps} />;
          case "html":
            return <HtmlRenderer {...cleanProps} />;
          case "styleGuide":
            return <StyleGuideRenderer {...cleanProps} />;
          case "xml":
            return <XmlRenderer {...cleanProps} />;
          case "json":
            return <JsonRenderer {...cleanProps} />;
          case "markdown":
          default:
            return <MarkdownRenderer {...cleanProps} />;
        }
      })()}
    </div>
  );
}
