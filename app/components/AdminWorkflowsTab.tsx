"use client";

import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuth } from "../auth/AuthProvider";
import {
  Activity,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Loader2,
  Mic,
  FileText,
  Type,
  Layers,
  RefreshCw,
  ExternalLink,
  Calendar,
  User,
  CheckCircle,
  XCircle,
  Clock,
  PlayCircle,
  AlertCircle,
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────

type WorkflowStatus = "pending" | "running" | "completed" | "failed";
type InputType = "voice" | "document" | "text" | "mixed";

interface Workflow {
  _id: string;
  _creationTime: number;
  userId?: string;
  userEmail?: string;
  workflowName: string;
  productName?: string;
  status: WorkflowStatus;
  currentStep: number;
  totalSteps: number;
  inputType?: InputType;
  createdAt: number;
  completedAt?: number;
  startedAt?: number;
}

// ── Helpers ───────────────────────────────────────────────────

function getStatusConfig(status: WorkflowStatus) {
  switch (status) {
    case "completed":
      return {
        label: "Completed",
        icon: CheckCircle,
        color: "text-green-600",
        bgColor: "bg-green-50",
        dotColor: "bg-green-500",
      };
    case "running":
      return {
        label: "Running",
        icon: PlayCircle,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        dotColor: "bg-blue-500",
      };
    case "failed":
      return {
        label: "Failed",
        icon: XCircle,
        color: "text-red-600",
        bgColor: "bg-red-50",
        dotColor: "bg-red-500",
      };
    case "pending":
    default:
      return {
        label: "Pending",
        icon: Clock,
        color: "text-gray-500",
        bgColor: "bg-gray-50",
        dotColor: "bg-gray-400",
      };
  }
}

function getInputTypeIcon(inputType?: InputType) {
  switch (inputType) {
    case "voice":
      return <Mic className="w-4 h-4 text-green-500" />;
    case "document":
      return <FileText className="w-4 h-4 text-blue-500" />;
    case "text":
      return <Type className="w-4 h-4 text-purple-500" />;
    case "mixed":
      return <Layers className="w-4 h-4 text-orange-500" />;
    default:
      return <Mic className="w-4 h-4 text-gray-400" />;
  }
}

function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

function formatDuration(ms: number | null | undefined): string {
  if (!ms) return "";
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return `${seconds}s`;
  return `${minutes}m ${seconds % 60}s`;
}

// ── Filter Types ──────────────────────────────────────────────

type StatusFilter = "all" | "completed" | "running" | "failed" | "pending";

const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All Status" },
  { key: "running", label: "Running" },
  { key: "completed", label: "Completed" },
  { key: "failed", label: "Failed" },
  { key: "pending", label: "Pending" },
];

// ── Main Component ────────────────────────────────────────────

export default function AdminWorkflowsTab() {
  const [searchEmail, setSearchEmail] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Query all workflows (admin only - protected by page auth)
  const allWorkflows = useQuery(
    api.workflows.listAllWorkflows,
    { limit: 100 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailFilter(searchEmail.trim().toLowerCase());
  };

  const clearSearch = () => {
    setSearchEmail("");
    setEmailFilter("");
  };

  // Apply client-side filters
  const filteredWorkflows = React.useMemo(() => {
    if (!allWorkflows) return [];

    let result = allWorkflows;

    // Filter by email
    if (emailFilter) {
      result = result.filter((w: Workflow) =>
        w.userEmail?.toLowerCase().includes(emailFilter)
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter((w: Workflow) => w.status === statusFilter);
    }

    return result;
  }, [allWorkflows, emailFilter, statusFilter]);

  // Aggregate stats
  const stats = React.useMemo(() => {
    if (!allWorkflows) return { total: 0, running: 0, completed: 0, failed: 0, pending: 0 };
    return {
      total: allWorkflows.length,
      running: allWorkflows.filter((w: Workflow) => w.status === "running").length,
      completed: allWorkflows.filter((w: Workflow) => w.status === "completed").length,
      failed: allWorkflows.filter((w: Workflow) => w.status === "failed").length,
      pending: allWorkflows.filter((w: Workflow) => w.status === "pending").length,
    };
  }, [allWorkflows]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-600" />
            All Workflows
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            View and manage all user discovery sessions
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <MiniStat label="Total" value={stats.total} color="text-gray-900" />
        <MiniStat label="Running" value={stats.running} color="text-blue-600" icon={PlayCircle} />
        <MiniStat label="Completed" value={stats.completed} color="text-green-600" icon={CheckCircle} />
        <MiniStat label="Failed" value={stats.failed} color="text-red-600" icon={XCircle} />
        <MiniStat label="Pending" value={stats.pending} color="text-gray-500" icon={Clock} />
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Email search */}
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              placeholder="Filter by user email…"
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            Search
          </button>
          {emailFilter && (
            <button
              type="button"
              onClick={clearSearch}
              className="px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
          )}
        </form>

        {/* Status filter */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                statusFilter === f.key
                  ? "bg-white text-black shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active filter indicator */}
      {emailFilter && (
        <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 border border-purple-200 rounded-lg text-sm">
          <Filter className="w-4 h-4 text-purple-500" />
          <span className="text-purple-700">
            Showing workflows for <strong>{emailFilter}</strong>
          </span>
        </div>
      )}

      {/* Workflows List */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            {filteredWorkflows.length} workflow{filteredWorkflows.length !== 1 ? "s" : ""}
          </span>
        </div>

        {!allWorkflows ? (
          <div className="p-12 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
        ) : filteredWorkflows.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            No workflows found.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {filteredWorkflows.map((workflow: Workflow) => {
              const statusConfig = getStatusConfig(workflow.status);
              const StatusIcon = statusConfig.icon;
              const isExpanded = expandedRow === workflow._id;

              return (
                <div key={workflow._id} className="hover:bg-white transition-colors">
                  {/* Main row */}
                  <button
                    className="w-full px-4 py-3 flex items-center gap-4 text-left"
                    onClick={() => setExpandedRow(isExpanded ? null : workflow._id)}
                  >
                    {/* Input type icon */}
                    <div className="p-2 rounded-lg flex-shrink-0 bg-gray-100">
                      {getInputTypeIcon(workflow.inputType)}
                    </div>

                    {/* Workflow info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900 truncate">
                          {workflow.productName || workflow.workflowName}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {statusConfig.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        {workflow.userEmail && (
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {workflow.userEmail}
                          </span>
                        )}
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatRelativeTime(workflow.createdAt)}
                        </span>
                        {workflow.status === "running" && (
                          <span className="text-xs text-blue-500 flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Step {workflow.currentStep}/{workflow.totalSteps}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress indicator */}
                    <div className="flex-shrink-0 text-right">
                      <div className="text-xs text-gray-400">
                        {workflow.currentStep}/{workflow.totalSteps} docs
                      </div>
                    </div>

                    {/* Expand chevron */}
                    <div className="flex-shrink-0">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-300" />
                      )}
                    </div>
                  </button>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-0 ml-14">
                      <div className="bg-white border border-gray-200 rounded-lg p-4 text-xs space-y-3">
                        {/* User Email */}
                        {workflow.userEmail && (
                          <div className="flex items-center gap-2">
                            <User className="w-3.5 h-3.5 text-gray-400" />
                            <span className="text-gray-500 w-24">User:</span>
                            <span className="text-gray-800 font-medium">{workflow.userEmail}</span>
                          </div>
                        )}

                        {/* Workflow ID */}
                        <div className="flex items-center gap-2">
                          <Activity className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-gray-500 w-24">Workflow ID:</span>
                          <code className="text-gray-800 font-mono text-[10px]">{workflow._id}</code>
                        </div>

                        {/* Status */}
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`w-3.5 h-3.5 ${statusConfig.color}`} />
                          <span className="text-gray-500 w-24">Status:</span>
                          <span className={statusConfig.color}>{statusConfig.label}</span>
                        </div>

                        {/* Progress */}
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-gray-500 w-24">Progress:</span>
                          <span className="text-gray-800">
                            {workflow.currentStep} of {workflow.totalSteps} documents
                          </span>
                        </div>

                        {/* Duration */}
                        {workflow.completedAt && workflow.startedAt && (
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            <span className="text-gray-500 w-24">Duration:</span>
                            <span className="text-gray-800">
                              {formatDuration(workflow.completedAt - workflow.startedAt)}
                            </span>
                          </div>
                        )}

                        {/* Action buttons */}
                        <div className="pt-2 flex items-center gap-2 border-t border-gray-100">
                          <a
                            href={`/?workflowId=${workflow._id}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                          >
                            <ExternalLink className="w-3 h-3" />
                            View Details
                          </a>
                          {workflow.status === "failed" && (
                            <button className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                              <RefreshCw className="w-3 h-3" />
                              Retry
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sub-components ───────────────────────────────────────────

function MiniStat({ 
  label, 
  value, 
  color, 
  icon: Icon 
}: { 
  label: string; 
  value: number; 
  color: string;
  icon?: React.ElementType;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">{label}</p>
        {Icon && <Icon className={`w-4 h-4 ${color}`} />}
      </div>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function ChevronUp({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 15l-6-6-6 6" />
    </svg>
  );
}
