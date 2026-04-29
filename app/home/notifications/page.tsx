"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import { useAuth } from "../../auth/AuthProvider";
import { useConvexUserId } from "@/lib/hooks/useConvexUserId";
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Eye,
  Info,
  Clock,
  Trash2,
  CheckCheck,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

type NotificationType =
  | "pipeline_complete"
  | "agent_error"
  | "artifact_shared"
  | "session_timeout"
  | "system_announcement";

interface Notification {
  _id: Id<"notifications">;
  type: NotificationType;
  title: string;
  message: string;
  workflowId?: Id<"workflows">;
  read: boolean;
  createdAt: number;
}

type FilterTab = "all" | "unread" | "pipeline" | "errors";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getIcon(type: NotificationType) {
  switch (type) {
    case "pipeline_complete":
      return { icon: CheckCircle, color: "text-green-500", bg: "bg-green-50" };
    case "agent_error":
      return { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-50" };
    case "artifact_shared":
      return { icon: Eye, color: "text-blue-500", bg: "bg-blue-50" };
    case "session_timeout":
      return { icon: Clock, color: "text-orange-500", bg: "bg-orange-50" };
    case "system_announcement":
      return { icon: Info, color: "text-purple-500", bg: "bg-purple-50" };
    default:
      return { icon: Bell, color: "text-gray-500", bg: "bg-gray-50" };
  }
}

function getTypeLabel(type: NotificationType): string {
  switch (type) {
    case "pipeline_complete": return "Pipeline";
    case "agent_error":       return "Error";
    case "artifact_shared":   return "Shared";
    case "session_timeout":   return "Timeout";
    case "system_announcement": return "Announcement";
    default: return "Other";
  }
}

function getTypePill(type: NotificationType) {
  switch (type) {
    case "pipeline_complete": return "bg-green-100 text-green-700";
    case "agent_error":       return "bg-red-100 text-red-700";
    case "artifact_shared":   return "bg-blue-100 text-blue-700";
    case "session_timeout":   return "bg-orange-100 text-orange-700";
    default:                  return "bg-gray-100 text-gray-600";
  }
}

function formatTime(ts: number): string {
  const diff = Date.now() - ts;
  const s = Math.floor(diff / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (s < 60) return "Just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7) return `${d}d ago`;
  return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function getDateGroup(ts: number): string {
  const diffDays = Math.floor((Date.now() - ts) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7)  return "This week";
  if (diffDays < 30) return "This month";
  return "Older";
}

const DATE_GROUP_ORDER = ["Today", "Yesterday", "This week", "This month", "Older"];

// ─── Section (matches settings page) ─────────────────────────────────────────

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/60">
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {description && (
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        )}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

// ─── Notification Row ─────────────────────────────────────────────────────────

function NotificationRow({
  notification,
  onMarkRead,
  onDelete,
  onOpen,
}: {
  notification: Notification;
  onMarkRead: (id: Id<"notifications">) => void;
  onDelete: (id: Id<"notifications">) => void;
  onOpen: (n: Notification) => void;
}) {
  const { icon: Icon, color, bg } = getIcon(notification.type);

  return (
    <div
      className={cn(
        "group flex items-start gap-4 py-4 border-b border-gray-50 last:border-0",
        !notification.read && "bg-blue-50/30 -mx-6 px-6"
      )}
    >
      {/* Icon */}
      <div className={cn("flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5", bg)}>
        <Icon className={cn("w-3.5 h-3.5", color)} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={cn(
            "text-sm",
            notification.read ? "font-medium text-gray-700" : "font-semibold text-gray-900"
          )}>
            {notification.title}
          </span>
          {!notification.read && (
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
          )}
          <span className={cn(
            "text-[10px] font-medium px-1.5 py-0.5 rounded-full flex-shrink-0",
            getTypePill(notification.type)
          )}>
            {getTypeLabel(notification.type)}
          </span>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">{notification.message}</p>
        <span className="text-[10px] text-gray-400 mt-1 block">{formatTime(notification.createdAt)}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {notification.workflowId && (
          <button
            onClick={() => onOpen(notification)}
            title="Open workflow"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
        {!notification.read && (
          <button
            onClick={() => onMarkRead(notification._id)}
            title="Mark as read"
            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          onClick={() => onDelete(notification._id)}
          title="Delete"
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [confirmClearRead, setConfirmClearRead] = useState(false);

  const userId = useConvexUserId();

  const notifications = useQuery(
    api.notifications.listForUser,
    userId ? { userId, limit: 100 } : "skip"
  ) as Notification[] | undefined;

  const unreadCount = useQuery(
    api.notifications.countUnread,
    userId ? { userId } : "skip"
  ) ?? 0;

  const markRead    = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);
  const deleteOne   = useMutation(api.notifications.deleteOne);
  const clearRead   = useMutation(api.notifications.clearRead);

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleOpen = async (n: Notification) => {
    if (!n.read) await markRead({ notificationId: n._id });
    if (n.workflowId) router.push(`/home/workflows/${n.workflowId}`);
  };

  const handleClearRead = async () => {
    if (userId) await clearRead({ userId });
    setConfirmClearRead(false);
  };

  // ── Filter ───────────────────────────────────────────────────────────────

  const all = notifications ?? [];
  const filtered = all.filter((n) => {
    if (filter === "unread")   return !n.read;
    if (filter === "pipeline") return n.type === "pipeline_complete";
    if (filter === "errors")   return n.type === "agent_error";
    return true;
  });

  const grouped = filtered.reduce<Record<string, Notification[]>>((acc, n) => {
    const g = getDateGroup(n.createdAt);
    (acc[g] ??= []).push(n);
    return acc;
  }, {});

  const readCount = all.filter((n) => n.read).length;

  const TABS: { id: FilterTab; label: string; count?: number }[] = [
    { id: "all",      label: "All",      count: all.length },
    { id: "unread",   label: "Unread",   count: unreadCount || undefined },
    { id: "pipeline", label: "Pipeline", count: all.filter(n => n.type === "pipeline_complete").length || undefined },
    { id: "errors",   label: "Errors",   count: all.filter(n => n.type === "agent_error").length || undefined },
  ];

  // ── Loading ──────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
      </div>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full flex flex-col">

      {/* Page header — matches settings */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
            </p>
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={() => userId && markAllRead({ userId })}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl transition-colors shadow-sm"
              >
                <CheckCheck className="w-4 h-4" />
                Mark all read
              </button>
            )}
            {readCount > 0 && (
              confirmClearRead ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600 font-medium">Delete {readCount} read?</span>
                  <button
                    onClick={handleClearRead}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmClearRead(false)}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmClearRead(true)}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-red-600 bg-white border border-red-200 hover:bg-red-50 rounded-xl transition-colors shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear read
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-8 py-6 space-y-5 max-w-2xl">

        {/* Filter tabs — styled like input mode selector in settings */}
        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex-1 justify-center",
                filter === tab.id
                  ? "bg-gray-900 text-white"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className={cn(
                  "text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center",
                  filter === tab.id ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
                )}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <Section title={filter === "unread" ? "Unread" : filter === "errors" ? "Errors" : filter === "pipeline" ? "Pipeline" : "All Notifications"}>
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <Bell className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm font-medium text-gray-700">
                {filter === "unread" ? "No unread notifications" : "No notifications"}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {filter === "unread"
                  ? "You're all caught up!"
                  : "Notifications appear here when pipelines complete or errors occur."}
              </p>
            </div>
          </Section>
        )}

        {/* Grouped sections */}
        {DATE_GROUP_ORDER.filter((g) => grouped[g]?.length > 0).map((group) => (
          <Section key={group} title={group} description={`${grouped[group].length} notification${grouped[group].length > 1 ? "s" : ""}`}>
            {grouped[group].map((n) => (
              <NotificationRow
                key={n._id}
                notification={n}
                onMarkRead={(id) => markRead({ notificationId: id })}
                onDelete={(id) => deleteOne({ notificationId: id })}
                onOpen={handleOpen}
              />
            ))}
          </Section>
        ))}

        <div className="h-6" />
      </div>
    </div>
  );
}
