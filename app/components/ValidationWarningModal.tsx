import React from 'react';
import { AlertTriangle, X, MessageSquare, LogOut } from 'lucide-react';

interface ValidationWarningModalProps {
  isOpen: boolean;
  missingInfo: string[];
  onContinue: () => void;
  onEndSession: () => void;
}

export default function ValidationWarningModal({
  isOpen,
  missingInfo,
  onContinue,
  onEndSession,
}: ValidationWarningModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-200 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 bg-amber-50 border-b border-amber-100 flex items-start gap-4">
          <div className="p-2 bg-amber-100 rounded-full text-amber-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              More Information Needed
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              We need a bit more detail to generate high-quality artifacts for you.
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wider">
            Missing Criteria
          </h4>
          <ul className="space-y-3 mb-6">
            {missingInfo.map((info, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                {info}
              </li>
            ))}
          </ul>

          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 italic">
            &quot;Please continue the conversation so I can better understand your product goals.&quot;
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onContinue}
            className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <MessageSquare className="w-4 h-4" />
            Continue Conversation
          </button>
          
          <button
            onClick={onEndSession}
            className="px-4 py-2.5 bg-white hover:bg-red-50 text-gray-700 hover:text-red-600 border border-gray-300 hover:border-red-200 font-medium rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <LogOut className="w-4 h-4" />
            End Session
          </button>
        </div>
      </div>
    </div>
  );
}
