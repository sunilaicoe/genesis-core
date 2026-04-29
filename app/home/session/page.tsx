"use client";

/**
 * app/home/session/page.tsx  →  /home/session
 *
 * New session launcher page with left-sidebar shell.
 * Supports three modes: voice | upload | text — driven by ?mode= query param.
 *
 * Reused existing components (zero modifications):
 *  - AIActivityVisualizer
 *  - TranscriptView
 *  - WorkflowLauncher
 *
 * Reused existing lib functions:
 *  - startCall / endCall from @/lib/callFunctions
 *
 * On pipeline start → navigates to existing workspace (/?workflowId=xxx)
 * where the artifact viewer lives.
 */

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useAction, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Role, Transcript, UltravoxSessionStatus } from "ultravox-client";
import { startCall, endCall } from "@/lib/callFunctions";
import { createDiscoveryContext, appendToContext } from "@/lib/ultracontext";
import { setSessionKeyIndex } from "@/lib/ultracontext";
import { CallConfig } from "@/lib/types";
import demoConfig from "../../demo-config";
import { useAuth } from "../../auth/AuthProvider";
import { useNavigation } from "../../context/NavigationContext";
import AIActivityVisualizer from "../../components/AIActivityVisualizer";
import TranscriptView from "../../components/TranscriptView";
import { cn } from "@/lib/utils";
import {
  Mic,
  Upload,
  FileText,
  PhoneOff,
  CheckCircle,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
} from "lucide-react";

// ─── Mode tab definitions ─────────────────────────────────────────────────────

type SessionMode = "voice" | "upload" | "text";

const MODE_TABS: { key: SessionMode; label: string; icon: React.ElementType }[] = [
  { key: "voice", label: "Voice Session", icon: Mic },
  { key: "upload", label: "Upload Document", icon: Upload },
  { key: "text", label: "Text / Paste", icon: FileText },
];

// ─── Session state types ──────────────────────────────────────────────────────

type SessionPhase = "idle" | "calling" | "ended" | "generating";

// ─── Inner page (reads searchParams) ─────────────────────────────────────────

function SessionPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useAuth();
  const { setNavState } = useNavigation();

  // Resolve initial mode from ?mode= query param
  const rawMode = params.get("mode");
  const initialMode: SessionMode =
    rawMode === "upload" ? "upload" : rawMode === "text" ? "text" : "voice";

  const [mode, setMode] = useState<SessionMode>(initialMode);
  const [phase, setPhase] = useState<SessionPhase>("idle");
  const [agentStatus, setAgentStatus] = useState<string>("off");
  const [transcript, setTranscript] = useState<Transcript[]>([]);
  const [workflowId, setWorkflowId] = useState<Id<"workflows"> | undefined>();
  const [contextId, setContextId] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);

  // Project name
  const [projectName, setProjectName] = useState("");

  // Load voice/language from saved preferences
  const convexUser = useQuery(api.users.getByEmail, user?.email ? { email: user.email } : "skip");
  const prefs = useQuery(api.userPreferences.getOrDefault, convexUser?._id ? { userId: convexUser._id as Id<"users"> } : "skip");

  // Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isExtracting, setIsExtracting] = useState(false);

  // Text paste state
  const [pastedText, setPastedText] = useState("");

  // Refs for stale-closure-safe callbacks
  const transcriptRef = useRef<Transcript[]>([]);
  const workflowIdRef = useRef<Id<"workflows"> | undefined>();
  const contextIdRef = useRef<string | undefined>();

  useEffect(() => { transcriptRef.current = transcript; }, [transcript]);
  useEffect(() => { workflowIdRef.current = workflowId; }, [workflowId]);
  useEffect(() => { contextIdRef.current = contextId; }, [contextId]);

  // Convex
  const createWorkflow = useMutation(api.workflows.createWorkflow);
  const updateTranscript = useMutation(api.workflows.updateTranscript);
  const updateUploadedDocument = useMutation(api.workflows.updateUploadedDocument);
  const updateContextLineage = useMutation(api.workflows.updateContextLineage);
  const runDiscoveryPipeline = useAction(api.actions.runDiscoveryPipeline);

  // ── Broadcast mode to NavigationContext (progress bar etc.) ───────────────
  useEffect(() => {
    setNavState({ appMode: phase === "calling" ? "focus" : null });
    return () => setNavState({ appMode: null, progress: null });
  }, [phase, setNavState]);

  // ── Helpers ───────────────────────────────────────────────────────────────

  const handleStatusChange = useCallback(
    (status: UltravoxSessionStatus | string | undefined) => {
      setAgentStatus(status ?? "off");
    },
    [],
  );

  const handleTranscriptChange = useCallback(
    (transcripts: Transcript[] | undefined) => {
      if (!transcripts?.length) return;
      setTranscript([...transcripts]);
      const last = transcripts[transcripts.length - 1];
      const cid = contextIdRef.current;
      if (cid && last.text) {
        appendToContext(
          cid,
          last.speaker === Role.USER ? "user" : "assistant",
          last.text,
        ).catch(console.error);
      }
    },
    [],
  );

  // Navigate to artifact workspace after pipeline starts
  const goToWorkspace = useCallback(
    (wfId: Id<"workflows">) => {
      router.push(`/?workflowId=${wfId}`);
    },
    [router],
  );

  // ── Create workflow + context helper ──────────────────────────────────────
  const createWorkflowAndContext = async () => {
    const name = projectName.trim();
    const result = await createWorkflow({
      userId: "demo-user",
      userEmail: user?.email,
      workflowName: name || "Product Discovery " + new Date().toLocaleTimeString(),
      productName: name || undefined,
    });
    const wfId = result.workflowId;
    const keyIndex = result.keyIndex;

    setWorkflowId(wfId);
    if (keyIndex !== undefined) setSessionKeyIndex(keyIndex);

    const cId = await createDiscoveryContext(keyIndex).catch(() => null);
    if (cId) {
      setContextId(cId);
      updateContextLineage({ workflowId: wfId, contextId: cId }).catch(console.error);
    }
    return wfId;
  };

  // ── Voice: Start call ─────────────────────────────────────────────────────
  const handleStartVoice = async () => {
    setError(null);
    setPhase("calling");
    setTranscript([]);

    try {
      const wfId = await createWorkflowAndContext();

      const callConfig: CallConfig = {
        systemPrompt: demoConfig.callConfig.systemPrompt,
        model: demoConfig.callConfig.model,
        languageHint: prefs?.languageHint ?? "en-IN",
        voice: prefs?.voice ?? "Monika-English-Indian",
        temperature: demoConfig.callConfig.temperature,
        maxDuration: demoConfig.callConfig.maxDuration,
        timeExceededMessage: demoConfig.callConfig.timeExceededMessage,
        selectedTools: demoConfig.callConfig.selectedTools,
      };

      await startCall(
        {
          onStatusChange: handleStatusChange,
          onTranscriptChange: handleTranscriptChange,
          onCallEnded: () => handleEndCall(wfId),
        },
        callConfig,
      );

      handleStatusChange("Connected");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg.includes("402") ? "Subscription required — contact AICOE team." : msg);
      setPhase("idle");
    }
  };

  // ── Voice: End call (stops call, saves transcript, shows post-session UI) ─
  const handleEndCall = useCallback(
    async (explicitWfId?: Id<"workflows">) => {
      const wfId = explicitWfId ?? workflowIdRef.current;
      if (!wfId) return;

      try {
        handleStatusChange("Disconnecting…");
        await endCall();

        const fullTranscript = transcriptRef.current
          .map((t) => `${t.speaker === Role.AGENT ? "Agent" : "User"}: ${t.text}`)
          .join("\n\n");

        if (fullTranscript.length > 0) {
          await updateTranscript({ workflowId: wfId, transcript: fullTranscript });
        }

        setPhase("ended");
        handleStatusChange("off");
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setPhase("idle");
      }
    },
    [handleStatusChange, updateTranscript],
  );

  // ── Voice: Generate artifacts → fire pipeline then go to workflows ────────
  const handleGenerateArtifacts = useCallback(async () => {
    const wfId = workflowIdRef.current;
    if (!wfId) return;

    // Fire pipeline in background — don't await, navigate immediately
    runDiscoveryPipeline({
      workflowId: wfId,
      contextId: contextIdRef.current,
    }).catch(console.error);

    router.push("/home/workflows");
  }, [runDiscoveryPipeline, router]);

  // ── Voice: Start another session ──────────────────────────────────────────
  const handleNewSession = useCallback(() => {
    setPhase("idle");
    setTranscript([]);
    setWorkflowId(undefined);
    setContextId(undefined);
    setError(null);
    handleStatusChange("off");
  }, [handleStatusChange]);

  // ── Upload: Extract PDF text ───────────────────────────────────────────────
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const valid = ["application/pdf", "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!valid.includes(file.type)) {
      setError("Only PDF or DOCX files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10 MB.");
      return;
    }
    setUploadedFile(file);
    setError(null);
  };

  const handleExtractAndGenerate = async () => {
    if (!uploadedFile) return;
    setIsExtracting(true);
    setError(null);

    try {
      const form = new FormData();
      form.append("file", uploadedFile);
      const res = await fetch("/api/extract-pdf", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok || !data.text) throw new Error(data.error || "Could not extract text.");

      setExtractedText(data.text);
      await handleGenerateFromText(data.text, uploadedFile.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsExtracting(false);
    }
  };

  // ── Text/Paste: Generate ──────────────────────────────────────────────────
  const handleGenerateFromText = async (
    text: string,
    docName = "Pasted Text",
  ) => {
    if (text.trim().length < 50) {
      setError("Please enter at least 50 characters.");
      return;
    }
    setPhase("generating");
    setError(null);

    try {
      const wfId = await createWorkflowAndContext();
      await updateUploadedDocument({
        workflowId: wfId,
        documentText: text.trim(),
        documentName: docName,
      });
      // Fire pipeline in background, navigate immediately
      runDiscoveryPipeline({ workflowId: wfId }).catch(console.error);
      router.push("/home/workflows");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setPhase("idle");
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full flex flex-col">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-8 py-5">
        <h1 className="text-xl font-semibold text-gray-900">New Session</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Choose how you want to provide your product requirements
        </p>

        {/* Mode tab switcher */}
        <div className="flex gap-1 mt-4">
          {MODE_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = mode === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  if (phase === "calling") return; // don't switch mid-call
                  setMode(tab.key);
                  setError(null);
                }}
                disabled={phase === "calling"}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  isActive
                    ? "bg-gray-900 text-white shadow-sm"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-100",
                  phase === "calling" && !isActive && "opacity-40 cursor-not-allowed",
                )}
              >
                <TabIcon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 px-4 sm:px-6 py-4">


        {/* ── Error banner ──────────────────────────────────────────────── */}
        {error && (
          <div className="mb-4 flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            {error}
            <button onClick={() => setError(null)} className="ml-auto">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* ── Generating state ──────────────────────────────────────────── */}
        {phase === "generating" && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 border-2 border-aicoe-blue/20 rounded-full animate-ping" />
              <Loader2 className="w-8 h-8 text-aicoe-blue animate-spin" />
            </div>
            <p className="text-sm font-medium text-gray-700">
              Launching 20-agent pipeline…
            </p>
            <p className="text-xs text-gray-400">
              Redirecting to your workspace shortly
            </p>
          </div>
        )}

        {/* ── Voice mode ────────────────────────────────────────────────── */}
        {mode === "voice" && phase !== "generating" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full items-stretch">
            {/* Left: orb + controls */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 flex flex-col items-center">

              {/* Orb — always visible, dimmed when ended */}
              <div className={cn("w-full flex justify-center mb-4 transition-opacity duration-500", phase === "ended" && "opacity-30")}>
                <AIActivityVisualizer status={agentStatus} />
              </div>

              {/* Project name + Start Call */}
              {phase === "idle" && (
                <div className="w-full max-w-xs flex flex-col gap-3">
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Project name (e.g. MedTrack AI)"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 placeholder:text-gray-300 transition-colors"
                  />
                  <button
                    onClick={handleStartVoice}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 shadow-sm transition-all"
                  >
                    <Mic className="w-4 h-4" />
                    Start Call
                  </button>
                </div>
              )}

              {/* Status chip + End Call */}
              {phase === "calling" && (
                <>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium border mb-4",
                    agentStatus === "Connected" || agentStatus === "listening"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-gray-50 text-gray-500 border-gray-200",
                  )}>
                    {agentStatus}
                  </div>
                  <button
                    onClick={() => handleEndCall()}
                    className="w-full max-w-xs flex items-center justify-center gap-2 px-5 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 shadow-sm transition-all"
                  >
                    <PhoneOff className="w-4 h-4" />
                    End Call
                  </button>
                </>
              )}

              {/* Session ended */}
              {phase === "ended" && (
                <div className="flex flex-col items-center gap-1 text-center">
                  <p className="text-sm font-semibold text-gray-800">Session ended</p>
                  <p className="text-xs text-gray-400">{transcript.length} messages captured</p>
                </div>
              )}
            </div>

            {/* Right: transcript */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "w-2 h-2 rounded-full",
                      phase === "calling" ? "bg-green-500 animate-pulse" : "bg-gray-300",
                    )}
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Live Transcript
                  </span>
                </div>
              </div>
              <div className="flex-1 relative overflow-hidden">
                <TranscriptView
                  transcripts={transcript}
                  showUserTranscripts
                  isCallActive={phase === "calling"}
                />
              </div>

              {/* Post-session actions */}
              {phase === "ended" && (
                <div className="flex-shrink-0 border-t border-gray-100 p-4 flex flex-col gap-2">
                  <button
                    onClick={handleGenerateArtifacts}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-800 transition-all"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Generate Artifacts
                  </button>
                  <button
                    onClick={handleNewSession}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-gray-700 text-sm font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all"
                  >
                    <Mic className="w-4 h-4" />
                    Start Another Session
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Upload mode ───────────────────────────────────────────────── */}
        {mode === "upload" && phase !== "generating" && (
          <div className="w-full">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-1">
                Upload Your Document
              </h2>
              <p className="text-xs text-gray-500 mb-5">
                PDF or DOCX, max 10 MB. We&apos;ll extract the text and generate all 20 documents.
              </p>

              {!uploadedFile ? (
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-gray-300 hover:bg-gray-50 transition-all">
                  <Upload className="w-8 h-8 text-gray-300 mb-2" />
                  <span className="text-sm text-gray-500 font-medium">
                    Click to browse or drag &amp; drop
                  </span>
                  <span className="text-xs text-gray-400 mt-1">
                    PDF, DOCX — max 10 MB
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileSelect}
                  />
                </label>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl mb-4">
                  <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-blue-900 truncate">
                      {uploadedFile.name}
                    </p>
                    <p className="text-xs text-blue-500">
                      {(uploadedFile.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <button
                    onClick={() => setUploadedFile(null)}
                    className="p-1 text-blue-400 hover:text-blue-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                onClick={handleExtractAndGenerate}
                disabled={!uploadedFile || isExtracting}
                className={cn(
                  "mt-4 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all",
                  uploadedFile && !isExtracting
                    ? "bg-gray-900 text-white hover:bg-gray-800 shadow-sm"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed",
                )}
              >
                {isExtracting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Extracting text…
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Generate Documents
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── Text / Paste mode ─────────────────────────────────────────── */}
        {mode === "text" && phase !== "generating" && (
          <div className="w-full">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-1">
                Text Input
              </h2>
              <p className="text-xs text-gray-500 mb-4">
                Type or paste your product description, user stories, or requirements (min. 50 characters).
              </p>

              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="E.g. We need a B2B SaaS platform for logistics tracking. Key users are warehouse managers and drivers. Core features include real-time tracking, route optimisation, and automated reporting..."
                rows={10}
                className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-aicoe-blue/20 focus:border-aicoe-blue transition-colors placeholder:text-gray-400 text-gray-900"
              />

              <div className="flex items-center justify-between mt-3">
                <span
                  className={cn(
                    "text-xs font-mono",
                    pastedText.trim().length < 50 ? "text-red-400" : "text-gray-400",
                  )}
                >
                  {pastedText.trim().length} / 50 min chars
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPastedText("")}
                    disabled={!pastedText}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                  <button
                    onClick={() => handleGenerateFromText(pastedText)}
                    disabled={pastedText.trim().length < 50}
                    className={cn(
                      "flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold rounded-xl transition-all",
                      pastedText.trim().length >= 50
                        ? "bg-gray-900 text-white hover:bg-gray-800 shadow-sm"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed",
                    )}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Generate Documents
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page (Suspense boundary for useSearchParams) ─────────────────────────────

export default function SessionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
        </div>
      }
    >
      <SessionPageInner />
    </Suspense>
  );
}
