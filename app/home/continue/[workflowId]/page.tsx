"use client";

import { Suspense, useState, useEffect, Component, ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAction, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { useAuth } from "@/app/auth/AuthProvider";
import {
  ArrowLeft,
  Loader2,
  History,
  Send,
  FileText,
  Sparkles,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Error boundary state for invalid workflow ID
function InvalidWorkflowError({ workflowId }: { workflowId: string }) {
  const router = useRouter();

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-8">
      <div className="max-w-md text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          Invalid Workflow
        </h1>
        <p className="text-sm text-gray-500 mb-4">
          The workflow ID &quot;{workflowId.slice(0, 12)}...&quot; is not valid or doesn&apos;t exist.
          This may happen if you followed an incorrect link.
        </p>
        <button
          onClick={() => router.push("/home/workflows")}
          className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
        >
          Go to My Workflows
        </button>
      </div>
    </div>
  );
}

// Error Boundary to catch Convex validation errors
interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ContinueErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return this.props.fallback(this.state.error, this.reset);
    }
    return this.props.children;
  }
}

function ContinuePageInner() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();

  const workflowId = params.workflowId as Id<"workflows">;

  // State
  const [pastedText, setPastedText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Queries
  const parentWorkflow = useQuery(
    api.workflows.getWorkflow,
    workflowId ? { workflowId } : "skip"
  );

  const existingArtifacts = useQuery(
    api.artifacts.listArtifacts,
    workflowId ? { workflowId } : "skip"
  );

  const workflowVersions = useQuery(
    api.workflowGroups.getWorkflowVersions,
    workflowId ? { workflowId } : "skip"
  );

  // Actions
  const continueWithChanges = useAction(api.continueWorkflow.continueWithChanges);

  // Handle form submission
  const handleSubmit = async () => {
    if (pastedText.trim().length < 50) {
      setError("Please enter at least 50 characters.");
      return;
    }

    setIsSubmitting(true);
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      console.log("[ContinuePage] ========== SUBMITTING CONTINUATION ==========");
      console.log("[ContinuePage] Workflow ID:", workflowId);
      console.log("[ContinuePage] Change summary length:", pastedText.trim().length);
      console.log("[ContinuePage] User:", user?.email || "unknown");
      
      const result = await continueWithChanges({
        workflowId: workflowId,
        changeSummary: pastedText.trim(),
        createdBy: user?.email,
      });

      console.log("[ContinuePage] ========== CONTINUATION RESULT ==========");
      console.log("[ContinuePage] Full result:", JSON.stringify(result, null, 2));

      if (!result) {
        throw new Error("No result returned from continuation service");
      }

      if (!result.workflowId) {
        throw new Error("Invalid response: missing workflowId");
      }

      if (!result.success) {
        const errorMsg = (result as any).error || "Continuation failed";
        throw new Error(errorMsg);
      }

      setAnalysisResult(result);
      setIsAnalyzing(false);

      console.log("[ContinuePage] Success! Redirecting in 2 seconds...");

      // Redirect to the workflow page after a short delay
      setTimeout(() => {
        console.log("[ContinuePage] Redirecting to workflow:", result.workflowId);
        router.push(`/home/workflows/${result.workflowId}`);
      }, 2000);

    } catch (err) {
      console.error("[ContinuePage] ========== CONTINUATION ERROR ==========");
      console.error("[ContinuePage] Error type:", err?.constructor?.name);
      console.error("[ContinuePage] Error message:", err instanceof Error ? err.message : String(err));
      console.error("[ContinuePage] Full error:", err);
      
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setIsSubmitting(false);
      setIsAnalyzing(false);
    }
  };

  // Loading state
  if (parentWorkflow === undefined) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
      </div>
    );
  }

  // Not found state
  if (parentWorkflow === null) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500">
        <p className="text-sm">Workflow not found.</p>
        <button
          onClick={() => router.push("/home/workflows")}
          className="text-xs text-blue-600 hover:underline"
        >
          Back to My Workflows
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-8 py-5">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => router.push(`/home/workflows/${workflowId}`)}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="Back to Workflow"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Continue Conversation
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Project: {parentWorkflow.productName || parentWorkflow.workflowName}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Existing artifacts context */}
          {existingArtifacts === undefined ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Loading existing documents...</span>
              </div>
            </div>
          ) : existingArtifacts && existingArtifacts.length > 0 ? (
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
              <div className="flex items-center gap-2 text-blue-800 mb-2">
                <History className="w-4 h-4" />
                <span className="text-sm font-medium">Existing Context</span>
              </div>
              <p className="text-xs text-blue-600 mb-3">
                {existingArtifacts.length} documents already generated. AI will analyze your changes
                and update only the relevant documents.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {existingArtifacts.map((a: any) => (
                  <span
                    key={a._id}
                    className={cn(
                      "px-2 py-1 text-xs rounded-md border",
                      analysisResult?.affectedArtifacts?.some(
                        (aa: any) => aa.type === a.type
                      )
                        ? "bg-amber-100 text-amber-700 border-amber-200"
                        : "bg-white text-blue-700 border-blue-200"
                    )}
                  >
                    <FileText className="w-3 h-3 inline mr-1" />
                    {a.type}
                    {analysisResult?.affectedArtifacts?.some(
                      (aa: any) => aa.type === a.type
                    ) && (
                      <span className="ml-1 text-amber-600">will update</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-center gap-2 text-amber-800 mb-2">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm font-medium">No Existing Documents</span>
              </div>
              <p className="text-xs text-amber-700">
                This workflow doesn&apos;t have any generated documents yet. Your changes will trigger a full generation.
              </p>
            </div>
          )}

          {/* Version history */}
          {workflowVersions && workflowVersions.length > 1 && (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl">
              <div className="flex items-center gap-2 text-gray-700 mb-2">
                <History className="w-4 h-4" />
                <span className="text-sm font-medium">Version History</span>
              </div>
              <div className="space-y-2">
                {workflowVersions.slice(0, 5).map((v: any) => (
                  <div
                    key={v._id}
                    className="flex items-center gap-3 text-xs text-gray-600"
                  >
                    <span className="font-mono bg-gray-200 px-1.5 py-0.5 rounded">
                      v{v.versionNumber}
                    </span>
                    <span className="flex-1 truncate">
                      {v.changeSummary || "Initial version"}
                    </span>
                    <span className="text-gray-400">
                      {new Date(v.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analysis result */}
          {analysisResult && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
              <div className="flex items-center gap-2 text-green-800 mb-2">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Analysis Complete</span>
              </div>
              <p className="text-xs text-green-700 mb-3">
                {analysisResult.summary}
              </p>
              {analysisResult.affectedArtifacts?.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-green-800">
                    Documents to update:
                  </p>
                  <ul className="text-xs text-green-700 space-y-1">
                    {analysisResult.affectedArtifacts.map((a: any, i: number) => (
                      <li key={i} className="flex items-center gap-2">
                        <Sparkles className="w-3 h-3" />
                        <span className="font-medium">{a.type}</span>
                        <span className="text-green-600">({a.severity} changes)</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-xs text-green-600 mt-3">
                Redirecting to updated workflow...
              </p>
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div className="flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p>{error}</p>
              <button onClick={() => setError(null)} className="ml-auto">
                ×
              </button>
            </div>
          )}

          {/* Chat input section */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-1">
              Describe Your Changes
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              Tell us what you want to change or add. AI will analyze existing documents
              and update only what is needed.
            </p>

            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="e.g., I want to add user authentication with Google OAuth. Users should be able to sign in with their Google account and see their profile picture..."
              rows={8}
              className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors placeholder:text-gray-400 text-gray-900"
              disabled={isSubmitting}
            />

            <div className="flex items-center justify-between mt-3">
              <span
                className={cn(
                  "text-xs",
                  pastedText.trim().length < 50 ? "text-red-400" : "text-gray-400"
                )}
              >
                {pastedText.trim().length} / 50 min characters
              </span>

              <div className="flex gap-2">
                <button
                  onClick={() => setPastedText("")}
                  disabled={!pastedText || isSubmitting}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                >
                  Clear
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={pastedText.trim().length < 50 || isSubmitting}
                  className={cn(
                    "flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl transition-all",
                    pastedText.trim().length >= 50 && !isSubmitting
                      ? "bg-gray-900 text-white hover:bg-gray-800 shadow-sm"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                  )}
                >
                  {isAnalyzing ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      Analyzing...
                    </>
                  ) : isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Continue
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Help text */}
          <div className="text-xs text-gray-400 text-center">
            <p>AI will analyze your changes and intelligently update only the affected documents.</p>
            <p>All changes are tracked with version history.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContinuePage() {
  const params = useParams();
  const workflowId = params.workflowId as string;

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
        </div>
      }
    >
      <ContinueErrorBoundary
        fallback={(error) => {
          // Check if it's a Convex validation error (wrong ID type)
          const isValidationError = error.message.includes("ArgumentValidationError") ||
            error.message.includes("does not match the table name");

          if (isValidationError) {
            return <InvalidWorkflowError workflowId={workflowId} />;
          }

          // Generic error for other cases
          return (
            <div className="min-h-full flex flex-col items-center justify-center p-8">
              <div className="max-w-md text-center">
                <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <h1 className="text-xl font-semibold text-gray-900 mb-2">
                  Something went wrong
                </h1>
                <p className="text-sm text-gray-500 mb-4">
                  {error.message || "An unexpected error occurred."}
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          );
        }}
      >
        <ContinuePageInner />
      </ContinueErrorBoundary>
    </Suspense>
  );
}
