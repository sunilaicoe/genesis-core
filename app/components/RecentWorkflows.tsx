"use client";

import React from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useRouter } from "next/navigation";
import {
  Mic,
  FileText,
  Type,
  Layers,
  ArrowRight,
  RefreshCw,
  Loader2,
  ArrowUp,
} from "lucide-react";

interface RecentWorkflowsProps {
  userEmail: string;
}

function getInputTypeIcon(inputType: string) {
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

function getStatusBadge(status: string) {
  switch (status) {
    case "completed":
      return (
        <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-green-100 text-green-700">
          Completed
        </span>
      );
    case "running":
      return (
        <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-blue-100 text-blue-700 flex items-center gap-1">
          <Loader2 className="w-3 h-3 animate-spin" />
          Running
        </span>
      );
    case "failed":
      return (
        <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-red-100 text-red-700">
          Failed
        </span>
      );
    case "pending":
      return (
        <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-gray-100 text-gray-600">
          Pending
        </span>
      );
    default:
      return null;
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

function formatDuration(ms: number | null): string {
  if (!ms) return "";
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return `${seconds}s`;
  return `${minutes}m ${seconds % 60}s`;
}

export default function RecentWorkflows({ userEmail }: RecentWorkflowsProps) {
  const router = useRouter();
  const workflows = useQuery(api.workflows.listByUser, {
    userEmail,
    limit: 10,
  });

  if (workflows === undefined) {
    return (
      <div className="mt-8">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Recent Sessions
        </h3>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 bg-gray-100 rounded-lg animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (workflows.length === 0) {
    return (
      <div className="mt-8 text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
        <ArrowUp className="w-6 h-6 text-gray-300 mx-auto mb-2" />
        <p className="text-sm text-gray-500">
          No sessions yet — start your first one above!
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">
        Recent Sessions
      </h3>
      <div className="space-y-2">
        {workflows.map((w: any) => (
          <button
            key={w._id}
            onClick={() => router.push(`/?workflowId=${w._id}`)}
            className="w-full flex items-center gap-4 p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all text-left group"
          >
            {/* Input type icon */}
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center border border-gray-100">
              {getInputTypeIcon(w.inputType)}
            </div>

            {/* Title + Meta */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {w.productName || w.workflowName}
                </p>
                {getStatusBadge(w.status)}
              </div>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-[11px] text-gray-400">
                  {formatRelativeTime(w.createdAt)}
                </span>
                {w.duration && (
                  <span className="text-[11px] text-gray-400">
                    ⏱ {formatDuration(w.duration)}
                  </span>
                )}
                <span className="text-[11px] text-gray-400">
                  📄 {w.artifactCount}/20 docs
                </span>
                {w.status === "running" && w.currentAgentName && (
                  <span className="text-[11px] text-blue-500 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    {w.currentAgentName}
                  </span>
                )}
              </div>
            </div>

            {/* Action */}
            <div className="flex-shrink-0">
              {w.status === "failed" ? (
                <span className="text-xs text-red-500 font-medium flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </span>
              ) : (
                <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
