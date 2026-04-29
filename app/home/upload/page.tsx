"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useAction } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useAuth } from "../../auth/AuthProvider";
import { cn } from "@/lib/utils";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  Loader2,
  AlertTriangle,
  FileCheck2,
} from "lucide-react";

// Extend Window to include pdfjsLib
declare global {
  interface Window {
    pdfjsLib: {
      getDocument: (params: { data: ArrayBuffer }) => { promise: Promise<PDFDocument> };
      GlobalWorkerOptions: { workerSrc: string };
    };
  }
}

interface PDFDocument {
  numPages: number;
  getPage: (num: number) => Promise<PDFPage>;
  destroy: () => void;
}

interface PDFPage {
  getTextContent: () => Promise<{ items: Array<{ str: string }> }>;
}

type Phase = "idle" | "extracting" | "generating";

// PDF.js worker URL
const PDFJS_WORKER_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const PDFJS_CDN_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";

export default function UploadPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [phase, setPhase] = useState<Phase>("idle");
  const [projectName, setProjectName] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [extractionProgress, setExtractionProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pdfJsLoaded, setPdfJsLoaded] = useState(false);

  const createWorkflow = useMutation(api.workflows.createWorkflow);
  const updateUploadedDocument = useMutation(api.workflows.updateUploadedDocument);
  const runDiscoveryPipeline = useAction(api.actions.runDiscoveryPipeline);

  // Load PDF.js from CDN on mount
  useEffect(() => {
    // Check if already loaded
    if (typeof window !== "undefined" && window.pdfjsLib) {
      setPdfJsLoaded(true);
      return;
    }

    // Create script element
    const script = document.createElement("script");
    script.src = PDFJS_CDN_URL;
    script.async = true;
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
        setPdfJsLoaded(true);
        console.log("[PDF.js] Loaded successfully");
      }
    };
    script.onerror = () => {
      console.error("[PDF.js] Failed to load from CDN");
      setError("Failed to load PDF.js library. Please refresh the page.");
    };
    document.head.appendChild(script);

    return () => {
      // Cleanup script if component unmounts before load
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  // ── File validation ───────────────────────────────────────────────────────

  const validateFile = (file: File): string | null => {
    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const validExtensions = [".pdf", ".doc", ".docx"];
    const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));

    // Check both MIME type and extension
    const isValidType = validTypes.includes(file.type) || validExtensions.includes(fileExtension);
    if (!isValidType) {
      return "Only PDF or DOCX files are supported.";
    }
    if (file.size > 10 * 1024 * 1024) {
      return "File must be under 10 MB.";
    }
    return null;
  };

  const handleFileSelect = (file: File) => {
    const err = validateFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setExtractedText("");
    setUploadedFile(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  };

  // ── Client-side PDF text extraction (reference: pdf-extractor project) ─────

  const extractTextFromPdf = useCallback(async (file: File): Promise<string> => {
    if (!pdfJsLoaded || !window.pdfjsLib) {
      throw new Error("PDF.js library not loaded. Please refresh and try again.");
    }

    console.log("[ExtractPDF] Starting extraction for:", file.name);
    const arrayBuffer = await file.arrayBuffer();

    const pdf = await window.pdfjsLib.getDocument({
      data: arrayBuffer,
    }).promise;

    console.log("[ExtractPDF] PDF loaded, pages:", pdf.numPages);
    setExtractionProgress({ current: 0, total: pdf.numPages });

    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: { str: string }) => item.str)
        .join(" ");
      fullText += `[Page ${i}]\n${pageText}\n\n`;
      setExtractionProgress((prev) => ({ ...prev, current: i }));
    }

    console.log("[ExtractPDF] Extraction complete, length:", fullText.length);
    return fullText.trim();
  }, [pdfJsLoaded]);

  // ── Extract + generate ────────────────────────────────────────────────────

  const handleGenerate = useCallback(async () => {
    if (!uploadedFile) return;
    setError(null);
    setPhase("extracting");

    try {
      let text: string;
      const isPdf = uploadedFile.type === "application/pdf" ||
        uploadedFile.name.toLowerCase().endsWith(".pdf");

      // 1. Extract text - use client-side for PDF, server-side for DOCX
      if (isPdf) {
        // Client-side extraction for PDF (reference approach)
        text = await extractTextFromPdf(uploadedFile);
      } else {
        // Server-side extraction for DOCX/DOC
        const form = new FormData();
        form.append("file", uploadedFile);
        const res = await fetch("/api/extract-pdf", { method: "POST", body: form });
        const data = await res.json();
        if (!res.ok || !data.text) {
          throw new Error(data.error || "Could not extract text from file.");
        }
        text = data.text;
      }

      if (!text || text.trim().length < 50) {
        throw new Error("Extracted text is too short. Please ensure the document contains readable text.");
      }

      setExtractedText(text);
      setPhase("generating");

      // 2. Create workflow with project name
      const name = projectName.trim();
      const result = await createWorkflow({
        userId: user?.email || "demo-user",
        userEmail: user?.email,
        workflowName: name || uploadedFile.name.replace(/\.[^/.]+$/, ""),
        productName: name || undefined,
      });
      const wfId = result.workflowId;

      console.log("[Upload] Created workflow:", wfId, "with name:", name || uploadedFile.name);

      // 3. Save document to workflow
      await updateUploadedDocument({
        workflowId: wfId,
        documentText: text,
        documentName: uploadedFile.name,
      });

      console.log("[Upload] Saved document text to workflow");

      // 4. Fire pipeline in background, navigate immediately
      runDiscoveryPipeline({ workflowId: wfId }).catch(console.error);

      // Navigate to workflows page
      router.push("/home/workflows");

    } catch (err) {
      console.error("[Upload] Error:", err);
      setError(err instanceof Error ? err.message : String(err));
      setPhase("idle");
    }
  }, [uploadedFile, user, projectName, createWorkflow, updateUploadedDocument, runDiscoveryPipeline, router, extractTextFromPdf]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const isLoading = phase === "extracting" || phase === "generating";

  return (
    <div className="min-h-full flex flex-col">

      {/* Page header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <h1 className="text-xl font-semibold text-gray-900">Upload Document</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Upload a PDF or DOCX and we&apos;ll generate all 20 SDLC artifacts
        </p>
      </div>

      <div className="flex-1 px-4 sm:px-6 py-4 w-full">

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* PDF.js loading indicator */}
        {!pdfJsLoaded && (
          <div className="mb-6 flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-xl text-sm text-yellow-700">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading PDF library...</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

          {/* Drop zone */}
          {!uploadedFile ? (
            <label
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={cn(
                "flex flex-col items-center justify-center w-full h-72 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200",
                dragOver
                  ? "border-gray-900 bg-gray-50"
                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/50",
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-colors",
                dragOver ? "bg-gray-900" : "bg-gray-100",
              )}>
                <Upload className={cn("w-5 h-5", dragOver ? "text-white" : "text-gray-400")} />
              </div>
              <p className="text-sm font-semibold text-gray-700">
                {dragOver ? "Drop to upload" : "Drag & drop your file here"}
              </p>
              <p className="text-xs text-gray-400 mt-1">or click to browse</p>
              <p className="text-xs text-gray-300 mt-3">PDF, DOCX — max 10 MB</p>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={handleInputChange}
                disabled={isLoading || !pdfJsLoaded}
              />
            </label>
          ) : (
            <div className="p-6">
              {/* File card */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {uploadedFile.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatSize(uploadedFile.size)}
                    {uploadedFile.type === "application/pdf" ? " · PDF" : " · DOCX"}
                  </p>
                </div>
                {!isLoading && (
                  <button
                    onClick={() => { setUploadedFile(null); setExtractedText(""); setProjectName(""); }}
                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Progress states */}
              {phase === "extracting" && (
                <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-blue-50 border border-blue-100 rounded-xl">
                  <Loader2 className="w-4 h-4 text-blue-500 animate-spin flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Extracting text…</p>
                    <p className="text-xs text-blue-500 mt-0.5">
                      {extractionProgress.total > 0
                        ? `Page ${extractionProgress.current} of ${extractionProgress.total}`
                        : "Reading your document"}
                    </p>
                  </div>
                </div>
              )}

              {phase === "generating" && (
                <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-100 rounded-xl">
                  <Loader2 className="w-4 h-4 text-green-600 animate-spin flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-green-800">Launching pipeline…</p>
                    <p className="text-xs text-green-600 mt-0.5">Taking you to your workflows</p>
                  </div>
                </div>
              )}

              {/* Extracted preview — shown briefly before generating kicks in */}
              {extractedText && phase === "idle" && (
                <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-1.5 mb-2">
                    <FileCheck2 className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs text-gray-500 font-medium">
                      {extractedText.length.toLocaleString()} characters extracted
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed line-clamp-3">
                    {extractedText.substring(0, 200)}…
                  </p>
                </div>
              )}

              {/* Project name + Generate button */}
              {!isLoading && (
                <div className="mt-4 flex flex-col gap-3">
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Project name (e.g. MedTrack AI)"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 placeholder:text-gray-300 transition-colors"
                  />
                  <button
                    onClick={handleGenerate}
                    disabled={!uploadedFile || !pdfJsLoaded}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gray-900 text-white font-semibold text-sm rounded-xl hover:bg-gray-800 shadow-sm transition-all disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Generate Artifacts
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* What happens next */}
        {!uploadedFile && (
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[
              { step: "1", label: "Upload", desc: "Drop your PDF or DOCX" },
              { step: "2", label: "Extract", desc: "We read and parse the content" },
              { step: "3", label: "Generate", desc: "20 SDLC agents run in parallel" },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-7 h-7 rounded-full bg-gray-100 text-xs font-bold text-gray-500 flex items-center justify-center mx-auto mb-2">
                  {s.step}
                </div>
                <p className="text-xs font-semibold text-gray-700">{s.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
