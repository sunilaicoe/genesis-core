"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Rocket, Shield, Cpu, ArrowRight, Globe, LogOut, Menu, CheckCircle } from "lucide-react";
import WorkflowHistory from "../components/WorkflowHistory";
import AdminPanel from "../components/AdminPanel";
import { useAuth } from "../auth/AuthProvider";

type LanguageOption = {
  code: string;
  label: string;
  voice: string;
  voiceDisplayName: string;
  flag: string;
  languageHint: string;
};

const languages: LanguageOption[] = [
  {
    code: "en-US",
    label: "English (US)",
    voice: "f0ed7e07-0e85-4853-a8f5-e09c627cf944",
    voiceDisplayName: "Liberty",
    flag: "🇺🇸",
    languageHint: "en-US",
  },
  {
    code: "en-GB",
    label: "English (UK)",
    voice: "3a645332-ab59-485a-83ed-2fc0c79815f1",
    voiceDisplayName: "Windsor",
    flag: "🇬🇧",
    languageHint: "en-GB",
  },
  {
    code: "en-IN",
    label: "English (India)",
    voice: "Monika-English-Indian",
    voiceDisplayName: "Priya",
    flag: "🇮🇳",
    languageHint: "en-IN",
  },
];

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isInitializing, setIsInitializing] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [showWorkflowHistory, setShowWorkflowHistory] = useState(false);
  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageOption | null>(null);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isSendingLink, setIsSendingLink] = useState(false);
  const router = useRouter();
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const { user, isAuthenticated, isLoading, isAdmin, logout } = useAuth();

  // Auto-populate email from authenticated session
  useEffect(() => {
    if (isAuthenticated && user?.email) {
      setEmail(user.email);
    }
  }, [isAuthenticated, user]);

  // If authenticated, skip email entry and go to language selector
  useEffect(() => {
    if (isAuthenticated && user?.email && !showLanguageSelector && !showWorkflowHistory) {
      // User is logged in, show language selector directly
      setShowLanguageSelector(true);
    }
  }, [isAuthenticated, user, showLanguageSelector, showWorkflowHistory]);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    // If not authenticated, send magic link email instead of skipping auth
    if (!isAuthenticated) {
      setAuthError("");
      setIsSendingLink(true);

      try {
        const response = await fetch("/api/auth/send-magic-link", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, name: name.trim() || undefined }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to send magic link");
        }

        setMagicLinkSent(true);
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : "Failed to send magic link"
        );
      } finally {
        setIsSendingLink(false);
      }
      return;
    }

    // User is authenticated — show language selector
    setShowLanguageSelector(true);
  };

  const handleLanguageSelect = (language: LanguageOption) => {
    setSelectedLanguage(language);
    setShowLanguageSelector(false);

    // Check if we should show history or go straight to new
    // For now, always show history option after language select
    setShowWorkflowHistory(true);
  };

  const startNewSession = () => {
    if (!selectedLanguage) return;
    setShowWorkflowHistory(false);
    setIsInitializing(true);

    // Navigate to create new session
    router.push(
      `/?email=${encodeURIComponent(email)}&language=${selectedLanguage.code}&voice=${encodeURIComponent(selectedLanguage.voice)}&languageHint=${selectedLanguage.languageHint}&action=new`,
    );
  };

  const resumeSession = (workflowId: string) => {
    if (!selectedLanguage) return;

    setShowWorkflowHistory(false);
    setIsInitializing(true);

    // Navigate to resume specific session
    router.push(
      `/?email=${encodeURIComponent(email)}&language=${selectedLanguage.code}&voice=${encodeURIComponent(selectedLanguage.voice)}&languageHint=${selectedLanguage.languageHint}&workflowId=${workflowId}`,
    );
  };

  const handleLogout = async () => {
    await logout();
    setEmail("");
    setName("");
    setShowLanguageSelector(false);
    setShowWorkflowHistory(false);
    setSelectedLanguage(null);
    setMagicLinkSent(false);
    setAuthError("");
  };

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div
        className="min-h-screen bg-white text-gray-900 flex flex-col items-center justify-center p-6"
        style={{
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", system-ui, sans-serif',
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center relative">
            <div className="absolute inset-0 border border-black animate-ping opacity-20" />
            <Cpu className="w-8 h-8 text-black animate-pulse" />
          </div>
          <div className="space-y-2 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
              Loading
            </p>
            <p className="text-[10px] text-gray-500 font-mono">
              Checking session...
            </p>
          </div>
        </div>
      </div>
    );
  }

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

      {/* Admin Slide Panel */}
      {isAdmin && (
        <AdminPanel
          isOpen={showAdminPanel}
          onClose={() => setShowAdminPanel(false)}
        />
      )}

      {/* AICOE Logo & Admin Toggle */}
      <div className="absolute top-8 left-8 flex items-center gap-3">
        {isAdmin && (
          <button
            onClick={() => setShowAdminPanel(true)}
            className="p-2.5 bg-black text-white hover:bg-gray-800 transition-all rounded-lg shadow-sm"
            title="Admin Panel"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <Image
          src="/logo.png"
          alt="AICOE Logo"
          width={48}
          height={48}
          className="w-12 h-12 opacity-80"
        />
      </div>

      {/* User Info & Logout - Show when authenticated */}
      {isAuthenticated && user && (
        <div className="absolute top-8 right-8 flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-medium text-gray-700">{user.name || 'User'}</p>
            <p className="text-[10px] text-gray-500">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-600 hover:text-black hover:bg-gray-100 border border-gray-200 rounded transition-all"
          >
            <LogOut className="w-3 h-3" />
            Sign Out
          </button>
        </div>
      )}

      <div className="max-w-xl w-full space-y-12 relative z-10 text-center">
        {/* Logo Section */}
        <div className="space-y-4 opacity-0 animate-[fadeIn_0.8s_ease-out_forwards]">
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-gray-300 bg-gray-100 text-[10px] uppercase tracking-[0.2em] font-semibold text-gray-700 mb-4">
            <Cpu className="w-3 h-3" />
            AI Center of Excellence
          </div>
          <h1 className="text-6xl font-light tracking-tight text-black">
            GENESIS
            <span className="text-red-600 animate-pulse">
              .
            </span>
          </h1>
          <p className="text-gray-600 text-lg font-light leading-relaxed max-w-md mx-auto">
            Initialize the 20-agent strategic swarm to transform your vision
            into professional SDLC documentation.
          </p>
        </div>

        {/* Email Entry */}
        {!isInitializing && !showLanguageSelector && !showWorkflowHistory ? (
          !magicLinkSent ? (
          <form
            onSubmit={handleStart}
            className="space-y-6 opacity-0 animate-[fadeIn_0.8s_ease-out_0.3s_forwards]"
          >
            <div className="space-y-3">
              {/* Name field */}
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-gray-300 px-6 py-4 text-base text-gray-900 focus:outline-none focus:border-black transition-colors placeholder:text-gray-400 hover:border-gray-400"
                disabled={isSendingLink}
              />
              {/* Email field + submit */}
              <div className="relative group">
                <input
                  type="email"
                  required
                  placeholder="Your professional email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-300 px-6 py-4 text-base text-gray-900 focus:outline-none focus:border-black transition-colors placeholder:text-gray-400 hover:border-gray-400"
                  disabled={isSendingLink}
                />
                <button
                  type="submit"
                  disabled={isSendingLink}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-black text-white hover:bg-gray-800 transition-all hover:-translate-y-[calc(50%+2px)] font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSendingLink ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div className="bg-red-50 border border-red-200 px-4 py-3 text-red-700 text-sm">
                {authError}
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
                  setMagicLinkSent(false);
                  setEmail("");
                }}
                className="text-[11px] text-gray-600 hover:text-black font-medium transition underline underline-offset-4"
              >
                Send to a different email
              </button>
            </div>
          </div>
          )
        ) : showLanguageSelector ? (
          <div className="space-y-6 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
            {/* Welcome back message for authenticated users */}
            {isAuthenticated && user && (
              <div className="mb-6 p-4 bg-gray-50 border border-gray-200">
                <p className="text-sm text-gray-600">
                  Welcome back, <span className="font-semibold text-black">{user.name || user.email}</span>
                </p>
              </div>
            )}
            <div className="flex items-center justify-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-gray-600" />
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-700">
                Select Your Language
              </p>
            </div>
            <div className="grid gap-4">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageSelect(lang)}
                  className="group relative flex items-center gap-4 w-full bg-white border border-gray-300 px-6 py-5 hover:border-black transition-all hover:shadow-lg"
                >
                  <span className="text-4xl">{lang.flag}</span>
                  <div className="flex-1 text-left">
                    <p className="text-base font-medium text-gray-900">
                      {lang.label}
                    </p>
                    <p className="text-xs text-gray-500">
                      Voice: {lang.voiceDisplayName}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-black transition-colors group-hover:translate-x-1 transition-transform" />
                </button>
              ))}
            </div>
          </div>
        ) : showWorkflowHistory ? (
          <WorkflowHistory
            email={email}
            onSelectNew={startNewSession}
            onSelectExisting={resumeSession}
          />
        ) : isInitializing ? (
          <div className="space-y-8 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center relative">
                <div className="absolute inset-0 border border-black animate-ping opacity-20" />
                <Cpu className="w-8 h-8 text-black animate-pulse" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-black">
                  Initializing Swarm
                </p>
                <p className="text-[10px] text-gray-500 font-mono">
                  Connecting to 20 specialized agents...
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
        ) : null}
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-40 text-[10px] font-semibold tracking-[0.5em] uppercase text-gray-500">
        AI CENTER OF EXCELLENCE &copy; 2026
      </div>
    </div>
  );
}
