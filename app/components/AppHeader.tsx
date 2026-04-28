"use client";

import React from "react";
import Image from "next/image";
import { useAuth } from "../auth/AuthProvider";
import { Settings, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import NotificationBell from "./NotificationBell";
import UserMenu from "./UserMenu";
import { useConvexUserId } from "@/lib/hooks/useConvexUserId";
import { Id } from "../../convex/_generated/dataModel";
import demoConfig from "../demo-config";

interface AppHeaderProps {
  appMode: "focus" | "workspace";
  workflowId?: Id<"workflows">;
  progress?: { 
    currentAgent: string; 
    percentage: number;
    message?: string;
    dependencies?: string[];
  } | null;
  artifactCount: number;
}

export default function AppHeader({
  appMode,
  progress,
  artifactCount,
}: AppHeaderProps) {
  const { isAuthenticated } = useAuth();
  const userId = useConvexUserId();

  return (
    <div className="border-b border-gray-200 bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-sm print:hidden">
      <div className="px-3 py-1.5 flex items-center justify-between">
        {/* Left: Logo + Title + Home */}
        <div className="flex items-center gap-3">
          <div className="bg-white p-0.5 rounded border border-gray-200 shadow-sm">
            <Image
              src="/logo.png"
              alt="AICOE Logo"
              width={32}
              height={32}
              className="w-auto h-5"
              unoptimized
            />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900">
              {demoConfig.title}
            </h1>
            <p className="text-[10px] text-gray-600">
              AI-Powered Product Discovery Platform
            </p>
          </div>
          <Link
            href="/home"
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
            title="Back to Home"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>

        {/* Right: Progress + Icons */}
        <div className="flex items-center gap-3">
          {appMode === "workspace" && progress && (
            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1 min-w-[200px]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-aicoe-blue font-medium truncate max-w-[140px]">
                    {progress.currentAgent || "Processing"}
                  </span>
                  <span className="text-[10px] text-gray-600">
                    {progress.percentage}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-aicoe-blue to-blue-400 transition-all duration-500 ease-out"
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
                {/* Show dependencies if available */}
                {progress.dependencies && progress.dependencies.length > 0 && (
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-[8px] text-gray-400">using:</span>
                    {progress.dependencies.slice(0, 2).map((dep, i) => (
                      <span
                        key={i}
                        className="text-[8px] px-1 py-0.5 bg-gray-100 text-gray-500 rounded truncate max-w-[80px]"
                        title={dep}
                      >
                        {dep}
                      </span>
                    ))}
                    {progress.dependencies.length > 2 && (
                      <span className="text-[8px] text-gray-400">
                        +{progress.dependencies.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${artifactCount === 20 ? "bg-green-500" : "bg-aicoe-blue animate-pulse"}`} />
                <span className="text-[10px] font-bold text-gray-500">{artifactCount}/20</span>
              </div>
            </div>
          )}

          {isAuthenticated && userId && <NotificationBell userId={userId} />}

          {/* Settings link — routes to /home/settings (canonical prefs page) */}
          {isAuthenticated && (
            <Link
              href="/home/settings"
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
              title="Settings"
            >
              <Settings className="w-[18px] h-[18px]" />
            </Link>
          )}

          {isAuthenticated && <UserMenu />}
        </div>
      </div>
    </div>
  );
}
