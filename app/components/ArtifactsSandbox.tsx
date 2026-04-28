"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { Transcript } from "ultravox-client";
import TranscriptView from "./TranscriptView";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import ArtifactRenderer from "./artifact-renderer";
import ShareButton from "./ShareButton";
import ArtifactScrollMorph, {
  convertToArtifactData,
} from "./ui/ArtifactScrollMorph";
import MockupView from "./SimpleMockupView";
import {
  FileText,
  ChevronRight,
  Copy,
  Check,
  Target,
  Compass,
  Zap,
  Server,
  Layers,
  Layout,
  ChevronDown,
  Download,
  Eye,
  Loader2,
  Archive,
  AlertCircle,
  Pencil,
  X,
  Save,
  History,
} from "lucide-react";
import JSZip from "jszip";
import { getArtifactFileMetadata, cn } from "@/lib/utils";
import { marked } from "marked";

interface ArtifactsSandboxProps {
  workflowId?: Id<"workflows">;
  transcripts: Transcript[];
  /** Optional version number to view artifacts at a specific version (for version history) */
  versionNumber?: number;
}
const EMPTY_ARTIFACTS: any[] = [];

// Minimum time to show loading state (prevents flash)
const MIN_LOADING_TIME_MS = 500;

const CATEGORIES = [
  {
    id: "strategy",
    label: "Strategy",
    icon: Target,
    types: ["vision", "personas", "roadmap", "gtm"],
  },
  {
    id: "planning",
    label: "Planning",
    icon: FileText,
    types: [
      "useCases",
      "uiFlows",
      "syntheticData",
      "prd",
      "brd",
      "functionalRequirements",
      "bom",
      "implementationPlan",
    ],
  },
  {
    id: "technical",
    label: "Technical",
    icon: Server,
    types: [
      "techArchitecture",
      "databaseDesign",
      "apiDesign",
      "securitySpec",
      "devops",
      "testingStrategy",
    ],
  },
  {
    id: "design",
    label: "Design",
    icon: Layout,
    types: ["mockup", "styleGuide"],
  },
];

const ARTIFACT_DISPLAY_NAMES: Record<string, string> = {
  gtm: "GTM",
  prd: "PRD",
  brd: "BRD",
  bom: "BOM",
  apiDesign: "API Design",
  devops: "DevOps",
};

const getArtifactLabel = (type: string) =>
  ARTIFACT_DISPLAY_NAMES[type] ?? type.replace(/([A-Z])/g, " $1");

// Format version display as v{workflowVersion}-v{documentVersion}
const formatVersionDisplay = (workflowVersion: number, documentVersion: number) => {
  return `v${workflowVersion}-v${documentVersion}`;
};

const ARTIFACT_TO_AGENT_ID: Record<string, string> = {
  vision: "agent-01-vision",
  personas: "agent-02-personas",
  useCases: "agent-03-useCases",
  roadmap: "agent-04-roadmap",
  gtm: "agent-05-gtm",
  uiFlows: "agent-06-uiFlows",
  syntheticData: "agent-07-syntheticData",
  prd: "agent-08-prd",
  techArchitecture: "agent-09-techArchitecture",
  databaseDesign: "agent-10-databaseDesign",
  apiDesign: "agent-11-apiDesign",
  securitySpec: "agent-12-securitySpec",
  devops: "agent-13-devops",
  testingStrategy: "agent-14-testingStrategy",
  mockup: "agent-15-mockup",
  styleGuide: "agent-16-styleGuide",
  brd: "agent-17-brd",
  functionalRequirements: "agent-18-functionalRequirements",
  bom: "agent-19-bom",
  implementationPlan: "agent-20-implementationPlan",
};

export default function ArtifactsSandbox({
  workflowId,
  transcripts,
  versionNumber,
}: ArtifactsSandboxProps) {
  const [selectedType, setSelectedType] = useState<string>("overview");
  const [copied, setCopied] = useState(false);
  const [expandedCats, setExpandedCats] = useState<string[]>([
    "strategy",
    "planning",
  ]);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Artifact version tracking (document-level versions like v1, v2 of PRD)
  const [selectedArtifactVersion, setSelectedArtifactVersion] = useState<number | null>(null);
  const [versionDropdownOpen, setVersionDropdownOpen] = useState(false);
  const versionDropdownRef = useRef<HTMLDivElement>(null);

  // Update artifact mutation
  const updateArtifactMutation = useMutation(api.artifacts.updateArtifactByType);

  // Fetch all versions of the currently selected artifact type
  // Pass workflowVersionNumber to get document versions specific to that workflow version
  const artifactVersionsQuery = useQuery(
    api.artifacts.listArtifactVersions,
    workflowId && selectedType !== "overview" && versionNumber !== undefined
      ? { workflowId: workflowId, type: selectedType, workflowVersionNumber: versionNumber }
      : workflowId && selectedType !== "overview"
        ? { workflowId: workflowId, type: selectedType }
        : "skip"
  );

  // Reset artifact version selection when changing document type
  useEffect(() => {
    setSelectedArtifactVersion(null);
  }, [selectedType]);

  // Close version dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (versionDropdownRef.current && !versionDropdownRef.current.contains(event.target as Node)) {
        setVersionDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Wrapper for setSelectedType that exits edit mode when switching documents
  const handleSelectType = (type: string) => {
    if (isEditing) {
      setIsEditing(false);
      setEditedContent("");
    }
    setSelectedType(type);
  };

  // Track version loading state with minimum display time to prevent flash
  const [isVersionLoading, setIsVersionLoading] = useState(false);
  const [loadingVersionNumber, setLoadingVersionNumber] = useState<number | null>(null);
  const loadingStartTimeRef = useRef<number | null>(null);
  const prevVersionNumberRef = useRef<number | undefined>(versionNumber);

  // Fetch artifacts - pass versionNumber to get artifacts for a specific workflow version
  // When versionNumber is undefined, gets artifacts from the latest workflow version
  const artifactsQueryArgs = useMemo(() => {
    if (!workflowId) return "skip" as const;
    if (versionNumber !== undefined) {
      return { workflowId, workflowVersionNumber: versionNumber };
    }
    return { workflowId };
  }, [workflowId, versionNumber]);

  const artifactsQuery = useQuery(
    api.artifacts.listArtifacts,
    artifactsQueryArgs,
  );

  // Debug logging for version changes
  useEffect(() => {
    console.log(`[ArtifactsSandbox] versionNumber changed to:`, versionNumber);
    console.log(`[ArtifactsSandbox] query args:`, artifactsQueryArgs);
    console.log(`[ArtifactsSandbox] artifactsQuery:`, artifactsQuery?.length ?? 'loading');
  }, [versionNumber, artifactsQueryArgs, artifactsQuery]);

  // Track version changes and show loading state
  useEffect(() => {
    const versionChanged = prevVersionNumberRef.current !== versionNumber;
    prevVersionNumberRef.current = versionNumber;

    if (versionChanged && versionNumber !== undefined) {
      // Start loading state
      setIsVersionLoading(true);
      setLoadingVersionNumber(versionNumber);
      loadingStartTimeRef.current = Date.now();
    }
  }, [versionNumber]);

  // Clear loading state after minimum time and when data arrives
  useEffect(() => {
    if (!isVersionLoading) return;

    const elapsed = loadingStartTimeRef.current ? Date.now() - loadingStartTimeRef.current : MIN_LOADING_TIME_MS;
    const remaining = Math.max(0, MIN_LOADING_TIME_MS - elapsed);

    const timer = setTimeout(() => {
      // Only clear if we have data
      if (artifactsQuery !== undefined) {
        setIsVersionLoading(false);
        setLoadingVersionNumber(null);
      }
    }, remaining);

    return () => clearTimeout(timer);
  }, [isVersionLoading, versionNumber, artifactsQuery]);

  // Track when we're loading artifacts (Convex query in progress)
  const isConvexLoading = artifactsQuery === undefined;

  // Combined loading state - show loading if either condition is true
  const isLoadingHistorical = isVersionLoading || isConvexLoading;

  // Use artifacts from query
  const artifacts = useMemo(() => {
    const result = artifactsQuery ?? EMPTY_ARTIFACTS;
    console.log(`[ArtifactsSandbox] Using artifacts:`, 
      result.map((a: any) => `${a.type}:v${a.version}`));
    return result;
  }, [artifactsQuery]);

  const isViewingHistorical = versionNumber !== undefined;

  // Get the currently viewed artifact (either specific version or current)
  const viewedArtifact = useMemo(() => {
    if (!artifacts || selectedType === "overview") return null;
    
    if (selectedArtifactVersion !== null && artifactVersionsQuery) {
      // Find the specific version
      return artifactVersionsQuery.find((a: any) => a.version === selectedArtifactVersion) ?? null;
    }
    
    // Return current version
    return artifacts.find((a: any) => a.type === selectedType) ?? null;
  }, [artifacts, selectedType, selectedArtifactVersion, artifactVersionsQuery]);

  // Check if viewing a historical artifact version (not the latest)
  const isViewingArtifactHistory = useMemo(() => {
    if (!artifactVersionsQuery || artifactVersionsQuery.length === 0) return false;
    const latestVersion = Math.max(...artifactVersionsQuery.map((a: any) => a.version));
    return selectedArtifactVersion !== null && selectedArtifactVersion !== latestVersion;
  }, [artifactVersionsQuery, selectedArtifactVersion]);

  const workflow = useQuery(
    api.workflows.getWorkflow,
    workflowId ? { workflowId } : "skip",
  );

  // Get workflow version number from workflow group
  const workflowVersionNumber = useMemo(() => {
    if (!workflow || !workflow.workflowGroupId) return 1;
    // We'll need to fetch the workflow group to get the version
    // For now, default to 1
    return 1;
  }, [workflow]);

  const executions =
    useQuery(
      api.agentExecutions.listByWorkflow,
      workflowId ? { workflowId } : "skip",
    ) ?? EMPTY_ARTIFACTS;

  // Move all useMemo hooks before any early returns to satisfy React hooks rules
  const currentArtifact = React.useMemo(
    () => artifacts.find((a: any) => a.type === selectedType),
    [artifacts, selectedType],
  );

  const currentExecution = React.useMemo(() => {
    if (!currentArtifact) return undefined;
    const byArtifactId = executions.find(
      (execution: any) => execution.outputArtifactId === currentArtifact._id,
    );
    if (byArtifactId) return byArtifactId;

    const mappedAgentId = ARTIFACT_TO_AGENT_ID[currentArtifact.type];
    return executions.find(
      (execution: any) => execution.agentId === mappedAgentId,
    );
  }, [currentArtifact, executions]);

  const lineageRows = React.useMemo(() => {
    return [...executions]
      .sort(
        (a: any, b: any) => (a.executionNumber || 0) - (b.executionNumber || 0),
      )
      .map((execution: any) => {
        const outputArtifact = artifacts.find(
          (artifact: any) => artifact._id === execution.outputArtifactId,
        );
        return {
          agentId: execution.agentId,
          executionNumber: execution.executionNumber,
          status: execution.status,
          contextId: execution.contextId,
          contextVersion: execution.contextVersion,
          parentContextId: execution.parentContextId,
          regenerationCount: execution.regenerationCount || 0,
          validationPassed: execution.validationPassed,
          outputType: outputArtifact?.type || "n/a",
        };
      });
  }, [executions, artifacts]);

  const shortId = (id?: string) => (id ? `${id.slice(0, 10)}...` : "n/a");

  const toggleCat = (catId: string) => {
    setExpandedCats((prev) =>
      prev.includes(catId)
        ? prev.filter((id) => id !== catId)
        : [...prev, catId],
    );
  };

  // Show loading state when switching versions (after all hooks)
  if (isLoadingHistorical) {
    return (
      <div className="bg-white flex overflow-hidden h-full border border-gray-200 rounded-2xl shadow-md">
        <div className="w-72 border-r border-gray-200 bg-white flex flex-col print:hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-2 text-black mb-2">
              <Compass className="w-4 h-4" />
              <span className="text-[10px] uppercase tracking-[0.25em] font-semibold">
                Workspace
              </span>
            </div>
            <div className="h-2 w-24 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="flex-1 p-4 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-white">
          <div className="text-center max-w-sm px-6">
            <div className="relative mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto">
                <Archive className="w-8 h-8 text-blue-500" />
              </div>
              <Loader2 className="w-5 h-5 text-blue-500 animate-spin absolute -bottom-1 -right-1 bg-white rounded-full p-1" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Loading Version {loadingVersionNumber ?? versionNumber}
            </h3>
            <p className="text-sm text-gray-500">
              Retrieving historical snapshot of documents from this version...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Artifacts are automatically tracked by React state

  const handleDownloadAll = async () => {
    if (artifacts.length === 0) return;
    setIsDownloadingAll(true);

    // Use requestAnimationFrame to prevent visual glitches
    await new Promise(resolve => requestAnimationFrame(resolve));

    // Track success/failure for reporting
    const failedPdfs: { type: string; error: string }[] = [];
    const successfulPdfs: string[] = [];

    try {
      const zip = new JSZip();
      
      // Store PDF data to add after all generation completes
      const pdfData: { filename: string; data: Uint8Array }[] = [];
      
      // Helper function to generate PDF with retry
      const generatePdfWithRetry = async (artifact: any, retryCount = 0): Promise<{ filename: string; data: Uint8Array } | null> => {
        const { filename, content } = getArtifactFileMetadata(
          artifact.type,
          artifact.title,
          artifact.content,
        );
        
        // Prepare content for PDF - handle special formats
        let pdfContent = content;
        
        // For XML content (useCases, uiFlows), format it as code block for better PDF rendering
        if (content.includes('<use_cases') || content.includes('<ui_flows')) {
          pdfContent = `\`\`\`xml\n${content}\n\`\`\``;
        }
        
        // For JSON content (syntheticData), format it as code block
        if (artifact.type === 'syntheticData' && content.trim().startsWith('{')) {
          pdfContent = `\`\`\`json\n${content}\n\`\`\``;
        }
        
        // For mockup HTML, create readable summary
        if (artifact.type === 'mockup' && content.includes('<!DOCTYPE')) {
          pdfContent = `# ${artifact.title || 'Mockup'}\n\nThis is an interactive HTML mockup. See the .html file for the full version.\n\n---\n\n## HTML Source\n\`\`\`html\n${content.substring(0, 5000)}\n\`\`\``;
        }
        
        try {
          const response = await fetch("/api/generate-pdf", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: artifact.title || artifact.type,
              content: pdfContent,
              type: artifact.type,
            }),
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMsg = errorData.error || `HTTP ${response.status}`;
            
            // Retry once on failure
            if (retryCount < 1) {
              await new Promise(resolve => setTimeout(resolve, 500));
              return generatePdfWithRetry(artifact, retryCount + 1);
            }
            
            return { type: artifact.type, error: errorMsg } as any;
          }
          
          const data = await response.json();
          
          if (data.success && data.pdf) {
            // Convert base64 to Uint8Array
            const binaryString = atob(data.pdf);
            const bytes = new Uint8Array(binaryString.length);
            for (let j = 0; j < binaryString.length; j++) {
              bytes[j] = binaryString.charCodeAt(j);
            }
            
            const pdfFilename = filename.replace(/\.(md|html|json)$/, ".pdf");
            return { filename: pdfFilename, data: bytes };
          } else {
            return { type: artifact.type, error: "No PDF data returned" } as any;
          }
        } catch (pdfError) {
          const errorMsg = pdfError instanceof Error ? pdfError.message : String(pdfError);
          
          // Retry once on error
          if (retryCount < 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
            return generatePdfWithRetry(artifact, retryCount + 1);
          }
          
          return { type: artifact.type, error: errorMsg } as any;
        }
      };
      
      // Process artifacts sequentially
      for (const artifact of artifacts) {
        const { filename, content } = getArtifactFileMetadata(
          artifact.type,
          artifact.title,
          artifact.content,
        );
        
        // Add source files
        zip.file(filename, content);
        
        // Generate PDF
        const result = await generatePdfWithRetry(artifact);
        
        if (result && 'data' in result && result.data instanceof Uint8Array) {
          pdfData.push(result as { filename: string; data: Uint8Array });
          successfulPdfs.push(artifact.type);
        } else if (result && 'error' in result) {
          failedPdfs.push({ type: artifact.type, error: String(result.error) });
        }
        
        // Small delay between artifacts
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      // Create pdf folder and add all PDFs
      const pdfFolder = zip.folder("pdf");
      for (const { filename, data } of pdfData) {
        pdfFolder?.file(filename, data);
      }
      
      // Create html folder with styled HTML versions
      const htmlFolder = zip.folder("html");
      for (const artifact of artifacts) {
        const { filename, content } = getArtifactFileMetadata(
          artifact.type,
          artifact.title,
          artifact.content,
        );
        
        // Convert markdown to HTML if needed
        let htmlContent = content;
        if (filename.endsWith('.md')) {
          try {
            htmlContent = await marked(content) as string;
          } catch (e) {
            // If marked fails, wrap in pre tag
            htmlContent = `<pre>${content}</pre>`;
          }
        } else if (filename.endsWith('.json')) {
          htmlContent = `<pre><code class="language-json">${content}</code></pre>`;
        } else if (filename.endsWith('.xml')) {
          htmlContent = `<pre><code class="language-xml">${content}</code></pre>`;
        }
        
        // Create styled HTML document
        const styledHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${artifact.title || artifact.type}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
      line-height: 1.7;
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 30px;
      color: #1a1a1a;
      font-size: 14px;
      background: #fff;
    }
    .doc-header {
      border-bottom: 3px solid #000;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .doc-type {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      color: #666;
      margin-bottom: 10px;
      font-weight: 600;
    }
    .doc-title {
      font-size: 28px;
      font-weight: 700;
      color: #000;
      border-left: 4px solid #000;
      padding-left: 16px;
      line-height: 1.2;
    }
    h1 { font-size: 24px; font-weight: 700; margin: 30px 0 15px 0; padding-bottom: 10px; border-bottom: 2px solid #e5e5e5; }
    h2 { font-size: 20px; font-weight: 600; margin: 25px 0 12px 0; padding-bottom: 8px; border-bottom: 1px solid #e5e5e5; }
    h3 { font-size: 16px; font-weight: 600; margin: 20px 0 10px 0; }
    h4 { font-size: 14px; font-weight: 600; margin: 15px 0 8px 0; }
    p { margin-bottom: 14px; }
    code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; font-size: 13px; font-family: 'SF Mono', Monaco, monospace; }
    pre { background: #f5f5f5; padding: 16px; border-radius: 6px; overflow-x: auto; margin: 16px 0; }
    pre code { background: none; padding: 0; }
    table { border-collapse: collapse; width: 100%; margin: 16px 0; }
    th, td { border: 1px solid #ddd; padding: 10px 12px; text-align: left; }
    th { background: #f5f5f5; font-weight: 600; }
    tr:nth-child(even) { background: #fafafa; }
    blockquote { border-left: 4px solid #000; margin: 16px 0; padding: 12px 20px; background: #f9f9f9; }
    ul, ol { padding-left: 24px; margin: 12px 0; }
    li { margin-bottom: 6px; }
    hr { border: none; border-top: 1px solid #e5e5e5; margin: 24px 0; }
    a { color: #0066cc; text-decoration: none; }
    img { max-width: 100%; }
  </style>
</head>
<body>
  <div class="doc-header">
    <div class="doc-type">${artifact.type}</div>
    <div class="doc-title">${artifact.title || artifact.type}</div>
  </div>
  <div class="doc-content">
${htmlContent}
  </div>
</body>
</html>`;
        
        const htmlFilename = filename.replace(/\.(md|json|xml|html)$/, ".html");
        htmlFolder?.file(htmlFilename, styledHtml);
      }
      
      console.log(`PDFs generated: ${pdfData.length}/${artifacts.length}`);

      // Generate zip blob
      const blob = await zip.generateAsync({ type: "blob" });
      
      // Create download link without visual disruption
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `genesis-artifacts-${new Date().toISOString().split("T")[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      
      // Cleanup after a short delay to ensure download starts
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
      
      console.log(`Download complete: ${successfulPdfs.length} PDFs generated`);
    } catch (error) {
      console.error("Failed to download artifacts:", error);
    } finally {
      setIsDownloadingAll(false);
    }
  };

  const handleCopyCode = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ... rest of component ...

  return (
    <div className="bg-white flex overflow-hidden h-full border border-gray-200 rounded-2xl shadow-md">
      {/* Sidebar - Document Explorer */}
      <div className="w-72 border-r border-gray-200 bg-white flex flex-col print:hidden">
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2 text-black mb-2">
            <Compass className="w-4 h-4" />
            <span className="text-[10px] uppercase tracking-[0.25em] font-semibold">
              Workspace
            </span>
            {isViewingHistorical && (
              <span className="ml-auto text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                v{versionNumber}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-light tracking-tight text-black">
              Artifacts
            </h2>
            <button
              onClick={handleDownloadAll}
              disabled={isDownloadingAll || artifacts.length === 0}
              className={`p-2 rounded-md transition-colors ${
                artifacts.length > 0
                  ? "hover:bg-gray-200 text-gray-600 hover:text-black"
                  : "opacity-30 cursor-not-allowed text-gray-400"
              }`}
              title="Download All Artifacts (ZIP)"
            >
              <Download
                className={`w-4 h-4 ${isDownloadingAll ? "animate-bounce" : ""}`}
              />
            </button>
          </div>
          {isViewingHistorical && (
            <p className="text-[10px] text-amber-600 mt-1">
              Viewing historical version • {artifacts.length} artifacts
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-4 no-scrollbar">
          {/* Overview Tab */}
          <button
            onClick={() => handleSelectType("overview")}
            className={`w-full flex items-center gap-3 px-6 py-3 mb-2 text-sm transition-all border-l-2 ${
              selectedType === "overview"
                ? "text-black bg-gray-100 font-semibold border-black"
                : "text-gray-600 hover:bg-gray-50 border-transparent hover:border-gray-300"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Project Blueprint</span>
          </button>

          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isExpanded = expandedCats.includes(cat.id);
            const readyCount = cat.types.filter((t) =>
              artifacts.some((a: any) => a.type === t),
            ).length;

            return (
              <div key={cat.id} className="mb-2">
                <button
                  onClick={() => toggleCat(cat.id)}
                  className="w-full flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${readyCount === cat.types.length ? "text-black" : "text-gray-400"}`}
                    />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-black transition-colors">
                      {cat.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-500 font-semibold">
                      {readyCount}/{cat.types.length}
                    </span>
                    <ChevronDown
                      className={`w-3 h-3 text-gray-400 transition-transform duration-300 ${isExpanded ? "" : "-rotate-90"}`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-1 space-y-1">
                    {cat.types.map((type) => {
                      const isReady = artifacts.some(
                        (a: any) => a.type === type,
                      );
                      const isActive = selectedType === type;
                      return (
                        <button
                          key={type}
                          disabled={!isReady}
                          onClick={() => handleSelectType(type)}
                          className={`w-full flex items-center gap-3 pl-12 pr-6 py-2.5 text-xs transition-all relative ${
                            isActive
                              ? "text-black bg-gray-100 font-semibold"
                              : isReady
                                ? "text-gray-600 hover:text-black hover:bg-gray-50"
                                : "text-gray-300 cursor-not-allowed"
                          }`}
                        >
                          {isActive && (
                            <div className="absolute left-0 w-0.5 h-full bg-black" />
                          )}
                          <span className="capitalize flex-1 text-left">
                            {getArtifactLabel(type)}
                          </span>
                          {isReady ? (
                            <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                              v{artifacts.find((a: any) => a.type === type)?.version ?? 1}
                            </span>
                          ) : (
                            <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Pipeline Status Hook */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 print:hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-gray-700 font-semibold uppercase tracking-wider">
              Pipeline Status
            </span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`w-2 h-2 border ${
                    artifacts.length >= i * 4
                      ? "bg-black border-black"
                      : "bg-transparent border-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="text-[10px] text-gray-600 font-light">
            {artifacts.length < 20
              ? "Generating documents..."
              : "✓ All documents ready"}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Breadcrumbs / Actions */}
        <div className="h-16 border-b border-gray-200 flex items-center justify-between px-8 bg-white print:hidden">
          <div className="flex items-center gap-3 text-sm">
            {selectedType !== "overview" && (
              <button
                onClick={() => handleSelectType("overview")}
                className="flex items-center gap-2 text-gray-500 hover:text-black transition-colors"
              >
                <ChevronRight className="w-3 h-3 rotate-180" />
                <span className="text-xs font-medium">Back to Overview</span>
              </button>
            )}
            <span className="text-gray-500 font-light">
              Artifacts
            </span>
            <ChevronRight className="w-3 h-3 text-gray-400" />
            <span className="text-black font-medium capitalize">
              {getArtifactLabel(selectedType)}
            </span>
            {currentArtifact && (
              <span className="text-[10px] font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                v{currentArtifact.version}
              </span>
            )}
            {isViewingHistorical && (
              <span className="flex items-center gap-1.5 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded">
                <Eye className="w-3 h-3" />
                Historical View
              </span>
            )}
            {isEditing && (
              <span className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                <Pencil className="w-3 h-3" />
                Editing
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Document Version Dropdown */}
            {currentArtifact && artifactVersionsQuery && artifactVersionsQuery.length > 0 && !isEditing && (
              <div className="relative" ref={versionDropdownRef}>
                <button
                  onClick={() => setVersionDropdownOpen(!versionDropdownOpen)}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border rounded-lg transition-colors",
                    isViewingArtifactHistory
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "text-gray-600 bg-white border-gray-200 hover:bg-gray-50"
                  )}
                >
                  <History className="w-3.5 h-3.5" />
                  <span className="font-mono">v{viewedArtifact?.version ?? currentArtifact.version}</span>
                  {isViewingArtifactHistory && <Eye className="w-3 h-3" />}
                  <ChevronDown className={cn("w-3 h-3 transition-transform", versionDropdownOpen && "rotate-180")} />
                </button>

                {versionDropdownOpen && (
                  <div className="absolute top-full right-0 mt-1 w-64 bg-white border border-gray-200 rounded-xl shadow-lg z-50 py-1 max-h-72 overflow-y-auto">
                    <div className="px-3 py-2 border-b border-gray-100">
                      <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                        <FileText className="w-3.5 h-3.5" />
                        Document Versions
                      </div>
                    </div>
                    
                    {[...artifactVersionsQuery]
                      .sort((a: any, b: any) => (b.version ?? 1) - (a.version ?? 1))
                      .map((artifact: any) => {
                        const isSelected = artifact.version === (viewedArtifact?.version ?? currentArtifact.version);
                        const isLatest = artifact.version === Math.max(...artifactVersionsQuery.map((a: any) => a.version ?? 1));
                        
                        return (
                          <button
                            key={artifact._id}
                            onClick={() => {
                              if (isLatest) {
                                setSelectedArtifactVersion(null);
                              } else {
                                setSelectedArtifactVersion(artifact.version);
                              }
                              setVersionDropdownOpen(false);
                            }}
                            className={cn(
                              "w-full px-3 py-2.5 text-left hover:bg-gray-50 transition-colors",
                              isSelected && "bg-blue-50"
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <span className={cn(
                                "inline-flex items-center justify-center w-6 h-5 text-xs font-mono rounded",
                                isSelected
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-gray-100 text-gray-600"
                              )}>
                                v{artifact.version}
                              </span>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-500">
                                  {artifact.updatedAt ? new Date(artifact.updatedAt).toLocaleString() : "Unknown date"}
                                </p>
                              </div>
                              {isLatest && (
                                <span className="text-[10px] text-green-600 font-medium">Latest</span>
                              )}
                              {isSelected && !isLatest && (
                                <Eye className="w-3 h-3 text-amber-500" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {currentArtifact && workflowId && !isEditing && (
              <ShareButton
                workflowId={workflowId}
                artifactId={currentArtifact._id}
                artifactType={selectedType}
              />
            )}
            {/* Edit button - enabled for all workflow versions, but only for latest document version */}
            {currentArtifact && !isViewingArtifactHistory && !isEditing && (
              <button
                onClick={() => {
                  setEditedContent(currentArtifact.content);
                  setIsEditing(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all text-xs font-medium uppercase tracking-wider"
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
            )}
            {/* Cancel edit button */}
            {isEditing && (
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditedContent("");
                }}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white hover:bg-red-600 transition-all text-xs font-medium uppercase tracking-wider"
              >
                <X className="w-3 h-3" />
                Cancel
              </button>
            )}
            {/* Show disabled edit button when viewing historical DOCUMENT version (not workflow version) */}
            {currentArtifact && isViewingArtifactHistory && !isEditing && (
              <button
                disabled
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-400 cursor-not-allowed text-xs font-medium uppercase tracking-wider"
                title="Cannot edit historical document versions. Switch to the latest document version to make changes."
              >
                <Pencil className="w-3 h-3" />
                Edit
              </button>
            )}
            {isEditing && (
              <button
                onClick={async () => {
                  if (!workflowId || !selectedType) return;
                  setIsSaving(true);
                  try {
                    await updateArtifactMutation({
                      workflowId,
                      type: selectedType,
                      content: editedContent,
                      // Pass the workflow version number so the edit is saved to the correct workflow version
                      workflowVersionNumber: versionNumber,
                    });
                    setIsEditing(false);
                    setEditedContent("");
                  } catch (error) {
                    console.error("Failed to save:", error);
                    alert("Failed to save changes. Please try again.");
                  } finally {
                    setIsSaving(false);
                  }
                }}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white hover:bg-green-700 transition-all text-xs font-medium uppercase tracking-wider disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-3 h-3" />
                    Save
                  </>
                )}
              </button>
            )}
            {currentArtifact && !isEditing && (
              <button
                onClick={() => handleCopyCode(viewedArtifact?.content ?? currentArtifact.content)}
                className="flex items-center gap-2 px-4 py-2 bg-black text-white hover:bg-gray-800 transition-all text-xs font-medium uppercase tracking-wider"
              >
                {copied ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>
        </div>

        {/* Artifact Content */}
        <div className="flex-1 overflow-hidden relative">
          {selectedType === "overview" ? (
            <div className="h-full w-full">
              <ArtifactScrollMorph
                artifacts={convertToArtifactData(artifacts)}
                onArtifactClick={(type) => handleSelectType(type)}
                completedCount={artifacts.length}
                totalCount={20}
              />
            </div>
          ) : (
            <div
              className={`absolute inset-0 scrollbar-dark ${selectedType === "mockup" ? "flex flex-col overflow-hidden" : "overflow-y-auto p-10"}`}
            >
              {!currentArtifact ? (
                <div className="h-full flex flex-col items-center justify-center text-genesis-muted space-y-6">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center relative">
                    <div className="absolute inset-0 rounded-full border border-genesis-primary/20 animate-ping" />
                    <Zap className="w-10 h-10 opacity-20 text-genesis-primary animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-white/20">
                      Awaiting Agent Output
                    </p>
                    <p className="text-sm opacity-40">
                      This artifact depends on previous agent stages.
                    </p>
                  </div>
                </div>
              ) : selectedType === "mockup" ? (
                /* Mockup: full-bleed sandbox — no max-width, no padding, fills entire area */
                <div className="flex-1 flex flex-col min-h-0">
                  <MockupView
                    workflowId={workflowId || ""}
                    projectName="Genesis"
                    version="v1.0"
                  />
                </div>
              ) : (
                <div className="max-w-5xl mx-auto">
                  {/* Context Lineage Banner */}
                  {currentExecution && (
                    <div className="mb-8 border border-gray-200 bg-gray-50 p-4">
                      <div className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold mb-2">
                        Context Lineage
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-gray-500">
                            Context ID:
                          </span>{" "}
                          <span className="font-mono text-gray-800">
                            {shortId(currentExecution?.contextId)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">
                            Version:
                          </span>{" "}
                          <span className="font-mono text-gray-800">
                            {currentExecution?.contextVersion ?? "n/a"}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">
                            Parent:
                          </span>{" "}
                          <span className="font-mono text-gray-800">
                            {shortId(currentExecution?.parentContextId)}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">
                            Regenerations:
                          </span>{" "}
                          <span className="font-mono text-gray-800">
                            {currentExecution?.regenerationCount ?? 0}
                          </span>
                        </div>
                      </div>
                      {Array.isArray(currentExecution?.validationIssues) &&
                        currentExecution.validationIssues.length > 0 && (
                          <div className="mt-3 text-xs text-amber-700">
                            Validation notes:{" "}
                            {currentExecution.validationIssues.join(" | ")}
                          </div>
                        )}
                    </div>
                  )}
                  
                  {/* Historical Version Banner */}
                  {isViewingArtifactHistory && viewedArtifact && (
                    <div className="mb-6 border border-amber-200 bg-amber-50 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-medium text-amber-700">
                          Viewing document version {viewedArtifact.version} (historical)
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedArtifactVersion(null)}
                        className="text-xs text-amber-700 hover:text-amber-800 font-medium underline"
                      >
                        Back to latest
                      </button>
                    </div>
                  )}
                  
                  {/* Edit Mode or Artifact Renderer */}
                  {isEditing ? (
                    <div className="flex flex-col h-full">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                          Editing {getArtifactLabel(selectedType)} - Markdown supported
                        </span>
                        <span className="text-xs text-gray-400">
                          {editedContent.length} characters
                        </span>
                      </div>
                      <textarea
                        ref={editTextareaRef}
                        value={editedContent}
                        onChange={(e) => setEditedContent(e.target.value)}
                        className="flex-1 w-full min-h-[500px] p-4 font-mono text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-gray-50"
                        placeholder="Enter document content..."
                      />
                    </div>
                  ) : (
                    <ArtifactRenderer
                      type={selectedType}
                      content={viewedArtifact?.content ?? currentArtifact.content}
                      title={viewedArtifact?.title ?? currentArtifact.title}
                      version={viewedArtifact?.version ?? currentArtifact.version}
                      updatedAt={viewedArtifact?.updatedAt ?? currentArtifact.updatedAt}
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
