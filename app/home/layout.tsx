/**
 * app/home/layout.tsx
 *
 * Sub-layout for the /home/** route group.
 *
 * Provides:
 *  - NavigationProvider  — context for sidebar state + workspace progress
 *  - Sidebar             — the new left-hand navigation panel
 *  - Main content area   — fills remaining width, scrollable
 *
 * Inherits from app/layout.tsx:
 *  - ConvexClientProvider
 *  - AuthProvider
 *
 * IMPORTANT: No existing files are modified. This layout wraps ONLY the
 * routes under /home/. All other routes (/landing, /, /dashboard, etc.)
 * continue to render with their existing headers unchanged.
 */

import { NavigationProvider } from "@/app/context/NavigationContext";
import { PreferencesProvider } from "@/app/context/PreferencesContext";
import Sidebar from "@/app/components/Sidebar";

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NavigationProvider>
      <PreferencesProvider>
        {/*
         * Full-viewport flex container.
         * Sidebar takes its natural width (w-56 expanded / w-16 collapsed).
         * Main fills the rest and scrolls independently.
         */}
        <div className="flex h-screen bg-gray-50 overflow-hidden">
          {/* Left sidebar — always mounted; handles its own collapsed/mobile state */}
          <Sidebar />

          {/* Main content — fills remaining width, independently scrollable */}
          <main className="flex-1 min-w-0 overflow-y-auto">
            {children}
          </main>
        </div>
      </PreferencesProvider>
    </NavigationProvider>
  );
}
