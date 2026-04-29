"use client";

/**
 * NavigationContext
 *
 * Shared state between the global Sidebar and any page that needs to
 * broadcast workspace-specific data (progress bar, artifact count, etc.)
 * into the sidebar without prop-drilling through app/layout.tsx.
 *
 * Also owns sidebar collapsed/expanded state, persisted to localStorage
 * so the user's preference is remembered across refreshes.
 *
 * Usage (read):
 *   const { isCollapsed, progress, appMode } = useNavigation();
 *
 * Usage (write — from workspace page):
 *   const { setNavState } = useNavigation();
 *   setNavState({ appMode: "workspace", progress: { currentAgent: "BRD Agent", percentage: 72 } });
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AppMode = "focus" | "workspace" | null;

export interface WorkspaceProgress {
  /** Name of the currently running agent, e.g. "BRD Agent" */
  currentAgent: string;
  /** 0–100 */
  percentage: number;
  /** Current status message (includes dependency info) */
  message?: string;
  /** List of document names being used as dependencies */
  dependencies?: string[];
}

export interface NavigationState {
  /** Current high-level mode of the main workspace page.
   *  null means we're not on the workspace page at all. */
  appMode: AppMode;

  /** Live pipeline progress — only non-null during active document generation. */
  progress: WorkspaceProgress | null;

  /** Number of generated artifacts so far (max 20). */
  artifactCount: number;

  /** Whether the sidebar is in collapsed (icon-only) mode. */
  isCollapsed: boolean;
}

export interface NavigationContextValue extends NavigationState {
  /** Partial-update helper — merges provided keys into state. */
  setNavState: (patch: Partial<Omit<NavigationState, "isCollapsed">>) => void;

  /** Toggle sidebar collapsed / expanded. */
  toggleSidebar: () => void;

  /** Force the sidebar to a specific state (useful for mobile overlay logic). */
  setSidebarCollapsed: (collapsed: boolean) => void;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const SIDEBAR_STORAGE_KEY = "genesis:sidebar:collapsed";

const defaultState: NavigationState = {
  appMode: null,
  progress: null,
  artifactCount: 0,
  isCollapsed: false,
};

// ─── Context ──────────────────────────────────────────────────────────────────

const NavigationContext = createContext<NavigationContextValue | undefined>(
  undefined,
);

// ─── Provider ─────────────────────────────────────────────────────────────────

interface NavigationProviderProps {
  children: ReactNode;
}

export function NavigationProvider({ children }: NavigationProviderProps) {
  const [state, setState] = useState<NavigationState>(defaultState);

  // ── Hydrate sidebar collapsed state from localStorage (client only) ──────
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (stored !== null) {
        setState((prev) => ({ ...prev, isCollapsed: stored === "true" }));
      }
    } catch {
      // localStorage unavailable (SSR, privacy mode) — keep default
    }
  }, []);

  // ── setNavState — merges a partial patch (excludes isCollapsed) ──────────
  const setNavState = useCallback(
    (patch: Partial<Omit<NavigationState, "isCollapsed">>) => {
      setState((prev) => ({ ...prev, ...patch }));
    },
    [],
  );

  // ── toggleSidebar — flips isCollapsed and persists to localStorage ───────
  const toggleSidebar = useCallback(() => {
    setState((prev) => {
      const next = !prev.isCollapsed;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return { ...prev, isCollapsed: next };
    });
  }, []);

  // ── setSidebarCollapsed — explicit setter (used by mobile overlay) ────────
  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    setState((prev) => {
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
      } catch {
        // ignore
      }
      return { ...prev, isCollapsed: collapsed };
    });
  }, []);

  const value: NavigationContextValue = {
    ...state,
    setNavState,
    toggleSidebar,
    setSidebarCollapsed,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext);
  if (ctx === undefined) {
    throw new Error(
      "useNavigation() must be called inside a <NavigationProvider>.\n" +
        "Make sure your page is under app/home/ which wraps with NavigationProvider.",
    );
  }
  return ctx;
}

// ─── Convenience selector hooks ───────────────────────────────────────────────

/** Returns only the sidebar collapse state — avoids re-renders from other changes. */
export function useSidebarCollapsed(): boolean {
  return useNavigation().isCollapsed;
}

/** Returns the workspace progress payload. */
export function useWorkspaceProgress(): WorkspaceProgress | null {
  return useNavigation().progress;
}
