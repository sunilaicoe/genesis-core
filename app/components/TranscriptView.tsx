"use client";

import React, { useEffect, useRef } from "react";
import { Transcript, Role } from "ultravox-client";

interface TranscriptViewProps {
  transcripts: Transcript[];
  showUserTranscripts?: boolean;
  isCallActive?: boolean;
}

interface TransformedTranscript {
  id: string;
  speaker: "user" | "agent";
  text: string;
}

const TranscriptView: React.FC<TranscriptViewProps> = ({
  transcripts,
  showUserTranscripts = true,
  isCallActive = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new transcripts arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcripts]);

  const displayTranscripts: TransformedTranscript[] = React.useMemo(() => {
    if (!transcripts || transcripts.length === 0) return [];

    return transcripts
      .filter((t) => {
        const speakerStr = String(t.speaker).toLowerCase();
        const isAgent =
          t.speaker === Role.AGENT ||
          speakerStr === "agent" ||
          speakerStr === "assistant";
        return (showUserTranscripts || isAgent) && t.text?.trim().length > 0;
      })
      .map((t, index) => {
        const speakerStr = String(t.speaker).toLowerCase();
        const isUser = t.speaker === Role.USER || speakerStr === "user";
        return {
          id: `${t.speaker}-${index}`,
          speaker: isUser ? "user" : "agent",
          text: t.text || "",
        };
      });
  }, [transcripts, showUserTranscripts]);

  return (
    <div className="absolute inset-0 flex flex-col">
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
      >
        {!displayTranscripts.length ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-3 text-gray-400">
            <svg className="w-7 h-7 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-xs text-gray-400">
              {isCallActive ? "Start speaking…" : "Start a call to begin."}
            </p>
          </div>
        ) : (
          displayTranscripts.map((item) => (
            <div
              key={item.id}
              className={`flex gap-2 ${item.speaker === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar */}
              <div className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold mt-0.5
                ${item.speaker === "user"
                  ? "bg-gray-900 text-white"
                  : "bg-blue-100 text-blue-700"
                }`}>
                {item.speaker === "user" ? "Y" : "G"}
              </div>

              {/* Bubble */}
              <div className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed
                ${item.speaker === "user"
                  ? "bg-gray-900 text-white rounded-tr-sm"
                  : "bg-gray-100 text-gray-800 rounded-tl-sm"
                }`}>
                {item.text}
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default TranscriptView;
