"use client";

import React, { useEffect, Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useAuth } from '../auth/AuthProvider';
import { 
  Users, 
  Activity, 
  CheckCircle, 
  PlayCircle, 
  Clock,
  FileText,
  MousePointer,
  ShieldAlert,
  LayoutDashboard,
  Shield,
  Settings,
  Layers,
} from 'lucide-react';
import { getArtifactLabel } from '../../lib/design-tokens';
import AdminBreadcrumbs from '../components/AdminBreadcrumbs';
import AccessRequestsTab from '../components/AccessRequestsTab';
import UserManagementTab from '../components/UserManagementTab';

// ─── Tab definitions ─────────────────────────────────────────
const TABS = [
  { key: "monitor", label: "System Monitor", icon: LayoutDashboard },
  { key: "users", label: "User Management", icon: Users },
  { key: "access", label: "Access Requests", icon: Shield },
  { key: "workflows", label: "Workflows", icon: Activity },
  { key: "logs", label: "Audit Logs", icon: FileText },
  { key: "settings", label: "Settings", icon: Settings },
] as const;

type TabKey = typeof TABS[number]["key"];

// ─── Tab Navigation Component ────────────────────────────────
function TabNav({ activeTab, onTabChange, pendingCount }: { activeTab: TabKey; onTabChange: (tab: TabKey) => void; pendingCount: number }) {
  return (
    <div className="border-b border-gray-200 bg-white rounded-t-xl">
      <nav className="flex gap-0 overflow-x-auto" aria-label="Admin tabs">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const Icon = tab.icon;
          const badge = tab.key === "access" ? pendingCount : 0;
          return (
            <button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className={`
                flex items-center gap-2 px-5 py-3 text-sm font-medium whitespace-nowrap
                border-b-2 transition-all duration-150
                ${isActive 
                  ? 'border-black text-black bg-gray-50' 
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50/50'}
              `}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {badge > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] text-center">
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ─── Main Dashboard (inner, reads searchParams) ──────────────
function DashboardInner() {
  const { isAdmin, isLoading: authLoading, isAuthenticated, user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeTab = (searchParams.get("tab") as TabKey) || "monitor";

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  const stats = useQuery(api.analytics.getDashboardStats);
  const pendingCount = useQuery(api.accessRequests.pendingCount) ?? 0;

  const handleTabChange = (tab: TabKey) => {
    if (tab === "monitor") {
      router.push('/dashboard');
    } else {
      router.push(`/dashboard?tab=${tab}`);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Verifying access...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
        <ShieldAlert className="w-12 h-12" />
        <p className="text-lg font-medium">Admin access required</p>
        <p className="text-sm">Redirecting...</p>
      </div>
    );
  }

  // Get breadcrumb label for current tab
  const currentTabDef = TABS.find(t => t.key === activeTab) || TABS[0];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Breadcrumbs */}
        <AdminBreadcrumbs items={[{ label: currentTabDef.label, icon: currentTabDef.icon }]} />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage users, access requests, and system activity</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium animate-pulse">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            Live System
          </div>
        </div>

        {/* Tab Navigation */}
        <TabNav activeTab={activeTab} onTabChange={handleTabChange} pendingCount={pendingCount} />

        {/* Tab Content */}
        <div className="bg-white rounded-b-xl border border-t-0 border-gray-200 shadow-sm min-h-[500px]">
          {activeTab === "monitor" && <MonitorTab stats={stats} />}
          {activeTab === "users" && <UserManagementTab />}
          {activeTab === "access" && <AccessRequestsTab />}
          {activeTab === "workflows" && <PlaceholderTab title="Workflows" description="All user workflows & sessions" icon={Activity} />}
          {activeTab === "logs" && <PlaceholderTab title="Audit Logs" description="System activity history" icon={FileText} />}
          {activeTab === "settings" && <PlaceholderTab title="Settings" description="System configuration" icon={Settings} />}
        </div>
      </div>
    </div>
  );
}

// ─── Exported page with Suspense boundary ────────────────────
export default function MonitoringDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading dashboard...</div>}>
      <DashboardInner />
    </Suspense>
  );
}

// ─── Monitor Tab (existing dashboard content) ────────────────
function MonitorTab({ stats }: { stats: any }) {
  if (!stats) {
    return <div className="p-8 flex items-center justify-center text-gray-400">Loading stats...</div>;
  }

  const { totalUsers, activeWorkflows, completedWorkflows, recentActivities } = stats;

  return (
    <div className="p-6 space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Total Users" 
          value={totalUsers} 
          icon={Users} 
          trend="+12% this week"
          color="blue"
        />
        <StatCard 
          label="Active Sessions" 
          value={activeWorkflows} 
          icon={PlayCircle} 
          trend="Current load"
          color="indigo"
        />
        <StatCard 
          label="Completed Projects" 
          value={completedWorkflows} 
          icon={CheckCircle} 
          trend="Success rate: 94%"
          color="green"
        />
      </div>

      {/* Activity Feed */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-gray-500" />
            Live Activity Feed
          </h2>
        </div>
        <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
          {recentActivities.map((activity: any) => (
            <ActivityRow key={activity._id} activity={activity} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Prompts Tab Redirect ───────────────────────────────────
// ─── Placeholder Tab ─────────────────────────────────────────
function PlaceholderTab({ title, description, icon: Icon }: { title: string; description: string; icon: React.ElementType }) {
  return (
    <div className="p-12 flex flex-col items-center justify-center text-gray-400 gap-3">
      <Icon className="w-12 h-12" />
      <h3 className="text-lg font-semibold text-gray-600">{title}</h3>
      <p className="text-sm">{description}</p>
      <p className="text-xs mt-2 text-gray-300">Coming soon</p>
    </div>
  );
}

// ─── Stat Card ───────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, trend, color }: any) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    indigo: "bg-indigo-50 text-indigo-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${colors[color] || colors.blue}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="mt-4 flex items-center text-xs text-gray-400">
        <Clock className="w-3 h-3 mr-1" />
        {trend}
      </div>
    </div>
  );
}

// ─── Activity Row ────────────────────────────────────────────
function ActivityRow({ activity }: any) {
  const getIcon = () => {
    switch (activity.type) {
      case 'login': return <Users className="w-4 h-4 text-blue-500" />;
      case 'workflow_created': return <PlayCircle className="w-4 h-4 text-green-500" />;
      case 'artifact_viewed': return <FileText className="w-4 h-4 text-orange-500" />;
      default: return <MousePointer className="w-4 h-4 text-gray-400" />;
    }
  };

  const getMessage = () => {
    const email = activity.userEmail || 'Anonymous';
    switch (activity.type) {
      case 'login': return <><span className="font-medium text-gray-900">{email}</span> accessed the portal</>;
      case 'workflow_created': return <><span className="font-medium text-gray-900">{email}</span> started a new discovery session</>;
      case 'workflow_resumed': return <><span className="font-medium text-gray-900">{email}</span> resumed a previous session</>;
      case 'artifact_viewed': return <><span className="font-medium text-gray-900">{email}</span> viewed an artifact</>;
      default: return <span className="text-gray-500">{activity.type}</span>;
    }
  };

  return (
    <div className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
      <div className="flex items-center gap-4">
        <div className="p-2 bg-gray-100 rounded-lg">
          {getIcon()}
        </div>
        <div className="text-sm text-gray-600">
          {getMessage()}
        </div>
      </div>
      <div className="text-xs text-gray-400 font-mono">
        {new Date(activity.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
}
