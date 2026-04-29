"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Cpu, Shield, Rocket, ArrowRight, Mail, CheckCircle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/send-magic-link", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send magic link");
      }

      // Handle pending access request
      if (data.pending) {
        setPending(true);
        return;
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to send magic link"
      );
    } finally {
      setIsLoading(false);
    }
  };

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
          <p className="text-gray-600 text-lg font-light leading-relaxed max-w-md mx-auto">
            Sign in with your email to access the 20-agent strategic swarm.
          </p>
        </div>

        {pending ? (
          <div className="space-y-8 opacity-0 animate-[fadeIn_0.8s_ease-out_forwards]">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 border border-blue-300 bg-blue-50 flex items-center justify-center relative">
                <div className="absolute inset-0 border border-blue-400 animate-ping opacity-20" />
                <Mail className="w-8 h-8 text-blue-600" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
                  Access Under Review
                </p>
                <p className="text-[11px] text-gray-500 max-w-sm">
                  Your access request is being reviewed. You will be notified shortly at{" "}
                  <span className="font-semibold text-black">{email}</span>.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] text-gray-400">
                No action needed — our team will review your request and grant access.
              </p>
              <button
                onClick={() => {
                  setPending(false);
                  setEmail("");
                }}
                className="text-[11px] text-gray-600 hover:text-black font-medium transition underline underline-offset-4"
              >
                Try a different email
              </button>
            </div>
          </div>
        ) : !success ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 opacity-0 animate-[fadeIn_0.8s_ease-out_0.3s_forwards]"
          >
            <div className="relative group">
              <input
                type="email"
                required
                placeholder="Enter your professional email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-gray-300 px-6 py-4 text-base text-gray-900 focus:outline-none focus:border-black transition-colors placeholder:text-gray-400 hover:border-gray-400"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-black text-white hover:bg-gray-800 transition-all hover:-translate-y-[calc(50%+2px)] font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </div>

            {error && (
              <div className={`border px-4 py-3 text-sm ${
                error.includes("not authorized")
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}>
                {error}
              </div>
            )}

            <div className="flex items-center justify-center gap-8 text-[10px] uppercase tracking-widest text-gray-500 font-semibold">
              <div className="flex items-center gap-2">
                <Shield className="w-3 h-3" /> Secure Session
              </div>
              <div className="flex items-center gap-2">
                <Rocket className="w-3 h-3" /> Magic Link Auth
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-8 opacity-0 animate-[fadeIn_0.8s_ease-out_forwards]">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center relative">
                <div className="absolute inset-0 border border-green-500 animate-ping opacity-20" />
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
                  Check Your Email
                </p>
                <p className="text-[11px] text-gray-500 max-w-sm">
                  We sent a magic link to{" "}
                  <span className="font-semibold text-black">{email}</span>
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] text-gray-400">
                Click the link in the email to sign in. The link will expire in 15 minutes.
              </p>
              <button
                onClick={() => {
                  setSuccess(false);
                  setEmail("");
                }}
                className="text-[11px] text-gray-600 hover:text-black font-medium transition underline underline-offset-4"
              >
                Send to a different email
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-40 text-[10px] font-semibold tracking-[0.5em] uppercase text-gray-500">
        AI CENTER OF EXCELLENCE &copy; 2026
      </div>
    </div>
  );
}
