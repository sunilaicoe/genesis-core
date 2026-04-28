/**
 * CodeSandbox Mockup View Component
 *
 * Uses CodeSandbox SDK to create and display a sandbox
 * from the generated mockup files.
 *
 * Flow:
 * 1. Check if sandbox exists (reuse if active)
 * 2. If not exists, create new sandbox
 * 3. The API automatically checks if mockups exist in docs/
 * 4. If mockups don't exist, API generates them first
 * 5. Then creates and starts the CodeSandbox
 *
 * Documentation: https://codesandbox.io/docs/sdk
 */

"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  Loader2,
  Code2,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Server,
} from "lucide-react";

type SandboxPhase =
  | 'checking'       // checking if sandbox exists
  | 'creating'       // creating sandbox (may generate mockups first)
  | 'starting'       // sandbox created, waiting for server to be ready
  | 'ready'          // sandbox ready to display
  | 'error';         // something went wrong

interface MockupViewCodeSandboxProps {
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

export default function MockupViewCodeSandbox({
  workflowId,
  projectName = "Genesis",
  version = "v1.0",
}: MockupViewCodeSandboxProps) {
  const [phase, setPhase] = useState<SandboxPhase>('checking');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sandboxId, setSandboxId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoadFailed, setIframeLoadFailed] = useState(false);
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const [iframeRetryCount, setIframeRetryCount] = useState(0);
  const [forceCreate, setForceCreate] = useState(false);

  // Track if we've already attempted to create a sandbox for this workflowId
  const hasAttemptedRef = useRef(false);
  const iframeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Create CodeSandbox sandbox from the mockup files
   * The API automatically:
   * 1. Checks if mockups exist in docs/{workflowId}/mockups/
   * 2. If not, generates them from workflow artifacts
   * 3. Creates/reuses CodeSandbox sandbox
   * 4. Uploads files and starts dev server
   */
  const createSandbox = useCallback(async () => {
    if (!workflowId) return;

    if (hasAttemptedRef.current) {
      console.log('[CodeSandbox View] Already attempted, not retrying automatically');
      return;
    }

    hasAttemptedRef.current = true;
    setPhase('creating');
    setError(null);
    setDetails(null);
    setHint(null);

    try {
      console.log('[CodeSandbox View] Creating CodeSandbox sandbox for workflow:', workflowId);
      setHint('Initializing sandbox... This may take 30-60 seconds.');

      // The API handles everything:
      // - Check if mockups exist in docs folder
      // - Generate if needed
      // - Create/reuse sandbox
      // - Upload files and start server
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

      console.log('[CodeSandbox View] Sandbox ready:', newSandboxId);
      console.log('[CodeSandbox View] Preview URL:', newPreviewUrl);

      setPreviewUrl(newPreviewUrl);
      setSandboxId(newSandboxId || null);
      setPhase('starting'); // Server may still be starting up
      setHint('Preview server is starting... This may take 10-20 seconds.');
      setIframeLoadFailed(false);

      // Store original URL for "Open in New Tab" button
      (window as any).originalSandboxUrl = newPreviewUrl;

      // Set a timeout to detect if iframe takes too long to load
      if (iframeTimeoutRef.current) {
        clearTimeout(iframeTimeoutRef.current);
      }
      iframeTimeoutRef.current = setTimeout(() => {
        console.log('[CodeSandbox View] Sandbox load timeout - showing error state');
        setIframeLoadFailed(true);
        setHint('The preview server is taking longer than expected to start. You can try opening in a new tab.');
      }, 45000); // 45 seconds timeout for sandbox to load

    } catch (e) {
      console.error('[CodeSandbox View] Error:', e);
      setError('Failed to create CodeSandbox sandbox');
      setDetails(e instanceof Error ? e.message : String(e));
      setHint('Check your internet connection and try again');
      setPhase('error');
    }
  }, [workflowId]);

  /**
   * Check existing sandbox status
   */
  const checkSandboxStatus = useCallback(async () => {
    if (!workflowId) return false;

    try {
      const response = await fetch(`/api/codesandbox-sandbox/${workflowId}`);

      // 404 means no sandbox exists yet - this is expected
      if (response.status === 404) {
        console.log('[CodeSandbox View] No existing CodeSandbox found');
        return false;
      }

      const data: SandboxStatusResponse = await response.json();

      if (data.success && data.data?.status === 'active' && data.data?.previewUrl) {
        const existingPreviewUrl = data.data.previewUrl;
        setPreviewUrl(existingPreviewUrl);
        setSandboxId(data.data.sandboxId || null);
        setPhase('starting'); // Start with 'starting' phase to verify server is ready
        setHint('Loading existing sandbox...');
        setIframeLoadFailed(false);
        // Store original URL for "Open in New Tab" button
        (window as any).originalSandboxUrl = existingPreviewUrl;

        // Set a timeout to detect if existing sandbox takes too long to load
        if (iframeTimeoutRef.current) {
          clearTimeout(iframeTimeoutRef.current);
        }
        iframeTimeoutRef.current = setTimeout(() => {
          console.log('[CodeSandbox View] Existing sandbox load timeout - showing error state');
          setIframeLoadFailed(true);
          setHint('The existing sandbox is taking longer than expected to load. It may have expired.');
        }, 30000); // 30 seconds timeout for existing sandbox to load

        console.log('[CodeSandbox View] Using existing CodeSandbox:', data.data.sandboxId);
        return true;
      }
      return false;
    } catch (e) {
      console.warn('[CodeSandbox View] Failed to check sandbox status:', e);
      return false;
    }
  }, [workflowId]);

  // Lifecycle - runs once on mount
  useEffect(() => {
    if (!workflowId) {
      setError("No workflow ID provided");
      setPhase('error');
      return;
    }

    // Don't run if we've already attempted or if we're in a terminal state
    if (hasAttemptedRef.current || phase === 'ready' || phase === 'error') {
      return;
    }

    let isCancelled = false;

    const initSandbox = async () => {
      // Check again after async operations
      if (isCancelled || hasAttemptedRef.current) {
        return;
      }

      // If force create is set, skip checking and create new sandbox
      if (forceCreate) {
        console.log('[CodeSandbox View] Force create enabled, creating new sandbox');
        setForceCreate(false);
        await createSandbox();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Intentionally only runs on workflowId/forceCreate; checkSandboxStatus/createSandbox use refs to prevent duplicates
  }, [workflowId, forceCreate]);

  // Helpers
  const openInNewTab = () => {
    // Open the original CodeSandbox URL in a new tab
    const originalUrl = (window as any).originalSandboxUrl || previewUrl;
    if (originalUrl) {
      window.open(originalUrl, "_blank", "noopener,noreferrer");
    }
  };

  // Get the proxy URL for iframe embedding
  const getProxyUrl = (url: string | null | undefined) => {
    if (!url) return undefined;
    return `/api/sandbox-proxy?url=${encodeURIComponent(url)}`;
  };

  const retry = () => {
    hasAttemptedRef.current = false;
    setIframeLoadFailed(false);
    setIframeRetryCount(0);
    setForceCreate(false);
    setIframeKey((k) => k + 1);
    createSandbox();
  };

  const forceRecreate = () => {
    hasAttemptedRef.current = false;
    setIframeLoadFailed(false);
    setIframeRetryCount(0);
    setForceCreate(true);
    setIframeKey((k) => k + 1);
    setError(null);
    setDetails(null);
    setHint(null);
    setPhase('checking');
  };

  // Phase info
  const phaseInfo: Record<SandboxPhase, { Icon: any; label: string; spin: boolean }> = {
    checking:       { Icon: Loader2,  label: 'Checking CodeSandbox status…',  spin: true },
    creating:       { Icon: Server,   label: 'Creating CodeSandbox…',  spin: true },
    starting:       { Icon: Loader2,  label: 'Starting preview server…',  spin: true },
    ready:          { Icon: Code2,    label: 'CodeSandbox — Live',    spin: false },
    error:          { Icon: AlertCircle, label: 'Error',                     spin: false },
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (iframeTimeoutRef.current) {
        clearTimeout(iframeTimeoutRef.current);
      }
    };
  }, []);

  // Loading states
  if (phase === 'checking' || phase === 'creating' || phase === 'starting') {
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
          {hint || 'Initializing sandbox...'}
        </p>
      </div>
    );
  }

  // Error state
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

  // Ready state - show the iframe
  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center gap-3">
          <Code2 className="w-4 h-4 text-blue-500" />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {phaseInfo[phase].label}
          </span>
          <span className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-0.5 rounded-full">
            CodeSandbox
          </span>
          {iframeRetryCount > 0 && (
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Retrying... ({iframeRetryCount}/3)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIframeRetryCount(0);
              setIframeKey((k) => k + 1);
            }}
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
        {iframeLoadFailed && previewUrl ? (
          // Show connection error message with debug info
          <div className="h-full flex flex-col items-center justify-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">
              Preview Server Not Responding
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 text-center max-w-md mb-6">
              The preview server is still starting up or may have encountered an error. You can open it directly in a new tab.
            </p>
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => {
                  setIframeLoadFailed(false);
                  setIframeKey((k) => k + 1);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
              <button
                onClick={() => {
                  setForceCreate(true);
                  setIframeLoadFailed(false);
                  hasAttemptedRef.current = false;
                  setIframeRetryCount(0);
                  setIframeKey((k) => k + 1);
                  setError(null);
                  setDetails(null);
                  setHint(null);
                  setPhase('checking');
                }}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <Server className="w-4 h-4" />
                Force Recreate
              </button>
              <button
                onClick={openInNewTab}
                className="flex items-center gap-2 px-6 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Open in New Tab
              </button>
            </div>
            <button
              onClick={() => setShowDebugInfo(!showDebugInfo)}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              {showDebugInfo ? 'Hide' : 'Show'} Debug Info
            </button>
            {showDebugInfo && (
              <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-mono max-w-md">
                <p><strong>Sandbox ID:</strong> {sandboxId || 'N/A'}</p>
                <p className="break-all"><strong>Direct URL:</strong> {(window as any).originalSandboxUrl || previewUrl}</p>
                <p className="break-all"><strong>Proxy URL:</strong> {getProxyUrl(previewUrl)}</p>
              </div>
            )}
          </div>
        ) : previewUrl ? (
          <iframe
            key={iframeKey}
            src={getProxyUrl(previewUrl)}
            className="w-full h-full border-0"
            title="CodeSandbox Mockup Preview"
            allow="accelerometer; ambient-light-sensor; camera; encrypted-media; geolocation; gyroscope; hid; microphone; midi; payment; usb; vr; xr-spatial-tracking"
            sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
            onLoad={() => {
              console.log('[CodeSandbox View] Sandbox iframe loaded successfully via proxy');
              setPhase('ready');
              setHint(null);
              setIframeLoadFailed(false);
              setIframeRetryCount(0); // Reset retry count on success
              if (iframeTimeoutRef.current) {
                clearTimeout(iframeTimeoutRef.current);
                iframeTimeoutRef.current = null;
              }
            }}
            onError={() => {
              console.error('[CodeSandbox View] Sandbox iframe failed to load via proxy, attempt:', iframeRetryCount + 1);
              // Auto-retry up to 3 times with delay
              if (iframeRetryCount < 3) {
                console.log('[CodeSandbox View] Auto-retrying in 3 seconds...');
                setTimeout(() => {
                  setIframeRetryCount(prev => prev + 1);
                  setIframeKey((k) => k + 1);
                }, 3000);
              } else {
                console.error('[CodeSandbox View] Max retries reached, showing error');
                setIframeLoadFailed(true);
                setIframeRetryCount(0);
              }
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Preparing sandbox…
          </div>
        )}
      </div>
    </div>
  );
}
