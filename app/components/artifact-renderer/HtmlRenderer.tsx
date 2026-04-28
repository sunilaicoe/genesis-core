"use client";

import React, { useMemo, useState, useEffect } from "react";
import DocHeader from "./DocHeader";
import type { RendererProps } from "./MarkdownRenderer";
import { Eye, Code2, Copy, Check } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

// ─── Cached design system CSS (fetched once, reused across all instances) ──
let cachedDesignSystemCss: string | null = null;
let cssLoadPromise: Promise<string> | null = null;

/** Fetch /aicoe-design-system.css and cache it. Shared across renderers. */
export function fetchDesignSystemCss(): Promise<string> {
  if (cachedDesignSystemCss !== null) return Promise.resolve(cachedDesignSystemCss);
  if (cssLoadPromise) return cssLoadPromise;
  cssLoadPromise = fetch("/aicoe-design-system.css")
    .then((res) => (res.ok ? res.text() : ""))
    .then((css) => {
      cachedDesignSystemCss = css;
      return css;
    })
    .catch(() => {
      cachedDesignSystemCss = "";
      return "";
    });
  return cssLoadPromise;
}

/** Inject AICOE Design System CSS inline into HTML content for iframe rendering */
function injectDesignSystem(htmlContent: string, inlineCss: string): string {
  // If the content already links to the design system, replace the link with inline CSS
  // to avoid cross-origin issues in srcdoc iframes
  let html = htmlContent;

  const styleTag = inlineCss ? `<style data-aicoe-ds>\n${inlineCss}\n</style>` : "";
  const metaViewport = '<meta name="viewport" content="width=device-width, initial-scale=1.0">';

  // Remove existing link tags for aicoe-design-system.css (we inline it instead)
  html = html.replace(/<link[^>]*aicoe-design-system\.css[^>]*\/?>/gi, "");

  // Try to inject before </head>
  if (html.includes("</head>")) {
    return html.replace("</head>", `  ${styleTag}\n</head>`);
  }

  // Try to inject after <head...>
  const headMatch = html.match(/<head[^>]*>/i);
  if (headMatch) {
    return html.replace(headMatch[0], `${headMatch[0]}\n  ${styleTag}`);
  }

  // No proper HTML structure — wrap it
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  ${metaViewport}
  <title>Document</title>
  ${styleTag}
</head>
<body>
${html}
</body>
</html>`;
}

/**
 * Renderer for HTML document artifacts.
 * Renders full HTML content inside a sandboxed iframe with the AICOE design
 * system CSS inlined automatically. Provides a preview/source toggle.
 */
export default function HtmlRenderer({
  type,
  content,
  title,
  version,
  updatedAt,
  hideHeader,
}: RendererProps) {
  const [viewMode, setViewMode] = useState<"preview" | "source">("preview");
  const [copied, setCopied] = useState(false);
  const [designCss, setDesignCss] = useState<string>(cachedDesignSystemCss ?? "");

  // Fetch design system CSS on mount (cached after first load)
  useEffect(() => {
    if (cachedDesignSystemCss !== null) {
      setDesignCss(cachedDesignSystemCss);
      return;
    }
    fetchDesignSystemCss().then(setDesignCss);
  }, []);

  const injectedHtml = useMemo(
    () => injectDesignSystem(content, designCss),
    [content, designCss]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full">
      {!hideHeader && (
        <DocHeader
          type={type}
          title={title}
          version={version}
          updatedAt={updatedAt}
          content={content}
        />
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border border-gray-200 border-b-0 rounded-t">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setViewMode("preview")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode === "preview"
                ? "bg-black text-white"
                : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Eye className="w-3 h-3" />
            Preview
          </button>
          <button
            onClick={() => setViewMode("source")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              viewMode === "source"
                ? "bg-black text-white"
                : "text-gray-600 hover:bg-gray-200"
            }`}
          >
            <Code2 className="w-3 h-3" />
            Source
          </button>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-200 rounded transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {/* Content */}
      <div className="border border-gray-200 rounded-b overflow-hidden">
        {viewMode === "preview" ? (
          <iframe
            srcDoc={injectedHtml}
            className="w-full bg-white border-none"
            style={{ minHeight: "600px", height: "80vh", maxHeight: "900px" }}
            title="Document Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div className="max-h-[600px] overflow-auto">
            <SyntaxHighlighter
              style={oneDark}
              language="html"
              showLineNumbers
              customStyle={{
                margin: 0,
                padding: "1.5rem",
                fontSize: "0.8125rem",
                lineHeight: "1.6",
                background: "rgb(40, 44, 52)",
                borderRadius: 0,
              }}
              lineNumberStyle={{
                minWidth: "3em",
                paddingRight: "1em",
                color: "rgba(255,255,255,0.25)",
                userSelect: "none",
              }}
            >
              {content}
            </SyntaxHighlighter>
          </div>
        )}
      </div>
    </div>
  );
}

