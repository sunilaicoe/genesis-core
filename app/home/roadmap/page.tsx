"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useAuth } from "../../auth/AuthProvider";
import {
  ShieldAlert,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Loader2,
  Map,
  Package,
  UserPlus,
  Check,
  ChevronRight,
  FlaskConical,
  Image as ImageIcon,
} from "lucide-react";

// ── Helpers ────────────────────────────────────────────────────

function getInitials(email: string) {
  const name = email.split("@")[0];
  const parts = name.split(/[.\-_]/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

// ── Status badge ───────────────────────────────────────────────

const reqStatusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  done:        { label: "Done",        color: "bg-green-100 text-green-700 border-green-200",  icon: CheckCircle2 },
  in_progress: { label: "In Progress", color: "bg-blue-100 text-blue-700 border-blue-200",     icon: Clock },
  pending:     { label: "Pending",     color: "bg-gray-100 text-gray-500 border-gray-200",     icon: Circle },
  blocked:     { label: "Blocked",     color: "bg-red-100 text-red-700 border-red-200",        icon: AlertTriangle },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = reqStatusConfig[status] || reqStatusConfig.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold border rounded-full ${cfg.color}`}>
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

const batchStatusConfig: Record<string, { label: string; color: string }> = {
  active:    { label: "Active",    color: "bg-blue-100 text-blue-700 border-blue-200" },
  completed: { label: "Completed", color: "bg-green-100 text-green-700 border-green-200" },
  archived:  { label: "Archived",  color: "bg-gray-100 text-gray-500 border-gray-200" },
};

// ── Progress bar ───────────────────────────────────────────────

function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? (done / total) * 100 : 0;
  return (
    <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
      <div className="h-full bg-black rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

// ── Batch assignee picker ──────────────────────────────────────

function BatchAssigneePicker({ batchId, currentAssignee }: { batchId: string; currentAssignee?: string }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const adminUsers = useQuery(api.requirements.listAdminUsers, {});
  const assignBatch = useMutation(api.requirements.assignBatch);

  const handleAssign = async (email: string | undefined) => {
    setIsOpen(false);
    await assignBatch({ batchId, assignedTo: email });
  };

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
          currentAssignee
            ? "bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200"
            : "bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-700 border border-gray-200"
        }`}
      >
        {currentAssignee ? (
          <>
            <span className="w-5 h-5 rounded-full bg-indigo-200 text-indigo-700 flex items-center justify-center text-[9px] font-bold">
              {getInitials(currentAssignee)}
            </span>
            <span>{currentAssignee.split("@")[0]}</span>
          </>
        ) : (
          <>
            <UserPlus className="w-3.5 h-3.5" />
            <span>Assign</span>
          </>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[220px]">
            <p className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">
              Assign all requirements to
            </p>
            {adminUsers?.map((admin: any) => (
              <button
                key={admin.email}
                onClick={() => handleAssign(admin.email)}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 ${
                  currentAssignee === admin.email ? "bg-indigo-50 text-indigo-700" : "text-gray-700"
                }`}
              >
                <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                  {getInitials(admin.email)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{admin.name}</p>
                  <p className="text-[10px] text-gray-400 truncate">{admin.email}</p>
                </div>
                {currentAssignee === admin.email && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              </button>
            ))}
            {currentAssignee && (
              <>
                <div className="border-t border-gray-100 my-1" />
                <button
                  onClick={() => handleAssign(undefined)}
                  className="w-full text-left px-3 py-2 text-xs text-gray-500 hover:bg-gray-50 hover:text-red-600 transition-colors"
                >
                  Unassign all
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ── Batch card (overview) ──────────────────────────────────────

function BatchCard({ batch, onClick }: { batch: any; onClick: () => void }) {
  const batchFull = useQuery(api.requirements.getBatchFull, { batchId: batch.batchId });
  const statusCfg = batchStatusConfig[batch.status] || batchStatusConfig.active;
  const stats = batchFull?.stats;
  const reqPct = stats && stats.totalRequirements > 0
    ? Math.round((stats.doneRequirements / stats.totalRequirements) * 100)
    : 0;

  return (
    <div
      onClick={onClick}
      className="w-full text-left bg-white border border-gray-200 rounded-xl p-5 hover:border-gray-300 hover:shadow-sm transition-all group cursor-pointer"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-black transition-colors">
            <Package className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-gray-900 truncate">{batch.title}</h3>
            <p className="text-[11px] text-gray-400 font-mono mt-0.5">{batch.batchId}</p>
            {batch.description && (
              <p className="text-xs text-gray-500 mt-2 line-clamp-2 leading-relaxed">{batch.description}</p>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-semibold border rounded-full ${statusCfg.color}`}>
            {statusCfg.label}
          </span>
          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
        </div>
      </div>

      {stats && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <ProgressBar done={stats.doneRequirements} total={stats.totalRequirements} />
            </div>
            <span className="text-xs font-semibold text-gray-500 w-10 text-right">{reqPct}%</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-[11px] text-gray-400">
              <span>{stats.doneRequirements}/{stats.totalRequirements} requirements</span>
              {stats.totalTests > 0 && (
                <><span>·</span><span className="inline-flex items-center gap-1"><FlaskConical className="w-3 h-3" />{stats.passedTests}/{stats.totalTests} tests</span></>
              )}
              {stats.totalMockups > 0 && (
                <><span>·</span><span className="inline-flex items-center gap-1 text-violet-500"><ImageIcon className="w-3 h-3" />{stats.totalMockups} mockups</span></>
              )}
            </div>
            <BatchAssigneePicker batchId={batch.batchId} currentAssignee={batch.assignedTo} />
          </div>
        </div>
      )}
    </div>
  );
}

// ── Batch overview (all batches) ───────────────────────────────

function BatchOverview({ batches, onSelectBatch }: { batches: any[]; onSelectBatch: (id: string) => void }) {
  return (
    <div className="px-8 py-6 space-y-4">
      {batches.map((batch) => (
        <BatchCard key={batch.batchId} batch={batch} onClick={() => onSelectBatch(batch.batchId)} />
      ))}
      {batches.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Map className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">No requirement batches yet</p>
        </div>
      )}
    </div>
  );
}

// ── Batch detail — simple table ────────────────────────────────

const phaseOrder = ["Schema", "Backend", "Frontend", "Seed Data", "QA"];

function BatchDetail({ batchId, onBack }: { batchId: string; onBack: () => void }) {
  const batchFull = useQuery(api.requirements.getBatchFull, { batchId });

  if (!batchFull) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading…</span>
        </div>
      </div>
    );
  }

  const stats = batchFull.stats;
  const reqPct = stats.totalRequirements > 0
    ? Math.round((stats.doneRequirements / stats.totalRequirements) * 100)
    : 0;

  // Sort requirements by phase order, then by reqId number
  const sorted = [...batchFull.requirements].sort((a, b) => {
    const pi = phaseOrder.indexOf(a.phase) === -1 ? 99 : phaseOrder.indexOf(a.phase);
    const pj = phaseOrder.indexOf(b.phase) === -1 ? 99 : phaseOrder.indexOf(b.phase);
    if (pi !== pj) return pi - pj;
    return parseInt(a.reqId.replace(/\D/g, "")) - parseInt(b.reqId.replace(/\D/g, ""));
  });

  return (
    <div className="flex flex-col">
      {/* Sub-header */}
      <div className="bg-gray-50 border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-xs text-gray-400 hover:text-gray-700 transition-colors flex items-center gap-1"
          >
            ← All batches
          </button>
          <span className="text-gray-300">·</span>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-black rounded-md flex items-center justify-center">
              <Package className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-gray-900">{batchFull.title}</span>
            <span className="text-[11px] text-gray-400 font-mono">{batchFull.batchId}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{stats.doneRequirements}/{stats.totalRequirements} done</span>
            <div className="w-24">
              <ProgressBar done={stats.doneRequirements} total={stats.totalRequirements} />
            </div>
            <span className="font-semibold text-gray-700">{reqPct}%</span>
          </div>
          <BatchAssigneePicker batchId={batchId} currentAssignee={batchFull.assignedTo} />
        </div>
      </div>

      {/* Table */}
      <div className="px-8 py-6">
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400 w-24">ID</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400">Requirement</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400 w-28">Phase</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400 w-28">Status</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-gray-400 w-28">Assigned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sorted.map((req, i) => (
                <tr
                  key={req.reqId}
                  className={`transition-colors hover:bg-gray-50 ${i % 2 === 0 ? "bg-white" : "bg-gray-50/40"}`}
                >
                  <td className="px-4 py-3 font-mono text-xs text-gray-400 whitespace-nowrap">{req.reqId}</td>
                  <td className="px-4 py-3 text-sm text-gray-800 font-medium">{req.title}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">{req.phase}</span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="px-4 py-3">
                    {req.assignedTo ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-indigo-600" title={req.assignedTo}>
                        <span className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-[9px] font-bold">
                          {getInitials(req.assignedTo)}
                        </span>
                        {req.assignedTo.split("@")[0]}
                      </span>
                    ) : (
                      <span className="text-xs text-gray-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Main page content ──────────────────────────────────────────

function RoadmapContent() {
  const { isAdmin, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedBatch = searchParams.get("batch");
  const batches = useQuery(api.requirements.listBatches, {});

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-gray-500">
        <ShieldAlert className="w-12 h-12" />
        <p className="text-lg font-medium">Admin access required</p>
        <button onClick={() => router.push("/home")} className="text-sm underline text-gray-400 hover:text-black">
          Back to Home
        </button>
      </div>
    );
  }

  if (!batches) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading roadmap…</span>
        </div>
      </div>
    );
  }

  if (selectedBatch) {
    return (
      <BatchDetail
        batchId={selectedBatch}
        onBack={() => router.push("/home/roadmap")}
      />
    );
  }

  return (
    <BatchOverview
      batches={batches}
      onSelectBatch={(batchId) => router.push(`/home/roadmap?batch=${batchId}`)}
    />
  );
}

// ── Page export ────────────────────────────────────────────────

export default function RoadmapPage() {
  return (
    <div className="min-h-full flex flex-col">
      <div className="bg-white border-b border-gray-200 px-8 py-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <Map className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Roadmap</h1>
            <p className="text-sm text-gray-500 mt-0.5">Requirements batches and implementation progress</p>
          </div>
        </div>
      </div>

      <div className="flex-1">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          }
        >
          <RoadmapContent />
        </Suspense>
      </div>
    </div>
  );
}
