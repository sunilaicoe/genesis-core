"use client";

import React from "react";
import { Upload, FileText, PhoneIcon, Mic } from "lucide-react";

interface WorkflowLauncherProps {
  uploadedFilesCount: number;
  hasTextContent: boolean;
  hasTranscript: boolean;
  transcriptCount: number;
  isCallActive: boolean;
  preferredInputMode?: "voice" | "document" | "text";
  onUploadClick: () => void;
  onTextClick: () => void;
  onVoiceClick: () => void;
}

export default function WorkflowLauncher({
  uploadedFilesCount,
  hasTextContent,
  hasTranscript,
  transcriptCount,
  isCallActive,
  preferredInputMode = "voice",
  onUploadClick,
  onTextClick,
  onVoiceClick,
}: WorkflowLauncherProps) {
  const cards = [
    {
      key: "voice",
      title: "Start Voice Session",
      description: "Describe your product idea in a 5-minute conversation",
      icon: <Mic className={`w-8 h-8 ${hasTranscript || isCallActive ? "text-white" : "text-gray-400"}`} />,
      isActive: hasTranscript || isCallActive,
      activeColor: "green",
      badge: isCallActive ? "Recording..." : hasTranscript ? `${transcriptCount} msgs` : null,
      onClick: onVoiceClick,
    },
    {
      key: "document",
      title: "Upload Document",
      description: "Upload a PDF or DOC with your requirements",
      icon: <Upload className={`w-8 h-8 ${uploadedFilesCount > 0 ? "text-white" : "text-gray-400"}`} />,
      isActive: uploadedFilesCount > 0,
      activeColor: "blue",
      badge: uploadedFilesCount > 0 ? `${uploadedFilesCount} added` : null,
      onClick: onUploadClick,
    },
    {
      key: "text",
      title: "Enter Text",
      description: "Type or paste your product requirements",
      icon: <FileText className={`w-8 h-8 ${hasTextContent ? "text-white" : "text-gray-400"}`} />,
      isActive: hasTextContent,
      activeColor: "purple",
      badge: hasTextContent ? "✓ Added" : null,
      onClick: onTextClick,
    },
  ];

  const colorMap: Record<string, { bg: string; border: string; iconBg: string; text: string; badge: string }> = {
    green: {
      bg: "bg-green-50 hover:bg-green-100",
      border: "border-green-500",
      iconBg: "bg-green-500",
      text: "text-green-700",
      badge: "text-green-600",
    },
    blue: {
      bg: "bg-blue-50 hover:bg-blue-100",
      border: "border-blue-500",
      iconBg: "bg-blue-500",
      text: "text-blue-700",
      badge: "text-blue-600",
    },
    purple: {
      bg: "bg-purple-50 hover:bg-purple-100",
      border: "border-purple-500",
      iconBg: "bg-purple-500",
      text: "text-purple-700",
      badge: "text-purple-600",
    },
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => {
        const colors = colorMap[card.activeColor];
        const isPreferred = card.key === preferredInputMode;

        return (
          <button
            key={card.key}
            onClick={card.onClick}
            className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-200 ${
              card.isActive
                ? `${colors.border} ${colors.bg}`
                : `border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50`
            } ${isPreferred && !card.isActive ? "ring-2 ring-blue-500 ring-offset-1" : ""}`}
          >
            <div
              className={`p-3 rounded-full mb-3 ${
                card.isActive ? colors.iconBg : "bg-gray-100"
              }`}
            >
              {card.key === "voice" && isCallActive ? (
                <div className="w-8 h-8 bg-white rounded-full animate-pulse" />
              ) : (
                card.icon
              )}
            </div>
            <span
              className={`text-sm font-semibold ${
                card.isActive ? colors.text : "text-gray-700"
              }`}
            >
              {card.title}
            </span>
            <span className="text-xs text-gray-500 mt-1 text-center">
              {card.description}
            </span>
            {card.badge && (
              <span className={`text-[11px] mt-2 font-medium ${colors.badge}`}>
                {card.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
