"use client";

import React, {
  useState,
  useCallback,
  Suspense,
  useEffect,
  useRef,
} from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { startCall, endCall } from "@/lib/callFunctions";
import { CallConfig, ArtifactType } from "@/lib/types";
import demoConfig from "./demo-config";
import { Role, Transcript, UltravoxSessionStatus } from "ultravox-client";
import { PhoneIcon, PhoneOffIcon, Upload, X, FileText, Trash2, CheckCircle, Plus } from "lucide-react";
import { useMutation, useQuery, useAction } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import AIActivityVisualizer from "./components/AIActivityVisualizer";
import TranscriptView from "./components/TranscriptView";
import ArtifactsSandbox from "./components/ArtifactsSandbox";
import { createDiscoveryContext, appendToContext } from "@/lib/ultracontext";
import { validateConversation } from "@/lib/validation";
import ValidationWarningModal from "./components/ValidationWarningModal";
import { setSessionKeyIndex } from "@/lib/ultracontext";
import AppHeader from "./components/AppHeader";
import WorkflowLauncher from "./components/WorkflowLauncher";
import RecentWorkflows from "./components/RecentWorkflows";
import { useAuth } from "./auth/AuthProvider";

type AppMode = "focus" | "workspace";
const EMPTY_ARTIFACTS: any[] = [];

type SearchParamsProps = {
  showMuteSpeakerButton: boolean;
  modelOverride: string | undefined;
};

type SearchParamsHandlerProps = {
  children: (props: SearchParamsProps) => React.ReactNode;
};

function SearchParamsHandler({ children }: SearchParamsHandlerProps) {
  const searchParams = useSearchParams();
  const showMuteSpeakerButton = searchParams.get("showSpeakerMute") === "true";
  let modelOverride: string | undefined;

  if (searchParams.get("model")) {
    modelOverride = "fixie-ai/" + searchParams.get("model");
  }

  return children({ showMuteSpeakerButton, modelOverride });
}

export default function Home() {
  const router = useRouter();
  const { user: authUser } = useAuth();
  const [userLanguage, setUserLanguage] = useState<string>("en-IN");
  const [userVoice, setUserVoice] = useState<string>("Monika-English-Indian");
  const [userLanguageHint, setUserLanguageHint] = useState<string>("en-IN");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  // Use auth email as fallback when URL param email isn't set
  const effectiveEmail = userEmail || authUser?.email || null;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get("email");
    if (email) setUserEmail(email);

    const urlWorkflowId = params.get("workflowId");
    const action = params.get("action");

    // Redirect logic moved to middleware.ts
    // if (!email) {
    //   router.push('/landing');
    // } else {
    // Get language preferences from URL
    const language = params.get("language");
    const voice = params.get("voice");
    const languageHint = params.get("languageHint");

    if (language) {
      setUserLanguage(language);
      localStorage.setItem("userLanguage", language);
    } else {
      const savedLanguage = localStorage.getItem("userLanguage");
      if (savedLanguage) setUserLanguage(savedLanguage);
    }

    if (voice) {
      setUserVoice(voice);
      localStorage.setItem("userVoice", voice);
    } else {
      const savedVoice = localStorage.getItem("userVoice");
      if (savedVoice) setUserVoice(savedVoice);
    }

    if (languageHint) {
      setUserLanguageHint(languageHint);
      localStorage.setItem("userLanguageHint", languageHint);
    } else {
      const savedHint = localStorage.getItem("userLanguageHint");
      if (savedHint) setUserLanguageHint(savedHint);
    }

    // Handle Workflow Restoration or Creation
    if (urlWorkflowId) {
      setWorkflowId(urlWorkflowId as Id<"workflows">);
      localStorage.setItem("currentWorkflowId", urlWorkflowId);
      setAppMode("workspace"); // Resume directly to workspace
    } else if (action === "new") {
      localStorage.removeItem("currentWorkflowId");
      setWorkflowId(undefined);
      setAppMode("focus");
    }
    // }
  }, [router]);

  const [appMode, setAppMode] = useState<AppMode>("focus");
  const [isCallActive, setIsCallActive] = useState(false);
  const [agentStatus, setAgentStatus] = useState<string>("off");
  const [callTranscript, setCallTranscript] = useState<Transcript[]>([]);
  const [workflowId, setWorkflowId] = useState<Id<"workflows"> | undefined>();
  const [contextId, setContextId] = useState<string | undefined>();
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationMissingInfo, setValidationMissingInfo] = useState<string[]>(
    [],
  );

  // Document upload states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showProceedModal, setShowProceedModal] = useState(false);
  const [uploadedContent, setUploadedContent] = useState<{ type: "file" | "text"; name: string; text: string } | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; size: number; type: string; url: string; extractedText?: string }>>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [inputMode, setInputMode] = useState<"file" | "text">("file");

  // Refs to hold latest values for use in callbacks (avoids stale closure issues)
  const callTranscriptRef = useRef<Transcript[]>([]);
  const workflowIdRef = useRef<Id<"workflows"> | undefined>();
  const contextIdRef = useRef<string | undefined>();
  const autoStartAttemptedRef = useRef<boolean>(false);

  // Keep refs in sync with state
  useEffect(() => {
    callTranscriptRef.current = callTranscript;
  }, [callTranscript]);

  useEffect(() => {
    workflowIdRef.current = workflowId;
  }, [workflowId]);

  useEffect(() => {
    contextIdRef.current = contextId;
  }, [contextId]);

  // Load workflowId from localStorage on mount - but don't auto-switch to workspace
  useEffect(() => {
    // Skip if we already handled URL params
    const params = new URLSearchParams(window.location.search);
    if (params.get("workflowId") || params.get("action") === "new") return;

    const savedWorkflowId = localStorage.getItem("currentWorkflowId");
    if (savedWorkflowId) {
      // Check for invalid object literal string which caused the crash
      if (savedWorkflowId === "[object Object]") {
        localStorage.removeItem("currentWorkflowId");
        return;
      }

      // Set it tentatively - the query below will validate it
      setWorkflowId(savedWorkflowId as Id<"workflows">);
      // Don't automatically switch to workspace mode - stay in focus mode for AI interaction
      // setAppMode('workspace');
    }
  }, []);

  // Save workflowId to localStorage whenever it changes
  useEffect(() => {
    if (workflowId) {
      localStorage.setItem("currentWorkflowId", workflowId);
    }
  }, [workflowId]);

  const createWorkflow = useMutation(api.workflows.createWorkflow);
  const saveArtifact = useMutation(api.artifacts.saveArtifact);
  const updateTranscript = useMutation(api.workflows.updateTranscript);
  const updateUploadedDocument = useMutation(api.workflows.updateUploadedDocument);
  const updateContextLineage = useMutation(api.workflows.updateContextLineage);
  const runDiscoveryPipeline = useAction(api.actions.runDiscoveryPipeline);
  const initializeAgents = useMutation(api.seed.initializeAgentConfigs);

  // Initialize agent configs on mount
  useEffect(() => {
    initializeAgents().catch((error) => {
      console.error("[Frontend] Failed to initialize agents:", error);
    });
  }, [initializeAgents]);

  const artifactsQuery = useQuery(
    api.artifacts.listArtifacts,
    workflowId ? { workflowId } : "skip",
  );
  const artifacts = artifactsQuery ?? EMPTY_ARTIFACTS;

  const workflow = useQuery(
    api.workflows.getWorkflow,
    workflowId ? { workflowId } : "skip",
  );

  // Restore app state based on workflow status
  useEffect(() => {
    if (workflowId && appMode === "focus") {
      // If we have artifacts or the workflow is processing/completed, switch to workspace
      if (
        artifacts.length > 0 ||
        (workflow &&
          (workflow.status === "running" || workflow.status === "completed"))
      ) {
        setAppMode("workspace");
      }
    }
  }, [workflowId, appMode, artifacts, workflow]);

  // Validate workflow existence - if ID exists but workflow is null (after loading), clear it
  useEffect(() => {
    if (workflowId && workflow === null) {
      localStorage.removeItem("currentWorkflowId");
      setWorkflowId(undefined);
    }
  }, [workflowId, workflow]);

  // Restore transcript from workflow if available and local state is empty
  useEffect(() => {
    if (workflowId && workflow?.transcript && callTranscript.length === 0) {
      try {
        const restored: Transcript[] = workflow.transcript
          .split("\n\n")
          .map((block: string, i: number) => {
            const splitIndex = block.indexOf(": ");
            if (splitIndex === -1) return null;

            const speakerStr = block.substring(0, splitIndex);
            const text = block.substring(splitIndex + 2);

            return {
              speaker: speakerStr === "Agent" ? Role.AGENT : Role.USER,
              text: text,
              isFinal: true,
            };
          })
          .filter((t: any): t is Transcript => t !== null);

        if (restored.length > 0) {
          setCallTranscript(restored);
        }
      } catch (e) {
        console.error("[Frontend] Failed to parse stored transcript:", e);
      }
    }

    // Restore uploaded document content from workflow if available
    // Only restore if we don't already have content loaded (to avoid overwriting user's current content)
    if (workflowId && workflow?.uploadedDocumentText) {
      const documentName = workflow.uploadedDocumentName || "Uploaded Document";
      const isTextPaste = documentName === "Pasted Text";

      // Check if content is already loaded to avoid overwriting
      const alreadyRestored =
        (isTextPaste && pastedText.trim().length > 0) ||
        (!isTextPaste && uploadedFiles.length > 0);

      if (!alreadyRestored) {
        // Set uploadedContent for type checking
        setUploadedContent({
          type: isTextPaste ? "text" : "file",
          name: documentName,
          text: workflow.uploadedDocumentText,
        });

        // Restore pastedText if it was text paste
        if (isTextPaste) {
          setPastedText(workflow.uploadedDocumentText);
        }

        // Restore uploadedFiles array for PDF files
        if (!isTextPaste && workflow.uploadedDocumentText) {
          // Create a file entry from the workflow document
          const restoredFile = {
            name: documentName,
            size: workflow.uploadedDocumentText.length, // approximate size
            type: "application/pdf",
            url: "", // no URL available after refresh
            extractedText: workflow.uploadedDocumentText,
          };
          setUploadedFiles([restoredFile]);
        }

        console.log("[Restore] Uploaded document restored:", {
          name: documentName,
          type: isTextPaste ? "text" : "file",
          textLength: workflow.uploadedDocumentText.length,
        });
      }
    }
  }, [workflowId, workflow, callTranscript.length, pastedText, uploadedFiles]);

  // Validate workflowId - if query fails due to invalid ID, clear it
  useEffect(() => {
    if (workflowId && artifactsQuery === undefined) {
      // Query is loading, wait
      return;
    }
    // If we have a workflowId but the query fails with a table mismatch error,
    // it means we have an invalid ID stored
    // This will be caught by React error boundary, but we can also clear it proactively
  }, [workflowId, artifactsQuery]);

  const progress = useQuery(
    api.progress.getByWorkflow,
    workflowId ? { workflowId } : "skip",
  );

  // Progress tracking
  useEffect(() => {
    // Progress updates are handled by the UI automatically
  }, [progress]);

  // Artifacts tracking
  useEffect(() => {
    // Artifacts updates are handled by the UI automatically
  }, [artifacts]);

  // Load existing content when modal opens
  useEffect(() => {
    if (showUploadModal && uploadedContent?.type === "text" && uploadedContent.text && !pastedText) {
      // Load existing text into textarea when modal opens in text mode
      setPastedText(uploadedContent.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- Only load when modal opens; pastedText check prevents overwriting user input
  }, [showUploadModal, uploadedContent]);

  const handleArtifactUpdate = useCallback(
    async (type: string, content: string, title: string) => {
      if (workflowId) {
        await saveArtifact({
          workflowId,
          type: type as ArtifactType,
          content,
          title,
        });
        return `Successfully updated ${type}`;
      }
      return "Failed: No active workflow ID";
    },
    [workflowId, saveArtifact],
  );

  const handleStatusChange = useCallback(
    (status: UltravoxSessionStatus | string | undefined) => {
      if (status) {
        setAgentStatus(status);
      } else {
        setAgentStatus("off");
      }
    },
    [],
  );

  const handleEndCallButtonClick = useCallback(async () => {
    // Validation Step
    const currentTranscript = callTranscriptRef.current;
    const validation = validateConversation(currentTranscript);

    if (!validation.isValid) {
      setValidationMissingInfo(validation.missingInfo);
      setShowValidationModal(true);
      return;
    }

    try {
      handleStatusChange("Disconnecting...");

      // Wait a moment to ensure final transcripts are captured
      await new Promise((resolve) => setTimeout(resolve, 500));

      await endCall();
      setIsCallActive(false);
      handleStatusChange("Processing Transcript...");
      setAppMode("workspace");

      // Use refs to get the latest values (avoids stale closure issues when called from hangUp tool)
      const currentWorkflowId = workflowIdRef.current;
      const currentContextId = contextIdRef.current;

      // Save full transcript and trigger Full Pipeline
      if (currentWorkflowId) {
        const fullTranscript = currentTranscript
          .map(
            (t) => `${t.speaker === Role.AGENT ? "Agent" : "User"}: ${t.text}`,
          )
          .join("\n\n");

        if (fullTranscript.length === 0) {
          console.error(
            "[Frontend] WARNING: Transcript is empty! This will prevent document generation.",
          );
        }

        await updateTranscript({
          workflowId: currentWorkflowId,
          transcript: fullTranscript,
        });

        await runDiscoveryPipeline({
          workflowId: currentWorkflowId,
          contextId: currentContextId,
        });
      } else {
        console.error(
          "[Frontend] No workflowId available for document generation",
        );
      }

      handleStatusChange("Ready");
    } catch (error) {
      console.error("[Frontend] Error in handleEndCallButtonClick:", error);
      handleStatusChange(
        `Error: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }, [handleStatusChange, updateTranscript, runDiscoveryPipeline]);

  const handleForceEndSession = useCallback(async () => {
    try {
      setShowValidationModal(false);
      handleStatusChange("Disconnecting...");
      await endCall();
      setIsCallActive(false);
      handleStatusChange("Session Ended");

      // Reset state to allow starting fresh
      setCallTranscript([]);
      localStorage.removeItem("currentWorkflowId");
      setWorkflowId(undefined);
      setAppMode("focus");
    } catch (error) {
      console.error("[Frontend] Error in handleForceEndSession:", error);
    }
  }, [handleStatusChange]);

  const handleTranscriptChange = useCallback(
    (transcripts: Transcript[] | undefined) => {
      if (transcripts && transcripts.length > 0) {
        setCallTranscript([...transcripts]);

        // Append last transcript to UltraContext (use ref to get latest contextId)
        const last = transcripts[transcripts.length - 1];
        const currentContextId = contextIdRef.current;
        if (currentContextId && last.text) {
          const role = last.speaker === Role.USER ? "user" : "assistant";
          appendToContext(currentContextId, role, last.text).catch(
            console.error,
          );
        }
      }
    },
    [],
  );

  // ... existing code ...

  const handleStartCallButtonClick = async (modelOverride?: string) => {
    try {
      handleStatusChange("Connecting...");
      setCallTranscript([]);
      setAppMode("focus");

      // Clear any old workflow data when starting a new session
      localStorage.removeItem("currentWorkflowId");

      // Initialize Workflow FIRST to get keyIndex, then create UltraContext with matching key
      // IMPORTANT: Order matters! UltraContext API keys are scoped - context must be created
      // with the SAME key that will be used to access it later in Convex actions.
      try {
        // STEP 1: Create Workflow and get the assigned keyIndex
        const response = await createWorkflow({
          userId: "demo-user",
          userEmail: userEmail || undefined,
          workflowName:
            "Product Discovery Session " + new Date().toLocaleTimeString(),
        });

        const newWorkflowId = response.workflowId;
        const keyIndex = response.keyIndex;

        setWorkflowId(newWorkflowId);
        localStorage.setItem("currentWorkflowId", newWorkflowId);

        // STEP 2: Set the session key index BEFORE creating context
        // This ensures the context is created with the SAME key the workflow will use
        if (keyIndex !== undefined) {
          setSessionKeyIndex(keyIndex);
        }

        // STEP 3: NOW create UltraContext with the correct key
        // Context will be created with the same keyIndex that the workflow stored
        const cId = await createDiscoveryContext(keyIndex).catch((e) => {
          return null;
        });

        if (cId) {
          setContextId(cId);

          // Link them in background
          updateContextLineage({
            workflowId: newWorkflowId,
            contextId: cId,
          }).catch(console.error);
        }
      } catch (e) {
        console.error("[Frontend] Convex workflow creation failed:", e);
        const errorMsg = e instanceof Error ? e.message : String(e);
        if (errorMsg.includes("Agent configs not initialized")) {
          handleStatusChange("Initializing system...");
          await new Promise((resolve) => setTimeout(resolve, 2000));
          // Retry - maintain correct order
          const response = await createWorkflow({
            userId: "demo-user",
            userEmail: userEmail || undefined,
            workflowName:
              "Product Discovery Session " + new Date().toLocaleTimeString(),
          });
          const retryWorkflowId = response.workflowId;
          const retryKeyIndex = response.keyIndex;

          setWorkflowId(retryWorkflowId);
          localStorage.setItem("currentWorkflowId", retryWorkflowId);

          // Set key index first
          if (retryKeyIndex !== undefined) {
            setSessionKeyIndex(retryKeyIndex);
          }

          // Then create context
          const retryCId = await createDiscoveryContext(retryKeyIndex).catch(
            (e) => {
              return null;
            },
          );

          if (retryCId) {
            setContextId(retryCId);
            updateContextLineage({
              workflowId: retryWorkflowId,
              contextId: retryCId,
            }).catch(console.error);
          }
        } else {
          throw e;
        }
      }

      // Context already initialized in parallel block above
      // Legacy code block removed to prevent double-init

      const callConfig: CallConfig = {
        systemPrompt: demoConfig.callConfig.systemPrompt,
        model: modelOverride || demoConfig.callConfig.model,
        languageHint: userLanguageHint,
        voice: userVoice,
        temperature: demoConfig.callConfig.temperature,
        maxDuration: demoConfig.callConfig.maxDuration,
        timeExceededMessage: demoConfig.callConfig.timeExceededMessage,
        selectedTools: demoConfig.callConfig.selectedTools,
      };

      await startCall(
        {
          onStatusChange: handleStatusChange,
          onTranscriptChange: handleTranscriptChange,
          onArtifactUpdate: handleArtifactUpdate,
          onCallEnded: handleEndCallButtonClick,
        },
        callConfig,
      );

      setIsCallActive(true);
      handleStatusChange("Connected");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      // Check if it's a subscription/credit error
      if (
        errorMessage.includes("402") ||
        errorMessage.includes("subscription") ||
        errorMessage.includes("credits")
      ) {
        handleStatusChange("Please connect to AICOE dev team");
      } else {
        handleStatusChange(`Error: ${errorMessage}`);
      }
    }
  };

  // Voice-triggered hangup detection
  useEffect(() => {
    if (!isCallActive || !callTranscript.length) return;

    const lastTranscript = callTranscript[callTranscript.length - 1];

    // Check if the last message is from the user
    if (lastTranscript.speaker === Role.USER && lastTranscript.text) {
      const text = lastTranscript.text.toLowerCase().trim();
      // Remove punctuation for better matching
      const cleanText = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      const phrases = demoConfig.terminationPhrases || [];

      const shouldTerminate = phrases.some((phrase) =>
        cleanText.includes(phrase.toLowerCase()),
      );

      if (shouldTerminate) {
        handleEndCallButtonClick();
      }
    }
  }, [callTranscript, isCallActive, handleEndCallButtonClick]);

  // Auto-start voice call when page loads in focus mode
  useEffect(() => {
    // Skip if already attempted, not in focus mode, or call is already active
    if (autoStartAttemptedRef.current || appMode !== "focus" || isCallActive) {
      return;
    }

    // Check if we're restoring an existing workflow (don't auto-start in that case)
    const params = new URLSearchParams(window.location.search);
    if (params.get("workflowId")) {
      return;
    }

    // Check if there's an existing workflow with artifacts (don't auto-start)
    if (workflowId && artifacts.length > 0) {
      return;
    }

    // Mark as attempted to prevent multiple auto-starts
    autoStartAttemptedRef.current = true;

    // Auto-start the voice call after a short delay to allow page to fully load
    const autoStartTimer = setTimeout(() => {
      console.log("[AutoStart] Automatically starting voice call...");
      handleStartCallButtonClick(undefined);
    }, 1500);

    return () => clearTimeout(autoStartTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appMode, isCallActive, workflowId, artifacts.length]);

  // Document upload handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type (PDF or DOC/DOCX only)
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!validTypes.includes(file.type)) {
      alert('Please upload only PDF or DOC/DOCX files.');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB.');
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    // Handle text input mode
    if (inputMode === "text") {
      if (!pastedText.trim()) {
        alert("Please enter some text or paste your content.");
        return;
      }

      // Validate minimum character length
      if (pastedText.trim().length < 50) {
        alert(`Text is too short (${pastedText.trim().length} characters). Minimum 50 characters required. Please add more details about your requirements, specifications, or project description.`);
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 20;
        });
      }, 100);

      setTimeout(() => {
        clearInterval(progressInterval);
        setUploadProgress(100);

        // Store uploaded content
        const content = {
          type: "text" as const,
          name: "Pasted Text",
          text: pastedText.trim(),
        };
        setUploadedContent(content);

        // Save text to workflow if workflow exists
        if (workflowId) {
          updateUploadedDocument({
            workflowId,
            documentText: pastedText.trim(),
            documentName: "Pasted Text",
          });
          console.log("[handleUpload] Pasted text saved to workflow:", workflowId);
        }

        // Clear the pasted text after it's been saved (so it doesn't persist)
        setPastedText("");
        setIsUploading(false);
        setUploadProgress(0);

        // Close upload modal (content is ready, no extra modal needed)
        setShowUploadModal(false);
      }, 500);
      return;
    }

    // Handle file upload mode
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Create a local object URL for the file
      const fileUrl = URL.createObjectURL(selectedFile);

      // Extract text from PDF using our API
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/extract-pdf", {
        method: "POST",
        body: formData,
      });

      // Simulate upload progress while waiting for extraction
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to extract text from PDF");
      }

      const data = await response.json();
      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!data.success || !data.text) {
        throw new Error("No text could be extracted from the PDF");
      }

      // Store uploaded content
      const content = {
        type: "file" as const,
        name: selectedFile.name,
        text: data.text,
      };
      setUploadedContent(content);

      // Save extracted text to workflow if workflow exists
      if (workflowId) {
        await updateUploadedDocument({
          workflowId,
          documentText: data.text,
          documentName: selectedFile.name,
        });
        console.log("[handleUpload] Document text saved to workflow:", workflowId);
      }

      const newFile = {
        name: selectedFile.name,
        size: selectedFile.size,
        type: selectedFile.type,
        url: fileUrl,
        extractedText: data.text,
      };

      setUploadedFiles((prev) => [...prev, newFile]);
      setIsUploading(false);
      setSelectedFile(null);
      setUploadProgress(0);

      // Reset file input
      const fileInput = document.getElementById('file-upload-input-main') as HTMLInputElement;
      if (fileInput) {
        fileInput.value = '';
      }

      // Close upload modal (content is ready, no extra modal needed)
      setShowUploadModal(false);
    } catch (error) {
      console.error("[handleUpload] Error uploading document:", error);
      setIsUploading(false);
      setUploadProgress(0);
      alert(error instanceof Error ? error.message : "Failed to upload document");
    }
  };

  const handleCancelUpload = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setShowUploadModal(false);
    // Don't clear pastedText - keep it for next time
    // Don't clear uploadedContent - keep track of what was uploaded
    setInputMode("file");

    // Reset file input
    const fileInput = document.getElementById('file-upload-input-main') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const handleSkipUpload = () => {
    setSelectedFile(null);
    setPastedText("");
    setUploadProgress(0);
    setShowUploadModal(false);
    setInputMode("file");
    // Don't reset uploadedContent - keep any existing content

    // Reset file input
    const fileInput = document.getElementById('file-upload-input-main') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }

    // User chose to skip - will proceed with voice call only
    console.log("[handleSkipUpload] User skipped upload, will use voice conversation");
  };

  const handleDeleteFile = (index: number) => {
    setUploadedFiles((prev) => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].url);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    if (type === 'application/pdf') {
      return <FileText className="w-5 h-5 text-red-500" />;
    }
    return <FileText className="w-5 h-5 text-blue-500" />;
  };

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[rgb(var(--background-start-rgb))] text-[rgb(var(--foreground-rgb))] flex items-center justify-center">
          Loading...
        </div>
      }
    >
      <SearchParamsHandler>
        {({ showMuteSpeakerButton, modelOverride }: SearchParamsProps) => (
          <div className="min-h-screen bg-white text-gray-900 flex flex-col font-sans transition-colors duration-300">
            {/* Header */}
            <AppHeader
              appMode={appMode}
              workflowId={workflowId}
              progress={progress ? { 
                currentAgent: progress.currentAgent, 
                percentage: progress.percentage,
                message: progress.message,
                dependencies: progress.dependencies,
              } : null}
              artifactCount={artifacts.length}
            />

            <main className="flex-1 w-full max-w-[1920px] mx-auto">
              <div
                className={`transition-all duration-700 ${appMode === "workspace" ? "h-[calc(100vh-50px)]" : "grid grid-cols-1 lg:grid-cols-2 gap-0 p-0 h-[calc(100vh-50px)]"}`}
              >
                {/* First Row in Workspace: Artifacts (Full width) */}
                {appMode === "workspace" ? (
                  <div className="h-full w-full">
                    <ArtifactsSandbox
                      workflowId={workflowId}
                      transcripts={callTranscript}
                    />
                  </div>
                ) : (
                  <>
                    {/* Left Column - Call Interface */}
                    <div className="flex flex-col gap-0">
                      <div className="bg-white rounded-0 p-2 flex flex-col items-center justify-center relative overflow-hidden transition-all duration-300 hover:shadow-xl border border-gray-200 flex-1 shadow-md">
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-50 to-red-50 pointer-events-none"></div>

                        {/* Status Indicator */}
                        <div className="absolute top-6 right-6">
                          <div
                            className={`px-3 py-1 rounded-full text-xs font-medium border shadow-sm ${
                              agentStatus === "Connected" ||
                              agentStatus === "speaking" ||
                              agentStatus === "listening"
                                ? "bg-green-50 text-green-700 border-green-200"
                                : "bg-gray-50 text-gray-600 border-gray-200"
                            }`}
                          >
                            {agentStatus}
                          </div>
                        </div>

                        <div className="relative z-10 w-full flex flex-col items-center">
                          <AIActivityVisualizer status={agentStatus} />

                          {/* Main Content Section */}
                          <div className="mt-6 w-full max-w-lg px-4">
                            {/* Status Header */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                              {/* Header */}
                              <div className="px-5 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h2 className="text-base font-bold text-gray-800">
                                      Add Your Content
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                      Choose any option to generate documents
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {uploadedFiles.length > 0 && (
                                      <span className="flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded-full">
                                        <Upload className="w-3 h-3" />
                                        {uploadedFiles.length}
                                      </span>
                                    )}
                                    {(uploadedContent?.type === "text" || pastedText.trim()) && (
                                      <span className="flex items-center gap-1 bg-purple-100 text-purple-700 text-xs font-medium px-2 py-1 rounded-full">
                                        <FileText className="w-3 h-3" />
                                        Text
                                      </span>
                                    )}
                                    {callTranscript.length > 0 && (
                                      <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                                        <PhoneIcon className="w-3 h-3" />
                                        {callTranscript.length}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Three Option Cards — WorkflowLauncher */}
                              <div className="p-4">
                                <WorkflowLauncher
                                  uploadedFilesCount={uploadedFiles.length}
                                  hasTextContent={!!(uploadedContent?.type === "text" || pastedText.trim())}
                                  hasTranscript={callTranscript.length > 0}
                                  transcriptCount={callTranscript.length}
                                  isCallActive={isCallActive}
                                  onUploadClick={() => {
                                    setShowUploadModal(true);
                                    setInputMode("file");
                                  }}
                                  onTextClick={() => {
                                    setShowUploadModal(true);
                                    setInputMode("text");
                                  }}
                                  onVoiceClick={() => {
                                    if (!isCallActive) {
                                      handleStartCallButtonClick(modelOverride);
                                    }
                                  }}
                                />
                              </div>

                              {/* Generate Button Section */}
                              {(uploadedFiles.length > 0 || uploadedContent?.type === "text" || pastedText.trim() || callTranscript.length > 0) && (
                                <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-t border-gray-200">
                                  <div className="flex items-center justify-between mb-3">
                                    <span className="text-sm font-semibold text-gray-800">
                                      Ready to generate documents
                                    </span>
                                    <button
                                      onClick={() => {
                                        setUploadedFiles([]);
                                        setUploadedContent(null);
                                        setPastedText("");
                                      }}
                                      className="text-[10px] text-red-600 hover:text-red-700 hover:bg-red-100 px-2 py-1 rounded transition-colors"
                                    >
                                      Clear All
                                    </button>
                                  </div>
                                  <button
                                    onClick={async () => {
                                      console.log("[Generate] === GENERATE BUTTON CLICKED ===");
                                      console.log("[Generate] uploadedFiles:", uploadedFiles.length);
                                      console.log("[Generate] uploadedContent:", uploadedContent);
                                      console.log("[Generate] pastedText length:", pastedText.trim().length);
                                      console.log("[Generate] callTranscript length:", callTranscript.length);
                                      console.log("[Generate] workflowId:", workflowId);

                                      let currentWorkflowId = workflowId;

                                      if (!currentWorkflowId) {
                                        console.log("[Generate] No workflow exists, creating new workflow...");
                                        const result = await createWorkflow({
                                          userId: "demo-user",
                                          workflowName: "Product Discovery",
                                        });
                                        currentWorkflowId = result.workflowId;
                                        setWorkflowId(result.workflowId);
                                        console.log("[Generate] Created new workflow:", currentWorkflowId);
                                      } else {
                                        console.log("[Generate] Using existing workflow:", currentWorkflowId);
                                      }

                                      // Save ALL content to workflow BEFORE running pipeline
                                      // This is critical - all content must be saved before generation
                                      if (currentWorkflowId) {
                                        console.log("[Generate] Saving content to workflow...");

                                        let savedContent = false;
                                        const sources = [];

                                        // Save transcript if we have voice call data
                                        if (callTranscript.length > 0) {
                                          const transcript = callTranscript.map((t) => `${t.speaker === Role.AGENT ? "Agent" : "User"}: ${t.text}`).join("\n\n");
                                          await updateTranscript({
                                            workflowId: currentWorkflowId,
                                            transcript,
                                          });
                                          console.log("[Generate] ✓ Saved voice transcript to workflow:", transcript.length, "chars");
                                          savedContent = true;
                                          sources.push("Voice Call");
                                        }

                                        // Check if we have PDF content to save
                                        if (uploadedFiles.length > 0 && uploadedFiles[0].extractedText) {
                                          console.log("[Generate] Found PDF content to save:", uploadedFiles[0].extractedText.length, "chars");
                                          await updateUploadedDocument({
                                            workflowId: currentWorkflowId,
                                            documentText: uploadedFiles[0].extractedText,
                                            documentName: uploadedFiles[0].name,
                                          });
                                          console.log("[Generate] ✓ Saved uploaded PDF to workflow:", currentWorkflowId);
                                          savedContent = true;
                                          sources.push("PDF");
                                        }
                                        // Check if we have pasted text content to save
                                        else if (uploadedContent?.type === "text" && uploadedContent.text) {
                                          console.log("[Generate] Found uploadedContent text to save:", uploadedContent.text.length, "chars");
                                          await updateUploadedDocument({
                                            workflowId: currentWorkflowId,
                                            documentText: uploadedContent.text,
                                            documentName: "Pasted Text",
                                          });
                                          console.log("[Generate] ✓ Saved uploadedContent text to workflow:", currentWorkflowId);
                                          savedContent = true;
                                          sources.push("Text");
                                        }
                                        // Check if we have text in the pastedText state
                                        else if (pastedText.trim()) {
                                          console.log("[Generate] Found pastedText to save:", pastedText.trim().length, "chars");
                                          await updateUploadedDocument({
                                            workflowId: currentWorkflowId,
                                            documentText: pastedText.trim(),
                                            documentName: "Pasted Text",
                                          });
                                          console.log("[Generate] ✓ Saved pastedText to workflow:", currentWorkflowId);
                                          savedContent = true;
                                          sources.push("Text");
                                        }

                                        if (!savedContent) {
                                          console.warn("[Generate] ✗ NO content found to save!");
                                          console.warn("[Generate] uploadedFiles.length:", uploadedFiles.length);
                                          console.warn("[Generate] uploadedContent:", uploadedContent);
                                          console.warn("[Generate] pastedText.trim().length:", pastedText.trim().length);
                                          console.warn("[Generate] callTranscript.length:", callTranscript.length);
                                          alert("No content found! Please upload a PDF/DOCX file, paste text, or record a voice call before generating documents.");
                                          return;
                                        }

                                        console.log("[Generate] ✓ Content saved successfully. Using sources:", sources.join(", "));

                                        // CRITICAL: Verify document was actually saved to workflow
                                        // Wait a moment for Convex to sync
                                        await new Promise(resolve => setTimeout(resolve, 1000));

                                        // Verify the workflow object has been updated with the document
                                        console.log("[Generate] === VERIFICATION: Checking workflow object ===");
                                        console.log("[Generate] workflow object:", workflow);
                                        console.log("[Generate] Has uploadedDocumentText?", !!workflow?.uploadedDocumentText);
                                        console.log("[Generate] uploadedDocumentText length:", workflow?.uploadedDocumentText?.length || 0);
                                        console.log("[Generate] uploadedDocumentName:", workflow?.uploadedDocumentName);
                                        console.log("[Generate] uploadedDocumentText preview (first 300 chars):", workflow?.uploadedDocumentText?.substring(0, 300));
                                        console.log("[Generate] === END VERIFICATION ===");

                                        if (!workflow?.uploadedDocumentText || workflow.uploadedDocumentText.length < 50) {
                                          console.error("[Generate] CRITICAL: Document was not saved correctly to workflow!");
                                          console.error("[Generate] expected uploadedDocumentText with length > 50, got:", workflow?.uploadedDocumentText?.length || 0);
                                          alert("Error: Document was not saved correctly to the workflow. Please try:\n1. Refreshing the page\n2. Uploading the document again\n3. Then clicking Generate Documents");
                                          return;
                                        }

                                        console.log("[Generate] ✓ Document verified in workflow. Starting pipeline...");
                                        await runDiscoveryPipeline({
                                          workflowId: currentWorkflowId,
                                        });
                                        setAppMode("workspace");
                                      }
                                    }}
                                    className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                                  >
                                    <CheckCircle className="w-5 h-5" />
                                    Generate Documents
                                  </button>
                                  <p className="text-[11px] text-gray-600 text-center mt-2">
                                    {(() => {
                                      const sources = [];
                                      if (uploadedFiles.length > 0) sources.push("PDFs");
                                      if (uploadedContent?.type === "text" || pastedText.trim()) sources.push("Text");
                                      if (callTranscript.length > 0) sources.push("Voice Call");
                                      if (sources.length === 0) return "Add content above";
                                      return "Using: " + sources.join(", ");
                                    })()}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - Transcript + Recent Workflows */}
                    <div className="h-full overflow-hidden flex flex-col">
                      {/* Live Transcript */}
                      <div className={`bg-white rounded-0 p-0 flex flex-col overflow-hidden shadow-md border border-gray-200 ${isCallActive || callTranscript.length > 0 ? "flex-1" : "flex-shrink-0"}`}>
                        <div className="p-2 border-b border-gray-200 bg-gray-50 backdrop-blur-sm">
                          <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-aicoe-blue animate-pulse"></span>
                            Live Transcript
                          </h2>
                        </div>
                        <div className={`overflow-hidden ${isCallActive || callTranscript.length > 0 ? "flex-1" : "h-0"}`}>
                          <TranscriptView
                            transcripts={callTranscript}
                            showUserTranscripts={true}
                            isCallActive={isCallActive}
                          />
                        </div>
                      </div>

                      {/* Recent Workflows — shown when no active call */}
                      {!isCallActive && effectiveEmail && (
                        <div className="flex-1 overflow-y-auto px-2 pb-2">
                          <RecentWorkflows userEmail={effectiveEmail} />
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </main>
            <ValidationWarningModal
              isOpen={showValidationModal}
              missingInfo={validationMissingInfo}
              onContinue={() => setShowValidationModal(false)}
              onEndSession={handleForceEndSession}
            />

            {/* Upload Modal */}
            {showUploadModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center">
                {/* Backdrop */}
                <div
                  className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                  onClick={handleCancelUpload}
                ></div>

                {/* Modal Content */}
                <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Add Context (Optional)
                    </h3>
                    <button
                      onClick={handleCancelUpload}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-xs text-amber-800 font-medium mb-1">
                        Add content to generate documents
                      </p>
                      <p className="text-xs text-amber-700">
                        Upload PDF, DOC, or DOCX files OR paste/type text below. At least one is required to generate documents.
                      </p>
                    </div>

                    {/* Mode Tabs */}
                    <div className="flex gap-2 mb-4">
                      <button
                        onClick={() => {
                          setInputMode("file");
                          // Load existing text into pastedText state if switching from text mode
                          if (uploadedContent?.type === "text" && uploadedContent.text && !pastedText) {
                            setPastedText(uploadedContent.text);
                          }
                        }}
                        className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          inputMode === "file"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        <Upload className="w-4 h-4 inline mr-2" />
                        Upload File
                      </button>
                      <button
                        onClick={() => {
                          setInputMode("text");
                          // Load existing text into pastedText state if available
                          if (uploadedContent?.type === "text" && uploadedContent.text && !pastedText) {
                            setPastedText(uploadedContent.text);
                          }
                        }}
                        className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                          inputMode === "text"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        <FileText className="w-4 h-4 inline mr-2" />
                        Paste/Type Text
                      </button>
                    </div>

                    {inputMode === "file" ? (
                      <>
                        <p className="text-sm text-gray-600 mb-4">
                          Upload PDF, DOC, or DOCX files (max 10MB) to generate documents from your content
                        </p>

                        {/* Show previously uploaded files */}
                        {uploadedFiles.length > 0 && (
                          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-xs font-medium text-blue-800 mb-2">
                              Previously uploaded files:
                            </p>
                            {uploadedFiles.map((file, index) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-white rounded mb-2 last:mb-0">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-gray-800 truncate">{file.name}</p>
                                    <p className="text-[10px] text-gray-500">
                                      {formatFileSize(file.size)} • {file.extractedText?.length || 0} chars extracted
                                    </p>
                                  </div>
                                </div>
                                <button
                                  onClick={() => {
                                    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
                                    if (uploadedFiles.length === 1) {
                                      setUploadedContent(null);
                                    }
                                  }}
                                  className="text-red-600 hover:text-red-700 p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* File Upload Area */}
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                          <input
                            id="file-upload-input-main"
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleFileSelect}
                            className="hidden"
                          />
                          <label
                            htmlFor="file-upload-input-main"
                            className="flex flex-col items-center cursor-pointer"
                          >
                            <Upload className="w-10 h-10 text-gray-400 mb-2" />
                            <span className="text-sm font-medium text-gray-700">
                              {selectedFile ? selectedFile.name : 'Click to select a file'}
                            </span>
                            <span className="text-xs text-gray-500 mt-1">
                              {selectedFile ? formatFileSize(selectedFile.size) : 'PDF, DOC, DOCX supported'}
                            </span>
                          </label>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-sm text-gray-600 mb-4">
                          Paste or type your requirements, specs, or any content to generate documents
                        </p>

                        {/* Show previously pasted text notification */}
                        {uploadedContent?.type === "text" && !pastedText && (
                          <div className="mb-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-xs font-medium text-purple-800">
                                  You have previously added text content
                                </p>
                                <p className="text-[10px] text-purple-600">
                                  {uploadedContent.text?.length || 0} characters • &ldquo;{uploadedContent.name || 'Pasted Text'}&rdquo;
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  setPastedText(uploadedContent.text || "");
                                }}
                                className="text-xs bg-purple-600 text-white px-3 py-1 rounded hover:bg-purple-700 transition-colors"
                              >
                                Edit Text
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Minimum requirement notice */}
                        <div className={`mb-3 p-2 rounded-md text-xs ${pastedText.trim().length >= 50 ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                          <span className="font-medium">Minimum 50 characters required</span>
                          {pastedText.trim().length > 0 && pastedText.trim().length < 50 && ` - ${50 - pastedText.trim().length} more needed`}
                          {pastedText.trim().length >= 50 && ' - ✓ Requirement met'}
                        </div>

                        {/* Text Input Area */}
                        <div className="border-2 border-gray-300 rounded-lg p-4">
                          <textarea
                            value={pastedText}
                            onChange={(e) => setPastedText(e.target.value)}
                            placeholder="Paste your text here or type directly..."
                            className="w-full h-48 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md text-sm text-gray-700"
                            disabled={isUploading}
                          />
                          <div className="flex items-center justify-between mt-2">
                            <span className={`text-xs ${pastedText.trim().length >= 50 ? 'text-green-600' : pastedText.trim().length > 0 ? 'text-orange-500' : 'text-gray-500'}`}>
                              {pastedText.length} characters {pastedText.trim().length >= 50 ? '✓ (Minimum met)' : pastedText.trim().length > 0 ? `(Need ${50 - pastedText.trim().length} more)` : ''}
                            </span>
                            {pastedText.length > 0 && (
                              <button
                                onClick={() => setPastedText("")}
                                className="text-xs text-red-600 hover:text-red-700"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      </>
                    )}

                    {/* Upload Progress */}
                    {isUploading && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-gray-600">
                            {inputMode === "file" ? "Extracting text from PDF..." : "Saving text..."}
                          </span>
                          <span className="text-xs font-medium text-blue-600">
                            {uploadProgress}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
                    <div className="text-xs text-gray-500">
                      Voice call is optional
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCancelUpload}
                        disabled={isUploading}
                        className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleUpload}
                        disabled={(inputMode === "file" && !selectedFile) || (inputMode === "text" && pastedText.trim().length < 50) || isUploading}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
                      >
                        {isUploading ? 'Processing...' : inputMode === "text" && pastedText.trim().length > 0 && pastedText.trim().length < 50 ? `${50 - pastedText.trim().length} more chars needed` : 'Add Content'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </SearchParamsHandler>
    </Suspense>
  );
}
