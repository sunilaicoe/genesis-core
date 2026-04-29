"use client";

/**
 * app/home/settings/page.tsx  →  /home/settings
 *
 * Full-page settings and preferences for the authenticated user.
 */

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useAuth } from "../../auth/AuthProvider";
import { useConvexUserId } from "@/lib/hooks/useConvexUserId";
import { cn } from "@/lib/utils";
import {
  Mic,
  FileText,
  Type,
  ShieldCheck,
  Loader2,
  Check,
  RotateCcw,
  LogOut,
  Trash2,
  AlertTriangle,
  ChevronDown,
  Building2,
  Phone,
  MapPin,
  User,
  Sun,
  Moon,
  Monitor,
  Zap,
  GitBranch,
  RefreshCcw,
} from "lucide-react";


// ─── Data ─────────────────────────────────────────────────────────────────────

const LANGUAGE_OPTIONS = [
  { code: "en-IN", label: "English (India)", flag: "🇮🇳" },
  { code: "en-US", label: "English (US)", flag: "🇺🇸" },
  { code: "en-GB", label: "English (UK)", flag: "🇬🇧" },
  { code: "hi", label: "Hindi", flag: "🇮🇳" },
  { code: "te", label: "Telugu", flag: "🇮🇳" },
  { code: "ta", label: "Tamil", flag: "🇮🇳" },
];

const VOICE_OPTIONS: Record<string, Array<{ id: string; label: string }>> = {
  "en-IN": [{ id: "Monika-English-Indian", label: "Priya (Indian English)" }],
  "en-US": [{ id: "f0ed7e07-0e85-4853-a8f5-e09c627cf944", label: "Liberty (US English)" }],
  "en-GB": [{ id: "3a645332-ab59-485a-83ed-2fc0c79815f1", label: "Windsor (UK English)" }],
  hi: [{ id: "Monika-English-Indian", label: "Priya (Hindi)" }],
  te: [{ id: "Monika-English-Indian", label: "Priya (Telugu)" }],
  ta: [{ id: "Monika-English-Indian", label: "Priya (Tamil)" }],
};

const INPUT_MODE_OPTIONS = [
  { value: "voice" as const, label: "Voice", icon: Mic },
  { value: "document" as const, label: "Document", icon: FileText },
  { value: "text" as const, label: "Text", icon: Type },
];

// ─── Preference constants ─────────────────────────────────────────────────────

const THEME_OPTIONS = [
  { value: "light" as const,  label: "Light",  icon: Sun },
  { value: "dark"  as const,  label: "Dark",   icon: Moon },
  { value: "system" as const, label: "System", icon: Monitor },
];

const DATE_FORMAT_OPTIONS = [
  { value: "DD/MM/YYYY" as const, label: "DD/MM/YYYY  (31/12/2025)" },
  { value: "MM/DD/YYYY" as const, label: "MM/DD/YYYY  (12/31/2025)" },
  { value: "YYYY-MM-DD" as const, label: "YYYY-MM-DD  (2025-12-31)" },
];

const TIMEZONE_OPTIONS = [
  { value: "UTC",                      label: "UTC" },
  { value: "Europe/London",            label: "London (GMT/BST)" },
  { value: "Europe/Paris",             label: "Paris (CET/CEST)" },
  { value: "Europe/Berlin",            label: "Berlin (CET/CEST)" },
  { value: "America/New_York",         label: "New York (ET)" },
  { value: "America/Chicago",          label: "Chicago (CT)" },
  { value: "America/Denver",           label: "Denver (MT)" },
  { value: "America/Los_Angeles",      label: "Los Angeles (PT)" },
  { value: "America/Sao_Paulo",        label: "São Paulo (BRT)" },
  { value: "Africa/Johannesburg",      label: "Johannesburg (SAST)" },
  { value: "Asia/Dubai",               label: "Dubai (GST)" },
  { value: "Asia/Kolkata",             label: "India (IST)" },
  { value: "Asia/Dhaka",               label: "Dhaka (BST)" },
  { value: "Asia/Bangkok",             label: "Bangkok (ICT)" },
  { value: "Asia/Singapore",           label: "Singapore (SGT)" },
  { value: "Asia/Shanghai",            label: "China (CST)" },
  { value: "Asia/Tokyo",               label: "Tokyo (JST)" },
  { value: "Australia/Sydney",         label: "Sydney (AEST/AEDT)" },
  { value: "Pacific/Auckland",         label: "Auckland (NZST/NZDT)" },
];

// All 20 documents grouped by category
const DOCUMENT_GROUPS = [
  {
    label: "Core",
    docs: [
      { key: "vision",              label: "Vision & Strategy" },
      { key: "useCases",            label: "Strategic Use Cases" },
      { key: "brd",                 label: "Business Requirements" },
      { key: "personas",            label: "User Personas" },
    ],
  },
  {
    label: "Planning",
    docs: [
      { key: "roadmap",             label: "Product Roadmap" },
      { key: "gtm",                 label: "GTM Strategy" },
      { key: "prd",                 label: "PRD" },
      { key: "functionalRequirements", label: "Functional Requirements" },
    ],
  },
  {
    label: "Technical",
    docs: [
      { key: "techArchitecture",    label: "Tech Architecture" },
      { key: "databaseDesign",      label: "Database Design" },
      { key: "apiDesign",           label: "API Specifications" },
      { key: "securitySpec",        label: "Security Spec" },
      { key: "devops",              label: "DevOps & Infra" },
      { key: "testingStrategy",     label: "Testing Strategy" },
    ],
  },
  {
    label: "Design",
    docs: [
      { key: "uiFlows",             label: "UI Flows" },
      { key: "syntheticData",       label: "Synthetic Data" },
      { key: "mockup",              label: "Interactive Mockup" },
      { key: "styleGuide",          label: "Style Guide" },
    ],
  },
  {
    label: "Delivery",
    docs: [
      { key: "bom",                 label: "Bill of Materials" },
      { key: "implementationPlan",  label: "Implementation Plan" },
    ],
  },
];

const ALL_DOC_KEYS = DOCUMENT_GROUPS.flatMap((g) => g.docs.map((d) => d.key));

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/60">
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {description && (
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        )}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

function Toggle({
  value,
  onChange,
  label,
  description,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        {description && (
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        )}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={cn(
          "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
          value ? "bg-aicoe-blue" : "bg-gray-200",
        )}
        role="switch"
        aria-checked={value}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
            value ? "translate-x-5" : "translate-x-0",
          )}
        />
      </button>
    </div>
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <label className="text-sm font-medium text-gray-900">{label}</label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-aicoe-blue/20 focus:border-aicoe-blue transition-colors text-gray-700 cursor-pointer min-w-[180px]"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}

// ─── ProfileField ─────────────────────────────────────────────────────────────

function ProfileField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          "w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aicoe-blue/20 focus:border-aicoe-blue transition-colors text-gray-800 placeholder-gray-400",
          disabled
            ? "bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed"
            : "border-gray-200 bg-white",
        )}
      />
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, logout, isLoading } = useAuth();

  const userId = useConvexUserId();

  // Full user record (needed for profile field hydration)
  const convexUser = useQuery(
    api.users.getByEmail,
    user?.email ? { email: user.email } : "skip",
  );

  // Preferences query
  const prefs = useQuery(
    api.userPreferences.getOrDefault,
    userId ? { userId } : "skip",
  );
  const upsertPrefs = useMutation(api.userPreferences.upsert);
  const resetPrefs = useMutation(api.userPreferences.reset);
  const updateProfile = useMutation(api.users.updateProfile);

  // Local form state
  const [language, setLanguage] = useState("en-IN");
  const [voice, setVoice] = useState("Monika-English-Indian");
  const [languageHint, setLanguageHint] = useState("en-IN");
  const [autoGenerate, setAutoGenerate] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [preferredInputMode, setPreferredInputMode] = useState<
    "voice" | "document" | "text"
  >("voice");
  // New preference state
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
  const [compactView, setCompactView] = useState(false);
  const [defaultDocumentSet, setDefaultDocumentSet] = useState<string[]>([]);
  const [timezone, setTimezone] = useState("UTC");
  const [dateFormat, setDateFormat] = useState<"DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD">("DD/MM/YYYY");
  const [pipelineConcurrency, setPipelineConcurrency] = useState<"parallel" | "sequential">("parallel");

  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmOnboarding, setConfirmOnboarding] = useState(false);
  const [onboardingResetting, setOnboardingResetting] = useState(false);

  // Profile draft state
  const [profileDraft, setProfileDraft] = useState({
    name: "",
    organisation: "",
    jobTitle: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
    website: "",
    bio: "",
  });


  // Hydrate from prefs
  useEffect(() => {
    if (prefs) {
      setLanguage(prefs.language);
      setVoice(prefs.voice);
      setLanguageHint(prefs.languageHint);
      setAutoGenerate(prefs.autoGenerate);
      setEmailNotifications(prefs.emailNotifications);
      setPreferredInputMode(prefs.preferredInputMode);
      // New fields
      if (prefs.theme)               setTheme(prefs.theme as "light" | "dark" | "system");
      if (prefs.compactView != null) setCompactView(prefs.compactView);
      if (prefs.defaultDocumentSet)  setDefaultDocumentSet(prefs.defaultDocumentSet);
      if (prefs.timezone)            setTimezone(prefs.timezone);
      if (prefs.dateFormat)          setDateFormat(prefs.dateFormat as "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD");
      if (prefs.pipelineConcurrency) setPipelineConcurrency(prefs.pipelineConcurrency as "parallel" | "sequential");
    }
  }, [prefs]);

  // Hydrate profile from convexUser
  useEffect(() => {
    if (convexUser) {
      setProfileDraft({
        name: convexUser.name ?? "",
        organisation: convexUser.organisation ?? "",
        jobTitle: convexUser.jobTitle ?? "",
        phone: convexUser.phone ?? "",
        addressLine1: convexUser.addressLine1 ?? "",
        addressLine2: convexUser.addressLine2 ?? "",
        city: convexUser.city ?? "",
        state: convexUser.state ?? "",
        country: convexUser.country ?? "",
        postalCode: convexUser.postalCode ?? "",
        website: convexUser.website ?? "",
        bio: convexUser.bio ?? "",
      });
    }
  }, [convexUser]);

  // Auto-update voice + hint when language changes
  useEffect(() => {
    setLanguageHint(language);
    const voices = VOICE_OPTIONS[language];
    if (voices?.length) setVoice(voices[0].id);
  }, [language]);

  const handleSave = async () => {
    if (!userId) return;
    setIsSaving(true);
    try {
      await Promise.all([
        upsertPrefs({
          userId,
          language,
          voice,
          languageHint,
          defaultDomain: "software",
          autoGenerate,
          emailNotifications,
          preferredInputMode,
          // New preference fields
          theme,
          compactView,
          defaultDocumentSet,
          timezone,
          dateFormat,
          pipelineConcurrency,
        }),
        profileDraft.name.trim()
          ? updateProfile({
              userId,
              name: profileDraft.name.trim(),
              organisation: profileDraft.organisation || undefined,
              jobTitle: profileDraft.jobTitle || undefined,
              phone: profileDraft.phone || undefined,
              addressLine1: profileDraft.addressLine1 || undefined,
              addressLine2: profileDraft.addressLine2 || undefined,
              city: profileDraft.city || undefined,
              state: profileDraft.state || undefined,
              country: profileDraft.country || undefined,
              postalCode: profileDraft.postalCode || undefined,
              website: profileDraft.website || undefined,
              bio: profileDraft.bio || undefined,
            })
          : Promise.resolve(),
      ]);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!userId) return;
    await resetPrefs({ userId });
    setConfirmReset(false);
  };

  const setProfile = (key: keyof typeof profileDraft, value: string) =>
    setProfileDraft((prev) => ({ ...prev, [key]: value }));

  const handleResetOnboarding = async () => {
    setOnboardingResetting(true);
    try {
      await fetch("/api/auth/reset-onboarding", { method: "POST", credentials: "include" });
      router.push("/onboarding");
    } finally {
      setOnboardingResetting(false);
      setConfirmOnboarding(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  // ── Loading / unauth ───────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="px-8 py-10 text-center">
        <p className="text-sm text-gray-500">
          Please{" "}
          <a href="/login" className="text-aicoe-blue hover:underline">
            sign in
          </a>{" "}
          to view settings.
        </p>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-full flex flex-col">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Manage your preferences and account
            </p>
          </div>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={isSaving || !userId}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all shadow-sm",
              saved
                ? "bg-green-500 text-white"
                : "bg-gray-900 text-white hover:bg-gray-800",
              (isSaving || !userId) && "opacity-50 cursor-not-allowed",
            )}
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : null}
            {saved ? "Saved!" : isSaving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="flex-1 px-4 sm:px-6 py-4 space-y-5 w-full">

        {/* ── Profile ───────────────────────────────────────────────────── */}
        <Section title="Profile" description="Your personal and organisation details">

          {/* Avatar + email row */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
            <div className="w-14 h-14 rounded-full bg-gray-800 text-white flex items-center justify-center text-lg font-bold flex-shrink-0">
              {(profileDraft.name || user.email).substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                {profileDraft.name || user.email.split("@")[0]}
              </p>
              <p className="text-xs text-gray-500">{user.email}</p>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-aicoe-blue bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  Admin
                </span>
              )}
            </div>
          </div>

          {/* Form fields */}
          <div className="space-y-5">

            {/* Personal */}
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 mb-3 flex items-center gap-1.5">
                <User className="w-3 h-3" /> Personal
              </p>
              <div className="grid grid-cols-2 gap-3">
                <ProfileField label="Full Name" value={profileDraft.name} onChange={(v) => setProfile("name", v)} placeholder="Your full name" required />
                <ProfileField label="Job Title" value={profileDraft.jobTitle} onChange={(v) => setProfile("jobTitle", v)} placeholder="e.g. CEO, Product Manager" />
              </div>
              <div className="mt-3">
                <label className="block text-xs font-medium text-gray-600 mb-1">Bio</label>
                <textarea
                  value={profileDraft.bio}
                  onChange={(e) => setProfile("bio", e.target.value)}
                  rows={3}
                  placeholder="A short bio about yourself..."
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-aicoe-blue/20 focus:border-aicoe-blue transition-colors text-gray-800 placeholder-gray-400 resize-none"
                />
              </div>
            </div>

            {/* Organisation */}
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 mb-3 flex items-center gap-1.5">
                <Building2 className="w-3 h-3" /> Organisation
              </p>
              <div className="grid grid-cols-2 gap-3">
                <ProfileField label="Organisation" value={profileDraft.organisation} onChange={(v) => setProfile("organisation", v)} placeholder="Company or organisation name" />
                <ProfileField label="Website" value={profileDraft.website} onChange={(v) => setProfile("website", v)} placeholder="https://example.com" type="url" />
              </div>
            </div>

            {/* Contact */}
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 mb-3 flex items-center gap-1.5">
                <Phone className="w-3 h-3" /> Contact
              </p>
              <div className="grid grid-cols-2 gap-3">
                <ProfileField label="Phone Number" value={profileDraft.phone} onChange={(v) => setProfile("phone", v)} placeholder="+44 7700 900000" type="tel" />
                <ProfileField label="Email" value={user.email} onChange={() => {}} placeholder="" disabled />
              </div>
            </div>

            {/* Address */}
            <div>
              <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 mb-3 flex items-center gap-1.5">
                <MapPin className="w-3 h-3" /> Address
              </p>
              <div className="space-y-3">
                <ProfileField label="Address Line 1" value={profileDraft.addressLine1} onChange={(v) => setProfile("addressLine1", v)} placeholder="Street address" />
                <ProfileField label="Address Line 2" value={profileDraft.addressLine2} onChange={(v) => setProfile("addressLine2", v)} placeholder="Apt, suite, unit, etc." />
                <div className="grid grid-cols-2 gap-3">
                  <ProfileField label="City" value={profileDraft.city} onChange={(v) => setProfile("city", v)} placeholder="City" />
                  <ProfileField label="State / Region" value={profileDraft.state} onChange={(v) => setProfile("state", v)} placeholder="State or region" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <ProfileField label="Postal Code" value={profileDraft.postalCode} onChange={(v) => setProfile("postalCode", v)} placeholder="Postal / ZIP code" />
                  <ProfileField label="Country" value={profileDraft.country} onChange={(v) => setProfile("country", v)} placeholder="Country" />
                </div>
              </div>
            </div>

          </div>

        </Section>

        {/* ── Voice & Language ──────────────────────────────────────────── */}
        <Section
          title="Voice & Language"
          description="Configure your preferred language and AI voice"
        >
          <SelectField
            label="Language"
            value={language}
            options={LANGUAGE_OPTIONS.map((l) => ({
              value: l.code,
              label: `${l.flag} ${l.label}`,
            }))}
            onChange={setLanguage}
          />
          <SelectField
            label="Voice"
            value={voice}
            options={(VOICE_OPTIONS[language] ?? []).map((v) => ({
              value: v.id,
              label: v.label,
            }))}
            onChange={setVoice}
          />


        </Section>

        {/* ── Notifications ─────────────────────────────────────────────── */}
        <Section
          title="Notifications"
          description="Control when Genesis alerts you"
        >
          <Toggle
            value={emailNotifications}
            onChange={setEmailNotifications}
            label="Email Notifications"
            description="Receive an email when your pipeline completes"
          />
        </Section>

        {/* ── Preferences ───────────────────────────────────────────────── */}
        <Section
          title="Preferences"
          description="Appearance, layout, documents, and pipeline behaviour"
        >
          {/* Theme */}
          <div className="py-3 border-b border-gray-50">
            <p className="text-sm font-medium text-gray-900 mb-2">Theme</p>
            <div className="flex gap-2">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-all",
                    theme === value
                      ? "bg-gray-900 text-white border-gray-900"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50",
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Compact View */}
          <Toggle
            value={compactView}
            onChange={setCompactView}
            label="Compact View"
            description="Show denser workflow lists with reduced card spacing"
          />

          {/* Timezone */}
          <SelectField
            label="Timezone"
            value={timezone}
            options={TIMEZONE_OPTIONS}
            onChange={setTimezone}
          />

          {/* Date Format */}
          <SelectField
            label="Date Format"
            value={dateFormat}
            options={DATE_FORMAT_OPTIONS}
            onChange={(v) => setDateFormat(v as typeof dateFormat)}
          />

          {/* Pipeline Concurrency */}
          <div className="py-3 border-b border-gray-50">
            <p className="text-sm font-medium text-gray-900 mb-0.5">Pipeline Concurrency</p>
            <p className="text-xs text-gray-500 mb-3">Controls how many agents run simultaneously during document generation</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPipelineConcurrency("parallel")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-all",
                  pipelineConcurrency === "parallel"
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50",
                )}
              >
                <Zap className="w-3.5 h-3.5" />
                Parallel (faster)
              </button>
              <button
                onClick={() => setPipelineConcurrency("sequential")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-all",
                  pipelineConcurrency === "sequential"
                    ? "bg-gray-900 text-white border-gray-900"
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50",
                )}
              >
                <GitBranch className="w-3.5 h-3.5" />
                Sequential (careful)
              </button>
            </div>
          </div>

          {/* Default Document Set */}
          <div className="py-3 border-b border-gray-50">
            <div className="flex items-center justify-between mb-0.5">
              <p className="text-sm font-medium text-gray-900">Default Document Set</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setDefaultDocumentSet(ALL_DOC_KEYS)}
                  className="text-xs text-aicoe-blue hover:underline"
                >
                  Select all
                </button>
                <span className="text-xs text-gray-300">|</span>
                <button
                  onClick={() => setDefaultDocumentSet([])}
                  className="text-xs text-gray-500 hover:underline"
                >
                  Clear (all)
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Choose which documents to generate by default.{" "}
              {defaultDocumentSet.length === 0
                ? "All 20 documents will be generated."
                : `${defaultDocumentSet.length} selected — dependencies included automatically.`}
            </p>
            <div className="space-y-4">
              {DOCUMENT_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 mb-2">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {group.docs.map(({ key, label }) => {
                      const selected =
                        defaultDocumentSet.length === 0 || defaultDocumentSet.includes(key);
                      return (
                        <button
                          key={key}
                          onClick={() => {
                            // Toggling: if currently "all" (empty array), expand to full set minus this one
                            const base =
                              defaultDocumentSet.length === 0 ? ALL_DOC_KEYS : defaultDocumentSet;
                            if (base.includes(key)) {
                              const next = base.filter((k) => k !== key);
                              // If all are now selected → collapse back to empty (= all)
                              setDefaultDocumentSet(
                                next.length === ALL_DOC_KEYS.length ? [] : next,
                              );
                            } else {
                              const next = [...base, key];
                              setDefaultDocumentSet(
                                next.length === ALL_DOC_KEYS.length ? [] : next,
                              );
                            }
                          }}
                          className={cn(
                            "flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-lg border text-left transition-all",
                            selected
                              ? "bg-gray-100 text-gray-900 border-gray-300"
                              : "bg-white text-gray-500 border-gray-200 hover:bg-gray-50",
                          )}
                        >
                          <span
                            className={cn(
                              "w-3.5 h-3.5 rounded-sm border flex-shrink-0 flex items-center justify-center",
                              selected ? "bg-gray-500 border-gray-500" : "border-gray-300",
                            )}
                          >
                            {selected && (
                              <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 text-white">
                                <polyline
                                  points="1.5,5 4,7.5 8.5,2.5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </span>
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reset to defaults */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <p className="text-sm font-medium text-gray-900">Reset to defaults</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Language, voice, notifications, and preference settings will be reset
              </p>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-orange-600 font-medium">Are you sure?</span>
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
                >
                  Reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </Section>

        {/* ── Danger Zone ───────────────────────────────────────────────── */}
        <Section title="Account">
          <div className="space-y-3">
            {/* Sign out */}
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-gray-900">Sign Out</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  You&apos;ll be redirected to the login page
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>

            {/* Redo onboarding */}
            <div className="flex items-center justify-between py-2 border-t border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Redo Onboarding</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Replay the 5-screen intro tour — you&apos;ll be redirected immediately
                </p>
              </div>
              {confirmOnboarding ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 font-medium">Redirect now?</span>
                  <button
                    onClick={handleResetOnboarding}
                    disabled={onboardingResetting}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {onboardingResetting && <Loader2 className="w-3 h-3 animate-spin" />}
                    Yes, redo it
                  </button>
                  <button
                    onClick={() => setConfirmOnboarding(false)}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmOnboarding(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  Redo
                </button>
              )}
            </div>

            {/* Danger: clear sessions */}
            <div className="flex items-center justify-between py-2 border-t border-gray-100">
              <div>
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                  <p className="text-sm font-medium text-red-600">
                    Delete All Sessions
                  </p>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Permanently removes all your workflows and generated documents
                </p>
              </div>
              {confirmClear ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-600 font-medium">
                    This cannot be undone.
                  </span>
                  <button
                    onClick={() => {
                      // TODO: implement bulk delete — deferred to backend task
                      setConfirmClear(false);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
                  >
                    Delete All
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmClear(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete All
                </button>
              )}
            </div>
          </div>
        </Section>

        {/* Bottom spacer */}
        <div className="h-6" />
      </div>
    </div>
  );
}
