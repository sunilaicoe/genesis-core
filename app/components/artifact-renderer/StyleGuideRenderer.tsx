"use client";

import React, { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { markdownComponents } from "./markdown-components";
import DocHeader from "./DocHeader";
import type { RendererProps } from "./MarkdownRenderer";

/**
 * Parse hex color values from the style guide markdown content.
 */
function extractColors(content: string): { name: string; hex: string }[] {
  const colors: { name: string; hex: string }[] = [];
  const colorRegex = /[-*]\s*\*?\*?([^:*]+)\*?\*?\s*[:]\s*(#[0-9A-Fa-f]{3,8})/g;
  let match;
  while ((match = colorRegex.exec(content)) !== null) {
    colors.push({ name: match[1].trim(), hex: match[2].trim() });
  }
  // Also find standalone hex codes in the content if the above didn't find enough
  if (colors.length < 2) {
    const hexRegex = /#[0-9A-Fa-f]{6}/g;
    let hexMatch;
    const seen = new Set(colors.map((c) => c.hex));
    while ((hexMatch = hexRegex.exec(content)) !== null) {
      if (!seen.has(hexMatch[0])) {
        colors.push({ name: hexMatch[0], hex: hexMatch[0] });
        seen.add(hexMatch[0]);
      }
    }
  }
  return colors.slice(0, 12);
}

/**
 * Extract font names from the content.
 */
function extractFonts(content: string): string[] {
  const fonts: string[] = [];
  const fontRegex = /font[- ]?family\s*[:]\s*['"]?([^'";\n,]+)/gi;
  let match;
  while ((match = fontRegex.exec(content)) !== null) {
    fonts.push(match[1].trim());
  }
  // Also look for common font mention patterns
  const namedRegex = /[-*]\s*\*?\*?(?:heading|body|display|mono|code)[^:]*[:]\s*([^\n*]+)/gi;
  while ((match = namedRegex.exec(content)) !== null) {
    fonts.push(match[1].trim());
  }
  return Array.from(new Set(fonts)).slice(0, 4);
}

/**
 * AICOE Design System–aligned Style Guide renderer.
 * Dynamically extracts colors and fonts from the generated content,
 * displays visual swatches with AICOE card styling, then renders the full markdown.
 */
export default function StyleGuideRenderer({
  type,
  content,
  title,
  version,
  updatedAt,
  hideHeader,
}: RendererProps) {
  const colors = useMemo(() => extractColors(content), [content]);
  const fonts = useMemo(() => extractFonts(content), [content]);

  return (
    <div className="aicoe-document w-full space-y-12">
      {!hideHeader && (
        <DocHeader
          type={type}
          title={title}
          version={version}
          updatedAt={updatedAt}
          content={content}
        />
      )}

      {/* Visual brand summary bar */}
      <div className="border border-gray-200 bg-white">
        {/* Section label */}
        <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
          <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500 flex items-center gap-2">
            <span className="w-2 h-2 bg-[#FF8800]" />
            Brand Overview
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-200">
          {/* Color Palette */}
          <div className="p-6 space-y-4">
            <h3 className="text-[10px] font-semibold uppercase text-gray-500 tracking-[0.15em]">
              Color Palette
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {colors.length > 0
                ? colors.map((c, i) => (
                    <div key={i} className="group relative">
                      <div
                        className="w-10 h-10 border border-gray-200 cursor-pointer transition-transform hover:scale-110 hover:shadow-md"
                        style={{ backgroundColor: c.hex }}
                        title={`${c.name}: ${c.hex}`}
                      />
                      <div className="hidden group-hover:block absolute -bottom-7 left-1/2 -translate-x-1/2 text-[9px] font-mono text-gray-500 whitespace-nowrap bg-white border border-gray-200 px-1.5 py-0.5 z-10">
                        {c.hex}
                      </div>
                    </div>
                  ))
                : [
                    { hex: "#000000" },
                    { hex: "#FFFFFF" },
                    { hex: "#F5F5F5" },
                    { hex: "#0066FF" },
                    { hex: "#FF0000" },
                    { hex: "#00CC66" },
                  ].map((c, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 border border-gray-200"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
            </div>
          </div>

          {/* Typography */}
          <div className="p-6 space-y-4">
            <h3 className="text-[10px] font-semibold uppercase text-gray-500 tracking-[0.15em]">
              Typography
            </h3>
            <div className="space-y-2">
              <p className="text-3xl font-light text-black tracking-tight">Aa</p>
              {fonts.length > 0 ? (
                fonts.map((f, i) => (
                  <p key={i} className="text-[11px] font-mono text-gray-500">
                    {f}
                  </p>
                ))
              ) : (
                <p className="text-[11px] font-mono text-gray-500">
                  Inter · System UI
                </p>
              )}
            </div>
          </div>

          {/* Spacing & Grid */}
          <div className="p-6 space-y-4">
            <h3 className="text-[10px] font-semibold uppercase text-gray-500 tracking-[0.15em]">
              Spacing Scale
            </h3>
            <div className="flex items-end gap-2">
              {[
                { px: 8, label: "XS" },
                { px: 16, label: "SM" },
                { px: 24, label: "MD" },
                { px: 32, label: "LG" },
                { px: 40, label: "XL" },
                { px: 48, label: "2XL" },
              ].map(({ px, label }) => (
                <div key={px} className="flex flex-col items-center gap-1">
                  <div
                    className="bg-black"
                    style={{ width: `${Math.max(px / 4, 3)}px`, height: `${px}px` }}
                  />
                  <span className="text-[8px] text-gray-400 font-mono">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Full Markdown Content */}
      <div className="aicoe-doc-body prose prose-gray max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {content}
        </ReactMarkdown>
      </div>

      {/* Document footer */}
      <div className="mt-16 pt-8 border-t border-gray-200">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.15em] text-gray-400">
          <span>Generated by Genesis AI · AICOE Design System</span>
          <span>© {new Date().getFullYear()} AICOE. All rights reserved.</span>
        </div>
      </div>
    </div>
  );
}

