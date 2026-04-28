"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Loader2, Code2, Eye, RefreshCw } from "lucide-react";
import { getWebContainer, isWebContainerSupported, files as webcontainerFiles } from "@/lib/webcontainer";
import DocHeader from "./DocHeader";
import MockupSourceView from "./MockupSourceView";
import HtmlRenderer from "./HtmlRenderer";
import type { RendererProps } from "./MarkdownRenderer";

/** Detect whether content is standalone HTML (vs React/JSX) */
function isHtmlContent(content: string): boolean {
  const trimmed = content.trim().toLowerCase();
  return (
    trimmed.startsWith("<!doctype") ||
    trimmed.startsWith("<html") ||
    (trimmed.includes("<head") && trimmed.includes("<body"))
  );
}

/** Extract React component code from markdown code fences if present */
function extractReactCode(content: string): string {
  const fenceMatch = content.match(/```(?:jsx|tsx|javascript|js|react)\s*\n([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  return content.trim();
}

/**
 * Build a self-contained HTML document that renders a React component
 * using Babel standalone for in-browser JSX compilation + Tailwind CDN.
 * This is the primary fallback when WebContainer is unavailable.
 */
function buildReactPreviewHtml(reactCode: string): string {
  let cleanCode = reactCode;

  // Extract icon names from lucide-react imports
  const lucideImportMatch = cleanCode.match(/import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"]/);
  const lucideIcons = lucideImportMatch
    ? lucideImportMatch[1].split(',').map(s => s.trim()).filter(Boolean)
    : [];

  // Remove all import statements
  cleanCode = cleanCode.replace(/^import\s+.*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  cleanCode = cleanCode.replace(/^import\s+['"][^'"]+['"];?\s*$/gm, '');

  // Remove "use client" directive
  cleanCode = cleanCode.replace(/^['"]use client['"];?\s*$/gm, '');
  cleanCode = cleanCode.trim();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>React Mockup Preview</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin><\/script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin><\/script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <script src="https://unpkg.com/lucide-react@latest/dist/umd/lucide-react.js" crossorigin><\/script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Inter', sans-serif; }
    #root { min-height: 100vh; }
    .render-error {
      padding: 24px; margin: 24px; background: #FEF2F2;
      border: 1px solid #FECACA; border-radius: 8px; color: #991B1B;
      font-family: monospace; font-size: 13px; white-space: pre-wrap; word-break: break-word;
    }
    .render-error-title { font-size: 16px; font-weight: 600; margin-bottom: 8px; font-family: sans-serif; }
  </style>
  <script>
    tailwind.config = {
      theme: { extend: { colors: { genesis: { primary: '#000000', accent: '#FF0000' } } } }
    };
  <\/script>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" data-type="module">
    const { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext, Fragment } = React;

    // Provide lucide-react icon components from UMD bundle
    const lucideReact = window.lucideReact || {};
    // Fallback icon component factory
    function _mkIcon(name) {
      return lucideReact[name] || function FallbackIcon(props) {
        const { className, size, ...rest } = props || {};
        const s = size || 20;
        return React.createElement('svg', {
          width: s, height: s, viewBox: '0 0 24 24', fill: 'none',
          stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round',
          className, ...rest
        }, React.createElement('circle', { cx: 12, cy: 12, r: 10 }),
           React.createElement('text', { x: 12, y: 16, textAnchor: 'middle', fontSize: 10, fill: 'currentColor', stroke: 'none' }, name.charAt(0)));
      };
    }
    ${lucideIcons.map(icon => `const ${icon} = _mkIcon('${icon}');`).join('\n    ')}

    try {
      ${cleanCode}

      // Resolve the default export
      const _App = typeof App !== 'undefined' ? App : null;
      if (_App) {
        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(React.createElement(_App));
      } else {
        throw new Error('No "App" component found. Ensure the component uses: export default function App()');
      }
    } catch (err) {
      document.getElementById('root').innerHTML =
        '<div class="render-error"><div class="render-error-title">React Render Error</div>' +
        (err.message || String(err)) + '</div>';
      console.error('React render error:', err);
    }
  <\/script>
</body>
</html>`;
}

/**
 * Renderer for the mockup artifact type.
 * For HTML content → HtmlRenderer (iframe with design system).
 * For React/JSX content:
 *   1. Tries WebContainer sandbox for a full dev-server preview (requires COI).
 *   2. Falls back to in-browser Babel compilation + Tailwind CDN in an iframe.
 */
export default function MockupRenderer({
  type,
  content,
  title,
  version,
  updatedAt,
  hideHeader,
}: RendererProps) {
  const isHtml = useMemo(() => isHtmlContent(content), [content]);
  const reactCode = useMemo(() => (isHtml ? content : extractReactCode(content)), [content, isHtml]);

  const [webcontainer, setWebcontainer] = useState<any>(null);
  const [wcPreviewUrl, setWcPreviewUrl] = useState("");
  const [isBooting, setIsBooting] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);
  const [showSource, setShowSource] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const canUseCOI = isWebContainerSupported();

  // Build in-browser React preview HTML (fallback)
  const previewHtml = useMemo(() => {
    if (isHtml) return "";
    return buildReactPreviewHtml(reactCode);
  }, [reactCode, isHtml]);

  // Boot WebContainer (only for React/JSX content with COI)
  useEffect(() => {
    if (isHtml) return;
    let cancelled = false;

    async function boot() {
      if (webcontainer || isBooting) return;
      if (!canUseCOI) {
        setBootError("use_babel_fallback");
        return;
      }
      setIsBooting(true);
      setBootError(null);
      try {
        const instance = await getWebContainer();
        if (cancelled) return;
        await instance.mount(webcontainerFiles);
        await instance.fs.writeFile("/App.js", reactCode);

        // Optimized npm install with timeout
        const installProcess = await instance.spawn("npm", [
          "install",
          "--prefer-offline",
          "--no-audit",
          "--no-fund",
          "--legacy-peer-deps",
        ]);

        // Add timeout to prevent hanging
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Install timeout')), 120000)
        );

        await Promise.race([installProcess.exit, timeoutPromise]).catch(() => {
          console.warn("WebContainer install timeout, using Babel fallback");
          throw new Error("Install timeout");
        });

        instance.on("server-ready", (_port: number, url: string) => {
          if (!cancelled) setWcPreviewUrl(url);
        });
        await instance.spawn("npm", ["run", "start"]);
        if (!cancelled) setWebcontainer(instance);
      } catch (error) {
        console.error("WebContainer boot failed, using Babel fallback:", error);
        if (!cancelled) setBootError("use_babel_fallback");
      } finally {
        if (!cancelled) setIsBooting(false);
      }
    }
    boot();
    return () => { cancelled = true; };
  }, [isHtml]); // eslint-disable-line react-hooks/exhaustive-deps

  // Update App.js when content changes (WebContainer mode)
  useEffect(() => {
    if (webcontainer && reactCode && !isHtml) {
      webcontainer.fs.writeFile("/App.js", reactCode);
    }
  }, [webcontainer, reactCode, isHtml]);

  // ── HTML mockups: delegate to HtmlRenderer ──
  if (isHtml) {
    return (
      <HtmlRenderer
        type={type}
        content={content}
        title={title}
        version={version}
        updatedAt={updatedAt}
        hideHeader={hideHeader}
      />
    );
  }

  // ── React/JSX rendering ──
  const useWC = wcPreviewUrl && !bootError;
  const useBabel = bootError === "use_babel_fallback" || (!wcPreviewUrl && !isBooting && !webcontainer);
  const isReady = useWC || useBabel;

  return (
    <div className="w-full">
      {!hideHeader && (
        <DocHeader
          type={type}
          title={title}
          version={version}
          updatedAt={updatedAt}
          content={content}
        />
      )}

      {/* Preview / Source toggle */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSource(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              !showSource
                ? "bg-black text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Eye className="w-3 h-3" />
            Preview
          </button>
          <button
            onClick={() => setShowSource(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              showSource
                ? "bg-black text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <Code2 className="w-3 h-3" />
            Source
          </button>
        </div>

        {!showSource && isReady && (
          <button
            onClick={() => setIframeKey(prev => prev + 1)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-200 rounded transition-colors"
            title="Refresh preview"
          >
            <RefreshCw className="w-3 h-3" />
            Refresh
          </button>
        )}
      </div>

      {showSource ? (
        <MockupSourceView content={content} sourceOnly />
      ) : (
        <div className="h-[700px] border border-gray-200 bg-white overflow-hidden flex flex-col rounded">
          {isBooting ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-10 h-10 animate-spin text-black" />
              <p className="text-sm text-gray-600 uppercase tracking-widest">
                Booting React Sandbox...
              </p>
            </div>
          ) : useWC ? (
            <iframe
              key={`wc-${iframeKey}`}
              src={wcPreviewUrl}
              className="w-full h-full border-none"
              title="React Mockup Preview"
            />
          ) : useBabel ? (
            <iframe
              key={`babel-${iframeKey}`}
              srcDoc={previewHtml}
              className="w-full h-full border-none bg-white"
              title="React Mockup Preview"
              sandbox="allow-scripts allow-same-origin"
            />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-500">
                Preparing React Preview...
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

