"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import {
  RefreshCw,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Terminal,
  X,
  ExternalLink,
  Code2
} from "lucide-react";

/**
 * CodeSandbox Sandbox Page — /sandbox/{workflowId}
 *
 * Creates a CodeSandbox sandbox to serve the mockup preview.
 * The sandbox runs a Vite dev server to display the generated mockups.
 *
 * Documentation: https://codesandbox.io/docs/sdk
 */
interface SandboxStatusResponse {
  success: boolean;
  data?: {
    workflowId: string;
    sandboxId?: string;
    previewUrl?: string;
    status?: string;
    message?: string;
  };
  error?: string;
  details?: string;
  hint?: string;
}

type StatusState = "loading" | "creating" | "ready" | "error";

export default function CodeSandboxPage() {
  const params = useParams();
  const workflowId = params?.id as string;

  const [status, setStatus] = useState<StatusState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sandboxId, setSandboxId] = useState<string | null>(null);
  const [showLogs, setShowLogs] = useState(false);
  const [logs, setLogs] = useState<string>("");

  // Track if we've already attempted to create a sandbox
  const hasAttemptedRef = useRef(false);

  // Create sandbox
  const createSandbox = useCallback(async () => {
    if (!workflowId) return;

    if (hasAttemptedRef.current) {
      console.log('[SandboxPage] Already attempted, not retrying automatically');
      return;
    }

    hasAttemptedRef.current = true;
    setStatus("creating");
    setError(null);
    setDetails(null);
    setHint(null);
    setLogs("Creating CodeSandbox sandbox...\n");

    try {
      const response = await fetch(`/api/codesandbox-sandbox/${workflowId}`, {
        method: "POST",
      });

      const data: SandboxStatusResponse = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Failed to create sandbox");
        setDetails(data.details || null);
        setHint(data.hint || null);
        setStatus("error");
        return;
      }

      if (data.data?.previewUrl) {
        const { previewUrl, sandboxId } = data.data;
        setPreviewUrl(previewUrl);
        setSandboxId(sandboxId || null);
        setStatus("ready");
        setLogs((prev) => prev + `Sandbox created successfully!\nPreview URL: ${previewUrl}\n`);
      }
    } catch (e) {
      setLogs((prev) => prev + `Error: ${e instanceof Error ? e.message : String(e)}\n`);
      setError("Network error while creating sandbox");
      setDetails(e instanceof Error ? e.message : String(e));
      setStatus("error");
    }
  }, [workflowId]);

  // Check existing sandbox status
  const checkSandboxStatus = useCallback(async () => {
    if (!workflowId) return false;

    try {
      const response = await fetch(`/api/codesandbox-sandbox/${workflowId}`);

      // 404 means no sandbox exists yet
      if (response.status === 404) {
        console.log('[SandboxPage] No existing CodeSandbox found');
        return false;
      }

      const data: SandboxStatusResponse = await response.json();

      if (data.success && data.data?.previewUrl) {
        setPreviewUrl(data.data.previewUrl);
        setSandboxId(data.data.sandboxId || null);
        setStatus("ready");
        console.log('[SandboxPage] Using existing CodeSandbox:', data.data.previewUrl);
        return true;
      }
      return false;
    } catch (e) {
      console.warn('[SandboxPage] Failed to check sandbox status:', e);
      return false;
    }
  }, [workflowId]);

  // Initialize - only run once per workflowId
  useEffect(() => {
    if (!workflowId) {
      setError("No workflow ID provided");
      setStatus("error");
      return;
    }

    // Don't run if we've already attempted or if we're in a terminal state
    if (hasAttemptedRef.current || status === "ready" || status === "error") {
      return;
    }

    let isCancelled = false;

    const initSandbox = async () => {
      // Check again after async operations
      if (isCancelled || hasAttemptedRef.current) {
        return;
      }

      // First check if a sandbox already exists
      const exists = await checkSandboxStatus();

      // Check again before creating
      if (isCancelled || hasAttemptedRef.current) {
        return;
      }

      // If no existing sandbox, create a new one
      if (!exists) {
        await createSandbox();
      }
    };

    initSandbox();

    // Cleanup function
    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Intentionally only runs on workflowId change; checkSandboxStatus/createSandbox use refs to prevent duplicates
  }, [workflowId]);

  // Open in new tab
  const openInNewTab = () => {
    if (previewUrl) {
      window.open(previewUrl, "_blank");
    }
  };

  // Manual retry
  const handleRetry = () => {
    hasAttemptedRef.current = false;
    setStatus("loading");
    setError(null);
    setDetails(null);
    setHint(null);
    createSandbox();
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-50">
      {/* Top bar */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.close()}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            title="Close tab"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="h-5 w-px bg-gray-200" />

          <Code2 className="w-4 h-4 text-blue-500" />

          <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
            CodeSandbox Preview
          </span>

          <span className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full">
            {workflowId?.slice(0, 12)}…
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Open in new tab */}
          {status === "ready" && previewUrl && (
            <button
              onClick={openInNewTab}
              className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
              title="Open in new tab"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open</span>
            </button>
          )}

          {/* Logs toggle */}
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="p-1.5 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            title="Toggle logs"
          >
            <Terminal className="w-4 h-4" />
          </button>

          {/* Refresh */}
          <button
            onClick={handleRetry}
            className="p-1.5 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
            title="Restart sandbox"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Logs panel */}
      {showLogs && (
        <div className="h-48 bg-gray-900 border-b border-gray-700 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 bg-gray-800">
            <span className="text-xs font-mono text-gray-400">Sandbox Logs</span>
            <button
              onClick={() => setShowLogs(false)}
              className="p-1 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-auto p-4 font-mono text-xs text-gray-300">
            {logs || "No logs available yet..."}
          </div>
        </div>
      )}

      {/* Loading / Creating */}
      {(status === "loading" || status === "creating") && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {status === "creating"
              ? "Creating CodeSandbox sandbox... This may take 30-60 seconds."
              : "Loading sandbox..."}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            The sandbox will install dependencies and start the dev server.
          </p>
        </div>
      )}

      {/* Error */}
      {status === "error" && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <p className="text-sm text-red-600 text-center max-w-md">
            {error}
          </p>
          {details && (
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center max-w-md font-mono bg-gray-100 dark:bg-gray-800 p-3 rounded">
              {details}
            </p>
          )}
          {hint && (
            <p className="text-xs text-blue-600 dark:text-blue-400 text-center max-w-md">
              💡 {hint}
            </p>
          )}
          <button
            onClick={handleRetry}
            className="px-4 py-2 bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors rounded"
          >
            Retry
          </button>
        </div>
      )}

      {/* Ready — show preview */}
      {status === "ready" && previewUrl && (
        <iframe
          key={previewUrl}
          src={previewUrl}
          className="flex-1 w-full border-0"
          title={`CodeSandbox — ${workflowId}`}
          allow="accelerometer; ambient-light-sensor; camera; encrypted-media; geolocation; gyroscope; hid; microphone; midi; payment; usb; vr; xr-spatial-tracking"
          sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
          onLoad={() => console.log('[CodeSandbox] iframe loaded successfully')}
          onError={() => {
            console.error('[CodeSandbox] iframe failed to load');
            setStatus('error');
            setError('Failed to load sandbox in iframe');
            setDetails(`Could not connect to ${previewUrl}`);
            setHint('The sandbox may still be starting up. Try refreshing in a few seconds or click "Open in New Tab".');
          }}
        />
      )}
    </div>
  );
}
