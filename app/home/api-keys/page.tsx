"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useAuth } from "../../auth/AuthProvider";
import { useConvexUserId } from "@/lib/hooks/useConvexUserId";
import { useRouter } from "next/navigation";
import {
  Key,
  Plus,
  Trash2,
  Copy,
  Check,
  Clock,
  AlertCircle,
  Eye,
  EyeOff,
  X,
  Calendar,
  Shield,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

interface ApiKey {
  _id: string;
  name: string;
  keyPrefix: string;
  expiresAt?: number;
  isActive: boolean;
  lastUsedAt?: number;
  createdAt: number;
  revokedAt?: number;
  isExpired: boolean;
}

// ─── Create Key Modal ────────────────────────────────────────────────────────

function CreateKeyModal({
  isOpen,
  onClose,
  onSuccess,
  userId,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (key: string, name: string) => void;
  userId: string | undefined;
}) {
  const [name, setName] = useState("");
  const [expiration, setExpiration] = useState<string>("never");
  const [customDays, setCustomDays] = useState<string>("30");
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const createKey = useMutation(api.apiKeys.create);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsCreating(true);

    try {
      if (!userId) {
        throw new Error("Not authenticated");
      }

      if (!name.trim()) {
        throw new Error("Please enter a name for your API key");
      }

      let expiresInDays: number | undefined = undefined;
      if (expiration === "custom") {
        const days = parseInt(customDays, 10);
        if (isNaN(days) || days < 1 || days > 365) {
          throw new Error("Custom expiration must be between 1 and 365 days");
        }
        expiresInDays = days;
      } else if (expiration !== "never") {
        expiresInDays = parseInt(expiration, 10);
      }

      const result = await createKey({
        userId: userId as any,
        name: name.trim(),
        expiresInDays,
      });

      if (result.success && result.apiKey) {
        onSuccess(result.apiKey.key, result.apiKey.name);
        setName("");
        setExpiration("never");
        setCustomDays("30");
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create API key");
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Plus className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Create API Key</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Key Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Production App, CI/CD Pipeline"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-sm"
              maxLength={100}
            />
            <p className="mt-1 text-xs text-gray-500">
              Give your key a descriptive name to identify it later
            </p>
          </div>

          {/* Expiration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Expiration
            </label>
            <select
              value={expiration}
              onChange={(e) => setExpiration(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-sm bg-white"
            >
              <option value="never">Never</option>
              <option value="7">7 days</option>
              <option value="30">30 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">1 year</option>
              <option value="custom">Custom...</option>
            </select>

            {expiration === "custom" && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="number"
                  value={customDays}
                  onChange={(e) => setCustomDays(e.target.value)}
                  min={1}
                  max={365}
                  className="w-24 px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-sm"
                />
                <span className="text-sm text-gray-600">days</span>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-50 text-red-700 rounded-xl text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating || !name.trim()}
              className={cn(
                "flex-1 px-4 py-2.5 rounded-xl font-medium text-sm transition-colors",
                isCreating || !name.trim()
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              )}
            >
              {isCreating ? "Creating..." : "Create Key"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Show Key Modal (after creation) ────────────────────────────────────────

function ShowKeyModal({
  isOpen,
  onClose,
  apiKey,
  keyName,
}: {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  keyName: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">API Key Created</h2>
              <p className="text-sm text-gray-500">Copy your key now &mdash; you won&apos;t see it again</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Key info */}
          <div className="px-4 py-3 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 mb-1">Key Name</p>
            <p className="text-sm font-medium text-gray-900">{keyName}</p>
          </div>

          {/* API Key display */}
          <div>
            <p className="text-xs text-gray-500 mb-2">Your API Key</p>
            <div className="relative">
              <input
                type="text"
                value={apiKey}
                readOnly
                className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 bg-gray-50 font-mono text-sm"
              />
              <button
                onClick={handleCopy}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-gray-200 transition-colors"
                title="Copy to clipboard"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-3 px-4 py-3 bg-amber-50 rounded-xl">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-700">
              Store this key securely. It will only be shown once and cannot be retrieved later.
            </p>
          </div>

          {/* Action */}
          <button
            onClick={onClose}
            className="w-full px-4 py-2.5 rounded-xl bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Confirmation Modal ───────────────────────────────────────────────

function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  apiKey,
  isDeleting,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  apiKey: ApiKey | null;
  isDeleting: boolean;
}) {
  if (!isOpen || !apiKey) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
            <Trash2 className="w-6 h-6 text-red-600" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900">Delete API Key?</h2>
            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete <span className="font-medium text-gray-700">{apiKey.name}</span>? This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition-colors text-sm disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── API Key Card ────────────────────────────────────────────────────────────

function ApiKeyCard({
  apiKey,
  onRevoke,
  onDelete,
}: {
  apiKey: ApiKey;
  onRevoke: () => void;
  onDelete: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyPrefix = async () => {
    await navigator.clipboard.writeText(apiKey.keyPrefix + "...");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = () => {
    if (apiKey.revokedAt) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
          <XCircle className="w-3 h-3" />
          Revoked
        </span>
      );
    }
    if (apiKey.isExpired) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-50 text-red-600 rounded-full text-xs font-medium">
          <XCircle className="w-3 h-3" />
          Expired
        </span>
      );
    }
    if (!apiKey.isActive) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
          <XCircle className="w-3 h-3" />
          Inactive
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-600 rounded-full text-xs font-medium">
        <CheckCircle className="w-3 h-3" />
        Active
      </span>
    );
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatRelativeTime = (timestamp: number) => {
    const now = Date.now();
    const diff = timestamp - now;
    const absDiff = Math.abs(diff);
    const days = Math.floor(absDiff / (1000 * 60 * 60 * 24));

    if (diff > 0) {
      if (days === 0) return "Expires today";
      if (days === 1) return "Expires tomorrow";
      if (days < 30) return `Expires in ${days} days`;
      if (days < 365) return `Expires in ${Math.floor(days / 30)} months`;
      return `Expires in ${Math.floor(days / 365)} year(s)`;
    } else {
      if (days === 0) return "Expired today";
      if (days === 1) return "Expired yesterday";
      if (days < 30) return `Expired ${days} days ago`;
      return `Expired ${formatDate(timestamp)}`;
    }
  };

  const isActive = apiKey.isActive && !apiKey.isExpired && !apiKey.revokedAt;

  return (
    <div
      className={cn(
        "p-5 rounded-xl border transition-all",
        isActive
          ? "bg-white border-gray-200 hover:border-gray-300"
          : "bg-gray-50 border-gray-100"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-semibold text-gray-900 truncate">
              {apiKey.name}
            </h3>
            {getStatusBadge()}
          </div>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
              {apiKey.keyPrefix}••••••••••••••••
            </code>
            <button
              onClick={handleCopyPrefix}
              className="p-1 rounded hover:bg-gray-100 transition-colors"
              title="Copy key prefix"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-gray-400" />
              )}
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {isActive && (
            <button
              onClick={onRevoke}
              className="p-2 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
              title="Revoke key"
            >
              <Shield className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onDelete}
            className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Delete key"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Meta info */}
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          Created {formatDate(apiKey.createdAt)}
        </div>
        {apiKey.expiresAt && (
          <div
            className={cn(
              "flex items-center gap-1.5",
              apiKey.isExpired ? "text-red-500" : "text-gray-500"
            )}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatRelativeTime(apiKey.expiresAt)}
          </div>
        )}
        {apiKey.lastUsedAt && (
          <div className="flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5" />
            Last used {formatDate(apiKey.lastUsedAt)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Page Component ─────────────────────────────────────────────────────

export default function ApiKeysPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const userId = useConvexUserId();
  const router = useRouter();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [newApiKey, setNewApiKey] = useState<string>("");
  const [newKeyName, setNewKeyName] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<ApiKey | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const apiKeys = useQuery(
    api.apiKeys.list,
    userId ? { userId } : "skip"
  );

  const isLoadingKeys = apiKeys === undefined;

  const revokeKey = useMutation(api.apiKeys.revoke);
  const deleteKey = useMutation(api.apiKeys.remove);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  const handleKeyCreated = (key: string, name: string) => {
    setNewApiKey(key);
    setNewKeyName(name);
    setShowKeyModal(true);
  };

  const handleRevoke = async (apiKeyId: string) => {
    if (!userId) return;
    setRevokingId(apiKeyId);
    try {
      await revokeKey({ userId, apiKeyId: apiKeyId as any });
    } catch (error) {
      console.error("Failed to revoke key:", error);
    } finally {
      setRevokingId(null);
    }
  };

  const handleDelete = async () => {
    if (!userId || !deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteKey({ userId, apiKeyId: deleteTarget._id as any });
      setDeleteTarget(null);
    } catch (error) {
      console.error("Failed to delete key:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const activeKeys = apiKeys?.filter((k) => k.isActive && !k.isExpired && !k.revokedAt) || [];
  const expiredKeys = apiKeys?.filter((k) => k.isExpired) || [];
  const revokedKeys = apiKeys?.filter((k) => k.revokedAt || !k.isActive) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-gray-900 rounded-lg">
                <Key className="w-5 h-5 text-white" />
              </div>
              API Keys
            </h1>
            <p className="mt-2 text-gray-500">
              Manage API keys for programmatic access to your Genesis workflows.
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Create Key
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{activeKeys.length}</div>
            <div className="text-sm text-gray-500">Active Keys</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-2xl font-bold text-amber-600">{expiredKeys.length}</div>
            <div className="text-sm text-gray-500">Expired</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-400">{revokedKeys.length}</div>
            <div className="text-sm text-gray-500">Revoked</div>
          </div>
        </div>

        {/* Keys List */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Your API Keys</h2>
          </div>
          <div className="p-4">
            {isLoadingKeys ? (
              <div className="py-8 text-center text-gray-400">
                <div className="animate-pulse">Loading API keys...</div>
              </div>
            ) : apiKeys.length === 0 ? (
              <div className="py-12 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mb-4">
                  <Key className="w-6 h-6 text-gray-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">No API Keys</h3>
                <p className="text-sm text-gray-500 mb-4">
                  Create your first API key to get started.
                </p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Create Key
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {apiKeys.map((apiKey) => (
                  <ApiKeyCard
                    key={apiKey._id}
                    apiKey={apiKey}
                    onRevoke={() => handleRevoke(apiKey._id)}
                    onDelete={() => setDeleteTarget(apiKey)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-blue-50 rounded-xl p-4 flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-blue-900">Security Tips</h4>
            <ul className="mt-1 text-sm text-blue-700 space-y-1">
              <li>• Never share your API keys or commit them to version control</li>
              <li>• Use different keys for different environments (dev, staging, prod)</li>
              <li>• Rotate keys regularly and delete unused keys</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateKeyModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleKeyCreated}
        userId={userId}
      />
      <ShowKeyModal
        isOpen={showKeyModal}
        onClose={() => {
          setShowKeyModal(false);
          setNewApiKey("");
          setNewKeyName("");
        }}
        apiKey={newApiKey}
        keyName={newKeyName}
      />
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        apiKey={deleteTarget}
        isDeleting={isDeleting}
      />
    </div>
  );
}
