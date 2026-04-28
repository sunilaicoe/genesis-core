"use client";

import React, { useMemo, useState, useEffect } from "react";
import { List } from "lucide-react";

interface TocEntry {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
  className?: string;
}

/**
 * AICOE Design System–styled Table of Contents.
 * Auto-generated from markdown headings with active state tracking.
 * Monochromatic styling with accent indicators for the active heading.
 */
export default function TableOfContents({ content, className = "" }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");

  const headings = useMemo(() => {
    const entries: TocEntry[] = [];
    const lines = content.split("\n");
    for (const line of lines) {
      const match = line.match(/^(#{1,3})\s+(.+)/);
      if (match) {
        const level = match[1].length;
        const text = match[2].replace(/[*_`#]/g, "").trim();
        const id = text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        entries.push({ id, text, level });
      }
    }
    return entries;
  }, [content]);

  // Observe heading intersection for active state
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const headingEls = headings
      .map((h) => document.getElementById(h.id))
      .filter(Boolean) as HTMLElement[];
    if (headingEls.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0.1 }
    );
    headingEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 3) return null;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveId(id);
    }
  };

  return (
    <nav className={`space-y-0.5 ${className}`} aria-label="Table of contents">
      <div className="flex items-center gap-2 mb-4">
        <List className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-[10px] uppercase tracking-[0.15em] font-semibold text-gray-500">
          Contents
        </span>
      </div>
      <div className="space-y-0.5">
        {headings.map((h, i) => {
          const isActive = activeId === h.id;
          return (
            <button
              key={`${h.id}-${i}`}
              onClick={() => scrollTo(h.id)}
              className={`group flex items-center gap-2 w-full text-left py-1.5 transition-all duration-150 ${
                h.level === 1
                  ? "pl-0"
                  : h.level === 2
                    ? "pl-4"
                    : "pl-7"
              } ${
                isActive
                  ? "text-black"
                  : "text-gray-400 hover:text-gray-700"
              }`}
              title={h.text}
            >
              {/* Active indicator dot */}
              <span
                className={`w-1 h-1 flex-shrink-0 transition-all duration-150 ${
                  isActive
                    ? "bg-black scale-150"
                    : "bg-transparent group-hover:bg-gray-300"
                }`}
              />
              <span className={`text-[11px] leading-tight truncate ${
                h.level === 1
                  ? "font-semibold uppercase tracking-wider"
                  : h.level === 2
                    ? "font-medium"
                    : "font-normal"
              }`}>
                {h.text}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

