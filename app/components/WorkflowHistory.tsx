"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Doc } from '../../convex/_generated/dataModel';
import { Plus, Clock, ArrowRight, Loader2, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface WorkflowHistoryProps {
  email: string;
  onSelectNew: () => void;
  onSelectExisting: (workflowId: string) => void;
}

export default function WorkflowHistory({ email, onSelectNew, onSelectExisting }: WorkflowHistoryProps) {
  // Debug: Log the email being queried
  useEffect(() => {
    console.log('[WorkflowHistory] Querying workflows for email:', email);
  }, [email]);

  const workflows = useQuery(
    api.workflows.listUserWorkflows,
    email ? { email } : "skip"
  );

  // Debug: Log the query results
  useEffect(() => {
    if (workflows !== undefined) {
      console.log('[WorkflowHistory] Query returned', workflows.length, 'workflows');
    }
  }, [workflows]);

  // Handle loading state
  if (workflows === undefined) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        <p className="text-sm text-gray-500">Loading your history...</p>
        <p className="text-xs text-gray-400">Email: {email || 'not provided'}</p>
      </div>
    );
  }

  // Handle error state (workflows could be null on error)
  if (workflows === null) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <AlertCircle className="w-8 h-8 text-red-400" />
        <p className="text-sm text-red-500">Failed to load workflow history</p>
        <p className="text-xs text-gray-400">Please try refreshing the page</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-2xl mx-auto opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
      <div className="grid gap-4">
        {/* Create New Option */}
        <button
          onClick={onSelectNew}
          className="group relative flex items-center gap-4 w-full bg-black text-white border border-transparent px-6 py-5 hover:shadow-xl hover:-translate-y-1 transition-all rounded-xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-10 transition-opacity" />
          <div className="p-3 bg-white/10 rounded-full">
            <Plus className="w-6 h-6" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-lg font-bold">Generate New Workflow</p>
            <p className="text-sm opacity-80">Start a fresh product discovery session</p>
          </div>
          <ArrowRight className="w-5 h-5 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-4 text-gray-500">Or continue existing</span>
          </div>
        </div>

        {/* Existing Workflows List */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {workflows.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
              <p className="text-gray-500 text-sm">No previous workflows found.</p>
            </div>
          ) : (
            workflows.map((wf: Doc<"workflows">) => (
              <button
                key={wf._id}
                onClick={() => onSelectExisting(wf._id)}
                className="group w-full flex items-center justify-between p-4 bg-white border border-gray-200 hover:border-black rounded-xl transition-all hover:shadow-md text-left"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${
                    wf.status === 'completed' ? 'bg-green-100 text-green-600' :
                    wf.status === 'failed' ? 'bg-red-100 text-red-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {wf.status === 'completed' ? <CheckCircle className="w-4 h-4" /> : 
                     wf.status === 'failed' ? <AlertCircle className="w-4 h-4" /> : 
                     <Clock className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 truncate max-w-[200px] sm:max-w-xs">
                      {wf.productName || wf.workflowName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(wf._creationTime).toLocaleDateString(undefined, {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-1 rounded ${
                    wf.status === 'completed' ? 'bg-green-50 text-green-700' :
                    wf.status === 'failed' ? 'bg-red-50 text-red-700' :
                    'bg-blue-50 text-blue-700'
                  }`}>
                    {wf.status}
                  </span>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-black transition-colors" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
