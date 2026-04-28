"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuth } from "../auth/AuthProvider";
import {
  Users,
  Shield,
  Plus,
  Trash2,
  Mail,
  Clock,
  UserCheck,
  Loader2,
  AlertTriangle,
  Crown,
  Send,
  CheckCircle,
  Copy,
  Link2,
  ExternalLink,
} from "lucide-react";

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

export default function UserManagementTab() {
  const { sessionToken } = useAuth();
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<"user" | "admin">("user");
  const [addLoading, setAddLoading] = useState(false);
  const [removeConfirm, setRemoveConfirm] = useState<string | null>(null);
  const [removeLoading, setRemoveLoading] = useState(false);
  const [sendingLinkTo, setSendingLinkTo] = useState<string | null>(null);
  const [sentLinkTo, setSentLinkTo] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [activeSection, setActiveSection] = useState<"users" | "whitelist">("users");

  // Reactive queries
  const users = useQuery(api.whitelist.listAllUsers);
  const whitelist = useQuery(api.whitelist.listAll);

  const addMutation = useMutation(api.whitelist.add);
  const removeMutation = useMutation(api.whitelist.remove);
  const deleteMutation = useMutation(api.whitelist.deleteUser);
  const generateLinkMutation = useMutation(api.auth.generateMagicLinkForUser);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<{ email: string; url: string; expiresAt: string } | null>(null);
  const [generateLoading, setGenerateLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddWhitelist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setAddLoading(true);
    try {
      if (!sessionToken) { showToast("No session — please log in", "error"); return; }
      const result = await addMutation({ sessionToken, email: newEmail.trim(), role: newRole });
      showToast(result.message, result.success ? "success" : "error");
      if (result.success) setNewEmail("");
    } catch (err: any) {
      showToast(err.message || "Failed to add", "error");
    } finally {
      setAddLoading(false);
    }
  };

  const handleRemove = async (email: string) => {
    setRemoveLoading(true);
    try {
      if (!sessionToken) { showToast("No session — please log in", "error"); return; }
      const result = await removeMutation({ sessionToken, email });
      showToast(result.message, result.success ? "success" : "error");
    } catch (err: any) {
      showToast(err.message || "Failed to remove", "error");
    } finally {
      setRemoveLoading(false);
      setRemoveConfirm(null);
    }
  };

  const handleGenerateLink = async (email: string) => {
    setGenerateLoading(true);
    setCopied(false);
    try {
      if (!sessionToken) { showToast("No session — please log in", "error"); return; }
      const result = await generateLinkMutation({ sessionToken, email });
      if (result.success) {
        const baseUrl = window.location.origin;
        const url = `${baseUrl}/auth/verify?token=${result.token}`;
        setGeneratedLink({ email, url, expiresAt: result.expiresAt! });
        // Auto-copy to clipboard
        await navigator.clipboard.writeText(url);
        setCopied(true);
        showToast(`Magic link copied for ${email} (expires ${result.expiresAt})`, "success");
      } else {
        showToast(result.error || "Failed to generate link", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Failed to generate link", "error");
    } finally {
      setGenerateLoading(false);
    }
  };

  const handleCopyLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    showToast("Link copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteUser = async (email: string) => {
    setDeleteLoading(true);
    try {
      if (!sessionToken) { showToast("No session — please log in", "error"); return; }
      const result = await deleteMutation({ sessionToken, email });
      showToast(result.message, result.success ? "success" : "error");
    } catch (err: any) {
      showToast(err.message || "Failed to delete user", "error");
    } finally {
      setDeleteLoading(false);
      setDeleteConfirm(null);
    }
  };

  const handleSendMagicLink = async (email: string) => {
    setSendingLinkTo(email);
    setSentLinkTo(null);
    try {
      const res = await fetch("/api/auth/send-magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(`Magic link sent to ${email}`, "success");
        setSentLinkTo(email);
        // Clear the "sent" indicator after a few seconds
        setTimeout(() => setSentLinkTo((prev) => (prev === email ? null : prev)), 4000);
      } else if (data.pending) {
        showToast(`${email} is not whitelisted — add to whitelist first`, "error");
      } else {
        showToast(data.error || "Failed to send magic link", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Failed to send magic link", "error");
    } finally {
      setSendingLinkTo(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white
          ${toast.type === "success" ? "bg-green-600" : "bg-red-600"}`}>
          {toast.message}
        </div>
      )}

      {/* Section Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setActiveSection("users")}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all
            ${activeSection === "users" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
        >
          <Users className="w-4 h-4" />
          Registered Users
          <span className="text-xs opacity-70">{users?.length ?? "..."}</span>
        </button>
        <button
          onClick={() => setActiveSection("whitelist")}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all
            ${activeSection === "whitelist" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
        >
          <Shield className="w-4 h-4" />
          Whitelist
          <span className="text-xs opacity-70">{whitelist?.length ?? "..."}</span>
        </button>
      </div>

      {/* ─── Users Section ─── */}
      {activeSection === "users" && (
        <div className="space-y-4">
          {/* Generated Magic Link Preview */}
          {generatedLink && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-semibold text-blue-900">Magic Link Generated</span>
                </div>
                <span className="text-[10px] text-blue-500 font-mono">Expires: {generatedLink.expiresAt}</span>
              </div>
              <p className="text-xs text-blue-700">For: <span className="font-semibold">{generatedLink.email}</span></p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={generatedLink.url}
                  className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-blue-200 rounded-lg text-blue-900 select-all"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                />
                <button
                  onClick={() => handleCopyLink(generatedLink.url)}
                  className="px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                >
                  {copied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <a
                  href={generatedLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 text-xs font-medium bg-white text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open
                </a>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              All Registered Users
            </h3>
          </div>

          {!users ? (
            <div className="py-8 flex items-center justify-center text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">No registered users yet</div>
          ) : (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Email</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Name</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Last Seen</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u: any) => (
                    <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-medium text-gray-900">{u.email}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{u.name}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded
                          ${u.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}>
                          {u.role === "admin" && <Crown className="w-3 h-3" />}
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{timeAgo(u.lastSeen)}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleGenerateLink(u.email)}
                            disabled={generateLoading}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all border
                              ${generatedLink?.email === u.email && copied
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : "bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border-gray-200"
                              }
                              disabled:opacity-50 disabled:cursor-not-allowed`}
                            title="Generate & copy magic link"
                          >
                            {generateLoading && generatedLink?.email !== u.email ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : generatedLink?.email === u.email && copied ? (
                              <CheckCircle className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            {generatedLink?.email === u.email && copied ? "Copied!" : "Copy Link"}
                          </button>
                          <button
                            onClick={() => handleSendMagicLink(u.email)}
                            disabled={sendingLinkTo === u.email}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all border
                              ${sentLinkTo === u.email
                                ? "bg-green-50 text-green-700 border-green-200"
                                : "bg-gray-100 text-gray-700 hover:bg-black hover:text-white border-gray-200 hover:border-black"
                              }
                              disabled:opacity-50 disabled:cursor-not-allowed`}
                            title={`Send magic link to ${u.email}`}
                          >
                            {sendingLinkTo === u.email ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : sentLinkTo === u.email ? (
                              <CheckCircle className="w-3.5 h-3.5" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            {sendingLinkTo === u.email ? "Sending…" : sentLinkTo === u.email ? "Sent!" : "Send Link"}
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(u.email)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title={`Delete user ${u.email}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ─── Whitelist Section ─── */}
      {activeSection === "whitelist" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-green-600" />
              Email Whitelist
            </h3>
          </div>

          {/* Add Form */}
          <form onSubmit={handleAddWhitelist} className="flex items-end gap-3 bg-gray-50 p-4 rounded-xl border border-gray-200">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1">Email address</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="user@example.com"
                required
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={addLoading || !newEmail.trim()}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {addLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add to Whitelist
            </button>
          </form>

          {/* Whitelist Table */}
          {!whitelist ? (
            <div className="py-8 flex items-center justify-center text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading whitelist...
            </div>
          ) : whitelist.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">No whitelisted emails</div>
          ) : (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Email</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Role</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Added By</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {whitelist.map((w: any) => (
                    <tr key={w._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-green-500" />
                        <span className="font-medium text-gray-900">{w.email}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded
                          ${w.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"}`}>
                          {w.role || "user"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{w.addedBy || "—"}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{new Date(w.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setRemoveConfirm(w.email)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove from whitelist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Remove Confirmation Modal */}
      {removeConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setRemoveConfirm(null)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Remove from Whitelist</h3>
                <p className="text-sm text-gray-500">{removeConfirm}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              This will remove the email from the whitelist. The user will not be able to log in until re-whitelisted.
            </p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setRemoveConfirm(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                Cancel
              </button>
              <button
                onClick={() => handleRemove(removeConfirm)}
                disabled={removeLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50 flex items-center gap-2"
              >
                {removeLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setDeleteConfirm(null)}>
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Delete User</h3>
                <p className="text-sm text-gray-500">{deleteConfirm}</p>
              </div>
            </div>
            <p className="text-sm text-red-600 font-medium">
              ⚠️ This will permanently delete this user account, all their sessions, magic links, and remove them from the whitelist.
            </p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
                Cancel
              </button>
              <button
                onClick={() => handleDeleteUser(deleteConfirm)}
                disabled={deleteLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50 flex items-center gap-2"
              >
                {deleteLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
