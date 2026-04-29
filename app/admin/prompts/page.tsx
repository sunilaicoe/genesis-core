"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { useAuth } from '../../auth/AuthProvider';
import {
  FileText,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  Eye,
  EyeOff,
  Check,
  X,
  AlertCircle,
  Sparkles,
  Layers,
} from 'lucide-react';
import AdminBreadcrumbs from '../../components/AdminBreadcrumbs';

// ============================================
// TYPES
// ============================================

type SystemPrompt = {
  _id: string;
  promptKey: string;
  name: string;
  category: string;
  description: string;
  content: string;
  isActive: boolean;
  version: number;
  createdBy?: string;
  createdAt: number;
  updatedAt: number;
  dependsOn?: string[];
  outputFormat?: string;
};

type PromptStats = {
  total: number;
  active: number;
  inactive: number;
  byCategory: Record<string, number>;
};

// ============================================
// MAIN PAGE
// ============================================

function PromptsManagerInner() {
  const { isAdmin, isLoading: authLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPrompt, setEditingPrompt] = useState<SystemPrompt | null>(null);
  const [editedContent, setEditedContent] = useState('');
  const [editedName, setEditedName] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Queries
  const prompts = useQuery(api.systemPrompts.listAll);
  const stats = useQuery(api.systemPrompts.getStats);
  const categories = useQuery(api.systemPrompts.getCategories);

  // Mutations
  const updatePrompt = useMutation(api.systemPrompts.update);
  const toggleActive = useMutation(api.systemPrompts.toggleActive);

  // Auth check
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  // Filter prompts
  const filteredPrompts = React.useMemo(() => {
    if (!prompts) return [];
    
    let result = prompts;
    
    if (selectedCategory !== 'all') {
      result = result.filter((p: SystemPrompt) => p.category === selectedCategory);
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((p: SystemPrompt) =>
        p.name.toLowerCase().includes(query) ||
        p.promptKey.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
      );
    }
    
    return result;
  }, [prompts, selectedCategory, searchQuery]);

  // Handlers
  const handleEdit = (prompt: SystemPrompt) => {
    setEditingPrompt(prompt);
    setEditedContent(prompt.content);
    setEditedName(prompt.name);
    setEditedDescription(prompt.description);
    setSaveMessage(null);
  };

  const handleCancelEdit = () => {
    setEditingPrompt(null);
    setEditedContent('');
    setEditedName('');
    setEditedDescription('');
    setSaveMessage(null);
  };

  const handleSave = async () => {
    if (!editingPrompt) return;
    
    setIsSaving(true);
    setSaveMessage(null);
    
    try {
      await updatePrompt({
        promptKey: editingPrompt.promptKey,
        name: editedName,
        description: editedDescription,
        content: editedContent,
      });
      
      setSaveMessage({ type: 'success', text: 'Prompt saved successfully!' });
      setEditingPrompt(null);
      
      // Clear message after 3 seconds
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      setSaveMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Failed to save prompt' 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (promptKey: string, isActive: boolean) => {
    try {
      await toggleActive({ promptKey, isActive });
    } catch (error) {
      console.error('Failed to toggle prompt:', error);
    }
  };

  const handleResetToDefault = () => {
    if (editingPrompt) {
      setEditedContent(editingPrompt.content);
      setEditedName(editingPrompt.name);
      setEditedDescription(editingPrompt.description);
    }
  };

  // Loading states
  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Verifying access...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-gray-500">
        <ShieldAlert className="w-12 h-12" />
        <p className="text-lg font-medium">Admin access required</p>
        <p className="text-sm">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Breadcrumbs */}
        <AdminBreadcrumbs 
          items={[
            { label: 'Admin', href: '/dashboard', icon: Layers },
            { label: 'Prompt Management', icon: FileText },
          ]} 
        />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Prompt Management</h1>
            <p className="text-gray-500 mt-1">Manage all AI prompts used throughout the system</p>
          </div>
          {stats && (
            <div className="flex items-center gap-4">
              <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                {stats.active} / {stats.total} Active
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard label="Total Prompts" value={stats.total} icon={FileText} color="blue" />
            <StatCard label="Active" value={stats.active} icon={Check} color="green" />
            <StatCard label="Inactive" value={stats.inactive} icon={X} color="red" />
            <StatCard label="Categories" value={Object.keys(stats.byCategory).length} icon={Layers} color="purple" />
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search prompts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories?.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Save Message */}
        {saveMessage && (
          <div className={`p-4 rounded-lg flex items-center gap-3 ${
            saveMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {saveMessage.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            {saveMessage.text}
          </div>
        )}

        {/* Prompt Editor or List */}
        {editingPrompt ? (
          <PromptEditor
            prompt={editingPrompt}
            editedContent={editedContent}
            editedName={editedName}
            editedDescription={editedDescription}
            onContentChange={setEditedContent}
            onNameChange={setEditedName}
            onDescriptionChange={setEditedDescription}
            onSave={handleSave}
            onCancel={handleCancelEdit}
            onReset={handleResetToDefault}
            isSaving={isSaving}
          />
        ) : (
          <div className="space-y-4">
            {/* Level Legend */}
            <div className="bg-white rounded-lg border border-gray-200 p-3">
              <div className="flex items-center gap-4 flex-wrap text-xs">
                <span className="font-medium text-gray-600">Dependency Levels:</span>
                <span className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600">L1</span>
                  <span className="text-gray-500">Foundation</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600">L2</span>
                  <span className="text-gray-500">Strategy</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded bg-green-50 text-green-600">L3</span>
                  <span className="text-gray-500">Specs</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded bg-yellow-50 text-yellow-600">L4</span>
                  <span className="text-gray-500">Execution</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-600">L5</span>
                  <span className="text-gray-500">Technical</span>
                </span>
                <span className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded bg-red-50 text-red-600">L6</span>
                  <span className="text-gray-500">Final</span>
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-sm font-semibold text-gray-700">
                {filteredPrompts.length} Prompt{filteredPrompts.length !== 1 ? 's' : ''}
              </h2>
            </div>
            
            {prompts === undefined ? (
              <div className="p-12 text-center text-gray-400">Loading prompts...</div>
            ) : filteredPrompts.length === 0 ? (
              <div className="p-12 text-center text-gray-400">No prompts found</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredPrompts.map(prompt => (
                  <PromptRow
                    key={prompt._id}
                    prompt={prompt}
                    prompts={prompts}
                    onEdit={() => handleEdit(prompt)}
                    onToggleActive={(isActive) => handleToggleActive(prompt.promptKey, isActive)}
                  />
                ))}
              </div>
            )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// COMPONENTS
// ============================================

function StatCard({ label, value, icon: Icon, color }: { 
  label: string; 
  value: number; 
  icon: React.ElementType; 
  color: string;
}) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`p-2 rounded-lg ${colors[color] || colors.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function PromptRow({ prompt, onEdit, onToggleActive, prompts }: {
  prompt: SystemPrompt;
  onEdit: () => void;
  onToggleActive: (isActive: boolean) => void;
  prompts: SystemPrompt[] | undefined;
}) {
  const [expanded, setExpanded] = useState(false);

  // Calculate dependency level (how many levels deep)
  const getDependencyLevel = (promptKey: string, visited = new Set<string>()): number => {
    if (visited.has(promptKey)) return 0; // Circular dependency guard
    visited.add(promptKey);
    
    const p = prompts?.find(x => x.promptKey === promptKey);
    if (!p?.dependsOn || p.dependsOn.length === 0) return 1;
    
    const maxDepLevel = Math.max(...p.dependsOn.map(dep => getDependencyLevel(dep, visited)));
    return maxDepLevel + 1;
  };

  const level = getDependencyLevel(prompt.promptKey);
  const levelColors = [
    'bg-gray-100 text-gray-600',  // Level 1
    'bg-blue-50 text-blue-600',   // Level 2
    'bg-green-50 text-green-600', // Level 3
    'bg-yellow-50 text-yellow-600', // Level 4
    'bg-orange-50 text-orange-600', // Level 5
    'bg-red-50 text-red-600',     // Level 6
  ];

  return (
    <div className="hover:bg-gray-50 transition-colors">
      <div className="p-4 flex items-center gap-4">
        {/* Expand Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          )}
        </button>

        {/* Category Badge */}
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
          prompt.category === 'agent' ? 'bg-blue-100 text-blue-700' :
          prompt.category === 'voice' ? 'bg-purple-100 text-purple-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {prompt.category}
        </span>

        {/* Level Badge */}
        <span className={`px-2 py-0.5 text-xs font-medium rounded ${levelColors[level - 1] || levelColors[0]}`}>
          L{level}
        </span>

        {/* Name & Key */}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{prompt.name}</h3>
          <p className="text-xs text-gray-500 font-mono">{prompt.promptKey}</p>
        </div>

        {/* Version */}
        <span className="text-xs text-gray-400 font-mono">v{prompt.version}</span>

        {/* Status Toggle */}
        <button
          onClick={() => onToggleActive(!prompt.isActive)}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            prompt.isActive
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
          }`}
        >
          {prompt.isActive ? 'Active' : 'Inactive'}
        </button>

        {/* Edit Button */}
        <button
          onClick={onEdit}
          className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors flex items-center gap-2"
        >
          <FileText className="w-4 h-4" />
          Edit
        </button>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-4 pb-4 pl-12 space-y-3">
          {/* Description */}
          <p className="text-sm text-gray-600">{prompt.description}</p>
          
          {/* Dependencies */}
          {prompt.dependsOn && prompt.dependsOn.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-gray-500 flex items-center gap-1">
                <Layers className="w-3 h-3" />
                Depends on:
              </span>
              {prompt.dependsOn.map((dep) => (
                <span
                  key={dep}
                  className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-xs font-mono"
                >
                  {dep}
                </span>
              ))}
            </div>
          )}
          
          {/* Output Format */}
          {prompt.outputFormat && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500">Output:</span>
              <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                {prompt.outputFormat}
              </span>
            </div>
          )}
          
          {/* Content Preview */}
          <div className="bg-gray-50 rounded-lg p-3 font-mono text-xs text-gray-500 max-h-32 overflow-y-auto whitespace-pre-wrap">
            {prompt.content.slice(0, 500)}
            {prompt.content.length > 500 && '...'}
          </div>
          
          {/* Timestamps */}
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <span>Updated: {new Date(prompt.updatedAt).toLocaleString()}</span>
            {prompt.createdBy && <span>By: {prompt.createdBy}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

function PromptEditor({ 
  prompt, 
  editedContent, 
  editedName,
  editedDescription,
  onContentChange, 
  onNameChange,
  onDescriptionChange,
  onSave, 
  onCancel,
  onReset,
  isSaving 
}: {
  prompt: SystemPrompt;
  editedContent: string;
  editedName: string;
  editedDescription: string;
  onContentChange: (content: string) => void;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onReset: () => void;
  isSaving: boolean;
}) {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Edit Prompt</h2>
          <p className="text-sm text-gray-500">{prompt.promptKey}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={isSaving}
            className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="p-4 space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prompt Name</label>
          <input
            type="text"
            value={editedName}
            onChange={(e) => onNameChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <input
            type="text"
            value={editedDescription}
            onChange={(e) => onDescriptionChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Content Editor */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-700">Prompt Content</label>
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              {showPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              {showPreview ? 'Show Editor' : 'Preview'}
            </button>
          </div>
          
          {showPreview ? (
            <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm text-gray-700 max-h-[500px] overflow-y-auto whitespace-pre-wrap border border-gray-200">
              {editedContent}
            </div>
          ) : (
            <textarea
              value={editedContent}
              onChange={(e) => onContentChange(e.target.value)}
              rows={20}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm resize-y"
              placeholder="Enter prompt content..."
            />
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 text-xs text-gray-500 pt-2 border-t border-gray-100">
          <span>Version: {prompt.version}</span>
          <span>Characters: {editedContent.length.toLocaleString()}</span>
          <span>Words: {editedContent.split(/\s+/).filter(Boolean).length.toLocaleString()}</span>
          <span>Last updated: {new Date(prompt.updatedAt).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

// ============================================
// EXPORT WITH SUSPENSE
// ============================================

export default function PromptsManagerPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading prompt manager...</div>}>
      <PromptsManagerInner />
    </Suspense>
  );
}
