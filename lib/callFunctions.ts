"use client";
import {
  UltravoxSession,
  UltravoxSessionStatus,
  Transcript,
  UltravoxExperimentalMessageEvent,
  Role,
} from "ultravox-client";
import { JoinUrlResponse, CallConfig } from "@/lib/types";

let uvSession: UltravoxSession | null = null;
const debugMessages: Set<string> = new Set(["debug"]);

interface CallCallbacks {
  onStatusChange: (status: UltravoxSessionStatus | string | undefined) => void;
  onTranscriptChange: (transcripts: Transcript[] | undefined) => void;
  onDebugMessage?: (message: UltravoxExperimentalMessageEvent) => void;
  onArtifactUpdate?: (
    type: string,
    content: string,
    title: string,
  ) => Promise<string>;
  onCallEnded?: () => void;
}

export function toggleMute(role: Role): void {
  if (uvSession) {
    // Toggle (user) Mic
    if (role == Role.USER) {
      uvSession.isMicMuted ? uvSession.unmuteMic() : uvSession.muteMic();
    }
    // Mute (agent) Speaker
    else {
      uvSession.isSpeakerMuted
        ? uvSession.unmuteSpeaker()
        : uvSession.muteSpeaker();
    }
  } else {
    console.error("uvSession is not initialized.");
  }
}

async function createCall(
  callConfig: CallConfig,
  showDebugMessages?: boolean,
): Promise<JoinUrlResponse> {
  try {
    const response = await fetch(`/api/ultravox`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...callConfig }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);

      // Handle subscription/credit errors with user-friendly message
      if (
        response.status === 402 ||
        (errorData && errorData.error === "Please connect to AICOE dev team")
      ) {
        throw new Error("Please connect to AICOE dev team");
      }

      const errorText = errorData
        ? JSON.stringify(errorData)
        : await response.text();
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`,
      );
    }
    const data: JoinUrlResponse = await response.json();

    return data;
  } catch (error) {
    console.error("Error creating call:", error);
    throw error;
  }
}

export async function startCall(
  callbacks: CallCallbacks,
  callConfig: CallConfig,
  showDebugMessages?: boolean,
): Promise<void> {
  const callData = await createCall(callConfig, showDebugMessages);
  const joinUrl = callData.joinUrl;

  if (!joinUrl && !uvSession) {
    console.error("Join URL is required");
    return;
  } else {
    // Start up our Ultravox Session
    uvSession = new UltravoxSession({ experimentalMessages: debugMessages });

    if (uvSession) {
      uvSession.registerToolImplementation("hangUp", async () => {
        // Wait 3 seconds to allow the agent to finish speaking goodbye message
        setTimeout(() => {
          if (callbacks.onCallEnded) {
            callbacks.onCallEnded();
          } else {
            endCall();
          }
        }, 3000);
        return "Goodbye! I'll generate your documents now.";
      });

      uvSession.registerToolImplementation(
        "updateArtifact",
        async (args: any) => {
          const { type, content, title } = args;
          if (callbacks.onArtifactUpdate) {
            return await callbacks.onArtifactUpdate(type, content, title);
          }
          return "Artifact update failed: No callback registered";
        },
      );

      uvSession.addEventListener("status", (event: any) => {
        callbacks.onStatusChange(uvSession?.status);
      });

      uvSession.addEventListener("error", (event: any) => {
        console.error("Ultravox error:", event);
        callbacks.onStatusChange(
          `Error: ${event.message || "WebRTC connection failed"}`,
        );
      });

      uvSession.addEventListener("transcripts", (event: any) => {
        callbacks.onTranscriptChange(uvSession?.transcripts);
      });

      uvSession.addEventListener("experimental_message", (msg: any) => {
        callbacks?.onDebugMessage?.(msg);
      });

      try {
        uvSession.joinCall(joinUrl);
      } catch (joinError) {
        console.error("Error in joinCall():", joinError);
        throw joinError;
      }
    } else {
      return;
    }
  }
}

export async function endCall(): Promise<void> {
  if (uvSession) {
    uvSession.leaveCall();
    uvSession = null;
  }
}
