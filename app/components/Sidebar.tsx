"use client";

/**
 * Sidebar
 *
 * The global left-hand navigation for the new /home UI shell.
 * Lives inside app/home/layout.tsx — does NOT modify any existing pages.
 *
 * Behaviour:
 *  - Desktop: fixed-width left panel, always visible.
 *  - Collapsed mode (64px): icon-only with hover tooltips.
 *  - Expanded mode (224px): icon + label.
 *  - Mobile (<md): hidden; a floating hamburger button opens it as an overlay.
 *  - Collapse state persisted to localStorage via NavigationContext.
 */

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { cn } from "@/lib/utils";
import { useAuth } from "../auth/AuthProvider";
import { useNavigation } from "../context/NavigationContext";
import { useConvexUserId } from "@/lib/hooks/useConvexUserId";
import {
  Home,
  FolderOpen,
  Mic,
  Upload,
  FileText,
  LayoutDashboard,
  Map,
  Layers,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Bell,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  Key,
} from "lucide-react";

// ─── Helper: derive initials from email ──────────────────────────────────────

function getInitials(email: string): string {
  const name = email.split("@")[0];
  const parts = name.split(/[._-]/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

// ─── NavItem ─────────────────────────────────────────────────────────────────

interface NavItemProps {
  /** Route to navigate to — leave undefined for button-only items. */
  href?: string;
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  isCollapsed: boolean;
  badge?: number;
  onClick?: () => void;
  /** Extra classes applied to the outer wrapper. */
  className?: string;
}

function NavItem({
  href,
  icon: Icon,
  label,
  isActive,
  isCollapsed,
  badge,
  onClick,
  className,
}: NavItemProps) {
  const baseClass = cn(
    "group relative flex items-center gap-3 rounded-lg transition-all duration-150 cursor-pointer select-none",
    isCollapsed
      ? "w-10 h-10 justify-center mx-auto"
      : "px-3 py-2.5 w-full",
    isActive
      ? "bg-gray-900 text-white"
      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    className,
  );

  const content = (
    <>
      {/* Icon */}
      <Icon
        className={cn(
          "flex-shrink-0",
          isCollapsed ? "w-5 h-5" : "w-[18px] h-[18px]",
        )}
      />

      {/* Label (hidden when collapsed) */}
      {!isCollapsed && (
        <span className="text-sm font-medium leading-none truncate">
          {label}
        </span>
      )}

      {/* Badge */}
      {badge !== undefined && badge > 0 && (
        <span
          className={cn(
            "flex-shrink-0 flex items-center justify-center rounded-full text-[10px] font-bold",
            isCollapsed
              ? "absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white"
              : "ml-auto min-w-[20px] h-5 px-1.5 bg-red-500 text-white",
          )}
        >
          {badge > 9 ? "9+" : badge}
        </span>
      )}

      {/* Tooltip (collapsed mode only) */}
      {isCollapsed && (
        <span
          className={cn(
            "pointer-events-none absolute left-full ml-2 z-50",
            "px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap",
            "bg-gray-900 text-white shadow-lg",
            "opacity-0 group-hover:opacity-100 transition-opacity duration-150",
          )}
        >
          {label}
          {badge !== undefined && badge > 0 && (
            <span className="ml-1.5 bg-red-500 text-white text-[10px] px-1 rounded-full">
              {badge}
            </span>
          )}
        </span>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={baseClass} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={baseClass} onClick={onClick}>
      {content}
    </button>
  );
}

// ─── SectionLabel ─────────────────────────────────────────────────────────────

function SectionLabel({
  label,
  isCollapsed,
}: {
  label: string;
  isCollapsed: boolean;
}) {
  if (isCollapsed) {
    // Show a thin divider in collapsed mode
    return <div className="my-2 mx-3 h-px bg-gray-200" />;
  }
  return (
    <div className="mt-4 mb-1 px-3">
      <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400">
        {label}
      </span>
    </div>
  );
}

// ─── WorkspaceProgressBar ────────────────────────────────────────────────────

function WorkspaceProgressBar({
  progress,
  artifactCount,
  isCollapsed,
}: {
  progress: { currentAgent: string; percentage: number; message?: string; dependencies?: string[] };
  artifactCount: number;
  isCollapsed: boolean;
}) {
  if (isCollapsed) {
    // Collapsed: just a small animated dot over the nav area
    return (
      <div className="flex justify-center py-1">
        <span
          className="w-2 h-2 rounded-full bg-aicoe-blue animate-pulse"
          title={`${progress.currentAgent} — ${progress.percentage}%`}
        />
      </div>
    );
  }

  return (
    <div className="px-3 py-2 border-t border-gray-100">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-aicoe-blue font-medium truncate max-w-[140px]">
          {progress.currentAgent}
        </span>
        <span className="text-[10px] text-gray-500 font-mono ml-1">
          {artifactCount}/20
        </span>
      </div>
      <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-aicoe-blue to-blue-400 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress.percentage}%` }}
        />
      </div>
      {/* Show dependencies if available */}
      {progress.dependencies && progress.dependencies.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-0.5">
          {progress.dependencies.slice(0, 3).map((dep, i) => (
            <span
              key={i}
              className="text-[8px] px-1 py-0.5 bg-gray-100 text-gray-500 rounded truncate max-w-[60px]"
              title={dep}
            >
              {dep}
            </span>
          ))}
          {progress.dependencies.length > 3 && (
            <span className="text-[8px] px-1 py-0.5 text-gray-400">
              +{progress.dependencies.length - 3}
            </span>
          )}
        </div>
      )}
      <p className="text-[10px] text-gray-400 mt-0.5 text-right">
        {progress.percentage}%
      </p>
    </div>
  );
}

// ─── UserRow ─────────────────────────────────────────────────────────────────

function UserRow({
  user,
  isAdmin,
  isCollapsed,
  onLogout,
}: {
  user: { email: string; name?: string };
  isAdmin: boolean;
  isCollapsed: boolean;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const initials = getInitials(user.email);
  const displayName = user.name || user.email.split("@")[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "group w-full flex items-center gap-3 rounded-lg transition-colors duration-150",
          "hover:bg-gray-100",
          isCollapsed
            ? "w-10 h-10 justify-center mx-auto"
            : "px-3 py-2",
        )}
        title={isCollapsed ? user.email : undefined}
      >
        {/* Avatar */}
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-800 text-white flex items-center justify-center text-[11px] font-bold">
          {initials}
        </div>

        {/* Name + role (expanded only) */}
        {!isCollapsed && (
          <>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium text-gray-900 truncate leading-none">
                {displayName}
              </p>
              {isAdmin && (
                <p className="text-[10px] text-aicoe-blue font-semibold mt-0.5">
                  Admin
                </p>
              )}
            </div>
            <ChevronDown
              className={cn(
                "w-3.5 h-3.5 text-gray-400 transition-transform duration-150 flex-shrink-0",
                open && "rotate-180",
              )}
            />
          </>
        )}

        {/* Tooltip (collapsed) */}
        {isCollapsed && (
          <span className="pointer-events-none absolute left-full ml-2 z-50 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap bg-gray-900 text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            {displayName}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className={cn(
            "absolute bottom-full mb-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50 min-w-[180px]",
            isCollapsed ? "left-full ml-2" : "left-0 right-0",
          )}
        >
          {/* User info */}
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {displayName}
            </p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-aicoe-blue bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" />
                Admin
              </span>
            )}
          </div>

          {/* Sign Out */}
          <div className="py-1">
            <button
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sidebar (main export) ────────────────────────────────────────────────────

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isCollapsed, toggleSidebar, setSidebarCollapsed, progress, artifactCount, appMode } =
    useNavigation();

  const [mobileOpen, setMobileOpen] = useState(false);

  // Resolve Convex userId for the notification badge
  const userId = useConvexUserId();

  // Notification unread count
  const unreadCount = useQuery(
    api.notifications.countUnread,
    userId ? { userId } : "skip",
  ) ?? 0;

  // Admin pending access requests badge
  const pendingCount = useQuery(
    api.accessRequests.pendingCount,
    isAdmin ? {} : "skip",
  ) ?? 0;

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Handle logout
  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  // Active route helper
  const isActive = (path: string, exact = false) => {
    if (exact) return pathname === path;
    return pathname === path || pathname.startsWith(path + "/") || pathname.startsWith(path + "?");
  };

  // ── Shared sidebar content ────────────────────────────────────────────────

  const sidebarContent = (
    <div className="flex flex-col h-full">

      {/* ── Top: Logo + Collapse toggle ────────────────────────────────── */}
      <div
        className={cn(
          "flex items-center border-b border-gray-200 h-14 flex-shrink-0",
          isCollapsed ? "justify-center px-2" : "justify-between px-3",
        )}
      >
        {/* Logo */}
        <Link
          href="/home"
          className="flex items-center gap-2.5 min-w-0"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex-shrink-0 bg-white border border-gray-200 rounded p-0.5 shadow-sm">
            <Image
              src="/logo.png"
              alt="AICOE Logo"
              width={28}
              height={28}
              className="w-auto h-5"
              unoptimized
            />
          </div>
          {!isCollapsed && (
            <span className="text-sm font-bold text-gray-900 tracking-tight leading-none">
              GENESIS
              <span className="text-red-600 animate-pulse">.</span>
            </span>
          )}
        </Link>

        {/* Collapse toggle — desktop only */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "hidden md:flex items-center justify-center w-6 h-6 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors flex-shrink-0",
            isCollapsed && "mt-0",
          )}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Mobile close button */}
        <button
          onClick={() => setMobileOpen(false)}
          className="flex md:hidden items-center justify-center w-6 h-6 rounded-md text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* ── Nav (scrollable) ───────────────────────────────────────────── */}
      <nav
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden py-3",
          isCollapsed ? "px-2 space-y-1" : "px-2 space-y-0.5",
        )}
        aria-label="Main navigation"
      >
        {/* Primary */}
        <NavItem
          href="/home"
          icon={Home}
          label="Home"
          isActive={isActive("/home", true)}
          isCollapsed={isCollapsed}
        />
        <NavItem
          href="/home/workflows"
          icon={FolderOpen}
          label="My Workflows"
          isActive={isActive("/home/workflows")}
          isCollapsed={isCollapsed}
        />
        <NavItem
          href="/home/api-keys"
          icon={Key}
          label="API Keys"
          isActive={isActive("/home/api-keys")}
          isCollapsed={isCollapsed}
        />

        {/* Workspace section */}
        <SectionLabel label="Workspace" isCollapsed={isCollapsed} />
        <NavItem
          href="/home/session"
          icon={Mic}
          label="Voice Session"
          isActive={isActive("/home/session")}
          isCollapsed={isCollapsed}
        />
        <NavItem
          href="/home/upload"
          icon={Upload}
          label="Upload Document"
          isActive={isActive("/home/upload")}
          isCollapsed={isCollapsed}
        />
        <NavItem
          href="/home/text"
          icon={FileText}
          label="Text Input"
          isActive={isActive("/home/text")}
          isCollapsed={isCollapsed}
        />

        {/* Admin section */}
        {isAdmin && (
          <>
            <SectionLabel label="Admin" isCollapsed={isCollapsed} />
            <NavItem
              href="/home/dashboard"
              icon={LayoutDashboard}
              label="Dashboard"
              isActive={isActive("/home/dashboard")}
              isCollapsed={isCollapsed}
              badge={pendingCount}
            />
            <NavItem
              href="/admin/prompts"
              icon={Sparkles}
              label="Prompts"
              isActive={isActive("/admin/prompts")}
              isCollapsed={isCollapsed}
            />
            <NavItem
              href="/home/roadmap"
              icon={Map}
              label="Roadmap"
              isActive={isActive("/home/roadmap")}
              isCollapsed={isCollapsed}
            />
            <NavItem
              href="/home/backlog"
              icon={Layers}
              label="Backlog"
              isActive={isActive("/home/backlog")}
              isCollapsed={isCollapsed}
            />
          </>
        )}
      </nav>

      {/* ── Workspace progress (when pipeline is running) ──────────────── */}
      {appMode === "workspace" && progress && (
        <WorkspaceProgressBar
          progress={progress}
          artifactCount={artifactCount}
          isCollapsed={isCollapsed}
        />
      )}

      {/* ── Bottom zone ────────────────────────────────────────────────── */}
      <div
        className={cn(
          "flex-shrink-0 border-t border-gray-200 py-2",
          isCollapsed ? "px-2 space-y-1" : "px-2 space-y-0.5",
        )}
      >
        {/* Notifications */}
        <NavItem
          href="/home/notifications"
          icon={Bell}
          label="Notifications"
          isActive={isActive("/home/notifications")}
          isCollapsed={isCollapsed}
          badge={unreadCount > 0 ? unreadCount : undefined}
        />

        {/* Settings */}
        <NavItem
          href="/home/settings"
          icon={Settings}
          label="Settings"
          isActive={isActive("/home/settings")}
          isCollapsed={isCollapsed}
        />

        {/* User row */}
        {isAuthenticated && user && (
          <div className={cn("mt-1", isCollapsed ? "" : "")}>
            <UserRow
              user={user}
              isAdmin={isAdmin}
              isCollapsed={isCollapsed}
              onLogout={handleLogout}
            />
          </div>
        )}
      </div>
    </div>
  );

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Mobile hamburger trigger (floats top-left, only on mobile) ─── */}
      {!mobileOpen && (
        <button
          onClick={() => setMobileOpen(true)}
          className={cn(
            "fixed top-3 left-3 z-40 md:hidden",
            "flex items-center justify-center w-9 h-9",
            "bg-white border border-gray-200 rounded-lg shadow-sm",
            "text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors",
          )}
          aria-label="Open navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* ── Mobile backdrop ────────────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar panel ─────────────────────────────────────────────── */}
      <aside
        className={cn(
          // Layout
          "flex flex-col bg-white border-r border-gray-200 flex-shrink-0",
          // Height
          "h-screen",
          // Width: desktop uses collapsed/expanded toggle; mobile always full
          isCollapsed ? "w-16" : "w-56",
          // Smooth width animation
          "transition-[width] duration-200 ease-in-out",
          // Desktop: static in flow; Mobile: fixed overlay
          "md:relative md:translate-x-0",
          mobileOpen
            ? "fixed inset-y-0 left-0 z-50 shadow-2xl w-56" // force expanded on mobile
            : "hidden md:flex flex-col",
        )}
        aria-label="Sidebar navigation"
      >
        {sidebarContent}
      </aside>
    </>
  );
}
