/**
 * Simple Mockup View Component
 *
 * Shows an "Open in New Tab" button to view the CodeSandbox mockup.
 * This is the simplest approach - no iframe, just a direct link.
 */

"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  Loader2,
  Code2,
  ExternalLink,
  AlertCircle,
  Server,
  CheckCircle,
} from "lucide-react";

type SandboxPhase =
  | 'checking'       // checking if sandbox exists
  | 'creating'       // creating sandbox (may generate mockups first)
  | 'ready'          // sandbox ready to display
  | 'error';         // something went wrong

interface SimpleMockupViewProps {
  workflowId: string;
  projectName?: string;
  version?: string;
}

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

export default function SimpleMockupView({
  workflowId,
  projectName = "Genesis",
  version = "v1.0",
}: SimpleMockupViewProps) {
  const [phase, setPhase] = useState<SandboxPhase>('checking');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sandboxId, setSandboxId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);

  const hasAttemptedRef = useRef(false);
  const [forceCreate, setForceCreate] = useState(false);

  const createSandbox = useCallback(async () => {
    if (!workflowId) return;

    if (hasAttemptedRef.current) {
      console.log('[Simple Mockup View] Already attempted, not retrying automatically');
      return;
    }

    hasAttemptedRef.current = true;
    setPhase('creating');
    setError(null);
    setDetails(null);
    setHint(null);

    try {
      console.log('[Simple Mockup View] Creating CodeSandbox sandbox for workflow:', workflowId);
      setHint('Initializing sandbox... This may take 30-60 seconds.');

      const response = await fetch(`/api/codesandbox-sandbox/${workflowId}`, {
        method: "POST",
      });

      const data: SandboxStatusResponse = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Failed to create CodeSandbox sandbox");
        setDetails(data.details || null);
        setHint(data.hint || null);
        setPhase('error');
        return;
      }

      const newPreviewUrl = data.data?.previewUrl;
      const newSandboxId = data.data?.sandboxId;

      if (!newPreviewUrl) {
        setError('No preview URL returned from CodeSandbox');
        setPhase('error');
        return;
      }

      console.log('[Simple Mockup View] Sandbox ready:', newSandboxId);
      console.log('[Simple Mockup View] Preview URL:', newPreviewUrl);

      setPreviewUrl(newPreviewUrl);
      setSandboxId(newSandboxId || null);
      setPhase('ready');
      setHint(null);

    } catch (e) {
      console.error('[Simple Mockup View] Error:', e);
      setError('Failed to create CodeSandbox sandbox');
      setDetails(e instanceof Error ? e.message : String(e));
      setHint('Check your internet connection and try again');
      setPhase('error');
    }
  }, [workflowId]);

  const checkSandboxStatus = useCallback(async () => {
    if (!workflowId) return false;

    try {
      const response = await fetch(`/api/codesandbox-sandbox/${workflowId}`);

      if (response.status === 404) {
        console.log('[Simple Mockup View] No existing CodeSandbox found');
        return false;
      }

      const data: SandboxStatusResponse = await response.json();

      if (data.success && data.data?.status === 'active' && data.data?.previewUrl) {
        const existingPreviewUrl = data.data.previewUrl;
        setPreviewUrl(existingPreviewUrl);
        setSandboxId(data.data.sandboxId || null);
        setPhase('ready');
        console.log('[Simple Mockup View] Using existing CodeSandbox:', data.data.sandboxId);
        return true;
      }
      return false;
    } catch (e) {
      console.warn('[Simple Mockup View] Failed to check sandbox status:', e);
      return false;
    }
  }, [workflowId]);

  // Lifecycle
  useEffect(() => {
    if (!workflowId) {
      setError("No workflow ID provided");
      setPhase('error');
      return;
    }

    if (hasAttemptedRef.current || phase === 'ready' || phase === 'error') {
      return;
    }

    let isCancelled = false;

    const initSandbox = async () => {
      if (isCancelled || hasAttemptedRef.current) {
        return;
      }

      if (forceCreate) {
        console.log('[Simple Mockup View] Force create enabled, creating new sandbox');
        setForceCreate(false);
        await createSandbox();
        return;
      }

      const exists = await checkSandboxStatus();

      if (isCancelled || hasAttemptedRef.current) {
        return;
      }

      if (!exists) {
        await createSandbox();
      }
    };

    initSandbox();

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Intentionally only runs on workflowId/forceCreate; checkSandboxStatus/createSandbox use refs to prevent duplicates
  }, [workflowId, forceCreate]);

  const openInNewTab = () => {
    if (previewUrl) {
      window.open(previewUrl, "_blank", "noopener,noreferrer");
    }
  };

  const retry = () => {
    hasAttemptedRef.current = false;
    setForceCreate(false);
    createSandbox();
  };

  const forceRecreate = () => {
    hasAttemptedRef.current = false;
    setForceCreate(true);
    setError(null);
    setDetails(null);
    setHint(null);
    setPhase('checking');
  };

  const phaseInfo: Record<SandboxPhase, { Icon: any; label: string; spin: boolean }> = {
    checking:       { Icon: Loader2,  label: 'Checking CodeSandbox status…',  spin: true },
    creating:       { Icon: Server,   label: 'Creating CodeSandbox…',  spin: true },
    ready:          { Icon: CheckCircle, label: 'Sandbox Ready',    spin: false },
    error:          { Icon: AlertCircle, label: 'Error',                     spin: false },
  };

  // Loading/Creating state
  if (phase === 'checking' || phase === 'creating') {
    const { Icon, label, spin } = phaseInfo[phase];

    return (
      <div className="h-full flex flex-col items-center justify-center space-y-8 p-8">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <Icon
              className={`w-10 h-10 text-blue-500 ${spin ? "animate-spin" : ""}`}
            />
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {label}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {hint || 'Please wait...'}
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (phase === 'error') {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-6 p-8">
        <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <p className="text-sm text-red-600 dark:text-red-400 text-center max-w-md">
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
        <div className="flex items-center gap-3">
          <button
            onClick={retry}
            className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors rounded"
          >
            Retry
          </button>
          <button
            onClick={forceRecreate}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded transition-colors"
          >
            Force Recreate
          </button>
        </div>
      </div>
    );
  }

  // Ready state - show the "Open in New Tab" button
  return (
    <div className="h-full flex flex-col items-center justify-center space-y-8 p-8">
      <div className="w-20 h-20 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
        <CheckCircle className="w-10 h-10 text-green-500" />
      </div>

      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
          Mockup Sandbox Ready
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Your sandbox has been created and is ready to view.
        </p>
        {sandboxId && (
          <p className="text-xs text-gray-500 dark:text-gray-500 font-mono">
            Sandbox ID: {sandboxId}
          </p>
        )}
      </div>

      <button
        onClick={openInNewTab}
        className="flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-medium rounded-xl transition-all shadow-lg hover:shadow-xl"
      >
        <Code2 className="w-5 h-5" />
        Open Sandbox in New Tab
        <ExternalLink className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            setPhase('checking');
            hasAttemptedRef.current = false;
            createSandbox();
          }}
          className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline"
        >
          Refresh Sandbox
        </button>
        <button
          onClick={forceRecreate}
          className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 underline"
        >
          Create New Sandbox
        </button>
      </div>
    </div>
  );
}
