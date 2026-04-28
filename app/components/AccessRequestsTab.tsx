"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuth } from "../auth/AuthProvider";
import {
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Filter,
  Inbox,
  Loader2,
  AlertTriangle,
} from "lucide-react";

type StatusFilter = "all" | "pending" | "approved" | "rejected";

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export default function AccessRequestsTab() {
  const { sessionToken } = useAuth();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [confirmAction, setConfirmAction] = useState<{ email: string; action: "approve" | "reject" | "revoke" } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Reactive queries from Convex — auto-update in real-time
  const allRequests = useQuery(api.accessRequests.listAll, {});
  const pendingRequests = useQuery(api.accessRequests.listAll, { status: "pending" });
  const approvedRequests = useQuery(api.accessRequests.listAll, { status: "approved" });
  const rejectedRequests = useQuery(api.accessRequests.listAll, { status: "rejected" });

  const approveMutation = useMutation(api.accessRequests.approve);
  const rejectMutation = useMutation(api.accessRequests.reject);
  const revokeMutation = useMutation(api.accessRequests.revoke);

  const filteredRequests =
    filter === "all" ? allRequests :
    filter === "pending" ? pendingRequests :
    filter === "approved" ? approvedRequests :
    rejectedRequests;

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAction = async (email: string, action: "approve" | "reject" | "revoke") => {
    setActionLoading(true);
    try {
      if (!sessionToken) {
        showToast("No session — please log in", "error");
        return;
      }

      if (action === "approve") {
        const result = await approveMutation({ sessionToken, email });
        showToast(result.message, result.success ? "success" : "error");
      } else if (action === "reject") {
        const result = await rejectMutation({ sessionToken, email });
        showToast(result.message, result.success ? "success" : "error");
      } else {
        const result = await revokeMutation({ sessionToken, email });
        showToast(result.message, result.success ? "success" : "error");
      }
    } catch (err: any) {
      showToast(err.message || "Action failed", "error");
    } finally {
      setActionLoading(false);
      setConfirmAction(null);
    }
  };

  const counts = {
    all: allRequests?.length ?? 0,
    pending: pendingRequests?.length ?? 0,
    approved: approvedRequests?.length ?? 0,
    rejected: rejectedRequests?.length ?? 0,
  };

  const filters: { key: StatusFilter; label: string; color: string }[] = [
    { key: "all", label: "All", color: "text-gray-600" },
    { key: "pending", label: "Pending", color: "text-amber-600" },
    { key: "approved", label: "Approved", color: "text-green-600" },
    { key: "rejected", label: "Rejected", color: "text-red-600" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white
          ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-semibold text-gray-900">Access Requests</h2>
          {counts.pending > 0 && (
            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-full">
              {counts.pending} pending
            </span>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all
              ${filter === f.key 
                ? "bg-gray-900 text-white" 
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"}
            `}
          >
            {f.label}
            <span className={`text-xs ${filter === f.key ? "text-gray-300" : "text-gray-400"}`}>
              {counts[f.key]}
            </span>
          </button>
        ))}
      </div>

      {/* Requests List */}
      {filteredRequests === undefined ? (
        <div className="py-12 flex items-center justify-center text-gray-400">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Loading requests...
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-gray-400 gap-3">
          <Inbox className="w-12 h-12" />
          <p className="text-sm font-medium">No {filter !== "all" ? filter : ""} access requests</p>
          <p className="text-xs">
            {filter === "pending"
              ? "All caught up! No pending requests to review."
              : "Access requests from non-whitelisted users will appear here."}
          </p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
          {filteredRequests.map((req: any) => (
            <div key={req._id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                {/* Status Icon */}
                <div className={`p-2 rounded-lg ${
                  req.status === "pending" ? "bg-amber-50" :
                  req.status === "approved" ? "bg-green-50" : "bg-red-50"
                }`}>
                  {req.status === "pending" && <Clock className="w-4 h-4 text-amber-600" />}
                  {req.status === "approved" && <CheckCircle className="w-4 h-4 text-green-600" />}
                  {req.status === "rejected" && <XCircle className="w-4 h-4 text-red-600" />}
                </div>

                {/* Info */}
                <div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">{req.email}</span>
                    <span className={`px-1.5 py-0.5 text-[10px] font-bold uppercase rounded ${
                      req.status === "pending" ? "bg-amber-100 text-amber-700" :
                      req.status === "approved" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-1 flex items-center gap-3">
                    <span>Requested {timeAgo(req.requestedAt)}</span>
                    {req.reviewedBy && (
                      <span>• Reviewed by <span className="text-gray-600">{req.reviewedBy}</span> {req.reviewedAt ? timeAgo(req.reviewedAt) : ""}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Actions */}
              {req.status === "pending" && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setConfirmAction({ email: req.email, action: "approve" })}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => setConfirmAction({ email: req.email, action: "reject" })}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              )}
              {req.status === "approved" && (
                <button
                  onClick={() => setConfirmAction({ email: req.email, action: "revoke" })}
                  disabled={actionLoading}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors disabled:opacity-50"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setConfirmAction(null)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              {confirmAction.action === "approve" ? (
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              ) : (
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              )}
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  {confirmAction.action === "approve" ? "Approve Access" : confirmAction.action === "revoke" ? "Revoke Access" : "Reject Request"}
                </h3>
                <p className="text-sm text-gray-500">{confirmAction.email}</p>
              </div>
            </div>

            <p className="text-sm text-gray-600">
              {confirmAction.action === "approve"
                ? "This will add the email to the whitelist. The user will be able to log in immediately."
                : confirmAction.action === "revoke"
                ? "This will revoke access and remove the email from the whitelist. The user will no longer be able to log in."
                : "This will reject the request. The user will not be able to log in."}
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAction(confirmAction.email, confirmAction.action)}
                disabled={actionLoading}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2
                  ${confirmAction.action === "approve" ? "bg-green-600 hover:bg-green-700" : confirmAction.action === "revoke" ? "bg-amber-600 hover:bg-amber-700" : "bg-red-600 hover:bg-red-700"}`}
              >
                {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {confirmAction.action === "approve" ? "Approve & Whitelist" : confirmAction.action === "revoke" ? "Revoke Access" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
