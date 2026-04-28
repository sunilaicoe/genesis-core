"use client";

/**
 * app/onboarding/page.tsx  →  /onboarding
 *
 * OB-005 to OB-010: 5-screen mandatory onboarding.
 * AICOE design language — sharp edges, black/white palette, GENESIS. branding.
 */

import Image from "next/image";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, type Transition } from "framer-motion";
import {
  Cpu,
  Mic,
  FileText,
  ArrowRight,
  Layers,
  Target,
  Clock,
  MessageSquare,
  Lightbulb,
  Check,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAuth } from "@/app/auth/AuthProvider";
import { cn } from "@/lib/utils";

// ─── Motion ───────────────────────────────────────────────────────────────────

const slideVariants = {
  enter:  { x: 56, opacity: 0 },
  center: { x: 0,  opacity: 1 },
  exit:   { x: -56, opacity: 0 },
};

const transition: Transition = {
  type: "tween",
  ease: [0.25, 0.1, 0.25, 1],
  duration: 0.3,
};

// ─── Label badge ─────────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-1.5 border border-gray-300 bg-gray-100 text-xs uppercase tracking-[0.2em] font-semibold text-gray-600 mb-8">
      {children}
    </div>
  );
}

// ─── Screen 1: Welcome ────────────────────────────────────────────────────────

function WelcomeScreen({ name }: { name: string }) {
  return (
    <div className="flex flex-col items-center text-center max-w-2xl mx-auto px-8 opacity-0 animate-[fadeIn_0.6s_ease-out_0.1s_forwards]">
      <Label>
        <Cpu className="w-3.5 h-3.5" />
        AI Centre of Excellence
      </Label>

      {/* GENESIS. wordmark */}
      <h1 className="text-8xl font-light tracking-tight text-black mb-5">
        GENESIS
        <span className="text-red-600 animate-pulse">.</span>
      </h1>

      {/* Personalised welcome */}
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gray-400 mb-10">
        {name ? `Welcome aboard, ${name}` : "Welcome aboard"}
      </p>

      {/* Separator */}
      <div className="w-px h-12 bg-gray-200 mb-10" />

      <p className="text-gray-600 text-xl font-light leading-relaxed max-w-lg">
        You&apos;re about to turn a 5-minute conversation into a complete product
        document suite — crafted by 20 specialised AI agents.
      </p>

      <p className="text-sm text-gray-400 mt-6 font-mono tracking-wide">
        Let&apos;s take a quick tour first.
      </p>
    </div>
  );
}

// ─── Screen 2: The Big Idea ───────────────────────────────────────────────────

function BigIdeaScreen() {
  const steps = [
    {
      num: "01",
      icon: Mic,
      title: "You Talk",
      body: "Describe your product in plain language. No jargon, no templates.",
    },
    {
      num: "02",
      icon: Cpu,
      title: "AI Listens",
      body: "20 specialised agents process your vision in parallel — in minutes.",
    },
    {
      num: "03",
      icon: FileText,
      title: "Docs Ready",
      body: "A full SDLC pack — PRD, BRD, Architecture, mockups and more.",
    },
  ];

  return (
    <div className="flex flex-col items-center text-center max-w-3xl mx-auto px-8 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
      <Label>The Big Idea</Label>

      <h2 className="text-5xl font-light tracking-tight text-black mb-4">
        One conversation.<br />Twenty documents.
      </h2>
      <p className="text-gray-500 text-lg font-light mb-12 max-w-lg">
        Genesis captures your vision and translates it into everything your team needs to build.
      </p>

      {/* 3-step panels */}
      <div className="grid grid-cols-3 gap-0 w-full border border-gray-200">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <div
              key={s.num}
              className={cn(
                "flex flex-col items-start text-left p-8",
                i < steps.length - 1 && "border-r border-gray-200"
              )}
            >
              <div className="flex items-center gap-3 mb-5">
                <span className="font-mono text-xs font-semibold text-gray-400 tracking-widest">
                  {s.num}
                </span>
                <div className="w-10 h-10 border border-gray-200 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-gray-700" />
                </div>
              </div>
              <p className="text-lg font-semibold text-black mb-2">{s.title}</p>
              <p className="text-base text-gray-500 leading-relaxed font-light">{s.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Screen 3: Two Modes ─────────────────────────────────────────────────────

function TwoModesScreen() {
  return (
    <div className="flex flex-col items-center text-center max-w-3xl mx-auto px-8 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
      <Label>Two Ways to Work</Label>

      <h2 className="text-5xl font-light tracking-tight text-black mb-4">
        Genesis adapts<br />to where you are.
      </h2>
      <p className="text-lg text-gray-500 font-light mb-12 max-w-lg">
        Whether you&apos;re mid-conversation or reviewing results — the experience shifts with you.
      </p>

      {/* Two sharp panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 w-full">
        {/* Focus Mode — black */}
        <div className="flex flex-col items-start text-left p-9 bg-black text-white border border-black">
          <div className="flex items-center gap-2.5 mb-6">
            <Mic className="w-4 h-4 text-white/60" />
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-white/50">
              Focus Mode
            </span>
          </div>
          <h3 className="text-xl font-semibold text-white mb-3">During your session</h3>
          <p className="text-base text-white/60 font-light leading-relaxed">
            Distraction-free view — voice orb, live transcript, nothing else.
            Just you and the AI working through your idea.
          </p>
          <div className="mt-6 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-mono text-white/40 uppercase tracking-widest">
              Live
            </span>
          </div>
        </div>

        {/* Workspace Mode — white */}
        <div className="flex flex-col items-start text-left p-9 bg-white border border-gray-200 border-l-0">
          <div className="flex items-center gap-2.5 mb-6">
            <Layers className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-gray-400">
              Workspace Mode
            </span>
          </div>
          <h3 className="text-xl font-semibold text-black mb-3">After your session</h3>
          <p className="text-base text-gray-500 font-light leading-relaxed">
            Full project workspace opens automatically — all 20 documents,
            previews, and share links, ready to use.
          </p>
          <div className="mt-6 flex items-center gap-2">
            <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
              20 artifacts
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Screen 4: Tips ───────────────────────────────────────────────────────────

function TipsScreen() {
  const tips = [
    {
      num: "01",
      title: "Be specific",
      body: "Name the problem, the user, and the outcome you're aiming for.",
    },
    {
      num: "02",
      title: "5 minutes is enough",
      body: "Stream of consciousness works great. No need for a complete spec.",
    },
    {
      num: "03",
      title: "Speak naturally",
      body: "Talk like you're explaining to a colleague — no jargon required.",
    },
    {
      num: "04",
      title: "Include context",
      body: "Mention your industry, team size, or constraints when relevant.",
    },
  ];

  return (
    <div className="flex flex-col items-center text-center max-w-3xl mx-auto px-8 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
      <Label>Session Tips</Label>

      <h2 className="text-5xl font-light tracking-tight text-black mb-4">
        What makes a<br />great session.
      </h2>
      <p className="text-lg text-gray-500 font-light mb-12 max-w-lg">
        The more context you give, the better the output.
      </p>

      {/* 4-tip grid */}
      <div className="grid grid-cols-2 gap-0 w-full border border-gray-200">
        {tips.map((tip, i) => (
          <div
            key={tip.num}
            className={cn(
              "flex items-start gap-5 text-left p-7",
              i % 2 === 0 && "border-r border-gray-200",
              i < 2 && "border-b border-gray-200"
            )}
          >
            <span className="font-mono text-sm font-semibold text-gray-300 tracking-widest pt-0.5 flex-shrink-0">
              {tip.num}
            </span>
            <div>
              <p className="text-lg font-semibold text-black mb-1.5">{tip.title}</p>
              <p className="text-base text-gray-500 font-light leading-relaxed">{tip.body}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pro tip */}
      <div className="mt-4 flex items-start gap-4 px-5 py-4 border border-amber-200 bg-amber-50 w-full text-left">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 pt-0.5 flex-shrink-0">
          Pro tip
        </span>
        <p className="text-base text-amber-800 font-light leading-relaxed">
          You can also upload a PDF or paste existing notes — Genesis works from any starting point.
        </p>
      </div>
    </div>
  );
}

// ─── Screen 5: You're All Set ─────────────────────────────────────────────────

function AllSetScreen({
  onComplete,
  isCompleting,
}: {
  onComplete: () => void;
  isCompleting: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center max-w-2xl mx-auto px-8 opacity-0 animate-[fadeIn_0.6s_ease-out_0.05s_forwards]">
      {/* AICOE-style success indicator */}
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 20, delay: 0.1 }}
        className="relative w-20 h-20 border border-gray-300 bg-gray-100 flex items-center justify-center mb-10"
      >
        <div className="absolute inset-0 border border-black animate-ping opacity-[0.12]" />
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 22, delay: 0.3 }}
        >
          <Check className="w-9 h-9 text-black" strokeWidth={2} />
        </motion.div>
      </motion.div>

      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gray-400 mb-4">
        You&apos;re all set
      </p>
      <h2 className="text-6xl font-light tracking-tight text-black mb-5">
        Ready to build
        <span className="text-red-600">.</span>
      </h2>

      <p className="text-gray-600 text-xl font-light leading-relaxed max-w-lg mb-2">
        Your first Genesis session is waiting. When you&apos;re done, your full
        document suite will be ready in your workspace.
      </p>

      <div className="w-px h-10 bg-gray-200 my-8" />

      {/* CTA */}
      <button
        onClick={onComplete}
        disabled={isCompleting}
        className={cn(
          "inline-flex items-center gap-3 px-10 py-5",
          "bg-black text-white font-semibold text-base uppercase tracking-[0.15em]",
          "hover:bg-gray-800 transition-colors",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
      >
        {isCompleting ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Initialising
          </>
        ) : (
          <>
            Start My First Project
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </div>
  );
}

// ─── Progress ─────────────────────────────────────────────────────────────────

function Progress({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            width:           i === current ? 32 : 14,
            backgroundColor: i <= current  ? "#000000" : "#E5E5E5",
          }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="h-[3px]"
          style={{ width: i === current ? 32 : 14 }}
        />
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TOTAL_SCREENS = 5;

/** Text content for each screen to be spoken via TTS */
function getScreenText(step: number, firstName: string): string {
  switch (step) {
    case 0:
      return `Welcome aboard${firstName ? `, ${firstName}` : ""}. You're about to turn a 5-minute conversation into a complete product document suite — crafted by 20 specialised AI agents. Let's take a quick tour first.`;
    case 1:
      return `One conversation. Twenty documents. Genesis captures your vision and translates it into everything your team needs to build. Step 1: You Talk. Describe your product in plain language. No jargon, no templates. Step 2: AI Listens. 20 specialised agents process your vision in parallel — in minutes. Step 3: Docs Ready. A full SDLC pack — PRD, BRD, Architecture, mockups and more.`;
    case 2:
      return `Genesis adapts to where you are. Whether you're mid-conversation or reviewing results — the experience shifts with you. Focus Mode: During your session. Distraction-free view — voice orb, live transcript, nothing else. Just you and the AI working through your idea. Workspace Mode: After your session. Full project workspace opens automatically — all 20 documents, previews, and share links, ready to use.`;
    case 3:
      return `What makes a great session. The more context you give, the better the output. Tip 1: Be specific. Name the problem, the user, and the outcome you're aiming for. Tip 2: 5 minutes is enough. Stream of consciousness works great. No need for a complete spec. Tip 3: Speak naturally. Talk like you're explaining to a colleague — no jargon required. Tip 4: Include context. Mention your industry, team size, or constraints when relevant. Pro tip: You can also upload a PDF or paste existing notes — Genesis works from any starting point.`;
    case 4:
      return `You're all set. Ready to build. Your first Genesis session is waiting. When you're done, your full document suite will be ready in your workspace.`;
    default:
      return "";
  }
}

export default function OnboardingPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();
  const [step, setStep] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showAudioGate, setShowAudioGate] = useState(true);
  const speakingRef      = useRef(false);
  const mutedByUserRef   = useRef(false);
  const firstNameRef     = useRef("");
  const timerRef         = useRef<ReturnType<typeof setTimeout> | null>(null);
  const utterRef         = useRef<SpeechSynthesisUtterance | null>(null);
  const voicesReadyRef   = useRef(false);
  // Track whether the browser has received a user gesture (required for autoplay)
  const hasGestureRef    = useRef(false);
  // Text queued for playback once a user gesture arrives (screen 01 on Chrome)
  const pendingTextRef   = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, router]);

  const firstName = user
    ? user.name && !user.name.includes("@")
      ? user.name.split(" ")[0]
      : user.email.split("@")[0].split(/[._-]/)[0]
    : "";
  firstNameRef.current = firstName;

  // ─── Wait for voices to load (Chrome loads them async) ──────────────
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const check = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) voicesReadyRef.current = true;
    };
    check(); // try immediately (Safari loads sync)
    window.speechSynthesis.addEventListener("voiceschanged", check);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", check);
  }, []);

  // ─── Pick an English voice ─────────────────────────────────────────────
  const pickVoice = useCallback((): SpeechSynthesisVoice | undefined => {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return undefined;

    const preferred = [
      "Samantha", "Victoria", "Karen", "Moira", "Tessa", "Fiona",
      "Google UK English Female", "Google US English",
      "Microsoft Zira", "Microsoft Eva",
    ];
    for (const name of preferred) {
      const v = voices.find(
        (v) => v.name.toLowerCase().includes(name.toLowerCase()) && v.lang.startsWith("en")
      );
      if (v) return v;
    }
    return voices.find((v) => v.lang.startsWith("en")) ?? voices[0];
  }, []);

  // ─── Core speak: create utterance + speak inside ONE setTimeout ────────
  const doSpeak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      if (mutedByUserRef.current || !text) return;

      // clear any pending timer
      if (timerRef.current) clearTimeout(timerRef.current);
      window.speechSynthesis.cancel();

      // update icon immediately
      setIsSpeaking(true);
      speakingRef.current = true;

      timerRef.current = setTimeout(() => {
        // Build utterance INSIDE the timer so it isn't GC'd before speak()
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.92;
        utter.pitch = 1.05;
        const voice = pickVoice();
        if (voice) utter.voice = voice;

        // Keep a ref so it can't be garbage-collected
        utterRef.current = utter;

        utter.onend = () => {
          setIsSpeaking(false);
          speakingRef.current = false;
          utterRef.current = null;
        };
        utter.onerror = (e) => {
          if (e.error !== "interrupted" && e.error !== "canceled") {
            setIsSpeaking(false);
            speakingRef.current = false;
          }
          utterRef.current = null;
        };

        window.speechSynthesis.speak(utter);

        // Safety: reset icon if browser silently blocked speech
        setTimeout(() => {
          if (
            speakingRef.current &&
            !window.speechSynthesis.speaking &&
            !window.speechSynthesis.pending
          ) {
            setIsSpeaking(false);
            speakingRef.current = false;
          }
        }, 1500);
      }, 150); // 150 ms lets cancel() settle (Chrome-specific)
    },
    [pickVoice]
  );

  const stopSpeaking = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    speakingRef.current = false;
    utterRef.current = null;
  }, []);

  const toggleSpeaker = useCallback(() => {
    // Clicking the icon is a user gesture — unlock speech for this session
    hasGestureRef.current = true;

    if (isSpeaking || speakingRef.current) {
      // Audio is actively playing → mute and stop
      setIsMuted(true);
      mutedByUserRef.current = true;
      stopSpeaking();
    } else if (isMuted) {
      // Currently muted → unmute and play current screen
      setIsMuted(false);
      mutedByUserRef.current = false;
      const text = getScreenText(step, firstNameRef.current);
      if (text) doSpeak(text);
    } else {
      // Unmuted but not playing (e.g. screen 01 before any gesture, or
      // audio finished naturally) → play current screen's narration
      const text = getScreenText(step, firstNameRef.current);
      if (text) doSpeak(text);
    }
  }, [isSpeaking, isMuted, step, doSpeak, stopSpeaking]);

  // ─── Audio gate: dismiss overlay and start screen-01 audio ──────────────
  // This is the industry-standard approach for Chrome's autoplay policy.
  // The overlay captures one tap, which provides the user gesture required
  // by the browser, then speech begins immediately.
  const dismissAudioGate = useCallback(() => {
    hasGestureRef.current = true;
    setShowAudioGate(false);

    // Speak screen 01 text SYNCHRONOUSLY inside this click handler
    // to preserve the user-activation chain Chrome requires.
    if (typeof window !== "undefined" && window.speechSynthesis && !mutedByUserRef.current) {
      const text = getScreenText(0, firstNameRef.current);
      if (!text) return;

      pendingTextRef.current = null;
      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.92;
      utter.pitch = 1.05;
      const voice = pickVoice();
      if (voice) utter.voice = voice;

      utterRef.current = utter;
      setIsSpeaking(true);
      speakingRef.current = true;

      utter.onend = () => {
        setIsSpeaking(false);
        speakingRef.current = false;
        utterRef.current = null;
      };
      utter.onerror = (e) => {
        if (e.error !== "interrupted" && e.error !== "canceled") {
          setIsSpeaking(false);
          speakingRef.current = false;
        }
        utterRef.current = null;
      };

      window.speechSynthesis.speak(utter);
    }
  }, [pickVoice]);

  // ─── Fallback: detect gesture if user somehow bypasses the gate ──────
  useEffect(() => {
    if (hasGestureRef.current) return;
    const mark = () => { hasGestureRef.current = true; };
    const events = ["click", "keydown", "touchstart", "pointerdown"] as const;
    events.forEach((e) => document.addEventListener(e, mark, { once: true, capture: true, passive: true }));
    return () => events.forEach((e) => document.removeEventListener(e, mark, { capture: true }));
  }, []);

  // Track if we're advancing screens (to avoid canceling speech mid-playback)
  const isAdvancingRef = useRef(false);

  // ─── Auto-play on mount + screen change ────────────────────────────────
  // Tries to auto-play on every screen including screen 01. On Safari/Firefox
  // this works outright. On Chrome, screen 01 will be silently blocked — the
  // text is kept in pendingTextRef so the gesture handler can play it on the
  // very first user interaction.
  useEffect(() => {
    if (isLoading) return;

    // Cancel previous speech only if not advancing
    if (!isAdvancingRef.current) {
      if (timerRef.current) clearTimeout(timerRef.current);
      window.speechSynthesis?.cancel();
      setIsSpeaking(false);
      speakingRef.current = false;
      utterRef.current = null;
      pendingTextRef.current = null;
    }
    isAdvancingRef.current = false;

    if (mutedByUserRef.current) return;

    const text = getScreenText(step, firstNameRef.current);
    if (!text) return;

    // If toggleSpeaker or dismissAudioGate already started playback, skip
    if (speakingRef.current) return;

    // No gesture yet (gate still showing) — don't even attempt to speak.
    // dismissAudioGate() will handle it synchronously when the user taps.
    if (!hasGestureRef.current) return;

    const attemptSpeak = () => {
      if (mutedByUserRef.current || speakingRef.current) return;

      if (timerRef.current) clearTimeout(timerRef.current);
      window.speechSynthesis?.cancel();

      timerRef.current = setTimeout(() => {
        if (mutedByUserRef.current) return;

        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.92;
        utter.pitch = 1.05;
        const voice = pickVoice();
        if (voice) utter.voice = voice;

        utterRef.current = utter;

        utter.onstart = () => {
          setIsSpeaking(true);
          speakingRef.current = true;
          // Speech actually started — clear pending text
          pendingTextRef.current = null;
        };

        utter.onend = () => {
          setIsSpeaking(false);
          speakingRef.current = false;
          utterRef.current = null;
        };

        utter.onerror = (e) => {
          if (e.error !== "interrupted" && e.error !== "canceled") {
            setIsSpeaking(false);
            speakingRef.current = false;
          }
          utterRef.current = null;
        };

        setIsSpeaking(true);
        speakingRef.current = true;
        window.speechSynthesis.speak(utter);

        // Safety: if browser silently blocked, reset icon & keep pending
        setTimeout(() => {
          if (
            speakingRef.current &&
            !window.speechSynthesis.speaking &&
            !window.speechSynthesis.pending
          ) {
            setIsSpeaking(false);
            speakingRef.current = false;
            // pendingTextRef stays set for the gesture handler
          }
        }, 800);
      }, 150); // 150 ms lets cancel() settle (Chrome race)
    };

    if (voicesReadyRef.current) {
      const t = setTimeout(attemptSpeak, 350);
      return () => clearTimeout(t);
    }

    // Wait for voices then speak
    let cancelled = false;
    const onVoices = () => {
      voicesReadyRef.current = true;
      if (!cancelled && !mutedByUserRef.current) {
        setTimeout(attemptSpeak, 150);
      }
    };
    window.speechSynthesis?.addEventListener("voiceschanged", onVoices);

    const fallback = setTimeout(() => {
      voicesReadyRef.current = true;
      if (!cancelled && !mutedByUserRef.current) attemptSpeak();
    }, 700);

    return () => {
      cancelled = true;
      clearTimeout(fallback);
      window.speechSynthesis?.removeEventListener("voiceschanged", onVoices);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, isLoading]);

  // Resume speech if Chrome pauses when tab is hidden
  useEffect(() => {
    const fn = () => {
      if (document.visibilityState === "visible" && window.speechSynthesis?.paused) {
        window.speechSynthesis.resume();
      }
    };
    document.addEventListener("visibilitychange", fn);
    return () => document.removeEventListener("visibilitychange", fn);
  }, []);

  const advance = useCallback(() => {
    // Cancel any pending / playing speech from the current screen so
    // that the gesture handler's synchronous speak (screen 01 edge-case)
    // doesn't overlap with the next screen's auto-play.
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    window.speechSynthesis?.cancel();
    pendingTextRef.current = null;
    utterRef.current = null;
    setIsSpeaking(false);
    speakingRef.current = false;

    // The click that triggered advance counts as a user gesture
    hasGestureRef.current = true;

    // Mark that we're advancing so the auto-play effect doesn't cancel speech
    isAdvancingRef.current = true;
    setStep((s) => Math.min(s + 1, TOTAL_SCREENS - 1));
  }, []);

  const handleComplete = useCallback(async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    try {
      await fetch("/api/auth/complete-onboarding", { method: "POST", credentials: "include" });
    } catch {
      console.error("[Onboarding] Failed to mark complete");
    } finally {
      router.push("/home");
    }
  }, [isCompleting, router]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <div className="w-16 h-16 border border-gray-300 bg-gray-100 flex items-center justify-center relative">
          <div className="absolute inset-0 border border-black animate-ping opacity-20" />
          <Cpu className="w-8 h-8 text-black animate-pulse" />
        </div>
      </div>
    );
  }

  const isLastStep = step === TOTAL_SCREENS - 1;

  const screens = [
    <WelcomeScreen  key="welcome"   name={firstName} />,
    <BigIdeaScreen  key="big-idea" />,
    <TwoModesScreen key="two-modes" />,
    <TipsScreen     key="tips" />,
    <AllSetScreen   key="all-set"   onComplete={handleComplete} isCompleting={isCompleting} />,
  ];

  return (
    <div
      className="min-h-screen bg-white flex flex-col relative overflow-hidden"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", system-ui, sans-serif' }}
    >
      {/* Audio gate overlay — captures one tap to unlock Chrome's autoplay */}
      <AnimatePresence>
        {showAudioGate && step === 0 && (
          <motion.div
            key="audio-gate"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            onClick={dismissAudioGate}
            className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center cursor-pointer select-none"
          >
            {/* GENESIS. wordmark */}
            <h1 className="text-7xl sm:text-8xl font-light tracking-tight text-black mb-4">
              GENESIS
              <span className="text-red-600 animate-pulse">.</span>
            </h1>

            {/* Separator */}
            <div className="w-px h-10 bg-gray-200 mb-8" />

            {/* CTA */}
            <div className="flex flex-col items-center gap-4">
              <div className="inline-flex items-center gap-3 px-8 py-4 bg-black text-white text-sm font-semibold uppercase tracking-[0.2em]">
                <Volume2 className="w-4 h-4" />
                Begin Tour
              </div>
              <p className="text-xs text-gray-400 font-mono tracking-widest uppercase">
                Tap anywhere to start with audio
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gray-50 rounded-full blur-[140px] pointer-events-none" />

      {/* AICOE logo — top-left */}
      <div className="absolute top-7 left-8 z-10">
        <Image src="/logo.png" alt="AICOE" width={44} height={44} className="w-11 h-11 opacity-80" />
      </div>

      {/* Step counter + speaker — top-right */}
      <div className="absolute top-8 right-8 z-[100] flex items-center gap-3">
        <span className="font-mono text-sm font-semibold text-gray-400 uppercase tracking-[0.2em]">
          {String(step + 1).padStart(2, "0")}&nbsp;/&nbsp;{String(TOTAL_SCREENS).padStart(2, "0")}
        </span>
        <button
          onClick={toggleSpeaker}
          aria-label={isMuted ? "Unmute narration" : isSpeaking ? "Mute narration" : "Play narration"}
          className="relative w-9 h-9 flex items-center justify-center border border-gray-300 bg-white hover:bg-gray-100 transition-colors"
        >
          {isMuted ? (
            <VolumeX className="w-[18px] h-[18px] text-red-500" />
          ) : isSpeaking ? (
            <Volume2 className="w-[18px] h-[18px] text-green-600" />
          ) : (
            <Volume2 className="w-[18px] h-[18px] text-gray-500" />
          )}
          {isSpeaking && !isMuted && (
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          )}
        </button>
      </div>

      {/* Screen area */}
      <div className="flex-1 flex flex-col items-center justify-center py-24 px-4 relative z-10 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={transition}
            className="w-full flex justify-center"
          >
            {screens[step]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 flex items-center justify-between px-8 py-6 border-t border-gray-200">
        <Progress total={TOTAL_SCREENS} current={step} />

        {!isLastStep && (
          <button
            data-advance-btn
            onClick={advance}
            className="inline-flex items-center gap-3 px-8 py-4 bg-black text-white text-base font-semibold uppercase tracking-[0.12em] hover:bg-gray-800 transition-colors"
          >
            {step === 0 ? "Show Me" : "Next"}
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
