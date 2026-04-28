"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useAuth } from "../../auth/AuthProvider";
import { createDiscoveryContext } from "@/lib/ultracontext";
import { setSessionKeyIndex } from "@/lib/ultracontext";
import { cn } from "@/lib/utils";
import { CheckCircle, Trash2, Loader2, AlertTriangle, X } from "lucide-react";

type Phase = "idle" | "generating";

export default function TextInputPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [phase, setPhase] = useState<Phase>("idle");
  const [projectName, setProjectName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const createWorkflow = useMutation(api.workflows.createWorkflow);
  const updateUploadedDocument = useMutation(api.workflows.updateUploadedDocument);
  const updateContextLineage = useMutation(api.workflows.updateContextLineage);
  const runDiscoveryPipeline = useAction(api.actions.runDiscoveryPipeline);

  const handleGenerate = async () => {
    const trimmed = text.trim();
    if (trimmed.length < 50) {
      setError("Please enter at least 50 characters.");
      return;
    }
    setError(null);
    setPhase("generating");

    try {
      const name = projectName.trim();
      const result = await createWorkflow({
        userId: "demo-user",
        userEmail: user?.email,
        workflowName: name || "Text Input — " + new Date().toLocaleTimeString(),
        productName: name || undefined,
      });
      const wfId = result.workflowId;
      const keyIndex = result.keyIndex;

      if (keyIndex !== undefined) setSessionKeyIndex(keyIndex);

      const cId = await createDiscoveryContext(keyIndex).catch(() => null);
      if (cId) {
        updateContextLineage({ workflowId: wfId, contextId: cId }).catch(console.error);
      }

      await updateUploadedDocument({
        workflowId: wfId,
        documentText: trimmed,
        documentName: "Pasted Text",
      });

      runDiscoveryPipeline({ workflowId: wfId, contextId: cId ?? undefined }).catch(console.error);
      router.push("/home/workflows");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setPhase("idle");
    }
  };

  const charCount = text.trim().length;
  const isReady = charCount >= 50;
  const isLoading = phase === "generating";

  return (
    <div className="min-h-full flex flex-col">

      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <h1 className="text-xl font-semibold text-gray-900">Text Input</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Type or paste your requirements and we&apos;ll generate all 20 SDLC artifacts
        </p>
      </div>

      <div className="flex-1 px-4 sm:px-6 py-4 w-full">

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            disabled={isLoading}
            placeholder="Project name (e.g. MedTrack AI)"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 placeholder:text-gray-300 transition-colors mb-3 disabled:opacity-50"
          />
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
            placeholder="E.g. We need a B2B SaaS platform for logistics tracking. Key users are warehouse managers and drivers. Core features include real-time tracking, route optimisation, and automated reporting..."
            rows={18}
            className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-colors placeholder:text-gray-300 text-gray-900 disabled:opacity-50"
          />

          <div className="flex items-center justify-between mt-4">
            <span className={cn(
              "text-xs font-mono transition-colors",
              charCount === 0 ? "text-gray-300" :
              charCount < 50 ? "text-red-400" :
              "text-green-500",
            )}>
              {charCount.toLocaleString()} chars {charCount < 50 && charCount > 0 && `· ${50 - charCount} more needed`}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setText("")}
                disabled={!text || isLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>

              <button
                onClick={handleGenerate}
                disabled={!isReady || isLoading}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all shadow-sm",
                  isReady && !isLoading
                    ? "bg-gray-900 text-white hover:bg-gray-800"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed",
                )}
              >
                {isLoading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Launching…</>
                ) : (
                  <><CheckCircle className="w-4 h-4" /> Generate Artifacts</>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
