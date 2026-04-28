"use client";

import React, { useState } from "react";
import DocHeader from "./DocHeader";
import type { RendererProps } from "./MarkdownRenderer";
import {
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Users,
  Target,
  Zap,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Monitor,
  Layers,
  UserCheck,
  MousePointer,
  Navigation,
  AlertCircle,
  ListChecks,
  BookOpen,
  Shield,
  GitBranch,
  Copy,
  Check,
  Code2,
} from "lucide-react";

/* ─── XML Parser ──────────────────────────────────────────────────────── */

interface XmlNode {
  tag: string;
  attributes: Record<string, string>;
  children: (XmlNode | string)[];
}

function parseXmlNodes(xml: string): XmlNode[] {
  const nodes: XmlNode[] = [];
  const clean = xml.replace(/```xml\n?/gi, "").replace(/```/g, "").trim();
  const tagRegex = /<(\w[\w.-]*)([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g;
  let match;
  while ((match = tagRegex.exec(clean)) !== null) {
    const [, tag, attrStr, innerContent] = match;
    const attributes: Record<string, string> = {};
    const attrRegex = /(\w+)="([^"]*)"/g;
    let attrMatch;
    while ((attrMatch = attrRegex.exec(attrStr)) !== null) {
      attributes[attrMatch[1]] = attrMatch[2];
    }
    const children: (XmlNode | string)[] = [];
    if (innerContent) {
      const childNodes = parseXmlNodes(innerContent);
      if (childNodes.length > 0) {
        children.push(...childNodes);
      } else {
        const text = innerContent.trim();
        if (text) children.push(text);
      }
    }
    nodes.push({ tag, attributes, children });
  }
  return nodes;
}

function getChildText(node: XmlNode, tagName: string): string {
  const child = node.children.find(
    (c): c is XmlNode => typeof c !== "string" && c.tag === tagName
  );
  if (!child) return "";
  const textChild = child.children.find(
    (c): c is string => typeof c === "string"
  );
  return textChild || "";
}

function getChildNodes(node: XmlNode, tagName: string): XmlNode[] {
  const container = node.children.find(
    (c): c is XmlNode => typeof c !== "string" && c.tag === tagName
  );
  if (!container) return [];
  return container.children.filter(
    (c): c is XmlNode => typeof c !== "string"
  );
}

function getDirectChildren(node: XmlNode, tagName: string): XmlNode[] {
  return node.children.filter(
    (c): c is XmlNode => typeof c !== "string" && c.tag === tagName
  );
}

/* ─── Priority badge ──────────────────────────────────────────────── */

function PriorityBadge({ priority }: { priority: string }) {
  const p = priority.toLowerCase();
  const colors =
    p === "high"
      ? "bg-red-50 text-red-600 border-red-200"
      : p === "medium"
        ? "bg-orange-50 text-orange-600 border-orange-200"
        : "bg-green-50 text-green-600 border-green-200";
  const dot =
    p === "high"
      ? "bg-red-500"
      : p === "medium"
        ? "bg-orange-500"
        : "bg-green-500";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] border ${colors}`}
    >
      <span className={`w-1.5 h-1.5 ${dot} rounded-full`} />
      {priority}
    </span>
  );
}

/* ─── Use Case Card ───────────────────────────────────────────────── */

function UseCaseCard({ node, index }: { node: XmlNode; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const id =
    node.attributes.id || `UC${String(index + 1).padStart(3, "0")}`;
  const title = getChildText(node, "title");
  const description = getChildText(node, "description");
  const priority = getChildText(node, "priority");
  const preconditions = getChildText(node, "preconditions");
  const trigger = getChildText(node, "trigger");
  const postconditions = getChildText(node, "postconditions");
  const businessRules = getChildText(node, "business_rules");
  const acceptanceCriteria = getChildText(node, "acceptance_criteria");

  const actorsNode = node.children.find(
    (c): c is XmlNode => typeof c !== "string" && c.tag === "actors"
  ) || { tag: "", attributes: {}, children: [] as (XmlNode | string)[] };
  const primaryActor = getChildText(actorsNode as XmlNode, "primary_actor");
  const secondaryActors = getChildText(
    actorsNode as XmlNode,
    "secondary_actors"
  );

  const mainFlowSteps = getChildNodes(node, "main_flow");
  const alternateFlows = getChildNodes(node, "alternate_flows");
  const exceptionFlows = getChildNodes(node, "exception_flows");

  const handleCopy = () => {
    const text = `${id}: ${title}\n${description}\nPriority: ${priority}\nActor: ${primaryActor}\nPreconditions: ${preconditions}\nTrigger: ${trigger}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group border border-gray-200 bg-white hover:border-gray-400 hover:shadow-lg transition-all duration-200">
      {/* Card header */}
      <div
        className="flex items-start justify-between p-5 pb-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div className="flex-shrink-0 w-10 h-10 bg-black flex items-center justify-center text-white font-semibold text-sm">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                {id}
              </span>
              {priority && <PriorityBadge priority={priority} />}
            </div>
            <h3 className="text-lg font-medium text-black leading-snug mb-1.5">
              {title || "Untitled Use Case"}
            </h3>
            {description && (
              <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">
                {description}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-3 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopy();
            }}
            className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-black hover:bg-gray-100 transition-all"
            title="Copy use case"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </div>

      {/* Actors strip */}
      {(primaryActor || secondaryActors) && (
        <div className="px-5 pb-3 flex items-center gap-4 flex-wrap">
          {primaryActor && (
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <UserCheck className="w-3.5 h-3.5 text-[#0066FF]" />
              <span className="font-medium">{primaryActor}</span>
            </div>
          )}
          {secondaryActors && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Users className="w-3.5 h-3.5" />
              <span>{secondaryActors}</span>
            </div>
          )}
        </div>
      )}

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-gray-100">
          {/* Quick info cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
            {preconditions && (
              <div className="p-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <Shield className="w-3.5 h-3.5 text-[#8800FF]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                    Preconditions
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {preconditions}
                </p>
              </div>
            )}
            {trigger && (
              <div className="p-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <Zap className="w-3.5 h-3.5 text-[#FF8800]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                    Trigger
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {trigger}
                </p>
              </div>
            )}
            {postconditions && (
              <div className="p-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <CheckCircle className="w-3.5 h-3.5 text-[#00CC66]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                    Postconditions
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {postconditions}
                </p>
              </div>
            )}
          </div>

          {/* Main Flow Steps */}
          {mainFlowSteps.length > 0 && (
            <div className="p-5 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <ListChecks className="w-4 h-4 text-[#0066FF]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                  Main Flow
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-mono bg-blue-50 text-[#0066FF] border border-blue-200">
                  {mainFlowSteps.length} steps
                </span>
              </div>
              <div className="space-y-0">
                {mainFlowSteps.map((step, i) => {
                  const stepNum =
                    step.attributes.number || String(i + 1);
                  const stepText =
                    step.children.find(
                      (c): c is string => typeof c === "string"
                    ) || "";
                  return (
                    <div
                      key={i}
                      className="flex items-start gap-3 group/step"
                    >
                      <div className="flex flex-col items-center">
                        <div className="w-7 h-7 bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-semibold flex-shrink-0 group-hover/step:bg-[#0066FF] group-hover/step:text-white transition-colors">
                          {stepNum}
                        </div>
                        {i < mainFlowSteps.length - 1 && (
                          <div className="w-px h-4 bg-gray-200" />
                        )}
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed pt-1 pb-3">
                        {stepText}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Alternate & Exception flows */}
          {(alternateFlows.length > 0 || exceptionFlows.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 border-t border-gray-100">
              {alternateFlows.length > 0 && (
                <div className="p-4">
                  <div className="flex items-center gap-1.5 mb-3">
                    <GitBranch className="w-3.5 h-3.5 text-[#FF8800]" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                      Alternate Flows
                    </span>
                  </div>
                  <div className="space-y-2">
                    {alternateFlows.map((flow, i) => {
                      const flowId =
                        flow.attributes.id || `AF${i + 1}`;
                      const flowText =
                        flow.children.find(
                          (c): c is string =>
                            typeof c === "string"
                        ) || "";
                      return (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-2.5 bg-orange-50/50 border border-orange-100"
                        >
                          <span className="text-[9px] font-mono text-orange-600 bg-orange-100 px-1 py-0.5 flex-shrink-0">
                            {flowId}
                          </span>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            {flowText}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {exceptionFlows.length > 0 && (
                <div className="p-4">
                  <div className="flex items-center gap-1.5 mb-3">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#FF0000]" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                      Exception Flows
                    </span>
                  </div>
                  <div className="space-y-2">
                    {exceptionFlows.map((flow, i) => {
                      const flowId =
                        flow.attributes.id || `EF${i + 1}`;
                      const flowText =
                        flow.children.find(
                          (c): c is string =>
                            typeof c === "string"
                        ) || "";
                      return (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-2.5 bg-red-50/50 border border-red-100"
                        >
                          <span className="text-[9px] font-mono text-red-600 bg-red-100 px-1 py-0.5 flex-shrink-0">
                            {flowId}
                          </span>
                          <p className="text-xs text-gray-600 leading-relaxed">
                            {flowText}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Business Rules & Acceptance */}
          {(businessRules || acceptanceCriteria) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 border-t border-gray-100">
              {businessRules && (
                <div className="p-4">
                  <div className="flex items-center gap-1.5 mb-2">
                    <BookOpen className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                      Business Rules
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {businessRules}
                  </p>
                </div>
              )}
              {acceptanceCriteria && (
                <div className="p-4">
                  <div className="flex items-center gap-1.5 mb-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#00CC66]" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                      Acceptance Criteria
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {acceptanceCriteria}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── UI Flow Card ────────────────────────────────────────────────── */

function UiFlowCard({ node, index }: { node: XmlNode; index: number }) {
  const [expanded, setExpanded] = useState(false);

  const id =
    node.attributes.id || `UF${String(index + 1).padStart(3, "0")}`;
  const name = getChildText(node, "name");
  const description = getChildText(node, "description");
  const userType = getChildText(node, "user_type");
  const entryPoint = getChildText(node, "entry_point");
  const successState = getChildText(node, "success_state");
  const screens = getChildNodes(node, "screens");
  const errorStates = getChildNodes(node, "error_states");

  const screenColors = [
    {
      bg: "bg-blue-50",
      border: "border-blue-200",
      accent: "text-[#0066FF]",
      dot: "bg-[#0066FF]",
    },
    {
      bg: "bg-purple-50",
      border: "border-purple-200",
      accent: "text-[#8800FF]",
      dot: "bg-[#8800FF]",
    },
    {
      bg: "bg-green-50",
      border: "border-green-200",
      accent: "text-[#00CC66]",
      dot: "bg-[#00CC66]",
    },
    {
      bg: "bg-orange-50",
      border: "border-orange-200",
      accent: "text-[#FF8800]",
      dot: "bg-[#FF8800]",
    },
    {
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      accent: "text-[#CCAC00]",
      dot: "bg-[#FFD700]",
    },
  ];

  return (
    <div className="border border-gray-200 bg-white hover:shadow-lg transition-all duration-200">
      {/* Header */}
      <div
        className="flex items-start justify-between p-5 cursor-pointer hover:bg-gray-50/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-4 flex-1">
          <div className="w-10 h-10 bg-gradient-to-br from-[#0066FF] to-[#8800FF] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-gray-400 uppercase">
                {id}
              </span>
              {screens.length > 0 && (
                <span className="px-2 py-0.5 text-[9px] font-semibold bg-[#0066FF]/10 text-[#0066FF] border border-[#0066FF]/20 uppercase tracking-wider">
                  {screens.length} Screens
                </span>
              )}
            </div>
            <h3 className="text-lg font-medium text-black leading-snug">
              {name || "Untitled Flow"}
            </h3>
            {description && (
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                {description}
              </p>
            )}
            <div className="flex items-center gap-4 mt-3 flex-wrap">
              {userType && (
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Users className="w-3.5 h-3.5" />
                  <span>{userType}</span>
                </div>
              )}
              {entryPoint && (
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Target className="w-3.5 h-3.5 text-[#0066FF]" />
                  <span>{entryPoint}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </div>

      {/* Expanded: Screen flow */}
      {expanded && (
        <div className="border-t border-gray-100 p-5 space-y-4">
          {screens.map((screen, si) => {
            const screenId =
              screen.attributes.id || `S${si + 1}`;
            const screenName = getChildText(screen, "name");
            const purpose = getChildText(screen, "purpose");
            const components = getChildNodes(screen, "components");
            const actions = getChildNodes(screen, "user_actions");
            const navs = getChildNodes(screen, "navigation");
            const color = screenColors[si % screenColors.length];

            return (
              <React.Fragment key={si}>
                <div className={`border ${color.border} ${color.bg} p-4`}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 ${color.dot} flex items-center justify-center text-white text-[10px] font-bold`}
                      >
                        {si + 1}
                      </div>
                      <Monitor className={`w-4 h-4 ${color.accent}`} />
                      <span className="text-[10px] font-mono text-gray-400 uppercase">
                        {screenId}
                      </span>
                      <h4 className="font-medium text-black">
                        {screenName}
                      </h4>
                    </div>
                  </div>

                  {purpose && (
                    <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                      {purpose}
                    </p>
                  )}

                  {/* Components */}
                  {components.length > 0 && (
                    <div className="mb-3">
                      <div className="text-[9px] font-semibold uppercase tracking-[0.15em] text-gray-400 mb-2 flex items-center gap-1.5">
                        <Layers className="w-3 h-3" />
                        Components
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {components.map((comp, ci) => {
                          const compType =
                            comp.attributes.type || "element";
                          const compText =
                            comp.children.find(
                              (c): c is string =>
                                typeof c === "string"
                            ) || "";
                          return (
                            <span
                              key={ci}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-white/80 border border-gray-200 text-gray-600 hover:border-gray-400 transition-colors cursor-default"
                              title={compText}
                            >
                              <span className="text-[9px] font-mono text-gray-400 uppercase">
                                {compType}
                              </span>
                              <span className="text-gray-300">
                                ·
                              </span>
                              <span className="truncate max-w-[200px]">
                                {compText}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {actions.length > 0 && (
                    <div className="mb-3">
                      <div className="text-[9px] font-semibold uppercase tracking-[0.15em] text-gray-400 mb-2 flex items-center gap-1.5">
                        <MousePointer className="w-3 h-3" />
                        User Actions
                      </div>
                      <div className="space-y-1">
                        {actions.map((action, ai) => {
                          const actionText =
                            action.children.find(
                              (c): c is string =>
                                typeof c === "string"
                            ) || "";
                          return (
                            <div
                              key={ai}
                              className="flex items-center gap-2 text-xs text-gray-600"
                            >
                              <span className="w-1 h-1 bg-gray-400 flex-shrink-0" />
                              {actionText}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Navigation */}
                  {navs.length > 0 && (
                    <div>
                      <div className="text-[9px] font-semibold uppercase tracking-[0.15em] text-gray-400 mb-2 flex items-center gap-1.5">
                        <Navigation className="w-3 h-3" />
                        Navigation
                      </div>
                      {navs.map((nav, ni) => {
                        const nextScreen =
                          nav.attributes.screen || "";
                        const condition =
                          nav.attributes.condition || "";
                        const navText =
                          nav.children.find(
                            (c): c is string =>
                              typeof c === "string"
                          ) || "";
                        return (
                          <div
                            key={ni}
                            className="flex items-center gap-2 text-xs"
                          >
                            <ArrowRight
                              className={`w-3.5 h-3.5 ${color.accent} flex-shrink-0`}
                            />
                            <span className="text-gray-600">
                              {navText}
                            </span>
                            {nextScreen && (
                              <span className="font-mono text-[9px] text-gray-400 bg-gray-100 px-1 py-0.5">
                                {nextScreen}
                              </span>
                            )}
                            {condition && (
                              <span className="text-[9px] italic text-gray-400">
                                ({condition})
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Arrow between screens */}
                {si < screens.length - 1 && (
                  <div className="flex justify-center py-1">
                    <div className="flex flex-col items-center text-gray-300">
                      <div className="w-px h-3 bg-current" />
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {/* Success & Error states */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {successState && (
              <div className="p-3 bg-green-50 border border-green-200">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-[#00CC66]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#00CC66]">
                    Success State
                  </span>
                </div>
                <p className="text-sm text-gray-700">
                  {successState}
                </p>
              </div>
            )}
            {errorStates.length > 0 && (
              <div className="p-3 bg-red-50 border border-red-200">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-[#FF0000]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FF0000]">
                    Error States
                  </span>
                </div>
                {errorStates.map((err, ei) => {
                  const errText =
                    err.children.find(
                      (c): c is string =>
                        typeof c === "string"
                    ) || "";
                  return (
                    <p
                      key={ei}
                      className="text-sm text-gray-700"
                    >
                      {errText}
                    </p>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Fallback raw XML tree ───────────────────────────────────────── */

function XmlNodeView({
  node,
  depth = 0,
}: {
  node: XmlNode;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children.length > 0;
  const attrEntries = Object.entries(node.attributes);

  return (
    <div className="font-mono text-sm" style={{ marginLeft: depth * 16 }}>
      <div
        className={`flex items-start gap-1 py-1 ${hasChildren ? "cursor-pointer hover:bg-gray-50" : ""} px-1 -mx-1 transition-colors`}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {hasChildren ? (
          expanded ? (
            <ChevronDown className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
          )
        ) : (
          <span className="w-4 inline-block flex-shrink-0" />
        )}
        <span>
          <span className="text-[#8800FF]">
            &lt;{node.tag}
          </span>
          {attrEntries.map(([key, val]) => (
            <span key={key}>
              {" "}
              <span className="text-[#FF8800]">
                {key}
              </span>
              <span className="text-gray-500">=</span>
              <span className="text-[#00CC66]">
                &quot;{val}&quot;
              </span>
            </span>
          ))}
          {!hasChildren ? (
            <span className="text-[#8800FF]">
              {" "}
              /&gt;
            </span>
          ) : (
            <span className="text-[#8800FF]">
              &gt;
            </span>
          )}
          {hasChildren &&
            node.children.length === 1 &&
            typeof node.children[0] === "string" && (
              <span className="text-gray-800 ml-1">
                {node.children[0]}
                <span className="text-[#8800FF]">
                  &lt;/{node.tag}&gt;
                </span>
              </span>
            )}
        </span>
      </div>

      {expanded &&
        hasChildren &&
        !(
          node.children.length === 1 &&
          typeof node.children[0] === "string"
        ) && (
          <div className="border-l border-gray-200 ml-2">
            {node.children.map((child, i) =>
              typeof child === "string" ? (
                <div
                  key={i}
                  className="text-gray-800 py-1 pl-6"
                >
                  {child}
                </div>
              ) : (
                <XmlNodeView key={i} node={child} depth={depth + 1} />
              )
            )}
            <div
              className="py-0.5 pl-1 text-[#8800FF]"
              style={{ marginLeft: depth * 16 }}
            >
              &lt;/{node.tag}&gt;
            </div>
          </div>
        )}
    </div>
  );
}

/* ─── Main XML Renderer ────────────────────────────────────────────── */

export default function XmlRenderer({
  type,
  content,
  title,
  version,
  updatedAt,
  hideHeader,
}: RendererProps) {
  const nodes = React.useMemo(() => parseXmlNodes(content), [content]);
  const [showRawXml, setShowRawXml] = useState(false);

  // Detect content type
  const rootNode = nodes[0];
  const rootTag = rootNode?.tag?.toLowerCase() || "";
  const isUseCases = rootTag === "use_cases" || rootTag === "usecases";
  const isUiFlows = rootTag === "ui_flows" || rootTag === "uiflows";

  const useCaseNodes = isUseCases
    ? getDirectChildren(rootNode, "use_case")
    : [];
  const uiFlowNodes = isUiFlows
    ? getDirectChildren(rootNode, "ui_flow")
    : [];

  const priorityCounts = useCaseNodes.reduce(
    (acc, uc) => {
      const p = getChildText(uc, "priority").toLowerCase();
      if (p === "high") acc.high++;
      else if (p === "medium") acc.medium++;
      else acc.low++;
      return acc;
    },
    { high: 0, medium: 0, low: 0 }
  );

  const documentType = isUseCases
    ? "Use Cases"
    : isUiFlows
      ? "UI Flows"
      : "XML Structure";
  const accentColor = isUseCases
    ? "#0066FF"
    : isUiFlows
      ? "#8800FF"
      : "#737373";

  return (
    <div className="aicoe-document w-full">
      {!hideHeader && (
        <DocHeader
          type={type}
          title={title}
          version={version}
          updatedAt={updatedAt}
          content={content}
        />
      )}

      {/* Summary metrics bar */}
      {(isUseCases || isUiFlows) && (
        <div className="border border-gray-200 bg-white mb-8">
          <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            <span
              className="w-2 h-2"
              style={{ backgroundColor: accentColor }}
            />
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500">
              {documentType} Overview
            </span>
          </div>

          {isUseCases && (
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
              <div className="p-4 text-center">
                <div className="text-2xl font-light text-[#0066FF]">
                  {useCaseNodes.length}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                  Total Use Cases
                </div>
              </div>
              <div className="p-4 text-center">
                <div className="text-2xl font-light text-[#FF0000]">
                  {priorityCounts.high}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                  High Priority
                </div>
              </div>
              <div className="p-4 text-center">
                <div className="text-2xl font-light text-[#FF8800]">
                  {priorityCounts.medium}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                  Medium Priority
                </div>
              </div>
              <div className="p-4 text-center">
                <div className="text-2xl font-light text-[#00CC66]">
                  {priorityCounts.low}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                  Low Priority
                </div>
              </div>
            </div>
          )}

          {isUiFlows && (
            <div className="grid grid-cols-2 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
              <div className="p-4 text-center">
                <div className="text-2xl font-light text-[#8800FF]">
                  {uiFlowNodes.length}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                  Total Flows
                </div>
              </div>
              <div className="p-4 text-center">
                <div className="text-2xl font-light text-[#0066FF]">
                  {uiFlowNodes.reduce(
                    (sum, f) =>
                      sum + getChildNodes(f, "screens").length,
                    0
                  )}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                  Total Screens
                </div>
              </div>
              <div className="p-4 text-center">
                <div className="text-2xl font-light text-[#00CC66]">
                  {
                    new Set(
                      uiFlowNodes
                        .map((f) => getChildText(f, "user_type"))
                        .filter(Boolean)
                    ).size
                  }
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                  User Types
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* View toggle */}
      {(isUseCases || isUiFlows) && (
        <div className="flex items-center justify-between mb-6">
          <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400">
            {isUseCases
              ? `${useCaseNodes.length} Use Cases`
              : `${uiFlowNodes.length} UI Flows`}
          </div>
          <button
            onClick={() => setShowRawXml(!showRawXml)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-gray-500 hover:text-black border border-gray-200 hover:border-gray-400 transition-all"
          >
            <Code2 className="w-3 h-3" />
            {showRawXml ? "Card View" : "XML Source"}
          </button>
        </div>
      )}

      {/* Render content */}
      {showRawXml ? (
        <div className="border border-gray-200 bg-white p-6 overflow-x-auto">
          {nodes.map((node, i) => (
            <XmlNodeView key={i} node={node} />
          ))}
        </div>
      ) : isUseCases ? (
        <div className="space-y-4">
          {useCaseNodes.map((uc, i) => (
            <UseCaseCard key={i} node={uc} index={i} />
          ))}
        </div>
      ) : isUiFlows ? (
        <div className="space-y-4">
          {uiFlowNodes.map((flow, i) => (
            <UiFlowCard key={i} node={flow} index={i} />
          ))}
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-3 px-5 py-3 bg-gray-50 border border-gray-200 border-b-0">
            <span className="w-2 h-2 bg-[#8800FF]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500">
              XML Structure
            </span>
          </div>
          <div className="border border-gray-200 bg-white p-6 overflow-x-auto">
            {nodes.length > 0 ? (
              nodes.map((node, i) => (
                <XmlNodeView key={i} node={node} />
              ))
            ) : (
              <pre className="font-mono text-sm text-gray-700 whitespace-pre-wrap">
                {content}
              </pre>
            )}
          </div>
        </div>
      )}

      {/* Document footer */}
      <div className="mt-16 pt-8 border-t border-gray-200">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.15em] text-gray-400">
          <span>Generated by Genesis AI · AICOE Design System</span>
          <span>
            © {new Date().getFullYear()} AICOE. All rights reserved.
          </span>
        </div>
      </div>
    </div>
  );
}

