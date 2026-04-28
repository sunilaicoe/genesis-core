"use client";

import React, { useEffect, useRef, useState, useId } from 'react';
import mermaid from 'mermaid';

interface MermaidProps {
  chart: string;
}

let mermaidInitialized = false;
function ensureMermaidInit() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: 'neutral',
    securityLevel: 'loose',
    fontFamily: 'Inter, system-ui, sans-serif',
  });
  mermaidInitialized = true;
}

/** Counter for unique mermaid render IDs (avoids duplicate-id crashes) */
let renderCounter = 0;

const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [svg, setSvg] = useState<string>("");

  useEffect(() => {
    let cancelled = false;

    async function render() {
      if (!chart) return;
      ensureMermaidInit();
      try {
        // Validate syntax first
        await mermaid.parse(chart);
        if (cancelled) return;
        // Render to SVG using a unique ID
        const id = `mermaid-diagram-${++renderCounter}`;
        const result = await mermaid.render(id, chart);
        if (cancelled) return;
        setError(null);
        setSvg(result.svg);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Invalid mermaid syntax');
        setSvg("");
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [chart]);

  if (error) {
    return (
      <div className="p-6 border border-red-200 bg-red-50 text-red-700 text-sm rounded">
        <div className="font-semibold mb-2">Unable to render diagram</div>
        <div className="text-xs opacity-75">The AI-generated diagram syntax needs adjustment. Showing raw content:</div>
        <pre className="mt-4 p-4 bg-white rounded text-xs overflow-x-auto">{chart}</pre>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="bg-white p-8 rounded flex items-center justify-center min-h-[100px]">
        <div className="text-gray-400 text-sm">Rendering diagram…</div>
      </div>
    );
  }

  return (
    <div
      className="bg-white p-8 rounded [&_svg]:max-w-full [&_svg]:h-auto"
      ref={ref}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

export default Mermaid;
