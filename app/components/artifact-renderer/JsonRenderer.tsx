"use client";

import React, { useState } from "react";
import DocHeader from "./DocHeader";
import type { RendererProps } from "./MarkdownRenderer";
import {
  ChevronRight,
  ChevronDown,
  Database,
  Table2,
  Link2,
  Hash,
  Copy,
  Check,
  Code2,
  Layers,
  BarChart3,
  Eye,
  EyeOff,
  FileJson,
  Tag,
  Type,
  Calendar,
  ToggleLeft,
  List,
  ArrowRight,
} from "lucide-react";

/* ─── JSON Parser ─────────────────────────────────────────────────── */

function parseJson(content: string): unknown {
  const clean = content
    .replace(/```json\n?/gi, "")
    .replace(/```\n?/g, "")
    .trim();
  try {
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

/* ─── Type helpers for Synthetic Data ─────────────────────────────── */

interface DataEntity {
  entity_name?: string;
  name?: string;
  description?: string;
  record_count?: number;
  schema?: SchemaField[];
  fields?: SchemaField[];
  records?: Record<string, unknown>[];
  sample_data?: Record<string, unknown>[];
  data?: Record<string, unknown>[];
  relationships?: Relationship[];
}

interface SchemaField {
  name?: string;
  field_name?: string;
  field?: string;
  type?: string;
  data_type?: string;
  constraints?: string;
  description?: string;
  example?: string;
  nullable?: boolean;
  required?: boolean;
}

interface Relationship {
  from?: string;
  to?: string;
  type?: string;
  source?: string;
  target?: string;
  relationship_type?: string;
  description?: string;
}

function isSyntheticData(
  parsed: unknown
): parsed is { data_entities: DataEntity[] } {
  if (!parsed || typeof parsed !== "object") return false;
  const p = parsed as Record<string, unknown>;
  return (
    Array.isArray(p.data_entities) ||
    Array.isArray(p.entities) ||
    Array.isArray(p.tables) ||
    Array.isArray(p.datasets)
  );
}

function getEntities(parsed: Record<string, unknown>): DataEntity[] {
  return (
    (parsed.data_entities as DataEntity[]) ||
    (parsed.entities as DataEntity[]) ||
    (parsed.tables as DataEntity[]) ||
    (parsed.datasets as DataEntity[]) ||
    []
  );
}

function getSchemaFields(entity: DataEntity): SchemaField[] {
  return entity.schema || entity.fields || [];
}

function getRecords(entity: DataEntity): Record<string, unknown>[] {
  return entity.records || entity.sample_data || entity.data || [];
}

function getEntityName(entity: DataEntity): string {
  return entity.entity_name || entity.name || "Unknown Entity";
}

/* ─── Data type icon ──────────────────────────────────────────────── */

function DataTypeIcon({ type }: { type: string }) {
  const t = (type || "").toLowerCase();
  if (t.includes("int") || t.includes("number") || t.includes("float") || t.includes("decimal"))
    return <Hash className="w-3 h-3 text-[#FF8800]" />;
  if (t.includes("string") || t.includes("varchar") || t.includes("text") || t.includes("char"))
    return <Type className="w-3 h-3 text-[#0066FF]" />;
  if (t.includes("bool"))
    return <ToggleLeft className="w-3 h-3 text-[#8800FF]" />;
  if (t.includes("date") || t.includes("time"))
    return <Calendar className="w-3 h-3 text-[#00CC66]" />;
  if (t.includes("array") || t.includes("list"))
    return <List className="w-3 h-3 text-[#FFD700]" />;
  if (t.includes("json") || t.includes("object"))
    return <FileJson className="w-3 h-3 text-[#FF0000]" />;
  return <Tag className="w-3 h-3 text-gray-400" />;
}

/* ─── Data type badge color ───────────────────────────────────────── */

function dataTypeBadgeColor(type: string): string {
  const t = (type || "").toLowerCase();
  if (t.includes("int") || t.includes("number") || t.includes("float") || t.includes("decimal"))
    return "bg-orange-50 text-[#FF8800] border-orange-200";
  if (t.includes("string") || t.includes("varchar") || t.includes("text"))
    return "bg-blue-50 text-[#0066FF] border-blue-200";
  if (t.includes("bool"))
    return "bg-purple-50 text-[#8800FF] border-purple-200";
  if (t.includes("date") || t.includes("time"))
    return "bg-green-50 text-[#00CC66] border-green-200";
  return "bg-gray-50 text-gray-500 border-gray-200";
}

/* ─── Entity Card ─────────────────────────────────────────────────── */

function EntityCard({
  entity,
  index,
}: {
  entity: DataEntity;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showRecords, setShowRecords] = useState(true);
  const [copied, setCopied] = useState(false);

  const name = getEntityName(entity);
  const description = entity.description || "";
  const schema = getSchemaFields(entity);
  const records = getRecords(entity);
  const relationships = entity.relationships || [];
  const recordCount = entity.record_count || records.length;

  const entityColors = [
    { accent: "#0066FF", bg: "from-[#0066FF]" },
    { accent: "#8800FF", bg: "from-[#8800FF]" },
    { accent: "#00CC66", bg: "from-[#00CC66]" },
    { accent: "#FF8800", bg: "from-[#FF8800]" },
    { accent: "#FF0000", bg: "from-[#FF0000]" },
  ];
  const color = entityColors[index % entityColors.length];

  const handleCopy = () => {
    const text = JSON.stringify(entity, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group border border-gray-200 bg-white hover:border-gray-400 hover:shadow-lg transition-all duration-200">
      {/* Color top border */}
      <div
        className="h-1"
        style={{ backgroundColor: color.accent }}
      />

      {/* Header */}
      <div
        className="flex items-start justify-between p-5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center text-white font-bold text-sm"
            style={{ backgroundColor: color.accent }}
          >
            <Database className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-medium text-black leading-snug">
              {name}
            </h3>
            {description && (
              <p className="text-sm text-gray-500 mt-1 leading-relaxed line-clamp-2">
                {description}
              </p>
            )}
            {/* Metric pills */}
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              {schema.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] bg-gray-50 border border-gray-200 text-gray-600">
                  <Layers className="w-3 h-3" />
                  {schema.length} Fields
                </span>
              )}
              {recordCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] bg-gray-50 border border-gray-200 text-gray-600">
                  <BarChart3 className="w-3 h-3" />
                  {recordCount} Records
                </span>
              )}
              {relationships.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] bg-gray-50 border border-gray-200 text-gray-600">
                  <Link2 className="w-3 h-3" />
                  {relationships.length} Relations
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-3 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopy();
            }}
            className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-black hover:bg-gray-100 transition-all"
            title="Copy entity JSON"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
          {expanded ? (
            <ChevronDown className="w-5 h-5 text-gray-400 rotate-180 transition-transform" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400 transition-transform" />
          )}
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-gray-100">
          {/* Schema Table */}
          {schema.length > 0 && (
            <div className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Table2
                  className="w-4 h-4"
                  style={{ color: color.accent }}
                />
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                  Schema Definition
                </span>
              </div>
              <div className="overflow-x-auto border border-gray-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 border-b border-gray-200">
                        Field
                      </th>
                      <th className="text-left px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 border-b border-gray-200">
                        Type
                      </th>
                      <th className="text-left px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 border-b border-gray-200">
                        Constraints
                      </th>
                      <th className="text-left px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 border-b border-gray-200">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {schema.map((field, fi) => {
                      const fieldName =
                        field.name ||
                        field.field_name ||
                        field.field ||
                        `field_${fi}`;
                      const fieldType =
                        field.type || field.data_type || "unknown";
                      const constraints = field.constraints || "";
                      const desc = field.description || "";
                      const isRequired =
                        field.required === true ||
                        (constraints || "")
                          .toLowerCase()
                          .includes("not null") ||
                        (constraints || "")
                          .toLowerCase()
                          .includes("required");

                      return (
                        <tr
                          key={fi}
                          className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                        >
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-2">
                              <code className="text-xs font-mono font-semibold text-black">
                                {fieldName}
                              </code>
                              {isRequired && (
                                <span className="w-1 h-1 bg-red-500 rounded-full flex-shrink-0" title="Required" />
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono border ${dataTypeBadgeColor(fieldType)}`}
                            >
                              <DataTypeIcon type={fieldType} />
                              {fieldType}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-xs text-gray-500">
                            {constraints || (
                              <span className="text-gray-300">
                                —
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-gray-500">
                            {desc || (
                              <span className="text-gray-300">
                                —
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sample Records */}
          {records.length > 0 && (
            <div className="p-5 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BarChart3
                    className="w-4 h-4"
                    style={{ color: color.accent }}
                  />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                    Sample Records
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-mono bg-gray-100 text-gray-500 border border-gray-200">
                    {records.length}
                  </span>
                </div>
                <button
                  onClick={() => setShowRecords(!showRecords)}
                  className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-gray-500 hover:text-black border border-gray-200 hover:border-gray-400 transition-all"
                >
                  {showRecords ? (
                    <>
                      <EyeOff className="w-3 h-3" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3" /> Show
                    </>
                  )}
                </button>
              </div>

              {showRecords && (
                <div className="overflow-x-auto border border-gray-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 border-b border-gray-200 w-8">
                          #
                        </th>
                        {Object.keys(records[0] || {}).map(
                          (key) => (
                            <th
                              key={key}
                              className="text-left px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 border-b border-gray-200 whitespace-nowrap"
                            >
                              {key}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {records.slice(0, 10).map((record, ri) => (
                        <tr
                          key={ri}
                          className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                        >
                          <td className="px-3 py-2 text-[10px] font-mono text-gray-400">
                            {ri + 1}
                          </td>
                          {Object.values(record).map(
                            (val, vi) => (
                              <td
                                key={vi}
                                className="px-3 py-2 text-xs text-gray-700 whitespace-nowrap max-w-[200px] truncate"
                                title={String(val ?? "")}
                              >
                                {val === null ? (
                                  <span className="text-gray-300 italic">
                                    null
                                  </span>
                                ) : typeof val === "boolean" ? (
                                  <span
                                    className={
                                      val
                                        ? "text-[#00CC66]"
                                        : "text-[#FF0000]"
                                    }
                                  >
                                    {String(val)}
                                  </span>
                                ) : typeof val === "number" ? (
                                  <span className="font-mono text-[#FF8800]">
                                    {val}
                                  </span>
                                ) : typeof val === "object" ? (
                                  <span className="font-mono text-[10px] text-gray-400">
                                    {JSON.stringify(val)}
                                  </span>
                                ) : (
                                  String(val)
                                )}
                              </td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {records.length > 10 && (
                    <div className="px-3 py-2 text-[10px] text-gray-400 bg-gray-50 text-center border-t border-gray-100">
                      Showing 10 of {records.length} records
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Relationships */}
          {relationships.length > 0 && (
            <div className="p-5 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <Link2
                  className="w-4 h-4"
                  style={{ color: color.accent }}
                />
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                  Relationships
                </span>
              </div>
              <div className="space-y-2">
                {relationships.map((rel, ri) => {
                  const from = rel.from || rel.source || "";
                  const to = rel.to || rel.target || "";
                  const relType =
                    rel.type ||
                    rel.relationship_type ||
                    "related";
                  const desc = rel.description || "";
                  return (
                    <div
                      key={ri}
                      className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 hover:border-gray-400 transition-colors"
                    >
                      <span className="font-mono text-xs font-semibold text-black bg-gray-100 px-2 py-1">
                        {from}
                      </span>
                      <div className="flex items-center gap-1.5 text-gray-400">
                        <div className="w-4 border-t border-gray-300" />
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 bg-[#8800FF]/10 text-[#8800FF] border border-[#8800FF]/20">
                          {relType}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-black bg-gray-100 px-2 py-1">
                        {to}
                      </span>
                      {desc && (
                        <span className="text-xs text-gray-400 ml-2">
                          {desc}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Fallback raw JSON tree ──────────────────────────────────────── */

function JsonValue({
  value,
  depth = 0,
}: {
  value: unknown;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);

  if (value === null)
    return <span className="text-gray-500 italic">null</span>;
  if (typeof value === "boolean")
    return (
      <span className="text-[#8800FF]">
        {String(value)}
      </span>
    );
  if (typeof value === "number")
    return (
      <span className="text-[#FF8800]">
        {value}
      </span>
    );
  if (typeof value === "string")
    return (
      <span className="text-[#00CC66]">
        &quot;{value}&quot;
      </span>
    );

  if (Array.isArray(value)) {
    if (value.length === 0)
      return <span className="text-gray-500">[]</span>;
    return (
      <div>
        <span
          className="cursor-pointer hover:text-[#0066FF] transition-colors"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <ChevronDown className="w-3 h-3 inline mr-1" />
          ) : (
            <ChevronRight className="w-3 h-3 inline mr-1" />
          )}
          <span className="text-gray-500">[</span>
          {!expanded && (
            <span className="text-gray-400 text-xs ml-1">
              {value.length} items
            </span>
          )}
          {!expanded && <span className="text-gray-500">]</span>}
        </span>
        {expanded && (
          <div className="ml-5 border-l border-gray-200 pl-3">
            {value.map((item, i) => (
              <div key={i} className="py-0.5">
                <JsonValue value={item} depth={depth + 1} />
                {i < value.length - 1 && (
                  <span className="text-gray-400">,</span>
                )}
              </div>
            ))}
          </div>
        )}
        {expanded && <span className="text-gray-500">]</span>}
      </div>
    );
  }

  if (typeof value === "object" && value !== null) {
    const entries = Object.entries(
      value as Record<string, unknown>
    );
    if (entries.length === 0)
      return <span className="text-gray-500">{"{}"}</span>;
    return (
      <div>
        <span
          className="cursor-pointer hover:text-[#0066FF] transition-colors"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <ChevronDown className="w-3 h-3 inline mr-1" />
          ) : (
            <ChevronRight className="w-3 h-3 inline mr-1" />
          )}
          <span className="text-gray-500">{"{"}</span>
          {!expanded && (
            <span className="text-gray-400 text-xs ml-1">
              {entries.length} keys
            </span>
          )}
          {!expanded && <span className="text-gray-500">{"}"}</span>}
        </span>
        {expanded && (
          <div className="ml-5 border-l border-gray-200 pl-3">
            {entries.map(([key, val], i) => (
              <div key={key} className="py-0.5">
                <span className="text-[#0066FF]">
                  &quot;{key}&quot;
                </span>
                <span className="text-gray-500">: </span>
                <JsonValue value={val} depth={depth + 1} />
                {i < entries.length - 1 && (
                  <span className="text-gray-400">,</span>
                )}
              </div>
            ))}
          </div>
        )}
        {expanded && <span className="text-gray-500">{"}"}</span>}
      </div>
    );
  }

  return (
    <span className="text-gray-700">
      {String(value)}
    </span>
  );
}

/* ─── Main JSON Renderer ──────────────────────────────────────────── */

export default function JsonRenderer({
  type,
  content,
  title,
  version,
  updatedAt,
  hideHeader,
}: RendererProps) {
  const parsed = React.useMemo(
    () => parseJson(content),
    [content]
  );
  const [showRawJson, setShowRawJson] = useState(false);

  const syntheticMode =
    parsed !== null && isSyntheticData(parsed);
  const entities = syntheticMode
    ? getEntities(parsed as Record<string, unknown>)
    : [];

  // Compute total stats
  const totalFields = entities.reduce(
    (s, e) => s + getSchemaFields(e).length,
    0
  );
  const totalRecords = entities.reduce(
    (s, e) => s + (e.record_count || getRecords(e).length),
    0
  );
  const totalRelationships = entities.reduce(
    (s, e) => s + (e.relationships || []).length,
    0
  );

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
      {syntheticMode && (
        <div className="border border-gray-200 bg-white mb-8">
          <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 bg-gray-50">
            <span className="w-2 h-2 bg-[#00CC66]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500">
              Synthetic Data Overview
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
            <div className="p-4 text-center">
              <div className="text-2xl font-light text-[#0066FF]">
                {entities.length}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                Entities
              </div>
            </div>
            <div className="p-4 text-center">
              <div className="text-2xl font-light text-[#8800FF]">
                {totalFields}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                Total Fields
              </div>
            </div>
            <div className="p-4 text-center">
              <div className="text-2xl font-light text-[#FF8800]">
                {totalRecords}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                Total Records
              </div>
            </div>
            <div className="p-4 text-center">
              <div className="text-2xl font-light text-[#00CC66]">
                {totalRelationships}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 mt-1">
                Relationships
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View toggle */}
      {syntheticMode && (
        <div className="flex items-center justify-between mb-6">
          <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400">
            {entities.length} Data Entities
          </div>
          <button
            onClick={() => setShowRawJson(!showRawJson)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-gray-500 hover:text-black border border-gray-200 hover:border-gray-400 transition-all"
          >
            <Code2 className="w-3 h-3" />
            {showRawJson ? "Card View" : "JSON Source"}
          </button>
        </div>
      )}

      {/* Render content */}
      {showRawJson ? (
        <div className="border border-gray-200 bg-white p-6 overflow-x-auto font-mono text-sm">
          <JsonValue value={parsed} />
        </div>
      ) : syntheticMode ? (
        <div className="space-y-4">
          {entities.map((entity, i) => (
            <EntityCard key={i} entity={entity} index={i} />
          ))}
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-3 px-5 py-3 bg-gray-50 border border-gray-200 border-b-0">
            <span className="w-2 h-2 bg-[#00CC66]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500">
              JSON Data Structure
            </span>
          </div>
          <div className="border border-gray-200 bg-white p-6 overflow-x-auto">
            {parsed !== null ? (
              <div className="font-mono text-sm">
                <JsonValue value={parsed} />
              </div>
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

