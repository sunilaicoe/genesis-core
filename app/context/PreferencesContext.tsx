"use client";

/**
 * app/context/PreferencesContext.tsx
 *
 * Provides user preferences (theme, compactView, timezone, dateFormat,
 * defaultDocumentSet, pipelineConcurrency) to the entire /home/** subtree.
 *
 * Side-effects:
 *   – Applies `dark` CSS class to <html> based on theme + system media query.
 */

import {
  createContext,
  useContext,
  useEffect,
  ReactNode,
} from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useConvexUserId } from "@/lib/hooks/useConvexUserId";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Theme = "light" | "dark" | "system";
export type DateFormat = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
export type PipelineConcurrency = "parallel" | "sequential";

export interface PreferencesContextType {
  theme: Theme;
  compactView: boolean;
  defaultDocumentSet: string[];   // empty = all 20 docs
  timezone: string;
  dateFormat: DateFormat;
  pipelineConcurrency: PipelineConcurrency;
  isLoaded: boolean;
}

const DEFAULT_PREFS: PreferencesContextType = {
  theme: "system",
  compactView: false,
  defaultDocumentSet: [],
  timezone: "UTC",
  dateFormat: "DD/MM/YYYY",
  pipelineConcurrency: "parallel",
  isLoaded: false,
};

const PreferencesContext = createContext<PreferencesContextType>(DEFAULT_PREFS);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const userId = useConvexUserId();

  const prefs = useQuery(
    api.userPreferences.getOrDefault,
    userId ? { userId } : "skip",
  );

  const theme        = (prefs?.theme as Theme)                               ?? "system";
  const compactView  = prefs?.compactView                                    ?? false;
  const defaultDocumentSet = (prefs?.defaultDocumentSet as string[])         ?? [];
  const timezone     = prefs?.timezone                                       ?? "UTC";
  const dateFormat   = (prefs?.dateFormat as DateFormat)                     ?? "DD/MM/YYYY";
  const pipelineConcurrency = (prefs?.pipelineConcurrency as PipelineConcurrency) ?? "parallel";
  const isLoaded     = prefs !== undefined;

  // ── Apply theme to <html> ────────────────────────────────────────────────
  useEffect(() => {
    const root = document.documentElement;

    if (theme === "dark") {
      root.classList.add("dark");
      return;
    }

    if (theme === "light") {
      root.classList.remove("dark");
      return;
    }

    // System: follow OS preference
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = (dark: boolean) => {
      if (dark) root.classList.add("dark");
      else root.classList.remove("dark");
    };
    apply(mq.matches);

    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        compactView,
        defaultDocumentSet,
        timezone,
        dateFormat,
        pipelineConcurrency,
        isLoaded,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function usePreferences(): PreferencesContextType {
  return useContext(PreferencesContext);
}

// ─── Utility: format a timestamp using stored prefs ───────────────────────────

export function formatDate(ts: number, dateFormat: DateFormat, timezone: string): string {
  try {
    const d = new Date(ts);
    const opts: Intl.DateTimeFormatOptions = {
      timeZone: timezone,
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    };
    const parts = new Intl.DateTimeFormat("en-GB", opts).formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "??";

    if (dateFormat === "MM/DD/YYYY") return `${get("month")}/${get("day")}/${get("year")}`;
    if (dateFormat === "YYYY-MM-DD") return `${get("year")}-${get("month")}-${get("day")}`;
    return `${get("day")}/${get("month")}/${get("year")}`; // DD/MM/YYYY default
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}
