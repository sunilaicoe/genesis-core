"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../auth/AuthProvider";
import {
  ShieldAlert,
  Loader2,
  Layers,
  ChevronDown,
  ChevronRight,
  Circle,
  CheckCircle2,
  Code2,
  Copy,
  Check,
  Filter,
  Search,
  BarChart3,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────

interface BacklogItem {
  id: string;
  title: string;
  done: boolean;
}

interface SubSection {
  id: string;
  title: string;
  items: BacklogItem[];
  codeBlock?: string;
}

interface Phase {
  id: string;
  title: string;
  subtitle: string;
  weeks: string;
  sections: SubSection[];
  deliverables: string[];
}

// ── Parse the roadmap data ─────────────────────────────────────

const phases: Phase[] = [
  {
    id: "phase-1",
    title: "Phase 1: Foundation",
    subtitle: "Intent Router + Domain Configuration",
    weeks: "Weeks 1–3",
    deliverables: [
      "Intent classification working",
      "Software Swarm (existing 20 agents) migrated to swarm format",
      "Basic Marketing Swarm functional",
      "Domain selection UI",
    ],
    sections: [
      {
        id: "1.1",
        title: "1.1 Intent Router Agent",
        items: [
          { id: "1.1.1", title: "Create domain classification system", done: false },
          { id: "1.1.2", title: "Train/prompt for domain detection (software, marketing, legal, research, healthcare, finance)", done: false },
          { id: "1.1.3", title: "Confidence scoring", done: false },
          { id: "1.1.4", title: "Fallback to generic swarm", done: false },
          { id: "1.1.5", title: "Domain correction UI (user can override detected domain)", done: false },
        ],
        codeBlock: `// Target: convex/agents/intentRouter.ts
// Classifies user input → { domain, problemType, confidence, recommendedSwarm }`,
      },
      {
        id: "1.2",
        title: "1.2 Swarm Registry",
        items: [
          { id: "1.2.1", title: "Database schema for swarm configs (swarms table)", done: false },
          { id: "1.2.2", title: 'Migrate current 20 agents into a "Software Swarm" config', done: false },
          { id: "1.2.3", title: "Swarm configuration UI", done: false },
          { id: "1.2.4", title: "YAML-based swarm definitions", done: false },
        ],
      },
      {
        id: "1.3",
        title: "1.3 Basic Marketing Swarm (5–7 agents)",
        items: [
          { id: "1.3.1", title: "Market Research Agent (tools: web-search, competitor-analysis)", done: false },
          { id: "1.3.2", title: "Audience Analysis Agent (tools: data-analysis, web-search)", done: false },
          { id: "1.3.3", title: "Brand Strategy Agent", done: false },
          { id: "1.3.4", title: "Content Strategy Agent", done: false },
          { id: "1.3.5", title: "Campaign Planning Agent", done: false },
          { id: "1.3.6", title: "Creative Generation Agent", done: false },
          { id: "1.3.7", title: "Analytics & KPIs Agent", done: false },
        ],
      },
    ],
  },
  {
    id: "phase-2",
    title: "Phase 2: almostnode Integration",
    subtitle: "Replace WebContainers with almostnode for instant preview",
    weeks: "Weeks 3–5",
    deliverables: [
      "almostnode sandbox working",
      "0-delay mockup preview",
      "Code execution in browser",
      "WebContainers deprecated",
    ],
    sections: [
      {
        id: "2.1",
        title: "2.1 almostnode Setup",
        items: [
          { id: "2.1.1", title: "Install almostnode npm package", done: false },
          { id: "2.1.2", title: "Service worker configuration", done: false },
          { id: "2.1.3", title: "Cross-origin sandbox security setup", done: false },
          { id: "2.1.4", title: "AlmostNodeProvider React context", done: false },
        ],
      },
      {
        id: "2.2",
        title: "2.2 Sandbox Migration",
        items: [
          { id: "2.2.1", title: "Replace lib/webcontainer.ts with almostnode equivalent", done: false },
          { id: "2.2.2", title: "Mockup preview integration (0-delay)", done: false },
          { id: "2.2.3", title: "Code execution in browser", done: false },
          { id: "2.2.4", title: "HMR support", done: false },
        ],
      },
      {
        id: "2.3",
        title: "2.3 Performance Optimization",
        items: [
          { id: "2.3.1", title: "Lazy loading of almostnode runtime", done: false },
          { id: "2.3.2", title: "Package caching", done: false },
          { id: "2.3.3", title: "Bundle optimization (~250KB target vs current ~2MB WebContainers)", done: false },
        ],
      },
      {
        id: "2.4",
        title: "2.4 Hybrid Sandbox Strategy",
        items: [
          { id: "2.4.1", title: "almostnode for lightweight preview (mockups, code preview)", done: false },
          { id: "2.4.2", title: "Docker sandbox for heavy tasks (native modules, secure isolation)", done: false },
          { id: "2.4.3", title: "Routing logic to pick the right sandbox per task", done: false },
        ],
      },
    ],
  },
  {
    id: "phase-3",
    title: "Phase 3: Tool System",
    subtitle: "Agent Tools + Browser Automation",
    weeks: "Weeks 5–8",
    deliverables: [
      "Tool registry functional",
      "Web search working",
      "Browser automation demo",
      "API integrations ready",
    ],
    sections: [
      {
        id: "3.1",
        title: "3.1 Tool Registry",
        items: [
          { id: "3.1.1", title: "Tool definition schema (tools table in Convex)", done: false },
          { id: "3.1.2", title: "Tool discovery system", done: false },
          { id: "3.1.3", title: "Tool permission management", done: false },
          { id: "3.1.4", title: "Approval gates for dangerous tools (browser-automation, api-integration, code-execution)", done: false },
        ],
      },
      {
        id: "3.2",
        title: "3.2 Web Tools",
        items: [
          { id: "3.2.1", title: "Web search integration (Tavily / Serper)", done: false },
          { id: "3.2.2", title: "Browser automation (Playwright-style)", done: false },
          { id: "3.2.3", title: "Web data extraction (Firecrawl)", done: false },
        ],
      },
      {
        id: "3.3",
        title: "3.3 API Tools",
        items: [
          { id: "3.3.1", title: "External API integration framework", done: false },
          { id: "3.3.2", title: "Authentication handling (OAuth, API keys)", done: false },
          { id: "3.3.3", title: "Rate limiting per tool", done: false },
        ],
      },
      {
        id: "3.4",
        title: "3.4 Code Tools",
        items: [
          { id: "3.4.1", title: "Code generation tool", done: false },
          { id: "3.4.2", title: "Code execution tool (almostnode sandbox)", done: false },
        ],
      },
      {
        id: "3.5",
        title: "3.5 Legal Tools",
        items: [
          { id: "3.5.1", title: "Legal database search (Westlaw / LexisNexis)", done: false },
          { id: "3.5.2", title: "Clause analysis tool", done: false },
        ],
      },
      {
        id: "3.6",
        title: "3.6 Data Analysis Tools",
        items: [
          { id: "3.6.1", title: "Dataset analysis", done: false },
          { id: "3.6.2", title: "Insight generation", done: false },
          { id: "3.6.3", title: "Visualization generation", done: false },
        ],
      },
    ],
  },
  {
    id: "phase-4",
    title: "Phase 4: Autonomous Execution",
    subtitle: "Replace Linear Pipeline with Autonomous Loop",
    weeks: "Weeks 8–12",
    deliverables: [
      "Autonomous loop functional",
      "Agents decide next actions",
      "Parallel execution working",
      "Monitoring dashboard",
    ],
    sections: [
      {
        id: "4.1",
        title: "4.1 Execution Engine",
        items: [
          { id: "4.1.1", title: "Decision-making logic (LLM decides next agent/tool)", done: false },
          { id: "4.1.2", title: "Action planning", done: false },
          { id: "4.1.3", title: "Execution context management", done: false },
          { id: "4.1.4", title: "Max step limit (prevent infinite loops)", done: false },
        ],
        codeBlock: `// Target: convex/autonomous/executionEngine.ts
// Autonomous loop: decide → execute → update context → repeat until done`,
      },
      {
        id: "4.2",
        title: "4.2 Agent Orchestration",
        items: [
          { id: "4.2.1", title: "Parallel execution with dependency management", done: false },
          { id: "4.2.2", title: "Conflict resolution between agents", done: false },
          { id: "4.2.3", title: "Dynamic agent spawning based on needs", done: false },
        ],
      },
      {
        id: "4.3",
        title: "4.3 Memory System",
        items: [
          { id: "4.3.1", title: "Short-term context (per-session)", done: false },
          { id: "4.3.2", title: "Long-term memory (cross-session knowledge)", done: false },
          { id: "4.3.3", title: "Knowledge retrieval for agents", done: false },
        ],
      },
      {
        id: "4.4",
        title: "4.4 Monitoring & Observability",
        items: [
          { id: "4.4.1", title: "Agent decision logs", done: false },
          { id: "4.4.2", title: "Execution traces", done: false },
          { id: "4.4.3", title: "Performance metrics dashboard", done: false },
        ],
      },
      {
        id: "4.5",
        title: "4.5 Mid-Execution Controls",
        items: [
          { id: "4.5.1", title: "Pause/resume workflow", done: false },
          { id: "4.5.2", title: "Skip current agent", done: false },
          { id: "4.5.3", title: "Add context mid-execution", done: false },
          { id: "4.5.4", title: "Human checkpoints (auto-pause at key phases)", done: false },
        ],
      },
    ],
  },
  {
    id: "phase-5",
    title: "Phase 5: Advanced Swarms",
    subtitle: "Legal, Research, Finance Swarms + Custom Builder",
    weeks: "Weeks 12–16",
    deliverables: [
      "Legal Swarm production-ready",
      "Research Swarm functional",
      "Finance Swarm beta",
      "Swarm builder UI",
    ],
    sections: [
      {
        id: "5.1",
        title: "5.1 Legal Swarm (7 agents)",
        items: [
          { id: "5.1.1", title: "Intake Agent", done: false },
          { id: "5.1.2", title: "Legal Research Agent (tools: legal-research, web-search)", done: false },
          { id: "5.1.3", title: "Document Analysis Agent (tools: clause-analysis)", done: false },
          { id: "5.1.4", title: "Compliance Check Agent (tools: compliance-database)", done: false },
          { id: "5.1.5", title: "Contract Drafting Agent", done: false },
          { id: "5.1.6", title: "Risk Assessment Agent", done: false },
          { id: "5.1.7", title: "Recommendation Agent", done: false },
        ],
      },
      {
        id: "5.2",
        title: "5.2 Research Swarm (6 agents)",
        items: [
          { id: "5.2.1", title: "Query Planning Agent", done: false },
          { id: "5.2.2", title: "Search Agent (tools: web-search, academic-search)", done: false },
          { id: "5.2.3", title: "Analysis Agent (tools: data-analysis)", done: false },
          { id: "5.2.4", title: "Synthesis Agent", done: false },
          { id: "5.2.5", title: "Report Writing Agent", done: false },
          { id: "5.2.6", title: "Citation Agent", done: false },
        ],
      },
      {
        id: "5.3",
        title: "5.3 Finance Swarm",
        items: [
          { id: "5.3.1", title: "Financial analysis agents", done: false },
          { id: "5.3.2", title: "Forecasting agents", done: false },
          { id: "5.3.3", title: "Risk assessment agents", done: false },
        ],
      },
      {
        id: "5.4",
        title: "5.4 Custom Swarm Builder",
        items: [
          { id: "5.4.1", title: "Visual swarm designer UI", done: false },
          { id: "5.4.2", title: "Agent template library", done: false },
          { id: "5.4.3", title: "Custom tool integration", done: false },
          { id: "5.4.4", title: "Drag-and-drop dependency management", done: false },
        ],
      },
    ],
  },
  {
    id: "phase-6",
    title: "Phase 6: Production Hardening",
    subtitle: "Enterprise-ready platform",
    weeks: "Weeks 16–20",
    deliverables: [
      "Security audit passed",
      "Load testing complete",
      "Documentation published",
      "Enterprise features ready",
    ],
    sections: [
      {
        id: "6.1",
        title: "6.1 Error Handling & Resilience",
        items: [
          { id: "6.1.1", title: "Tool timeout configuration (per-tool)", done: false },
          { id: "6.1.2", title: "Retry logic with exponential backoff", done: false },
          { id: "6.1.3", title: "Circuit breaker pattern (per-tool breakers)", done: false },
          { id: "6.1.4", title: "LLM provider fallbacks (OpenRouter → Anthropic → OpenAI)", done: false },
          { id: "6.1.5", title: "Execution state persistence & checkpoint recovery", done: false },
        ],
      },
      {
        id: "6.2",
        title: "6.2 Cost Management",
        items: [
          { id: "6.2.1", title: "Cost tracking per agent/workflow (costTracking table)", done: false },
          { id: "6.2.2", title: "Budget limits per workflow (trial: $2, default: $10, enterprise: $50)", done: false },
          { id: "6.2.3", title: "Cost optimization — model selection by task complexity", done: false },
          { id: "6.2.4", title: "Cost analytics dashboard (by domain, provider, model)", done: false },
        ],
      },
      {
        id: "6.3",
        title: "6.3 Scalability",
        items: [
          { id: "6.3.1", title: "Redis clustering for autonomous execution coordination", done: false },
          { id: "6.3.2", title: "Worker scaling", done: false },
          { id: "6.3.3", title: "Database optimization", done: false },
        ],
      },
      {
        id: "6.4",
        title: "6.4 Security",
        items: [
          { id: "6.4.1", title: "Sandboxed execution for all tools", done: false },
          { id: "6.4.2", title: "API key management & rotation", done: false },
          { id: "6.4.3", title: "Audit logging", done: false },
        ],
      },
      {
        id: "6.5",
        title: "6.5 Quality Assurance",
        items: [
          { id: "6.5.1", title: "Tool output validation (per-tool validators)", done: false },
          { id: "6.5.2", title: "Cross-agent consistency checks (product name, feature alignment)", done: false },
          { id: "6.5.3", title: "Feedback collection per artifact (1-5 rating)", done: false },
        ],
      },
      {
        id: "6.6",
        title: "6.6 Multi-Session Context",
        items: [
          { id: "6.6.1", title: "Session history & workflow linking (follow-up, continuation, derived)", done: false },
          { id: "6.6.2", title: "Follow-up request processing (reuse artifacts or generate new)", done: false },
          { id: "6.6.3", title: "Context window management (compression for long sessions)", done: false },
        ],
      },
      {
        id: "6.7",
        title: "6.7 Testing Suite",
        items: [
          { id: "6.7.1", title: "Unit tests (intent router, queue processing, dependency order)", done: false },
          { id: "6.7.2", title: "Integration tests (full swarm execution, artifact generation)", done: false },
          { id: "6.7.3", title: "E2E tests (voice-to-artifacts flow)", done: false },
        ],
      },
      {
        id: "6.8",
        title: "6.8 Analytics & Monitoring",
        items: [
          { id: "6.8.1", title: "Domain usage metrics dashboard", done: false },
          { id: "6.8.2", title: "Agent performance stats (avg duration, success rate, tokens)", done: false },
          { id: "6.8.3", title: "Cost analytics (by domain, provider, model)", done: false },
        ],
      },
      {
        id: "6.9",
        title: "6.9 Documentation",
        items: [
          { id: "6.9.1", title: "API docs", done: false },
          { id: "6.9.2", title: "User guides", done: false },
          { id: "6.9.3", title: "Developer tutorials", done: false },
        ],
      },
    ],
  },
];

const migrationItems: BacklogItem[] = [
  { id: "mig-1", title: "Tag existing workflows as domain: 'software'", done: false },
  { id: "mig-2", title: "Migrate agent configs to Software Swarm format", done: false },
  { id: "mig-3", title: "Feature flags for gradual rollout (each phase behind a flag)", done: false },
  { id: "mig-4", title: "No breaking changes to existing API", done: false },
  { id: "mig-5", title: "Backward compatible — current V3 workflows keep working", done: false },
];

const performanceTargets = [
  { metric: "Sandbox Startup", current: "2–5s (WebContainers)", target: "0s (almostnode)" },
  { metric: "Agent Pipeline", current: "5.5 min (20 agents)", target: "3–5 min (parallel)" },
  { metric: "Domain Switch", current: "Manual", target: "Automatic (Intent Router)" },
  { metric: "Tool Execution", current: "N/A", target: "<5s" },
  { metric: "Bundle Size", current: "~2MB", target: "~500KB" },
  { metric: "Supported Domains", current: "1 (software)", target: "5+" },
  { metric: "Uptime", current: "—", target: "99.9% (circuit breakers)" },
  { metric: "Avg Cost/Workflow", current: "—", target: "<$10" },
];

const newTables = [
  "domains", "swarms", "tools", "executionPlans", "toolExecutions",
  "checkpoints", "toolApprovals", "workflowLinks", "domainAnalytics",
  "agentPerformance", "costTracking", "artifactFeedback",
];

// ── Components ─────────────────────────────────────────────────

function ItemCheckbox({ item }: { item: BacklogItem }) {
  return (
    <div className="flex items-start gap-2.5 py-1">
      {item.done ? (
        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
      ) : (
        <Circle className="w-4 h-4 text-gray-300 mt-0.5 shrink-0" />
      )}
      <span className={`text-sm leading-relaxed ${item.done ? "text-gray-400 line-through" : "text-gray-700"}`}>
        {item.title}
      </span>
    </div>
  );
}

function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="mt-3 rounded-md border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-100 border-b border-gray-200">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-gray-500">
          <Code2 className="w-3 h-3" /> TypeScript
        </span>
        <button onClick={handleCopy} className="inline-flex items-center gap-1 text-[10px] text-gray-400 hover:text-gray-700 transition-colors">
          {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="px-3 py-2.5 bg-gray-950 text-gray-200 text-[11px] font-mono leading-relaxed overflow-x-auto whitespace-pre">
        {code}
      </pre>
    </div>
  );
}

function SectionCard({ section }: { section: SubSection }) {
  const [expanded, setExpanded] = useState(false);
  const doneCount = section.items.filter((i) => i.done).length;
  const total = section.items.length;

  return (
    <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
      >
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
        )}
        <span className="flex-1 text-sm font-medium text-gray-900">{section.title}</span>
        <span className="text-[10px] font-mono text-gray-400 shrink-0">{doneCount}/{total}</span>
        <ProgressPill done={doneCount} total={total} />
      </button>
      {expanded && (
        <div className="border-t border-gray-100 px-4 py-3 bg-gray-50/50 space-y-1">
          {section.items.map((item) => (
            <ItemCheckbox key={item.id} item={item} />
          ))}
          {section.codeBlock && <CodeBlock code={section.codeBlock} />}
        </div>
      )}
    </div>
  );
}

function ProgressPill({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? (done / total) * 100 : 0;
  return (
    <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden shrink-0">
      <div
        className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? "bg-green-500" : pct > 0 ? "bg-blue-500" : "bg-gray-200"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function PhaseCard({ phase, defaultExpanded }: { phase: Phase; defaultExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(defaultExpanded ?? false);
  const allItems = phase.sections.flatMap((s) => s.items);
  const doneCount = allItems.filter((i) => i.done).length;
  const total = allItems.length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors text-left"
      >
        {expanded ? (
          <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />
        ) : (
          <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-gray-900">{phase.title}</h2>
            <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{phase.weeks}</span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{phase.subtitle}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-gray-600">{pct}%</span>
          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? "bg-green-500" : pct > 0 ? "bg-black" : "bg-gray-200"}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-[10px] font-mono text-gray-400">{doneCount}/{total}</span>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 space-y-4">
          <div className="space-y-2">
            {phase.sections.map((section) => (
              <SectionCard key={section.id} section={section} />
            ))}
          </div>
          {phase.deliverables.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-2">Deliverables</p>
              <div className="flex flex-wrap gap-2">
                {phase.deliverables.map((d, i) => (
                  <span key={i} className="px-2.5 py-1 bg-gray-100 border border-gray-200 rounded-full text-[11px] text-gray-600 font-medium">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────

export default function BacklogPage() {
  const { isAdmin, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPhase, setFilterPhase] = useState<string>("all");

  const allItems = phases.flatMap((p) => p.sections.flatMap((s) => s.items));
  const totalItems = allItems.length;
  const doneItems = allItems.filter((i) => i.done).length;
  const globalPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  const filteredPhases = useMemo(() => {
    let result = phases;
    if (filterPhase !== "all") {
      result = result.filter((p) => p.id === filterPhase);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result
        .map((p) => ({
          ...p,
          sections: p.sections
            .map((s) => ({
              ...s,
              items: s.items.filter((i) => i.title.toLowerCase().includes(q)),
            }))
            .filter((s) => s.items.length > 0 || s.title.toLowerCase().includes(q)),
        }))
        .filter((p) => p.sections.length > 0 || p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q));
    }
    return result;
  }, [filterPhase, searchQuery]);

  if (authLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center gap-4 text-gray-500">
        <ShieldAlert className="w-12 h-12" />
        <p className="text-lg font-medium">Admin access required</p>
        <button onClick={() => router.push("/home")} className="text-sm underline text-gray-400 hover:text-black">
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col">
      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Genesis Core Backlog</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {totalItems} items · {doneItems} done · {totalItems - doneItems} remaining
              </p>
            </div>
          </div>

          {/* Global progress */}
          <div className="hidden md:flex items-center gap-3 min-w-[200px]">
            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-black rounded-full transition-all duration-500" style={{ width: `${globalPct}%` }} />
            </div>
            <span className="text-xs font-semibold text-gray-600">{globalPct}%</span>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="px-8 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search backlog items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-black transition-colors placeholder:text-gray-400"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <select
            value={filterPhase}
            onChange={(e) => setFilterPhase(e.target.value)}
            className="pl-8 pr-8 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:border-black appearance-none cursor-pointer"
          >
            <option value="all">All Phases</option>
            {phases.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-8 py-6 space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="border border-blue-200 bg-blue-50/50 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Total Items</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{totalItems}</p>
          </div>
          <div className="border border-green-200 bg-green-50/50 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Completed</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{doneItems}</p>
          </div>
          <div className="border border-gray-200 bg-gray-50/50 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Phases</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{phases.length}</p>
          </div>
          <div className="border border-amber-200 bg-amber-50/50 rounded-xl px-4 py-3">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Remaining</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{totalItems - doneItems}</p>
          </div>
        </div>

        {/* Phases */}
        <div className="space-y-4">
          {filteredPhases.map((phase, i) => (
            <PhaseCard key={phase.id} phase={phase} defaultExpanded={i === 0 && filterPhase === "all"} />
          ))}
          {filteredPhases.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No items match your search</p>
            </div>
          )}
        </div>

        {/* Performance Targets */}
        <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gray-500" />
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Performance Targets</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-5 py-2.5 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Metric</th>
                  <th className="text-left px-5 py-2.5 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Current (V3)</th>
                  <th className="text-left px-5 py-2.5 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Target (V4)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {performanceTargets.map((row) => (
                  <tr key={row.metric} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-2.5 font-medium text-gray-900">{row.metric}</td>
                    <td className="px-5 py-2.5 text-gray-500 font-mono text-xs">{row.current}</td>
                    <td className="px-5 py-2.5 text-green-700 font-mono text-xs font-semibold">{row.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* New DB Tables */}
        <div className="border border-gray-200 rounded-xl bg-white px-5 py-4">
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-3">New Database Tables Required</p>
          <div className="flex flex-wrap gap-2">
            {newTables.map((t) => (
              <span key={t} className="px-2.5 py-1 bg-gray-950 text-gray-200 rounded text-[11px] font-mono">{t}</span>
            ))}
          </div>
        </div>

        {/* Migration Strategy */}
        <div className="border border-gray-200 rounded-xl bg-white px-5 py-4">
          <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-3">Migration Strategy</p>
          <div className="space-y-1">
            {migrationItems.map((item) => (
              <ItemCheckbox key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
