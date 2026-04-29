"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import ArtifactRenderer from "../../components/artifact-renderer";
import { FileText, ChevronRight, Loader2, AlertCircle, MessageSquare } from "lucide-react";
import { getArtifactLabel } from "../../../lib/design-tokens";
import CommentSidebar from "../../components/comments/CommentSidebar";
import UserIdentityModal from "../../components/comments/UserIdentityModal";

interface SharePageClientProps {
  token: string;
}

export default function SharePageClient({ token }: SharePageClientProps) {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ userId: string; name: string; email: string } | null>(null);

  const result = useQuery(api.sharing.getArtifactsByShareToken, token ? { token } : "skip");
  const recordAccess = useMutation(api.sharing.recordShareAccess);

  // Load user from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem("commentUser");
    if (stored) {
      try {
        setCurrentUser(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored user", e);
      }
    }
  }, []);

  // Record access on first load
  useEffect(() => {
    if (token) {
      recordAccess({ token }).catch(() => {});
    }
  }, [token, recordAccess]);

  // Loading state
  if (result === undefined) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400 mx-auto" />
          <p className="text-sm text-gray-500">Loading shared artifact...</p>
        </div>
      </div>
    );
  }

  // Error states
  if ("error" in result) {
    const messages: Record<string, { title: string; desc: string }> = {
      not_found: { title: "Not Found", desc: "This share link doesn't exist or has been removed." },
      revoked: { title: "Link Revoked", desc: "This share link has been revoked by its creator." },
      expired: { title: "Link Expired", desc: "This share link has expired." },
    };
    const errorKey = (result as any).error as string;
    const msg = messages[errorKey] || { title: "Error", desc: "Something went wrong." };

    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4 max-w-md">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto" />
          <h1 className="text-2xl font-light text-gray-800">{msg.title}</h1>
          <p className="text-sm text-gray-500">{msg.desc}</p>
        </div>
      </div>
    );
  }

  const { workflow, artifacts } = result;
  const activeType = selectedType || (artifacts.length > 0 ? artifacts[0].type : null);
  const activeArtifact = artifacts.find((a: any) => a.type === activeType);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] relative">
      {/* Sidebar — artifact list */}
      {artifacts.length > 1 && (
        <div className="w-64 border-r border-gray-200 bg-gray-50 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <p className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">
              {workflow?.productName || workflow?.name || "Shared Artifacts"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {artifacts.length} artifact{artifacts.length !== 1 ? "s" : ""}
            </p>
          </div>
          {artifacts.map((artifact: any) => (
            <button
              key={artifact._id}
              onClick={() => setSelectedType(artifact.type)}
              className={`w-full text-left px-4 py-3 flex items-center gap-3 text-sm transition-colors ${
                artifact.type === activeType
                  ? "bg-white text-black border-l-2 border-black"
                  : "text-gray-600 hover:bg-white/50 border-l-2 border-transparent"
              }`}
            >
              <FileText className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{getArtifactLabel(artifact.type)}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Breadcrumb */}
        <div className="h-12 border-b border-gray-200 flex items-center justify-between px-6 bg-white">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-400">
              {workflow?.productName || workflow?.name || "Shared"}
            </span>
            <ChevronRight className="w-3 h-3 text-gray-300" />
            <span className="text-gray-800 font-medium">
              {activeArtifact ? getArtifactLabel(activeArtifact.type) : "Select an artifact"}
            </span>
          </div>
          
          <button 
            onClick={() => setIsCommentsOpen(!isCommentsOpen)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              isCommentsOpen 
                ? "bg-black text-white" 
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            <MessageSquare className="w-3 h-3" />
            {isCommentsOpen ? "Hide Comments" : "Show Comments"}
          </button>
        </div>

        {/* Artifact content */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          {activeArtifact ? (
            <div className={`max-w-5xl mx-auto transition-all duration-300 ${isCommentsOpen ? 'pr-80' : ''}`}>
              <ArtifactRenderer
                type={activeArtifact.type}
                content={activeArtifact.content}
                title={activeArtifact.title}
                version={activeArtifact.version}
                updatedAt={activeArtifact.updatedAt}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <p>No artifact to display</p>
            </div>
          )}
        </div>
      </div>

      {/* Comment Sidebar */}
      {activeArtifact && (
        <CommentSidebar
          artifactId={activeArtifact._id}
          currentUser={currentUser}
          onLoginRequest={() => setIsAuthModalOpen(true)}
          isOpen={isCommentsOpen}
          onClose={() => setIsCommentsOpen(false)}
        />
      )}

      {/* Auth Modal */}
      <UserIdentityModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onIdentify={(userId, name, email) => setCurrentUser({ userId, name, email })}
      />
    </div>
  );
}
