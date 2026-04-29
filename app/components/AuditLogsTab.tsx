"use client";

import React, { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAuth } from "../auth/AuthProvider";
import {
  FileText,
  Search,
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Clock,
  Trash2,
  LogIn,
  LogOut,
  Mail,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Monitor,
  Globe,
  User,
  Filter,
  Loader2,
} from "lucide-react";

// ── Event type configuration ─────────────────────────────────

interface EventConfig {
  label: string;
  icon: React.ElementType;
  color: string;       // tailwind text color
  bgColor: string;     // tailwind bg color
  badgeColor: string;  // dot/badge color
}

const EVENT_CONFIG: Record<string, EventConfig> = {
  magic_link_requested: {
    label: "Link Requested",
    icon: Mail,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    badgeColor: "bg-blue-500",
  },
  magic_link_reused: {
    label: "Link Reused",
    icon: RefreshCw,
    color: "text-sky-600",
    bgColor: "bg-sky-50",
    badgeColor: "bg-sky-500",
  },
  magic_link_not_whitelisted: {
    label: "Not Whitelisted",
    icon: ShieldAlert,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    badgeColor: "bg-amber-500",
  },
  magic_link_verified: {
    label: "Verified ✓",
    icon: ShieldCheck,
    color: "text-green-600",
    bgColor: "bg-green-50",
    badgeColor: "bg-green-500",
  },
  magic_link_failed: {
    label: "Failed — Token Not Found",
    icon: ShieldX,
    color: "text-red-600",
    bgColor: "bg-red-50",
    badgeColor: "bg-red-500",
  },
  magic_link_expired: {
    label: "Expired",
    icon: Clock,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    badgeColor: "bg-orange-500",
  },
  magic_link_already_used: {
    label: "Already Used",
    icon: AlertTriangle,
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    badgeColor: "bg-rose-500",
  },
  magic_link_cleanup: {
    label: "Token Cleanup",
    icon: Trash2,
    color: "text-gray-500",
    bgColor: "bg-gray-50",
    badgeColor: "bg-gray-400",
  },
  session_created: {
    label: "Session Created",
    icon: LogIn,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    badgeColor: "bg-emerald-500",
  },
  session_expired: {
    label: "Session Expired",
    icon: Clock,
    color: "text-gray-500",
    bgColor: "bg-gray-50",
    badgeColor: "bg-gray-400",
  },
  session_logout: {
    label: "Logged Out",
    icon: LogOut,
    color: "text-gray-600",
    bgColor: "bg-gray-100",
    badgeColor: "bg-gray-500",
  },
};

const FALLBACK_CONFIG: EventConfig = {
  label: "Unknown Event",
  icon: FileText,
  color: "text-gray-500",
  bgColor: "bg-gray-50",
  badgeColor: "bg-gray-400",
};

// ── Helpers ──────────────────────────────────────────────────

function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

// Shorten user agents for display
function shortUA(ua?: string): string | null {
  if (!ua) return null;
  // Try to extract browser name + version
  const match = ua.match(/(Chrome|Firefox|Safari|Edge|Opera|MSIE|Trident|curl|Postman|python|Go-http|Microsoft|Outlook|Mimecast|Barracuda|Proofpoint|Safe\s?Links)[\/\s]?([\d.]*)/i);
  if (match) return `${match[1]} ${match[2] || ""}`.trim();
  if (ua.length > 60) return ua.slice(0, 57) + "…";
  return ua;
}

// ── Filter types ─────────────────────────────────────────────

type EventFilter = "all" | "success" | "failure" | "cleanup";

const EVENT_FILTERS: { key: EventFilter; label: string; events?: string[] }[] = [
  { key: "all", label: "All Events" },
  { key: "success", label: "Successful", events: ["magic_link_requested", "magic_link_reused", "magic_link_verified", "session_created"] },
  { key: "failure", label: "Failures", events: ["magic_link_failed", "magic_link_expired", "magic_link_already_used", "magic_link_not_whitelisted"] },
  { key: "cleanup", label: "Cleanup & Logout", events: ["magic_link_cleanup", "session_expired", "session_logout"] },
];

// ── Main component ───────────────────────────────────────────

export default function AuditLogsTab() {
  const { sessionToken, refreshSession } = useAuth();
  const [emailFilter, setEmailFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [eventFilter, setEventFilter] = useState<EventFilter>("all");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [limit, setLimit] = useState(50);

  // Query Convex — pass session token for admin auth + email filter if set
  const events = useQuery(
    api.auth.listAuthEvents,
    sessionToken
      ? emailFilter
        ? { sessionToken, email: emailFilter, limit }
        : { sessionToken, limit }
      : "skip"
  );

  // If events is an empty array and we expected data, try refreshing session
  React.useEffect(() => {
    if (events && events.length === 0 && sessionToken) {
      // Session might be stale - try refreshing once
      const timer = setTimeout(() => {
        refreshSession();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [events, sessionToken, refreshSession]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailFilter(searchInput.trim().toLowerCase());
  };

  const clearSearch = () => {
    setSearchInput("");
    setEmailFilter("");
  };

  // Apply client-side event type filter
  const filteredEvents = React.useMemo(() => {
    if (!events) return [];
    const filterDef = EVENT_FILTERS.find((f) => f.key === eventFilter);
    if (!filterDef?.events) return events;
    return events.filter((e: any) => filterDef.events!.includes(e.event));
  }, [events, eventFilter]);

  // Aggregate stats
  const stats = React.useMemo(() => {
    if (!events) return { total: 0, verified: 0, failed: 0, expired: 0 };
    return {
      total: events.length,
      verified: events.filter((e: any) => e.event === "magic_link_verified").length,
      failed: events.filter((e: any) => e.event === "magic_link_failed").length,
      expired: events.filter((e: any) => e.event === "magic_link_expired" || e.event === "magic_link_already_used").length,
    };
  }, [events]);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-600" />
            Auth Audit Log
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Magic link lifecycle, session events & failure diagnostics
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MiniStat label="Total Events" value={stats.total} color="text-gray-900" />
        <MiniStat label="Verified" value={stats.verified} color="text-green-600" />
        <MiniStat label="Failed" value={stats.failed} color="text-red-600" />
        <MiniStat label="Expired / Used" value={stats.expired} color="text-orange-600" />
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Email search */}
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Filter by email address…"
              className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-gray-400 bg-white"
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

        {/* Event type filter */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {EVENT_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setEventFilter(f.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                eventFilter === f.key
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
            Showing events for <strong>{emailFilter}</strong>
          </span>
        </div>
      )}

      {/* Events List */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">
            {filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""}
          </span>
          {filteredEvents.length >= limit && (
            <button
              onClick={() => setLimit((l) => l + 50)}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              Load more
            </button>
          )}
        </div>

        {!events ? (
          <div className="p-12 flex items-center justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">
            No events found.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {filteredEvents.map((evt: any) => {
              const config = EVENT_CONFIG[evt.event] || FALLBACK_CONFIG;
              const Icon = config.icon;
              const isExpanded = expandedRow === evt._id;

              return (
                <div key={evt._id} className="hover:bg-white transition-colors">
                  {/* Main row */}
                  <button
                    className="w-full px-4 py-3 flex items-center gap-4 text-left"
                    onClick={() => setExpandedRow(isExpanded ? null : evt._id)}
                  >
                    {/* Event icon */}
                    <div className={`p-2 rounded-lg flex-shrink-0 ${config.bgColor}`}>
                      <Icon className={`w-4 h-4 ${config.color}`} />
                    </div>

                    {/* Event info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${config.color}`}>
                          {config.label}
                        </span>
                        {evt.tokenPrefix && (
                          <code className="text-[10px] px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded font-mono">
                            {evt.tokenPrefix}…
                          </code>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        {evt.email && (
                          <span className="text-xs text-gray-600 font-medium">
                            {evt.email}
                          </span>
                        )}
                        {!evt.email && evt.event === "magic_link_failed" && (
                          <span className="text-xs text-gray-400 italic">
                            unknown email (token not found)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Timestamp */}
                    <div className="flex-shrink-0 text-right">
                      <div className="text-xs text-gray-400 font-mono">
                        {timeAgo(evt.timestamp)}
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
                    <div className="px-4 pb-4 pt-0 ml-14 space-y-2">
                      <div className="bg-white border border-gray-200 rounded-lg p-4 text-xs space-y-2.5">
                        {/* Timestamp */}
                        <DetailRow
                          icon={Clock}
                          label="Time"
                          value={formatTimestamp(evt.timestamp)}
                        />

                        {/* Email */}
                        {evt.email && (
                          <DetailRow
                            icon={Mail}
                            label="Email"
                            value={evt.email}
                          />
                        )}

                        {/* Token prefix */}
                        {evt.tokenPrefix && (
                          <DetailRow
                            icon={Shield}
                            label="Token Prefix"
                            value={evt.tokenPrefix}
                            mono
                          />
                        )}

                        {/* Reason */}
                        {evt.reason && (
                          <DetailRow
                            icon={FileText}
                            label="Detail"
                            value={evt.reason}
                          />
                        )}

                        {/* IP */}
                        {evt.ip && (
                          <DetailRow
                            icon={Globe}
                            label="IP Address"
                            value={evt.ip}
                            mono
                          />
                        )}

                        {/* User Agent */}
                        {evt.userAgent && (
                          <DetailRow
                            icon={Monitor}
                            label="User Agent"
                            value={shortUA(evt.userAgent) || evt.userAgent}
                            title={evt.userAgent}
                          />
                        )}

                        {/* Metadata */}
                        {evt.metadata && (
                          <DetailRow
                            icon={User}
                            label="Metadata"
                            value={JSON.stringify(evt.metadata)}
                            mono
                          />
                        )}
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

function MiniStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-4 py-3">
      <p className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  mono,
  title,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  mono?: boolean;
  title?: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
      <span className="text-gray-500 w-20 flex-shrink-0">{label}</span>
      <span
        className={`text-gray-800 break-all ${mono ? "font-mono" : ""}`}
        title={title}
      >
        {value}
      </span>
    </div>
  );
}
