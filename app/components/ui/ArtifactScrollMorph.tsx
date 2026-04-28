"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, useTransform, useSpring, useMotionValue } from "framer-motion";
import {
  Target,
  Users,
  FileText,
  Map,
  Rocket,
  GitBranch,
  Database,
  Layout,
  Server,
  Lock,
  Cpu,
  CheckCircle2,
  Shield,
  Layers,
  Palette,
  TestTube2,
  ClipboardList,
  ListChecks,
  Package,
  ClipboardCheck,
} from "lucide-react";

// --- Types ---
export type AnimationPhase = "scatter" | "line" | "circle" | "bottom-strip";

interface ArtifactData {
  type: string;
  title: string;
  status: "complete" | "in-progress" | "pending";
  agentNumber: number;
  icon: React.ElementType;
  color: string;
}

interface FlipCardProps {
  artifact: ArtifactData;
  index: number;
  total: number;
  phase: AnimationPhase;
  target: { x: number; y: number; rotation: number; scale: number; opacity: number };
  onClick: () => void;
}

// --- Artifact Configuration ---
const ARTIFACT_CONFIG: Record<string, { icon: React.ElementType; color: string; label: string; agentNumber: number }> = {
  vision: { icon: Target, color: "from-blue-500 to-blue-600", label: "Vision & Strategy", agentNumber: 1 },
  personas: { icon: Users, color: "from-purple-500 to-purple-600", label: "User Personas", agentNumber: 2 },
  useCases: { icon: FileText, color: "from-green-500 to-green-600", label: "Use Cases", agentNumber: 3 },
  roadmap: { icon: Map, color: "from-orange-500 to-orange-600", label: "Product Roadmap", agentNumber: 4 },
  gtm: { icon: Rocket, color: "from-red-500 to-red-600", label: "GTM Strategy", agentNumber: 5 },
  uiFlows: { icon: GitBranch, color: "from-cyan-500 to-cyan-600", label: "UI Flows", agentNumber: 6 },
  syntheticData: { icon: Database, color: "from-teal-500 to-teal-600", label: "Synthetic Data", agentNumber: 7 },
  prd: { icon: FileText, color: "from-indigo-500 to-indigo-600", label: "PRD", agentNumber: 8 },
  techArchitecture: { icon: Server, color: "from-slate-500 to-slate-600", label: "Architecture", agentNumber: 9 },
  databaseDesign: { icon: Database, color: "from-emerald-500 to-emerald-600", label: "Database Design", agentNumber: 10 },
  apiDesign: { icon: Layers, color: "from-sky-500 to-sky-600", label: "API Design", agentNumber: 11 },
  securitySpec: { icon: Shield, color: "from-rose-500 to-rose-600", label: "Security Spec", agentNumber: 12 },
  devops: { icon: Cpu, color: "from-amber-500 to-amber-600", label: "DevOps", agentNumber: 13 },
  testingStrategy: { icon: TestTube2, color: "from-pink-500 to-pink-600", label: "Testing Strategy", agentNumber: 14 },
  mockup: { icon: Layout, color: "from-violet-500 to-violet-600", label: "Mockup", agentNumber: 15 },
  styleGuide: { icon: Palette, color: "from-fuchsia-500 to-fuchsia-600", label: "Style Guide", agentNumber: 16 },
  brd: { icon: ClipboardList, color: "from-blue-700 to-blue-800", label: "BRD", agentNumber: 17 },
  functionalRequirements: { icon: ListChecks, color: "from-green-700 to-green-800", label: "Functional Requirements", agentNumber: 18 },
  bom: { icon: Package, color: "from-amber-600 to-amber-700", label: "BOM", agentNumber: 19 },
  implementationPlan: { icon: ClipboardCheck, color: "from-slate-700 to-slate-800", label: "Implementation Plan", agentNumber: 20 },
};

// --- FlipCard Component ---
const IMG_WIDTH = 120;
const IMG_HEIGHT = 160;

function FlipCard({ artifact, index, total, phase, target, onClick }: FlipCardProps) {
  const Icon = artifact.icon;
  const isComplete = artifact.status === "complete";
  const isInProgress = artifact.status === "in-progress";
  
  return (
    <motion.div
      animate={{
        x: target.x,
        y: target.y,
        rotate: target.rotation,
        scale: target.scale,
        opacity: target.opacity,
      }}
      transition={{
        type: "spring",
        stiffness: 40,
        damping: 15,
      }}
      style={{
        position: "absolute",
        width: IMG_WIDTH,
        height: IMG_HEIGHT,
        transformStyle: "preserve-3d",
        perspective: "1000px",
      }}
      className="cursor-pointer group"
      onClick={onClick}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
        transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
        whileHover={{ rotateY: 180 }}
      >
        {/* Front Face */}
        <div
          className={`absolute inset-0 h-full w-full overflow-hidden rounded-xl shadow-lg border-2 ${
            isComplete 
              ? "border-green-500" 
              : isInProgress 
              ? "border-blue-500 animate-pulse" 
              : "border-gray-300"
          }`}
          style={{ 
            backfaceVisibility: "hidden",
            filter: isComplete ? "none" : isInProgress ? "brightness(0.9)" : "grayscale(70%) opacity(0.6)"
          }}
        >
          <div className={`h-full w-full bg-gradient-to-br ${artifact.color} p-4 flex flex-col items-center justify-center relative`}>
            <Icon className="w-12 h-12 text-white mb-3" />
            <p className="text-xs font-bold text-white text-center uppercase tracking-wider">{artifact.title}</p>
            <div className="absolute top-2 right-2 bg-white/20 backdrop-blur-sm rounded-full px-2 py-0.5">
              <span className="text-[10px] font-bold text-white">#{artifact.agentNumber}</span>
            </div>
            {isComplete && (
              <div className="absolute bottom-2 right-2">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
            )}
            {isInProgress && (
              <div className="absolute bottom-2 left-2 right-2">
                <div className="h-1 bg-white/30 rounded-full overflow-hidden">
                  <div className="h-full bg-white animate-pulse w-3/4"></div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Back Face */}
        <div
          className="absolute inset-0 h-full w-full overflow-hidden rounded-xl shadow-lg bg-gray-900 flex flex-col items-center justify-center p-4 border-2 border-gray-700"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="text-center">
            <Icon className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">
              {isComplete ? "View" : isInProgress ? "In Progress" : "Pending"}
            </p>
            <p className="text-xs font-medium text-white mb-2">{artifact.title}</p>
            {isComplete && (
              <div className="text-[10px] text-green-400 font-semibold">✓ Complete</div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// --- Main Component ---
const MAX_SCROLL = 3000;

const lerp = (start: number, end: number, t: number) => start * (1 - t) + end * t;

interface ArtifactScrollMorphProps {
  artifacts: ArtifactData[];
  onArtifactClick: (type: string) => void;
  completedCount: number;
  totalCount: number;
}

export default function ArtifactScrollMorph({ 
  artifacts, 
  onArtifactClick,
  completedCount,
  totalCount 
}: ArtifactScrollMorphProps) {
  const [introPhase, setIntroPhase] = useState<AnimationPhase>("scatter");
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // --- Container Size ---
  useEffect(() => {
    if (!containerRef.current) return;

    const handleResize = (entries: ResizeObserverEntry[]) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    };

    const observer = new ResizeObserver(handleResize);
    observer.observe(containerRef.current);

    setContainerSize({
      width: containerRef.current.offsetWidth,
      height: containerRef.current.offsetHeight,
    });

    return () => observer.disconnect();
  }, []);

  // --- Virtual Scroll Logic ---
  const virtualScroll = useMotionValue(0);
  const scrollRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const newScroll = Math.min(Math.max(scrollRef.current + e.deltaY, 0), MAX_SCROLL);
      scrollRef.current = newScroll;
      virtualScroll.set(newScroll);
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      const touchY = e.touches[0].clientY;
      const deltaY = touchStartY - touchY;
      touchStartY = touchY;

      const newScroll = Math.min(Math.max(scrollRef.current + deltaY, 0), MAX_SCROLL);
      scrollRef.current = newScroll;
      virtualScroll.set(newScroll);
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("touchstart", handleTouchStart, { passive: false });
    container.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
    };
  }, [virtualScroll]);

  const morphProgress = useTransform(virtualScroll, [0, 600], [0, 1]);
  const smoothMorph = useSpring(morphProgress, { stiffness: 40, damping: 20 });

  const scrollRotate = useTransform(virtualScroll, [600, 3000], [0, 360]);
  const smoothScrollRotate = useSpring(scrollRotate, { stiffness: 40, damping: 20 });

  // --- Mouse Parallax ---
  const mouseX = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 30, damping: 20 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      const normalizedX = (relativeX / rect.width) * 2 - 1;
      mouseX.set(normalizedX * 100);
    };
    container.addEventListener("mousemove", handleMouseMove);
    return () => container.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX]);

  // --- Intro Sequence ---
  useEffect(() => {
    const timer1 = setTimeout(() => setIntroPhase("line"), 500);
    const timer2 = setTimeout(() => setIntroPhase("circle"), 2500);
    return () => { clearTimeout(timer1); clearTimeout(timer2); };
  }, []);

  // --- Random Scatter Positions ---
  const scatterPositions = useMemo(() => {
    return artifacts.map(() => ({
      x: (Math.random() - 0.5) * 1500,
      y: (Math.random() - 0.5) * 1000,
      rotation: (Math.random() - 0.5) * 180,
      scale: 0.6,
      opacity: 0,
    }));
  }, [artifacts]);

  // --- Render Loop ---
  const [morphValue, setMorphValue] = useState(0);
  const [rotateValue, setRotateValue] = useState(0);
  const [parallaxValue, setParallaxValue] = useState(0);

  useEffect(() => {
    const unsubscribeMorph = smoothMorph.on("change", setMorphValue);
    const unsubscribeRotate = smoothScrollRotate.on("change", setRotateValue);
    const unsubscribeParallax = smoothMouseX.on("change", setParallaxValue);
    return () => {
      unsubscribeMorph();
      unsubscribeRotate();
      unsubscribeParallax();
    };
  }, [smoothMorph, smoothScrollRotate, smoothMouseX]);

  // --- Content Opacity ---
  const contentOpacity = useTransform(smoothMorph, [0.8, 1], [0, 1]);
  const contentY = useTransform(smoothMorph, [0.8, 1], [20, 0]);

  const TOTAL_IMAGES = artifacts.length;

  return (
    <div ref={containerRef} className="relative w-full h-full bg-white overflow-hidden">
      <div className="flex h-full w-full flex-col items-center justify-center perspective-1000">

        {/* Intro Text */}
        <div className="absolute z-0 flex flex-col items-center justify-center text-center pointer-events-none top-1/2 -translate-y-1/2">
          <motion.h1
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={introPhase === "circle" && morphValue < 0.5 ? { opacity: 1 - morphValue * 2, y: 0, filter: "blur(0px)" } : { opacity: 0, filter: "blur(10px)" }}
            transition={{ duration: 1 }}
            className="text-2xl font-medium tracking-tight text-gray-800 md:text-4xl"
          >
            Your Strategic Blueprint
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={introPhase === "circle" && morphValue < 0.5 ? { opacity: 0.5 - morphValue } : { opacity: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mt-4 text-xs font-bold tracking-[0.2em] text-gray-500"
          >
            SCROLL TO BROWSE
          </motion.p>
        </div>

        {/* Arc Active Content */}
        <motion.div
          style={{ opacity: contentOpacity, y: contentY }}
          className="absolute top-[10%] z-10 flex flex-col items-center justify-center text-center pointer-events-none px-4"
        >
          <h2 className="text-3xl md:text-5xl font-semibold text-gray-900 tracking-tight mb-4">
            {completedCount} of {totalCount} Artifacts Generated
          </h2>
          <p className="text-sm md:text-base text-gray-600 max-w-lg leading-relaxed">
            Click on any artifact to view details. <br className="hidden md:block" />
            Scroll through your complete strategic documentation suite.
          </p>
        </motion.div>

        {/* Main Container */}
        <div className="relative flex items-center justify-center w-full h-full">
          {artifacts.map((artifact, i) => {
            let target = { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 };

            if (introPhase === "scatter") {
              target = scatterPositions[i];
            } else if (introPhase === "line") {
              const lineSpacing = 140;
              const lineTotalWidth = TOTAL_IMAGES * lineSpacing;
              const lineX = i * lineSpacing - lineTotalWidth / 2;
              target = { x: lineX, y: 0, rotation: 0, scale: 1, opacity: 1 };
            } else {
              const isMobile = containerSize.width < 768;
              const minDimension = Math.min(containerSize.width, containerSize.height);

              const circleRadius = Math.min(minDimension * 0.35, 350);
              const circleAngle = (i / TOTAL_IMAGES) * 360;
              const circleRad = (circleAngle * Math.PI) / 180;
              const circlePos = {
                x: Math.cos(circleRad) * circleRadius,
                y: Math.sin(circleRad) * circleRadius,
                rotation: circleAngle + 90,
              };

              const baseRadius = Math.min(containerSize.width, containerSize.height * 1.5);
              const arcRadius = baseRadius * (isMobile ? 1.4 : 1.1);

              const arcApexY = containerSize.height * (isMobile ? 0.35 : 0.25);
              const arcCenterY = arcApexY + arcRadius;

              const spreadAngle = isMobile ? 100 : 130;
              const startAngle = -90 - (spreadAngle / 2);
              const step = spreadAngle / (TOTAL_IMAGES - 1);

              const scrollProgress = Math.min(Math.max(rotateValue / 360, 0), 1);
              const maxRotation = spreadAngle * 0.8;
              const boundedRotation = -scrollProgress * maxRotation;

              const currentArcAngle = startAngle + (i * step) + boundedRotation;
              const arcRad = (currentArcAngle * Math.PI) / 180;

              const arcPos = {
                x: Math.cos(arcRad) * arcRadius + parallaxValue,
                y: Math.sin(arcRad) * arcRadius + arcCenterY,
                rotation: currentArcAngle + 90,
                scale: isMobile ? 1.4 : 1.8,
              };

              target = {
                x: lerp(circlePos.x, arcPos.x, morphValue),
                y: lerp(circlePos.y, arcPos.y, morphValue),
                rotation: lerp(circlePos.rotation, arcPos.rotation, morphValue),
                scale: lerp(1, arcPos.scale, morphValue),
                opacity: 1,
              };
            }

            return (
              <FlipCard
                key={artifact.type}
                artifact={artifact}
                index={i}
                total={TOTAL_IMAGES}
                phase={introPhase}
                target={target}
                onClick={() => onArtifactClick(artifact.type)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Export helper function to convert artifacts to ArtifactData
export function convertToArtifactData(artifacts: any[]): ArtifactData[] {
  const allTypes = Object.keys(ARTIFACT_CONFIG);
  
  return allTypes.map(type => {
    const config = ARTIFACT_CONFIG[type];
    const artifact = artifacts.find((a: any) => a.type === type);
    
    return {
      type,
      title: config.label,
      status: artifact ? "complete" : "pending",
      agentNumber: config.agentNumber,
      icon: config.icon,
      color: config.color,
    };
  });
}
