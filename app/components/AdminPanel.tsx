"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  X,
  LayoutDashboard,
  Users,
  Shield,
  Settings,
  Activity,
  FileText,
  Map,
  Layers,
  ChevronRight,
} from "lucide-react";

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);

  // Reactive pending count from Convex
  const pendingCount = useQuery(api.accessRequests.pendingCount);

  const adminMenuItems = [
    {
      label: "System Monitor",
      description: "Live activity feed & stats",
      icon: LayoutDashboard,
      href: "/home/dashboard",
      color: "text-blue-600 bg-blue-50",
      badge: 0,
    },
    {
      label: "User Management",
      description: "Whitelist & access control",
      icon: Users,
      href: "/home/dashboard?tab=users",
      color: "text-indigo-600 bg-indigo-50",
      badge: 0,
    },
    {
      label: "Access Requests",
      description: "Pending approval requests",
      icon: Shield,
      href: "/home/dashboard?tab=access",
      color: "text-amber-600 bg-amber-50",
      badge: pendingCount ?? 0,
    },
    {
      label: "Workflows",
      description: "All user workflows & sessions",
      icon: Activity,
      href: "/home/dashboard?tab=workflows",
      color: "text-green-600 bg-green-50",
      badge: 0,
    },
    {
      label: "Roadmap",
      description: "Requirements, tests & progress",
      icon: Map,
      href: "/home/roadmap",
      color: "text-emerald-600 bg-emerald-50",
      badge: 0,
    },
    {
      label: "Backlog",
      description: "Genesis Core outstanding work items",
      icon: Layers,
      href: "/home/backlog",
      color: "text-violet-600 bg-violet-50",
      badge: 0,
    },
    {
      label: "Audit Logs",
      description: "System activity history",
      icon: FileText,
      href: "/home/dashboard?tab=logs",
      color: "text-purple-600 bg-purple-50",
      badge: 0,
    },
    {
      label: "Settings",
      description: "System configuration",
      icon: Settings,
      href: "/dashboard?tab=settings",
      color: "text-gray-600 bg-gray-100",
      badge: 0,
    },
  ];

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleNavigate = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Slide Panel */}
      <div
        ref={panelRef}
        className={`fixed top-0 left-0 h-full w-80 bg-white border-r border-gray-200 shadow-2xl z-50 transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-black tracking-wide uppercase">
                Admin
              </h2>
              <p className="text-[10px] text-gray-400 font-mono">
                Control Panel
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="py-4 px-3 space-y-1">
          {adminMenuItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNavigate(item.href)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-50 transition-all group text-left"
            >
              <div className={`p-2 rounded-lg ${item.color} relative`}>
                <item.icon className="w-4 h-4" />
                {/* Badge */}
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 bg-red-500 text-white text-[10px] font-bold rounded-full shadow-sm">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 group-hover:text-black flex items-center gap-2">
                  {item.label}
                  {/* Inline badge for emphasis */}
                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.5 bg-red-100 text-red-700 text-[10px] font-bold rounded-full">
                      {item.badge}
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-gray-400">
                  {item.description}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
          <p className="text-[10px] text-gray-400 font-mono text-center uppercase tracking-widest">
            Genesis Admin v1.0
          </p>
        </div>
      </div>
    </>
  );
}
