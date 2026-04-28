"use client";

/**
 * app/home/page.tsx  →  /home
 *
 * The new unified home page with the left-sidebar shell.
 * This is a parallel page — it does NOT replace /landing or any existing route.
 *
 * Sections:
 *  A. Greeting banner
 *  B. Start a new session (3 input-mode cards)
 *  C. How It Works (3-step)
 *  D. Recent Sessions  (reuses existing <RecentWorkflows> — zero changes to it)
 *  E. Admin Quick Access (isAdmin only)
 */

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuth } from "../auth/AuthProvider";
import RecentWorkflows from "../components/RecentWorkflows";
import {
  Mic,
  Upload,
  FileText,
  ArrowRight,
  LayoutDashboard,
  Map,
  Layers,
  Shield,
  Users,
  Cpu,
  Zap,
  Package,
  ChevronRight,
  Rocket,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getDateString(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getFirstName(nameOrEmail: string): string {
  // If it looks like an email, use the part before @
  if (nameOrEmail.includes("@")) {
    const local = nameOrEmail.split("@")[0];
    // split on common separators and capitalise first word
    const word = local.split(/[._-]/)[0];
    return word.charAt(0).toUpperCase() + word.slice(1);
  }
  // Otherwise use first word of name
  return nameOrEmail.split(" ")[0];
}

// ─── Section A: Greeting Banner ───────────────────────────────────────────────

function GreetingBanner({
  user,
  isAdmin,
}: {
  user: { name?: string; email: string } | null;
  isAdmin: boolean;
}) {
  const greeting = useMemo(() => getGreeting(), []);
  const dateStr = useMemo(() => getDateString(), []);
  const firstName = user
    ? getFirstName(user.name || user.email)
    : null;

  return (
    <div className="bg-white border-b border-gray-200 px-8 py-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-900 tracking-tight">
            {firstName ? `${greeting}, ${firstName}` : greeting}
            <span className="ml-1">👋</span>
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">{dateStr}</p>
        </div>

        {isAdmin && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-aicoe-blue border border-blue-100 rounded-full text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            Admin
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Section B: New Session Cards ────────────────────────────────────────────

interface InputCard {
  key: string;
  href: string;
  icon: React.ElementType;
  title: string;
  description: string;
  badge: string;
  iconColor: string;
  iconBg: string;
  borderHover: string;
}

const INPUT_CARDS: InputCard[] = [
  {
    key: "voice",
    href: "/home/session",
    icon: Mic,
    title: "Voice Session",
    description: "Describe your product idea in a 5-minute conversation with our AI interviewer.",
    badge: "Most popular",
    iconColor: "text-green-600",
    iconBg: "bg-green-50",
    borderHover: "hover:border-green-300 hover:shadow-green-50",
  },
  {
    key: "upload",
    href: "/home/session?mode=upload",
    icon: Upload,
    title: "Upload Document",
    description: "Upload a PDF or DOCX with your existing requirements or specifications.",
    badge: "PDF & DOCX",
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
    borderHover: "hover:border-blue-300 hover:shadow-blue-50",
  },
  {
    key: "text",
    href: "/home/session?mode=text",
    icon: FileText,
    title: "Text / Paste",
    description: "Type or paste your product description, notes, or requirements directly.",
    badge: "Quick start",
    iconColor: "text-purple-600",
    iconBg: "bg-purple-50",
    borderHover: "hover:border-purple-300 hover:shadow-purple-50",
  },
];

function NewSessionSection() {
  return (
    <div className="px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            Start a New Session
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Choose how you want to provide your product requirements
          </p>
        </div>
        <span className="text-xs text-gray-400 font-mono bg-gray-100 px-2.5 py-1 rounded-full">
          20 AI agents → 20 documents
        </span>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {INPUT_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.key}
              href={card.href}
              className={cn(
                "group relative flex flex-col p-5 bg-white rounded-xl",
                "border border-gray-200 shadow-sm",
                "hover:shadow-md transition-all duration-200",
                card.borderHover,
              )}
            >
              {/* Icon */}
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center mb-4",
                  card.iconBg,
                )}
              >
                <Icon className={cn("w-5 h-5", card.iconColor)} />
              </div>

              {/* Title */}
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                {card.title}
              </h3>

              {/* Description */}
              <p className="text-xs text-gray-500 leading-relaxed flex-1">
                {card.description}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between mt-4">
                <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {card.badge}
                </span>
                <ArrowRight
                  className={cn(
                    "w-4 h-4 text-gray-300 transition-all duration-150",
                    "group-hover:translate-x-1",
                    card.iconColor.replace("text-", "group-hover:text-"),
                  )}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// ─── Section C: How It Works ──────────────────────────────────────────────────

const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    icon: Mic,
    title: "Describe your vision",
    description:
      "Use voice, upload a document, or paste text — any format works.",
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
  {
    number: "02",
    icon: Zap,
    title: "20 agents process it",
    description:
      "Our specialised AI swarm runs in parallel — Vision, BRD, PRD, Architecture and more.",
    color: "text-aicoe-blue",
    bgColor: "bg-blue-50",
  },
  {
    number: "03",
    icon: Package,
    title: "Download your SDLC pack",
    description:
      "20 professional documents ready to share with your team or stakeholders.",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
];

function HowItWorksSection() {
  return (
    <div className="px-8 py-6 bg-gray-50/50 border-y border-gray-100">
      <h2 className="text-base font-semibold text-gray-900 mb-5">
        How It Works
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {HOW_IT_WORKS_STEPS.map((step, i) => {
          const Icon = step.icon;
          return (
            <div key={step.number} className="flex gap-4">
              {/* Step number + connector line */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                    step.bgColor,
                  )}
                >
                  <Icon className={cn("w-4 h-4", step.color)} />
                </div>
                {i < HOW_IT_WORKS_STEPS.length - 1 && (
                  <div className="hidden sm:block w-px flex-1 bg-gray-200 mt-2" />
                )}
              </div>

              {/* Content */}
              <div className="pb-4">
                <span className="text-[10px] font-mono font-bold text-gray-300 tracking-widest">
                  {step.number}
                </span>
                <h3 className="text-sm font-semibold text-gray-900 mt-0.5">
                  {step.title}
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Section D: Recent Sessions ───────────────────────────────────────────────

function RecentSessionsSection({
  userEmail,
  isAuthenticated,
}: {
  userEmail: string | null;
  isAuthenticated: boolean;
}) {
  if (!isAuthenticated || !userEmail) {
    return (
      <div className="px-8 py-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-gray-900">
            Recent Sessions
          </h2>
        </div>
        <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-200 border-dashed">
          <Cpu className="w-8 h-8 text-gray-300 mb-3" />
          <p className="text-sm text-gray-500 font-medium">
            Sign in to see your sessions
          </p>
          <Link
            href="/login"
            className="mt-3 text-sm text-aicoe-blue hover:underline font-medium"
          >
            Sign in →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-8 py-6" id="workflows">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-semibold text-gray-900">
          Recent Sessions
        </h2>
        <Link
          href="/home/workflows"
          className="flex items-center gap-1 text-sm text-aicoe-blue hover:text-blue-700 font-medium transition-colors"
        >
          View all
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* RecentWorkflows is an existing component — zero modifications */}
      <RecentWorkflows userEmail={userEmail} />
    </div>
  );
}

// ─── Section E: Admin Quick Access ───────────────────────────────────────────

const ADMIN_CARDS = [
  {
    href: "/home/dashboard",
    icon: LayoutDashboard,
    title: "System Monitor",
    description: "Live pipeline activity, error rates, and system health.",
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
    statKey: "pending" as const,
    statLabel: "pending requests",
  },
  {
    href: "/home/dashboard?tab=users",
    icon: Users,
    title: "User Management",
    description: "Whitelist users, manage roles and access permissions.",
    iconColor: "text-indigo-600",
    iconBg: "bg-indigo-50",
    statKey: null,
    statLabel: "manage access",
  },
  {
    href: "/home/roadmap",
    icon: Map,
    title: "Roadmap",
    description: "Track feature development progress and requirement batches.",
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
    statKey: null,
    statLabel: "view roadmap",
  },
  {
    href: "/home/backlog",
    icon: Layers,
    title: "Backlog",
    description: "Browse and filter V4 feature backlog across all phases.",
    iconColor: "text-orange-600",
    iconBg: "bg-orange-50",
    statKey: null,
    statLabel: "view backlog",
  },
];

function AdminQuickAccess() {
  const pendingCount = useQuery(api.accessRequests.pendingCount) ?? 0;

  return (
    <div className="px-8 py-6">
      <div className="flex items-center gap-2 mb-5">
        <Shield className="w-4 h-4 text-aicoe-blue" />
        <h2 className="text-base font-semibold text-gray-900">
          Admin Quick Access
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ADMIN_CARDS.map((card) => {
          const Icon = card.icon;
          const badge =
            card.statKey === "pending" && pendingCount > 0
              ? pendingCount
              : null;

          return (
            <Link
              key={card.href}
              href={card.href}
              className={cn(
                "group flex flex-col p-5 bg-white rounded-xl",
                "border border-gray-200 shadow-sm",
                "hover:shadow-md hover:border-gray-300 transition-all duration-200",
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center",
                    card.iconBg,
                  )}
                >
                  <Icon className={cn("w-4 h-4", card.iconColor)} />
                </div>
                {badge !== null && (
                  <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </div>

              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                {card.title}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed flex-1">
                {card.description}
              </p>

              <div className="flex items-center gap-1 mt-4 text-[11px] font-medium text-gray-400 group-hover:text-gray-600 transition-colors">
                {card.statLabel}
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function PageFooter() {
  return (
    <div className="px-8 py-6 border-t border-gray-100">
      <p className="text-[10px] text-gray-400 uppercase tracking-[0.3em] font-semibold text-center">
        AI Centre of Excellence &copy; {new Date().getFullYear()}
      </p>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const { user, isAuthenticated, isAdmin, isLoading } = useAuth();

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-4">
        <div className="w-12 h-12 border border-gray-200 bg-gray-50 flex items-center justify-center relative rounded-xl">
          <div className="absolute inset-0 border border-gray-400 animate-ping opacity-20 rounded-xl" />
          <Cpu className="w-6 h-6 text-gray-400 animate-pulse" />
        </div>
        <p className="text-sm text-gray-500">Loading…</p>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col">
      {/* A — Greeting */}
      <GreetingBanner user={user} isAdmin={isAdmin} />

      {/* B — New Session */}
      <NewSessionSection />

      {/* C — How It Works */}
      <HowItWorksSection />

      {/* D — Recent Sessions */}
      <RecentSessionsSection
        userEmail={user?.email ?? null}
        isAuthenticated={isAuthenticated}
      />

      {/* E — Admin Quick Access (admin only) */}
      {isAdmin && <AdminQuickAccess />}

      {/* Footer */}
      <div className="flex-1" /> {/* spacer */}
      <PageFooter />
    </div>
  );
}
