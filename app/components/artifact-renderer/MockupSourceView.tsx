"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, Check, Code2, Eye } from "lucide-react";
import { fetchDesignSystemCss } from "./HtmlRenderer";

interface MockupSourceViewProps {
  content: string;
  /** When true, show source code only (no iframe preview option) */
  sourceOnly?: boolean;
}

/** Detect whether content is standalone HTML (vs React/JSX) */
function isHtmlContent(content: string): boolean {
  const trimmed = content.trim().toLowerCase();
  return (
    trimmed.startsWith("<!doctype") ||
    trimmed.startsWith("<html") ||
    (trimmed.includes("<head") && trimmed.includes("<body"))
  );
}

/** Inject AICOE Design System CSS inline into HTML content for iframe rendering */
function injectDesignSystem(htmlContent: string, inlineCss: string): string {
  let html = htmlContent;
  const styleTag = inlineCss ? `<style data-aicoe-ds>\n${inlineCss}\n</style>` : "";

  // Remove existing link tags for aicoe-design-system.css (we inline it instead)
  html = html.replace(/<link[^>]*aicoe-design-system\.css[^>]*\/?>/gi, "");

  // Try to inject before </head>
  if (html.includes("</head>")) {
    return html.replace("</head>", `  ${styleTag}\n</head>`);
  }

  // If no </head>, try to inject after <head>
  const headMatch = html.match(/<head[^>]*>/i);
  if (headMatch) {
    return html.replace(headMatch[0], `${headMatch[0]}\n  ${styleTag}`);
  }

  // If no proper HTML structure, wrap content
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mockup</title>
  ${styleTag}
</head>
<body>
${html}
</body>
</html>`;
}

/** Detect language for syntax highlighting */
function detectLanguage(content: string): string {
  if (isHtmlContent(content)) return "html";
  if (content.includes("import React") || content.includes("export default function") || content.includes("jsx"))
    return "jsx";
  if (content.includes("import ") || content.includes("export ")) return "typescript";
  return "javascript";
}

export default function MockupSourceView({ content, sourceOnly }: MockupSourceViewProps) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"preview" | "source">(
    !sourceOnly && isHtmlContent(content) ? "preview" : "source"
  );
  const [designCss, setDesignCss] = useState<string>("");

  const isHtml = useMemo(() => isHtmlContent(content), [content]);
  const language = useMemo(() => detectLanguage(content), [content]);
  const canPreview = isHtml && !sourceOnly;

  // Fetch design system CSS for preview mode
  useEffect(() => {
    if (canPreview) {
      fetchDesignSystemCss().then(setDesignCss);
    }
  }, [canPreview]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-gray-200 rounded overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-1">
          {canPreview && (
            <>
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
            </>
          )}
          {!canPreview && (
            <span className="flex items-center gap-1.5 text-xs text-gray-500 font-medium uppercase tracking-wider">
              <Code2 className="w-3 h-3" />
              {language === "jsx" ? "React / JSX" : language === "html" ? "HTML" : "Source Code"}
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-200 rounded transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {/* Content area */}
      {viewMode === "preview" && canPreview ? (
        <iframe
          srcDoc={injectDesignSystem(content, designCss)}
          className="w-full h-[600px] bg-white border-none"
          title="Mockup Preview"
          sandbox="allow-scripts allow-same-origin"
        />
      ) : (
        <div className="max-h-[600px] overflow-auto">
          <SyntaxHighlighter
            style={oneDark}
            language={language}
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
  );
}

