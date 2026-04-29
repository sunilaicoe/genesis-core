"use client";

import { useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useAuth } from "../AuthProvider";
import { Cpu, CheckCircle, XCircle, ArrowRight, Shield } from "lucide-react";

function VerifyContent() {
  const searchParams = useSearchParams();
  const { refreshSession } = useAuth();
  const token = searchParams.get("token");

  // Start in "ready" state — wait for user click instead of auto-verifying.
  // This prevents corporate email scanners (Microsoft Safe Links, Mimecast,
  // Proofpoint, etc.) from consuming the single-use token before the user
  // even sees the email.
  const [status, setStatus] = useState<
    "ready" | "loading" | "success" | "error"
  >(token ? "ready" : "error");
  const [message, setMessage] = useState(
    token ? "" : "No token provided. Please request a new magic link."
  );

  const verifyToken = useCallback(async () => {
    if (!token) {
      setStatus("error");
      setMessage("No token provided. Please request a new magic link.");
      return;
    }

    setStatus("loading");

    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus("error");
        setMessage(data.error || "Failed to verify magic link");
        return;
      }

      // Refresh the session to update the AuthProvider
      await refreshSession();

      setStatus("success");

      // Use window.location.href for a full page reload so the browser fetches
      // fresh Next.js chunks rather than trying to lazy-load stale cached chunks
      // which causes ChunkLoadError 404 after deployments.
      setTimeout(() => {
        window.location.href = "/home";
      }, 2000);
    } catch (err) {
      setStatus("error");
      setMessage(
        err instanceof Error ? err.message : "Failed to verify magic link"
      );
    }
  }, [token, refreshSession]);

  return (
    <div
      className="min-h-screen bg-white text-gray-900 selection:bg-gray-200 flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", system-ui, sans-serif',
      }}
    >
      {/* Background Glow - Subtle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gray-50 rounded-full blur-[150px] pointer-events-none" />

      {/* AICOE Logo */}
      <div className="absolute top-8 left-8">
        <Image
          src="/logo.png"
          alt="AICOE Logo"
          width={48}
          height={48}
          className="w-12 h-12 opacity-80"
        />
      </div>

      <div className="max-w-xl w-full space-y-12 relative z-10 text-center">
        {/* Logo Section */}
        <div className="space-y-4 opacity-0 animate-[fadeIn_0.8s_ease-out_forwards]">
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-gray-300 bg-gray-100 text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-700 mb-4">
            <Cpu className="w-3 h-3" />
            AI Center of Excellence
          </div>
          <h1 className="text-6xl font-light tracking-tight text-black">
            GENESIS
            <span className="text-red-600 animate-pulse">.</span>
          </h1>
        </div>

        {/* Status Content */}
        <div className="opacity-0 animate-[fadeIn_0.8s_ease-out_0.3s_forwards]">
          {/* ── READY: waiting for user to click ── */}
          {status === "ready" && (
            <div className="space-y-8">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-black" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
                    Confirm Login
                  </p>
                  <p className="text-[11px] text-gray-500 max-w-xs">
                    Click the button below to verify your identity and access
                    your workspace.
                  </p>
                </div>
              </div>
              <button
                onClick={verifyToken}
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-black text-white hover:bg-gray-800 transition-all font-medium text-sm group"
              >
                Verify &amp; Log In
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}

          {/* ── LOADING: verification in progress ── */}
          {status === "loading" && (
            <div className="space-y-8">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center relative">
                  <div className="absolute inset-0 border border-black animate-ping opacity-20" />
                  <Cpu className="w-8 h-8 text-black animate-pulse" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
                    Verifying
                  </p>
                  <p className="text-[10px] text-gray-500 font-mono">
                    Authenticating your session...
                  </p>
                </div>
              </div>
              <div className="w-full h-px bg-gray-200 overflow-hidden max-w-[200px] mx-auto">
                <div
                  className="h-full bg-black animate-[slideRight_1.5s_ease-in-out_infinite]"
                  style={{ width: "30%" }}
                />
              </div>
            </div>
          )}

          {/* ── SUCCESS ── */}
          {status === "success" && (
            <div className="space-y-8">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center relative">
                  <div className="absolute inset-0 border border-green-500 animate-ping opacity-20" />
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
                    Authenticated
                  </p>
                  <p className="text-[10px] text-gray-500 font-mono">
                    Redirecting to your workspace...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ── ERROR ── */}
          {status === "error" && (
            <div className="space-y-8">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center">
                  <XCircle className="w-8 h-8 text-red-600" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
                    Verification Failed
                  </p>
                  <p className="text-[11px] text-gray-500 max-w-sm">
                    {message}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  window.location.href = "/login";
                }}
                className="inline-flex items-center gap-2 px-6 py-3 bg-black text-white hover:bg-gray-800 transition-all font-medium text-sm group"
              >
                Request New Link
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-40 text-[10px] font-semibold tracking-[0.5em] uppercase text-gray-500">
        AI CENTER OF EXCELLENCE &copy; 2026
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Cpu className="w-8 h-8 text-black animate-pulse" />
        </div>
      }
    >
      <VerifyContent />
    </Suspense>
  );
}
