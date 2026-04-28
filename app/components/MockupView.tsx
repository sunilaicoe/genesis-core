"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Loader2,
  RefreshCw,
  Code2,
  ExternalLink,
  AlertCircle,
  Clock,
  Server,
} from "lucide-react";
import { generateMockupsForWorkflow } from "@/app/actions/generateMockups";

// ─── Types ──────────────────────────────────────────────────────────────

type SandboxPhase =
  | 'checking'       // checking if E2B sandbox exists
  | 'creating'       // creating E2B sandbox
  | 'ready'          // sandbox fully running – iframe visible
  | 'error';         // something went wrong

interface MockupViewProps {
  workflowId: string;
  projectName?: string;
  version?: string;
}

interface SandboxStatusResponse {
  success: boolean;
  data?: {
    workflowId: string;
    sandboxId?: string;
    url?: string;
    expiresAt?: number;
    expiresIn?: number;
    status?: string;
    message?: string;
  };
  error?: string;
  details?: string;
  hint?: string;
}

// ─── Component ──────────────────────────────────────────────────────────

export default function MockupView({
  workflowId,
  projectName = "Genesis",
  version = "v1.0",
}: MockupViewProps) {
  const [phase, setPhase] = useState<SandboxPhase>('checking');
  const [sandboxUrl, setSandboxUrl] = useState<string | null>(null); // Original E2B URL for opening in new tab
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [expiresIn, setExpiresIn] = useState<number>(0);

  // Use direct file serving for iframe (bypasses E2B security headers)
  // The mockup files are served directly from the docs folder
  const directPreviewUrl = workflowId ? `/api/mockup-preview/?workflowId=${encodeURIComponent(workflowId)}` : null;

  // Track active request ID to prevent duplicate sandbox creation
  // This prevents multiple parallel requests from creating multiple sandboxes
  const activeRequestIdRef = useRef<number | null>(null);
  // Track if a sandbox creation is already in progress
  const [isCreatingInProgress, setIsCreatingInProgress] = useState(false);
  // Track if the iframe might be blocked by security headers
  const [iframeBlocked, setIframeBlocked] = useState(false);
  const iframeLoadTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ── Core workflows ──

  /**
   * Create E2B sandbox for the workflow
   * Uses E2B sandbox API which creates actual isolated environments
   * Automatically generates mockups if they don't exist
   */
  const createSandbox = useCallback(async () => {
    if (!workflowId) return;

    // Prevent duplicate sandbox creation if one is already in progress
    if (isCreatingInProgress) {
      console.log('[MockupView] Sandbox creation already in progress, skipping duplicate request');
      return;
    }

    setIsCreatingInProgress(true);
    setPhase('creating');
    setError(null);
    setDetails(null);
    setHint(null);

    try {
      // Step 1: Check if mockups exist for this workflow
      console.log('[MockupView] Checking if mockups exist for workflow:', workflowId);
      const checkResponse = await fetch(`/api/sandbox-preview/${workflowId}`, { method: 'HEAD' });

      // Step 2: If mockups don't exist (404), generate them automatically
      if (!checkResponse.ok) {
        console.log('[MockupView] Mockups not found, generating automatically...');
        setHint('Generating mockup files from workflow artifacts... This may take 30-60 seconds.');

        // Call the server action to generate mockups
        const result = await generateMockupsForWorkflow(workflowId);

        if (!result.success) {
          setError('Failed to generate mockups');
          setDetails(result.error || 'Unknown error');
          setHint('Make sure the workflow has required artifacts (vision, personas, roadmap, gtm)');
          setPhase('error');
          return;
        }

        console.log('[MockupView] Mockups generated successfully:', result.folderPath);
      }

      // Step 3: Create E2B sandbox
      console.log('[MockupView] Creating E2B sandbox...');
      setHint('Creating E2B sandbox and starting dev server... This may take 15-30 seconds.');

      const response = await fetch(`/api/e2b-sandbox/${workflowId}`, {
        method: "POST",
      });

      const data: SandboxStatusResponse = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Failed to create E2B sandbox");
        setDetails(data.details || null);
        setHint(data.hint || null);
        setPhase('error');
        return;
      }

      if (data.data?.url) {
        setSandboxUrl(data.data.url);
        setExpiresIn(data.data.expiresIn || 0);
        setPhase('ready');
        setHint(null);
        setIframeBlocked(false); // Reset iframe blocked state
        console.log('[MockupView] E2B sandbox ready:', data.data.url);
      }
    } catch (e) {
      setError('Failed to create E2B sandbox');
      setDetails(e instanceof Error ? e.message : String(e));
      setPhase('error');
    } finally {
      // Always clear the in-progress flag when done
      setIsCreatingInProgress(false);
    }
  }, [workflowId, isCreatingInProgress]);

  /**
   * Check existing E2B sandbox status
   * Uses E2B sandbox status API
   */
  const checkSandboxStatus = useCallback(async () => {
    if (!workflowId) return false;

    try {
      const response = await fetch(`/api/e2b-sandbox/${workflowId}`);

      // 404 means no sandbox exists yet - this is expected
      if (response.status === 404) {
        console.log('[MockupView] No existing E2B sandbox found');
        return false;
      }

      const data: SandboxStatusResponse = await response.json();

      if (data.success && data.data?.url) {
        setSandboxUrl(data.data.url);
        setExpiresIn(data.data.expiresIn || 0);
        setPhase('ready');
        console.log('[MockupView] Using existing E2B sandbox:', data.data.url);
        return true;
      }
      return false;
    } catch (e) {
      console.warn('[MockupView] Failed to check sandbox status:', e);
      return false;
    }
  }, [workflowId]);

  // ── Lifecycle ──

  useEffect(() => {
    if (!workflowId) {
      setError("No workflow ID provided");
      setPhase('error');
      return;
    }

    // Generate a unique request ID for this effect invocation
    const requestId = Date.now() + Math.random();
    activeRequestIdRef.current = requestId;
    let cancelled = false;

    const initSandbox = async () => {
      // Only proceed if this is still the active request
      if (activeRequestIdRef.current !== requestId) {
        console.log('[MockupView] Skipping duplicate request, newer request is active');
        return;
      }

      // First check if a sandbox already exists
      const exists = await checkSandboxStatus();

      // Check again before creating (request might have been superseded)
      if (cancelled || activeRequestIdRef.current !== requestId) {
        console.log('[MockupView] Request cancelled, skipping sandbox creation');
        return;
      }

      if (!exists) {
        await createSandbox();
      }
    };

    initSandbox();

    // Cleanup function to mark this request as cancelled
    return () => {
      cancelled = true;
      if (activeRequestIdRef.current === requestId) {
        console.log('[MockupView] Cleaning up request', requestId);
        activeRequestIdRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Intentionally only run on workflowId change; checkSandboxStatus/createSandbox use refs to prevent duplicates
  }, [workflowId]);

  // Countdown timer for sandbox expiry
  useEffect(() => {
    if (phase !== 'ready' || expiresIn <= 0) return;

    const timer = setInterval(() => {
      setExpiresIn((prev) => {
        if (prev <= 1000) {
          // Sandbox expired - recreate
          // createSandbox() will check isCreatingInProgress internally to avoid duplicates
          createSandbox();
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, expiresIn, createSandbox]);

  // Cleanup iframe timeout on unmount or URL change
  useEffect(() => {
    return () => {
      if (iframeLoadTimeoutRef.current) {
        clearTimeout(iframeLoadTimeoutRef.current);
        iframeLoadTimeoutRef.current = null;
      }
    };
  }, [directPreviewUrl]);

  // ── Helpers ──

  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const openInNewTab = () => {
    if (sandboxUrl) {
      window.open(sandboxUrl, "_blank");
    }
  };

  const retryInIframe = () => {
    setIframeBlocked(false);
    setIframeKey((k) => k + 1); // Force iframe reload
  };

  // ── Phase-aware rendering ──

  const phaseInfo: Record<SandboxPhase, { Icon: any; label: string; spin: boolean }> = {
    checking:       { Icon: Loader2,  label: 'Checking E2B sandbox status…',  spin: true },
    creating:       { Icon: Server,   label: 'Creating E2B sandbox…',  spin: true },
    ready:          { Icon: Code2,    label: 'E2B Sandbox — Live',    spin: false },
    error:          { Icon: AlertCircle, label: 'Error',                     spin: false },
  };

  // ─ 1. Loading / creating states ──────────────────────────────────────

  if (phase === 'checking' || phase === 'creating') {
    const { Icon, label, spin } = phaseInfo[phase];

    return (
      <div className="h-full flex flex-col items-center justify-center space-y-6 p-8">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center">
            <Icon
              className={`w-10 h-10 text-blue-500 ${spin ? "animate-spin" : ""}`}
            />
          </div>
        </div>

        <p className="text-sm font-medium text-blue-600">
          {label}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {hint || 'Initializing E2B sandbox...'}
        </p>
      </div>
    );
  }

  // ─ 2. Error state ────────────────────────────────────────────────────

  if (phase === 'error') {
    return (
      <div className="h-full flex flex-col items-center justify-center space-y-4 p-8">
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
        <button
          onClick={() => {
            setPhase('checking');
            setError(null);
            setDetails(null);
            setHint(null);
            setIsCreatingInProgress(false); // Reset the flag before retrying
            createSandbox();
          }}
          className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors rounded"
        >
          Retry
        </button>
      </div>
    );
  }

  // ─ 3. Ready — show the running E2B sandbox ───────────────────────────

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center gap-3">
          <Server className="w-4 h-4 text-blue-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {phaseInfo[phase].label}
          </span>
          <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 px-2 py-0.5 rounded-full">
            E2B Sandbox
          </span>

          {/* Timer */}
          {phase === 'ready' && expiresIn > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
              <Clock className="w-3.5 h-3.5" />
              <span className="font-mono">{formatTime(expiresIn)}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIframeKey((k) => k + 1)}
            className="p-1.5 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openInNewTab}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded transition-colors text-sm"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open in New Tab
          </button>
        </div>
      </div>

      {/* Sandbox iframe */}
      <div className="flex-1 relative">
        {iframeBlocked ? (
          // Show error message when iframe is blocked by security headers
          <div className="h-full flex flex-col items-center justify-center space-y-6 p-8">
            <div className="w-20 h-20 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-amber-500" />
            </div>
            <div className="text-center max-w-md">
              <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                Sandbox Preview Not Available
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                The E2B sandbox cannot be embedded in this page due to security restrictions.
              </p>
              <div className="flex items-center gap-3 justify-center">
                <button
                  onClick={openInNewTab}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open in New Tab
                </button>
                <button
                  onClick={retryInIframe}
                  className="flex items-center gap-2 px-6 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              </div>
            </div>
          </div>
        ) : sandboxUrl ? (
          <iframe
            key={iframeKey}
            src={directPreviewUrl || sandboxUrl}
            className="w-full h-full border-0"
            title="E2B Mockup Sandbox"
            onLoad={() => {
              console.log('[MockupView] E2B sandbox iframe loaded successfully via proxy');
              // Clear any existing timeout since the iframe loaded
              if (iframeLoadTimeoutRef.current) {
                clearTimeout(iframeLoadTimeoutRef.current);
                iframeLoadTimeoutRef.current = null;
              }
              setIframeBlocked(false); // Successfully loaded via proxy
            }}
            onError={() => {
              console.error('[MockupView] E2B sandbox iframe failed to load');
              setError('Failed to load E2B sandbox in iframe')
              setDetails('The E2B sandbox could not be reached. Click "Open in New Tab" to view the mockup directly.')
              setHint('The sandbox may still be starting up. Try refreshing in a few seconds.')
              setPhase('error');
            }}
            ref={(iframe) => {
              if (iframe && directPreviewUrl) {
                // Set a timeout to detect if iframe is blocked or fails to load
                // If the iframe doesn't load within 15 seconds, show fallback UI
                iframeLoadTimeoutRef.current = setTimeout(() => {
                  console.warn('[MockupView] Sandbox iframe timeout - falling back to blocked state');
                  setIframeBlocked(true);
                }, 15000);
              }
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Preparing E2B sandbox…
          </div>
        )}
      </div>
    </div>
  );
}
