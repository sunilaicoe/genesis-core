"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import ArtifactsSandbox from "../../../components/ArtifactsSandbox";
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  Pencil,
  Check,
  X,
  MessageSquarePlus,
  ChevronDown,
  GitBranch,
  History,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Version Dropdown ──────────────────────────────────────────────────────── */

function VersionDropdown({
  workflowId,
  currentVersion,
  selectedVersion,
  onSelectVersion,
}: {
  workflowId: Id<"workflows">;
  currentVersion: number;
  selectedVersion: number | null;
  onSelectVersion: (versionNumber: number | null) => void;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get all versions for this workflow's group
  const versions = useQuery(
    api.workflowGroups.getWorkflowVersions,
    workflowId ? { workflowId } : "skip"
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!versions || versions.length === 0) {
    return null;
  }

  const displayVersion = selectedVersion ?? currentVersion;
  const isViewingHistorical = selectedVersion !== null && selectedVersion !== currentVersion;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg transition-colors",
          isViewingHistorical
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : "text-gray-600 bg-white border-gray-200 hover:bg-gray-50"
        )}
      >
        <GitBranch className="w-3.5 h-3.5" />
        <span>v{displayVersion}</span>
        {isViewingHistorical && <Eye className="w-3 h-3" />}
        <ChevronDown className={cn("w-3 h-3 transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-white border border-gray-200 rounded-xl shadow-lg z-50 py-1 max-h-80 overflow-y-auto">
          <div className="px-3 py-2 border-b border-gray-100">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <History className="w-3.5 h-3.5" />
              Version History
            </div>
          </div>
          
          {versions.map((version: any) => {
            const isCurrent = version.versionNumber === currentVersion;
            const isSelected = version.versionNumber === (selectedVersion ?? currentVersion);
            
            return (
              <button
                key={version._id}
                onClick={() => {
                  if (isCurrent) {
                    // Switch back to current version
                    onSelectVersion(null);
                  } else {
                    // View historical version
                    onSelectVersion(version.versionNumber);
                  }
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors",
                  isSelected && "bg-blue-50"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "inline-flex items-center justify-center w-6 h-5 text-xs font-mono rounded",
                    isSelected
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-600"
                  )}>
                    v{version.versionNumber}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">
                      {version.changeSummary || "Initial version"}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {version.createdAt ? new Date(version.createdAt).toLocaleString() : ""}
                    </p>
                  </div>
                  {isCurrent && (
                    <span className="text-[10px] text-green-600 font-medium">Latest</span>
                  )}
                  {!isCurrent && isSelected && (
                    <Eye className="w-3 h-3 text-amber-500" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Status Badge ──────────────────────────────────────────────────────────── */

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { label: string; className: string; icon: React.ElementType }> = {
    completed: { label: "Completed", className: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle2 },
    running:   { label: "Running",   className: "bg-blue-50 text-blue-700 border-blue-200",   icon: Loader2 },
    failed:    { label: "Failed",    className: "bg-red-50 text-red-700 border-red-200",       icon: XCircle },
    pending:   { label: "Pending",   className: "bg-gray-50 text-gray-600 border-gray-200",    icon: Clock },
  };
  const c = cfg[status] ?? cfg.pending;
  const Icon = c.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border", c.className)}>
      <Icon className={cn("w-3 h-3", status === "running" && "animate-spin")} />
      {c.label}
    </span>
  );
}

/* ─── Inline Editable Name ──────────────────────────────────────────────────── */

function EditableName({
  value,
  onSave,
}: {
  value: string;
  onSave: (newName: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  // Keep draft in sync when value changes externally
  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const commit = useCallback(() => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== value) {
      onSave(trimmed);
    } else {
      setDraft(value);
    }
    setEditing(false);
  }, [draft, value, onSave]);

  const cancel = useCallback(() => {
    setDraft(value);
    setEditing(false);
  }, [value]);

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="group flex items-center gap-2 min-w-0"
        title="Click to edit name"
      >
        <h1 className="text-base font-semibold text-gray-900 truncate">
          {value}
        </h1>
        <Pencil className="w-3.5 h-3.5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1.5 flex-1 min-w-0">
      <input
        ref={inputRef}
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") cancel();
        }}
        onBlur={commit}
        className="flex-1 min-w-0 text-base font-semibold text-gray-900 bg-white border border-gray-300 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-aicoe-blue/30 focus:border-aicoe-blue transition-all"
      />
      <button
        onMouseDown={(e) => e.preventDefault()} // prevent blur before click
        onClick={commit}
        className="p-1 text-green-600 hover:bg-green-50 rounded-md transition-colors"
        title="Save"
      >
        <Check className="w-4 h-4" />
      </button>
      <button
        onMouseDown={(e) => e.preventDefault()}
        onClick={cancel}
        className="p-1 text-gray-400 hover:bg-gray-100 rounded-md transition-colors"
        title="Cancel"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

/* ─── Inline Editable Description ───────────────────────────────────────────── */

function EditableDescription({
  value,
  onSave,
}: {
  value: string;
  onSave: (newDesc: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
      // move cursor to end
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
      // auto-size
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [editing]);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const commit = useCallback(() => {
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onSave(trimmed);
    }
    setEditing(false);
  }, [draft, value, onSave]);

  const cancel = useCallback(() => {
    setDraft(value);
    setEditing(false);
  }, [value]);

  const placeholder = "Add a description…";

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="group flex items-center gap-2 text-left w-full"
        title="Click to edit description"
      >
        <p
          className={cn(
            "text-xs leading-relaxed line-clamp-2",
            value ? "text-gray-500" : "text-gray-300 italic",
          )}
        >
          {value || placeholder}
        </p>
        <Pencil className="w-3 h-3 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
      </button>
    );
  }

  return (
    <div className="flex items-start gap-1.5 w-full">
      <textarea
        ref={textareaRef}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          // auto-resize
          e.target.style.height = "auto";
          e.target.style.height = e.target.scrollHeight + "px";
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            commit();
          }
          if (e.key === "Escape") cancel();
        }}
        onBlur={commit}
        placeholder={placeholder}
        rows={2}
        className="flex-1 text-xs text-gray-600 bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 resize-none focus:outline-none focus:ring-2 focus:ring-aicoe-blue/30 focus:border-aicoe-blue transition-all leading-relaxed"
      />
      <div className="flex flex-col gap-0.5 pt-0.5">
        <button
          onMouseDown={(e) => e.preventDefault()}
          onClick={commit}
          className="p-1 text-green-600 hover:bg-green-50 rounded-md transition-colors"
          title="Save"
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <button
          onMouseDown={(e) => e.preventDefault()}
          onClick={cancel}
          className="p-1 text-gray-400 hover:bg-gray-100 rounded-md transition-colors"
          title="Cancel"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────────────── */

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.workflowId as Id<"workflows">;

  // Track selected version for viewing historical versions
  const [selectedVersionNumber, setSelectedVersionNumber] = useState<number | null>(null);

  const workflow = useQuery(
    api.workflows.getWorkflow,
    workflowId ? { workflowId } : "skip",
  );

  // Get current version info
  const currentVersion = useQuery(
    api.workflowGroups.getVersionByWorkflow,
    workflowId ? { workflowId } : "skip"
  );

  const updateDetails = useMutation(api.workflows.updateWorkflowDetails);
  const ensureVersionRecords = useMutation(api.workflowGroups.ensureVersionRecords);

  // Ensure version records exist when the workflow is loaded and completed
  // But only for workflows that have NOT been continued (no CONTINUATION marker in transcript)
  useEffect(() => {
    if (workflow && workflow.status === "completed" && !currentVersion) {
      // Check if the workflow has been continued (has CONTINUATION marker)
      const hasBeenContinued = workflow.transcript?.includes("--- CONTINUATION (");
      
      if (!hasBeenContinued) {
        // Workflow hasn't been continued, safe to create version records
        ensureVersionRecords({ workflowId })
          .then((result) => {
            if (result.created) {
              console.log(`[WorkflowDetailPage] Created version records for workflow ${workflowId}`);
            }
          })
          .catch((error) => {
            console.error(`[WorkflowDetailPage] Failed to ensure version records:`, error);
          });
      } else {
        // Workflow has been continued but has no version records
        // This means it was continued before versioning was implemented
        // We can't accurately recreate version history, so we just create version 1
        // with current artifacts and note that historical versions are unavailable
        console.log(`[WorkflowDetailPage] Workflow ${workflowId} was continued before versioning - creating partial version records`);
        ensureVersionRecords({ workflowId })
          .then((result) => {
            if (result.created) {
              console.log(`[WorkflowDetailPage] Created partial version records for continued workflow ${workflowId}`);
            }
          })
          .catch((error) => {
            console.error(`[WorkflowDetailPage] Failed to ensure version records:`, error);
          });
      }
    }
  }, [workflow, currentVersion, workflowId, ensureVersionRecords]);

  // Handle version selection
  const handleSelectVersion = useCallback((versionNumber: number | null) => {
    console.log(`[WorkflowDetailPage] Selecting version:`, versionNumber);
    setSelectedVersionNumber(versionNumber);
  }, []);

  // Derived values - computed before any early returns
  const latestVersionNumber = currentVersion?.versionNumber ?? 1;
  const isViewingHistorical = selectedVersionNumber !== null && selectedVersionNumber !== latestVersionNumber;

  // Loading
  if (workflow === undefined) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
      </div>
    );
  }

  // Not found
  if (workflow === null) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500">
        <p className="text-sm">Workflow not found.</p>
        <button
          onClick={() => router.push("/home/workflows")}
          className="text-xs text-aicoe-blue hover:underline"
        >
          Back to My Workflows
        </button>
      </div>
    );
  }

  const name = workflow.productName || workflow.workflowName || "Untitled";
  const description = workflow.description ?? "";

  return (
    <div className="min-h-full flex flex-col">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/home/workflows")}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Back to My Workflows"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0 space-y-1">
            {/* Name row */}
            <div className="flex items-center gap-3">
              <EditableName
                value={name}
                onSave={(newName) =>
                  updateDetails({ workflowId, workflowName: newName })
                }
              />
              <StatusBadge status={workflow.status ?? "pending"} />
              
              {/* Version Dropdown */}
              <VersionDropdown 
                workflowId={workflowId} 
                currentVersion={latestVersionNumber}
                selectedVersion={selectedVersionNumber}
                onSelectVersion={handleSelectVersion}
              />
              
              {/* Continue Conversation Button */}
              {(workflow.status === "completed" || workflow.status === "failed") && !isViewingHistorical && (
                <button
                  onClick={() => router.push(`/home/continue/${workflowId}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded-lg hover:bg-gray-800 transition-colors"
                  title="Continue conversation to make changes"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  Continue
                </button>
              )}

              {/* Back to current version button */}
              {isViewingHistorical && (
                <button
                  onClick={() => handleSelectVersion(null)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-700 text-xs font-medium rounded-lg hover:bg-amber-200 transition-colors"
                  title="Return to current version"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Latest
                </button>
              )}
            </div>

            {/* Description row */}
            <div className="pl-0">
              <EditableDescription
                value={description}
                onSave={(newDesc) =>
                  updateDetails({ workflowId, description: newDesc })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* ArtifactsSandbox fills the rest */}
      <div className="flex-1 overflow-hidden p-4">
        <ArtifactsSandbox 
          workflowId={workflowId} 
          transcripts={[]} 
          versionNumber={selectedVersionNumber ?? undefined}
          key={`${workflowId}-v${selectedVersionNumber ?? 'current'}`}
        />
      </div>
    </div>
  );
}
