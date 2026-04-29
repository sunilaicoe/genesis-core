// ============================================
// REUSABLE REACTMARKDOWN COMPONENT OVERRIDES
// ============================================
// Styled to match the AICOE Design System (06-reference-aicoe-design-system.css)
// Monochromatic foundation · Minimal · Professional · Sharp corners
// Used by MarkdownRenderer, StyleGuideRenderer, MermaidRenderer, and share pages.

import React from "react";
import type { Components } from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

/**
 * AICOE Design System–aligned ReactMarkdown component overrides.
 *
 * Key design principles applied:
 * - Monochrome first: black/gray/white foundation, accent colors only for emphasis
 * - Sharp corners (border-radius: 0) matching AICOE button/card style
 * - Uppercase tracking-wider for section labels
 * - Inter/system font stack, medium (500) default weight
 * - Generous spacing following the 8px grid (space-xs → space-3xl)
 * - 1px light borders (#E5E5E5) for separation
 * - Hover effects: translateY(-2px) + shadow for interactive elements
 */
export const markdownComponents: Partial<Components> = {
  /* ─── Headings ───────────────────────────────────────────────────────── */
  h1: ({ node, ...props }: any) => {
    // Extract text content for generating an ID for ToC linking
    const text = extractText(props.children);
    const id = slugify(text);
    return (
      <h1
        id={id}
        className="aicoe-doc-h1 text-[2.5rem] md:text-[3rem] font-light mb-10 text-black leading-tight tracking-tight border-l-[3px] border-black pl-6"
        {...props}
      />
    );
  },
  h2: ({ node, ...props }: any) => {
    const text = extractText(props.children);
    const id = slugify(text);
    return (
      <div className="aicoe-doc-section-break mt-16 mb-8">
        <h2
          id={id}
          className="aicoe-doc-h2 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500 pb-3 border-b border-gray-200 flex items-center gap-3"
        >
          <span className="inline-block w-2 h-2 bg-black flex-shrink-0" />
          <span {...props} />
        </h2>
      </div>
    );
  },
  h3: ({ node, ...props }: any) => {
    const text = extractText(props.children);
    const id = slugify(text);
    return (
      <h3
        id={id}
        className="aicoe-doc-h3 text-xl font-medium mb-4 text-black mt-10 pl-4 border-l-2 border-gray-300"
        {...props}
      />
    );
  },
  h4: ({ node, ...props }: any) => {
    const text = extractText(props.children);
    const id = slugify(text);
    return (
      <h4
        id={id}
        className="aicoe-doc-h4 text-base font-semibold mb-3 text-gray-800 mt-8 uppercase tracking-wide"
        {...props}
      />
    );
  },

  /* ─── Body Text ──────────────────────────────────────────────────────── */
  p: ({ node, ...props }: any) => (
    <p
      className="text-[15px] text-gray-700 mb-5 leading-[1.8] font-normal"
      {...props}
    />
  ),

  /* ─── Lists ──────────────────────────────────────────────────────────── */
  ul: ({ node, ...props }: any) => (
    <ul
      className="mb-8 space-y-2.5 text-[15px] text-gray-700 bg-gray-50/80 px-6 py-5 border-l-[3px] border-gray-200 list-none"
      {...props}
    />
  ),
  ol: ({ node, ...props }: any) => (
    <ol
      className="mb-8 space-y-2.5 text-[15px] text-gray-700 bg-gray-50/80 px-6 py-5 border-l-[3px] border-black/20 list-decimal list-inside"
      {...props}
    />
  ),
  li: ({ node, children, ...props }: any) => (
    <li className="relative pl-4 before:content-[''] before:absolute before:left-0 before:top-[0.6em] before:w-1.5 before:h-1.5 before:bg-black before:rounded-none marker:text-transparent leading-relaxed" {...props}>
      {children}
    </li>
  ),

  /* ─── Inline ─────────────────────────────────────────────────────────── */
  strong: ({ node, ...props }: any) => (
    <strong className="text-black font-semibold" {...props} />
  ),
  em: ({ node, ...props }: any) => (
    <em className="text-gray-600 italic" {...props} />
  ),

  /* ─── Code ───────────────────────────────────────────────────────────── */
  code: ({ node, className, children, ...props }: any) => {
    const match = /language-(\w+)/.exec(className || "");
    const language = match ? match[1] : null;
    const codeString = String(children).replace(/\n$/, "");

    // Inline code
    if (!className) {
      return (
        <code
          className="bg-gray-100 px-1.5 py-0.5 text-black font-mono text-[0.85em] border border-gray-200"
          {...props}
        >
          {children}
        </code>
      );
    }

    // Block code with syntax highlighting
    return (
      <SyntaxHighlighter
        style={oneDark}
        language={language || "text"}
        PreTag="div"
        customStyle={{
          margin: 0,
          padding: "1.5rem",
          fontSize: "0.8125rem",
          borderRadius: "0",
          background: "#171717",
          border: "1px solid #262626",
          fontFamily: "'Fira Code', 'SF Mono', 'Monaco', monospace",
          lineHeight: "1.7",
        }}
      >
        {codeString}
      </SyntaxHighlighter>
    );
  },
  pre: ({ node, children, ...props }: any) => {
    const child = React.Children.toArray(children)[0] as React.ReactElement;
    if (child?.type === SyntaxHighlighter) {
      return (
        <div className="mb-8 overflow-hidden">
          <div className="flex items-center px-4 py-2 bg-gray-900 border border-gray-800">
            <span className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-semibold">Code</span>
          </div>
          {children}
        </div>
      );
    }
    return (
      <pre
        className="bg-[#171717] text-gray-300 p-6 border border-gray-800 overflow-x-auto scrollbar-dark mb-8 font-mono text-[0.8125rem] leading-relaxed"
        {...props}
      >
        {children}
      </pre>
    );
  },

  /* ─── Tables (AICOE table-container / table pattern) ─────────────────── */
  table: ({ node, ...props }: any) => (
    <div className="overflow-x-auto mb-8 border border-gray-200 bg-white">
      <table className="w-full text-left border-collapse min-w-[600px]" {...props} />
    </div>
  ),
  thead: ({ node, ...props }: any) => (
    <thead
      className="bg-gray-50 text-black"
      {...props}
    />
  ),
  th: ({ node, ...props }: any) => (
    <th
      className="px-5 py-3.5 border-b border-gray-200 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-600 whitespace-nowrap"
      {...props}
    />
  ),
  tr: ({ node, ...props }: any) => (
    <tr
      className="transition-colors hover:bg-gray-50"
      {...props}
    />
  ),
  td: ({ node, ...props }: any) => (
    <td
      className="px-5 py-3.5 border-b border-gray-100 text-[14px] text-gray-700 leading-relaxed"
      {...props}
    />
  ),

  /* ─── Blockquote (AICOE guideline-box style) ─────────────────────────── */
  blockquote: ({ node, ...props }: any) => (
    <blockquote
      className="border-l-4 border-black pl-6 py-4 my-8 bg-gray-50 text-gray-600 italic text-[15px] leading-relaxed"
      {...props}
    />
  ),

  /* ─── Dividers ───────────────────────────────────────────────────────── */
  hr: ({ node, ...props }: any) => (
    <hr className="border-0 h-px bg-gray-200 my-12" {...props} />
  ),

  /* ─── Links (accent-blue from design system) ─────────────────────────── */
  a: ({ node, ...props }: any) => (
    <a
      className="text-[#0066FF] underline underline-offset-2 decoration-[#0066FF]/30 hover:decoration-[#0066FF] transition-colors font-medium"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  ),

  /* ─── Images ─────────────────────────────────────────────────────────── */
  img: ({ node, ...props }: any) => (
    <span className="block my-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="max-w-full h-auto border border-gray-200" alt="" {...props} />
    </span>
  ),
};

/* ─── Helpers ──────────────────────────────────────────────────────────── */

/** Extract plain text from React children (for heading IDs) */
function extractText(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(extractText).join("");
  if (React.isValidElement(children)) {
    return extractText((children as React.ReactElement<any>).props.children);
  }
  return String(children ?? "");
}

/** Generate a URL-safe slug from text */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

