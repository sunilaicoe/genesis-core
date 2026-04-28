"use client";

import React, { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Share2, Check, Link2, Loader2 } from "lucide-react";

interface ShareButtonProps {
  workflowId: Id<"workflows">;
  artifactId?: Id<"artifacts">;
  artifactType?: string;
  className?: string;
}

export default function ShareButton({
  workflowId,
  artifactId,
  artifactType,
  className = "",
}: ShareButtonProps) {
  const [state, setState] = useState<"idle" | "loading" | "copied">("idle");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const createShareLink = useMutation(api.sharing.createShareLink);

  const handleShare = async () => {
    if (state === "copied" && shareUrl) {
      // If already shared, just copy again
      await navigator.clipboard.writeText(shareUrl);
      return;
    }

    setState("loading");
    try {
      const { token } = await createShareLink({
        workflowId,
        artifactId,
        artifactTypes: artifactType ? [artifactType] : undefined,
      });

      const url = `${window.location.origin}/share/${token}`;
      setShareUrl(url);
      await navigator.clipboard.writeText(url);
      setState("copied");
      setTimeout(() => setState("idle"), 3000);
    } catch (err) {
      console.error("Failed to create share link:", err);
      setState("idle");
    }
  };

  return (
    <button
      onClick={handleShare}
      disabled={state === "loading"}
      className={`flex items-center gap-2 px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all ${
        state === "copied"
          ? "bg-green-600 text-white"
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      } ${className}`}
    >
      {state === "loading" ? (
        <>
          <Loader2 className="w-3 h-3 animate-spin" />
          Creating...
        </>
      ) : state === "copied" ? (
        <>
          <Check className="w-3 h-3" />
          Link Copied
        </>
      ) : (
        <>
          <Share2 className="w-3 h-3" />
          Share
        </>
      )}
    </button>
  );
}

