"use client";

/**
 * app/home/workflows/page.tsx  →  /home/workflows
 *
 * Full workflow history page with filter, search, and per-card actions.
 * Uses existing Convex queries — zero modifications to convex/ files.
 */

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useAuth } from "../../auth/AuthProvider";
import { usePreferences } from "../../context/PreferencesContext";
import { cn } from "@/lib/utils";
import {
  Mic,
  FileText,
  Type,
  Layers,
  ArrowRight,
  RefreshCw,
  Loader2,
  Plus,
  Search,
  ChevronDown,
  Trash2,
  ExternalLink,
  Share2,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type WorkflowStatus = "completed" | "running" | "failed" | "pending";
type InputType = "voice" | "document" | "text" | "mixed";

interface Workflow {
  _id: Id<"workflows">;
  workflowName: string;
  productName?: string;
  description?: string;
  status: WorkflowStatus;
  inputType: InputType;
  artifactCount: number;
  duration: number | null;
  currentAgentName: string | null;
  createdAt?: number;
  _creationTime: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

function formatDuration(ms: number | null): string {
  if (!ms) return "";
  const secs = Math.floor(ms / 1000);
  const mins = Math.floor(secs / 60);
  return mins < 1 ? `${secs}s` : `${mins}m ${secs % 60}s`;
}

function getInputIcon(type: InputType) {
  switch (type) {
    case "voice":
      return <Mic className="w-4 h-4 text-green-500" />;
    case "document":
      return <FileText className="w-4 h-4 text-blue-500" />;
    case "text":
      return <Type className="w-4 h-4 text-purple-500" />;
    case "mixed":
      return <Layers className="w-4 h-4 text-orange-500" />;
  }
}

function getInputLabel(type: InputType): string {
  return { voice: "Voice", document: "Document", text: "Text", mixed: "Mixed" }[type];
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  WorkflowStatus,
  { label: string; icon: React.ElementType; className: string }
> = {
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "bg-green-50 text-green-700 border-green-200",
  },
  running: {
    label: "Running",
    icon: Loader2,
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    className: "bg-red-50 text-red-700 border-red-200",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    className: "bg-gray-50 text-gray-600 border-gray-200",
  },
};

function StatusBadge({ status }: { status: WorkflowStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
        cfg.className,
      )}
    >
      <Icon
        className={cn("w-3 h-3", status === "running" && "animate-spin")}
      />
      {cfg.label}
    </span>
  );
}

// ─── Workflow Card ─────────────────────────────────────────────────────────────

function WorkflowCard({
  workflow,
  onOpen,
  onDelete,
  onRetry,
  compact = false,
}: {
  workflow: Workflow;
  onOpen: (id: string) => void;
  onDelete: (id: Id<"workflows">) => void;
  onRetry: (id: Id<"workflows">) => void;
  compact?: boolean;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  const name = workflow.productName || workflow.workflowName;
  const ts = workflow.createdAt ?? workflow._creationTime;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Running progress strip */}
      {workflow.status === "running" && (
        <div className="h-0.5 bg-gray-100 overflow-hidden">
          <div className="h-full bg-aicoe-blue animate-[progressSlide_1.5s_ease-in-out_infinite]" />
        </div>
      )}

      <div className={cn("p-5", compact && "py-3")}>
        {/* Top row: input icon + name + status */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center">
            {getInputIcon(workflow.inputType)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-gray-900 truncate">
                {name}
              </h3>
              <StatusBadge status={workflow.status} />
            </div>

            {/* Description */}
            {workflow.description && (
              <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                {workflow.description}
              </p>
            )}

            {/* Meta row */}
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              <span className="text-xs text-gray-400">
                {formatRelativeTime(ts)}
              </span>
              <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
                {getInputLabel(workflow.inputType)}
              </span>
              <span className="text-xs text-gray-400 font-mono">
                📄 {workflow.artifactCount}/20
              </span>
              {workflow.duration && (
                <span className="text-xs text-gray-400">
                  ⏱ {formatDuration(workflow.duration)}
                </span>
              )}
              {workflow.status === "running" && workflow.currentAgentName && (
                <span className="text-xs text-aicoe-blue flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {workflow.currentAgentName}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions row */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2">
            {/* Open */}
            <button
              onClick={() => onOpen(workflow._id)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open
            </button>

            {/* Retry (failed only) */}
            {workflow.status === "failed" && (
              <button
                onClick={async () => {
                  setIsRetrying(true);
                  await onRetry(workflow._id);
                  setIsRetrying(false);
                }}
                disabled={isRetrying}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? "animate-spin" : ""}`} />
                {isRetrying ? "Retrying…" : "Retry"}
              </button>
            )}
          </div>

          {/* Delete */}
          <div className="flex items-center gap-2">
            {confirmDelete ? (
              <>
                <span className="text-xs text-red-600 font-medium">
                  Delete?
                </span>
                <button
                  onClick={() => onDelete(workflow._id)}
                  className="px-2.5 py-1 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
                >
                  Yes
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  No
                </button>
              </>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="p-1.5 text-gray-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete workflow"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Filter Bar ───────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: "all", label: "All Status" },
  { value: "completed", label: "Completed" },
  { value: "running", label: "Running" },
  { value: "failed", label: "Failed" },
  { value: "pending", label: "Pending" },
] as const;

const INPUT_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "voice", label: "Voice" },
  { value: "document", label: "Document" },
  { value: "text", label: "Text" },
  { value: "mixed", label: "Mixed" },
] as const;

function FilterBar({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  inputFilter,
  setInputFilter,
  total,
}: {
  search: string;
  setSearch: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  inputFilter: string;
  setInputFilter: (v: string) => void;
  total: number;
}) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Search */}
      <div className="relative flex-1 min-w-[180px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search sessions…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-aicoe-blue/20 focus:border-aicoe-blue transition-colors placeholder:text-gray-400"
        />
      </div>

      {/* Status filter */}
      <div className="relative">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-aicoe-blue/20 focus:border-aicoe-blue transition-colors text-gray-700 cursor-pointer"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
      </div>

      {/* Input type filter */}
      <div className="relative">
        <select
          value={inputFilter}
          onChange={(e) => setInputFilter(e.target.value)}
          className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-aicoe-blue/20 focus:border-aicoe-blue transition-colors text-gray-700 cursor-pointer"
        >
          {INPUT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
      </div>

      {/* Count */}
      <span className="text-xs text-gray-400 font-medium whitespace-nowrap">
        {total} session{total !== 1 ? "s" : ""}
      </span>
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  const router = useRouter();
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
        <Layers className="w-7 h-7 text-gray-300" />
      </div>
      <h3 className="text-sm font-semibold text-gray-600">
        {hasFilter ? "No sessions match your filter" : "No sessions yet"}
      </h3>
      <p className="text-xs text-gray-400 mt-1 max-w-[280px]">
        {hasFilter
          ? "Try adjusting your search or filter criteria."
          : "Start your first voice session to generate your SDLC documents."}
      </p>
      {!hasFilter && (
        <button
          onClick={() => router.push("/home/session")}
          className="mt-5 flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Session
        </button>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function WorkflowsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { compactView } = usePreferences();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inputFilter, setInputFilter] = useState("all");

  // Fetch all workflows (high limit — filtering done client-side)
  const workflows = useQuery(
    api.workflows.listByUser,
    user?.email ? { userEmail: user.email, limit: 100 } : "skip",
  );

  const deleteWorkflow = useMutation(api.workflows.deleteWorkflow);
  const runDiscoveryPipeline = useAction(api.actions.runDiscoveryPipeline);

  const handleOpen = (workflowId: string) => {
    router.push(`/home/workflows/${workflowId}`);
  };

  const handleDelete = async (workflowId: Id<"workflows">) => {
    try {
      await deleteWorkflow({ workflowId });
    } catch (error) {
      console.error("Failed to delete workflow:", error);
      // Optionally show a toast notification to the user
    }
  };

  const handleRetry = async (workflowId: Id<"workflows">) => {
    runDiscoveryPipeline({ workflowId }).catch(console.error);
    router.push(`/home/workflows/${workflowId}`);
  };

  // Client-side filtering
  const filtered = useMemo(() => {
    if (!workflows) return [];
    return workflows.filter((w: any) => {
      const name = (w.productName || w.workflowName || "").toLowerCase();
      const desc = (w.description || "").toLowerCase();
      const matchesSearch = !search || name.includes(search.toLowerCase()) || desc.includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || w.status === statusFilter;
      const matchesInput = inputFilter === "all" || w.inputType === inputFilter;
      return matchesSearch && matchesStatus && matchesInput;
    });
  }, [workflows, search, statusFilter, inputFilter]);

  const hasFilter = !!(search || statusFilter !== "all" || inputFilter !== "all");

  // ── Auth guard ─────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="px-8 py-10 flex flex-col items-center gap-4">
        <AlertCircle className="w-8 h-8 text-gray-300" />
        <p className="text-sm text-gray-500">
          Please{" "}
          <a href="/login" className="text-aicoe-blue hover:underline font-medium">
            sign in
          </a>{" "}
          to view your workflows.
        </p>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-full flex flex-col">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              My Workflows
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              All your product discovery sessions
            </p>
          </div>
          <button
            onClick={() => router.push("/home/session")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Session
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100">
        <FilterBar
          search={search}
          setSearch={setSearch}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          inputFilter={inputFilter}
          setInputFilter={setInputFilter}
          total={filtered.length}
        />
      </div>

      {/* Content */}
      <div className="flex-1 px-8 py-6">
        {workflows === undefined ? (
          // Loading skeleton
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-24 bg-gray-100 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState hasFilter={hasFilter} />
        ) : (
          <div className={cn("space-y-3", compactView && "space-y-1.5")}>
            {(filtered as Workflow[]).map((w) => (
              <WorkflowCard
                key={w._id}
                workflow={w}
                onOpen={handleOpen}
                onDelete={handleDelete}
                onRetry={handleRetry}
                compact={compactView}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
