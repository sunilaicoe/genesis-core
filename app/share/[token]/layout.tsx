import type { Metadata } from "next";
import "../../globals.css";

export const metadata: Metadata = {
  title: "Shared Artifact — Genesis Platform",
  description: "View a shared artifact from Genesis AI-Powered Product Discovery",
};

export default function ShareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      {/* Minimal header for share pages */}
      <header className="h-14 border-b border-gray-200 flex items-center px-6 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-black rounded-sm flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">G</span>
          </div>
          <span className="text-sm font-medium text-gray-800 tracking-wide">
            Genesis Platform
          </span>
          <span className="text-[10px] uppercase tracking-widest text-gray-400 border border-gray-200 px-2 py-0.5">
            Shared
          </span>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}

