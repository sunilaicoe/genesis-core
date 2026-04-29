"use client";

import React from 'react';
import { 
  Target as VisionIcon, 
  Users as PersonasIcon, 
  FileText as UseCasesIcon, 
  Map as RoadmapIconLucide, 
  Rocket as GTMIconLucide, 
  Layout as UIFlowsIconLucide, 
  Database as DataIconLucide, 
  ClipboardList as PRDIconLucide, 
  Server as TechArchIconLucide, 
  Database as DBIconLucide, 
  Cpu as APIIconLucide, 
  Shield as SecurityIconLucide, 
  CheckSquare as TestingIconLucide, 
  Cloud as DevOpsIconLucide, 
  Monitor as MockupIconLucide, 
  Palette as StyleGuideIconLucide,
  Briefcase as BRDIconLucide,
  ListChecks as FRIconLucide,
  Receipt as BOMIconLucide,
  CalendarClock as ImplPlanIconLucide,
  CheckCircle2,
  Loader2
} from "lucide-react";

const AGENTS = [
  { id: 'vision', label: 'Vision', icon: VisionIcon, phase: 1 },
  { id: 'personas', label: 'Personas', icon: PersonasIcon, phase: 1 },
  { id: 'useCases', label: 'Use Cases', icon: UseCasesIcon, phase: 1 },
  { id: 'brd', label: 'BRD', icon: BRDIconLucide, phase: 1 },
  { id: 'roadmap', label: 'Roadmap', icon: RoadmapIconLucide, phase: 2 },
  { id: 'gtm', label: 'GTM', icon: GTMIconLucide, phase: 2 },
  { id: 'uiFlows', label: 'UI Flows', icon: UIFlowsIconLucide, phase: 2 },
  { id: 'syntheticData', label: 'Data', icon: DataIconLucide, phase: 2 },
  { id: 'functionalRequirements', label: 'Func Req', icon: FRIconLucide, phase: 2 },
  { id: 'prd', label: 'PRD', icon: PRDIconLucide, phase: 3 },
  { id: 'techArchitecture', label: 'Arch', icon: TechArchIconLucide, phase: 3 },
  { id: 'databaseDesign', label: 'DB', icon: DBIconLucide, phase: 3 },
  { id: 'apiDesign', label: 'API', icon: APIIconLucide, phase: 3 },
  { id: 'securitySpec', label: 'Security', icon: SecurityIconLucide, phase: 3 },
  { id: 'devops', label: 'DevOps', icon: DevOpsIconLucide, phase: 3 },
  { id: 'testingStrategy', label: 'Testing', icon: TestingIconLucide, phase: 3 },
  { id: 'bom', label: 'BOM', icon: BOMIconLucide, phase: 3 },
  { id: 'mockup', label: 'Mockup', icon: MockupIconLucide, phase: 4 },
  { id: 'styleGuide', label: 'Style', icon: StyleGuideIconLucide, phase: 4 },
  { id: 'implementationPlan', label: 'Impl Plan', icon: ImplPlanIconLucide, phase: 4 },
];

interface BlueprintDashboardProps {
  artifacts: any[];
}

export default function BlueprintDashboard({ artifacts }: BlueprintDashboardProps) {
  return (
    <div className="relative">
      {/* Background Neural Lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <path d="M 0 50 Q 50 0 100 50 T 200 50" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-aicoe-blue" />
        <path d="M 50 100 Q 100 50 150 100 T 250 100" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-aicoe-blue" />
      </svg>
      
      <div className="grid grid-cols-5 gap-3 relative z-10">
      {AGENTS.map((agent) => {
        const isComplete = artifacts.some(a => a.type === agent.id);
        const Icon = agent.icon;
        
        return (
          <div 
            key={agent.id}
            className={`relative p-3 rounded-xl border transition-all duration-500 flex flex-col items-center justify-center gap-2 group ${
              isComplete 
                ? 'bg-blue-50 border-blue-200' 
                : 'bg-gray-50 border-gray-200 grayscale opacity-40'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isComplete ? 'text-aicoe-blue' : 'text-gray-300'}`} />
              {isComplete && (
                <div className="absolute -top-1 -right-1">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                </div>
              )}
              {!isComplete && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Loader2 className="w-3 h-3 animate-spin text-gray-400" />
                </div>
              )}
            </div>
            <span className={`text-[8px] font-bold uppercase tracking-tighter ${isComplete ? 'text-gray-700' : 'text-gray-400'}`}>
              {agent.label}
            </span>
            
            {/* Neural Connection Line (Visual Only) */}
            {isComplete && (
              <div className="absolute inset-0 rounded-xl bg-blue-50 animate-pulse" />
            )}
          </div>
        );
      })}
      </div>
    </div>
  );
}
