import { NextRequest, NextResponse } from 'next/server';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const DOCS_DIR = join(process.cwd(), 'docs');

/**
 * Escape a string for safe embedding inside JS template literals / HTML.
 */
function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * Extract icon names from lucide-react import statements BEFORE stripping.
 * Handles both single-line and multi-line imports.
 */
function extractLucideIcons(rawCode: string): string[] {
  const icons: string[] = [];
  // Match: import { Icon1, Icon2 } from 'lucide-react'  (single or multi-line)
  const importRegex = /import\s*\{([^}]*)\}\s*from\s*['"]lucide-react['"]/g;
  let m;
  while ((m = importRegex.exec(rawCode)) !== null) {
    const names = m[1].split(',').map(s => s.trim()).filter(Boolean);
    icons.push(...names);
  }
  return icons;
}

/**
 * Strip ALL import/export module syntax from JSX source.
 * Handles single-line and multi-line imports.
 */
function stripModuleSyntax(code: string): string {
  // 1. Strip multi-line imports:  import { ... } from '...'
  code = code.replace(/^\s*import\s*\{[^}]*\}\s*from\s*['"][^'"]+['"];?\s*$/gm, '');
  // But the above only works if { } is on one line. Handle multi-line:
  code = code.replace(/^\s*import\s*\{[\s\S]*?\}\s*from\s*['"][^'"]+['"];?\s*$/gm, '');
  // 2. Strip single-line imports:  import X from '...' or import '...'
  code = code.replace(/^\s*import\s+.*?\s+from\s+['"][^'"]+['"];?\s*$/gm, '');
  code = code.replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '');
  // 3. Strip "use client"
  code = code.replace(/^\s*['"]use client['"];?\s*$/gm, '');
  // 4. Convert "export default function X" → "function X"
  code = code.replace(/export\s+default\s+function\s+/, 'function ');
  // 5. Convert "export default X" at end of file
  code = code.replace(/^\s*export\s+default\s+\w+\s*;?\s*$/gm, '');
  return code.trim();
}

/**
 * Read all page JSX files from src/pages/ and App.jsx
 */
function readMockupProject(mockupsPath: string): {
  pages: { id: string; label: string; componentName: string; code: string }[];
  projectName: string;
  allIcons: string[];
} {
  const pagesDir = join(mockupsPath, 'src', 'pages');
  const appPath = join(mockupsPath, 'src', 'App.jsx');

  // Parse App.jsx to get the page order and labels
  interface PageEntry { id: string; label: string; componentName: string }
  let pageEntries: PageEntry[] = [];
  let projectName = 'Genesis Project';
  const iconSet = new Set<string>();

  if (existsSync(appPath)) {
    const appCode = readFileSync(appPath, 'utf-8');
    // Extract project name from <h1> or title
    const titleMatch = appCode.match(/<h1[^>]*>([^<]+)<\/h1>/);
    if (titleMatch) projectName = titleMatch[1].trim();

    // Extract page entries: { id: '...', label: '...', Component: ComponentName }
    // Make regex more flexible to handle multi-line entries
    const pageRegex = /\{\s*id:\s*'([^']+)'\s*,\s*label:\s*'([^']+)'\s*,\s*Component:\s*(\w+)\s*\}/gs;
    let match;
    while ((match = pageRegex.exec(appCode)) !== null) {
      pageEntries.push({ id: match[1], label: match[2], componentName: match[3] });
    }
    console.log('[sandbox-preview] Extracted page entries from App.jsx:', pageEntries);

    // Collect icons from App.jsx
    extractLucideIcons(appCode).forEach(i => iconSet.add(i));
  }

  // Read page files
  const pages: { id: string; label: string; componentName: string; code: string }[] = [];

  if (existsSync(pagesDir)) {
    if (pageEntries.length === 0) {
      // fallback: read all .jsx files in pages/
      const files = readdirSync(pagesDir).filter(f => f.endsWith('.jsx'));
      pageEntries = files.map((f) => {
        const name = f.replace('.jsx', '');
        return { id: name.toLowerCase(), label: name.replace(/([A-Z])/g, ' $1').trim(), componentName: name };
      });
    }

    // Build a map of available files for fallback lookup
    const availableFiles = new Set<string>();
    readdirSync(pagesDir).filter(f => f.endsWith('.jsx')).forEach(f => {
      availableFiles.add(f.replace('.jsx', ''));
    });

    for (const entry of pageEntries) {
      let filePath = join(pagesDir, `${entry.componentName}.jsx`);
      let componentName = entry.componentName;

      // Fallback: if the expected component file doesn't exist, try to find a match
      if (!existsSync(filePath)) {
        // Try common renames (e.g., App -> AppView)
        for (const suffix of ['View', 'Page', 'Screen']) {
          const altName = `${componentName}${suffix}`;
          const altPath = join(pagesDir, `${altName}.jsx`);
          if (existsSync(altPath)) {
            filePath = altPath;
            componentName = altName;
            break;
          }
        }
        // If still not found, try to find by prefix (e.g., AppView -> App)
        for (const available of availableFiles) {
          if (available.startsWith(componentName) || componentName.startsWith(available)) {
            filePath = join(pagesDir, `${available}.jsx`);
            componentName = available;
            break;
          }
        }
      }

      if (!existsSync(filePath)) {
        console.warn(`[sandbox-preview] Page file not found for component: ${entry.componentName} (tried: ${entry.componentName}, ${componentName})`);
        continue;
      }

      const rawCode = readFileSync(filePath, 'utf-8');

      // Extract icons from this file BEFORE stripping imports
      extractLucideIcons(rawCode).forEach(i => iconSet.add(i));

      // Strip module syntax
      const code = stripModuleSyntax(rawCode);
      pages.push({ id: entry.id, label: entry.label, componentName, code });
    }
  }

  // Always include icons used by the App shell
  ['LayoutDashboard', 'ChevronRight', 'Menu', 'X'].forEach(i => iconSet.add(i));

  // Filter out pages that have conflicting names with icons by adding Page suffix
  const filteredPages = pages.map(p => {
    // If page component name conflicts with an icon, rename it
    if (iconSet.has(p.componentName)) {
      const newName = `${p.componentName}Page`;
      // Update the code to rename the function declaration
      // Handle both "function Name()" and "const Name = ()" patterns
      let newCode = p.code;

      // Pattern 1: function ComponentName(...) {  ->  function ComponentNamePage(...) {
      newCode = newCode.replace(
        new RegExp(`function\\s+${p.componentName}\\s*\\(`, 'g'),
        `function ${newName}(`
      );

      // Pattern 2: const ComponentName = ...  ->  const ComponentNamePage = ...
      newCode = newCode.replace(
        new RegExp(`const\\s+${p.componentName}\\s*=`, 'g'),
        `const ${newName}=`
      );

      // Pattern 3: export default function ComponentName(...) { (already stripped, but just in case)
      newCode = newCode.replace(
        new RegExp(`export\\s+default\\s+function\\s+${p.componentName}\\s*\\(`, 'g'),
        `export default function ${newName}(`
      );

      return { ...p, componentName: newName, code: newCode };
    }
    return p;
  });

  return { pages: filteredPages, projectName, allIcons: Array.from(iconSet) };
}

/**
 * Build a self-contained HTML page from the project source files.
 * Uses React 18, Tailwind CSS, and Babel standalone from CDN.
 */
function buildPreviewHtml(
  pages: { id: string; label: string; componentName: string; code: string }[],
  projectName: string,
  allIcons: string[],
): string {
  // Wrap each page's code in an IIFE that returns the main component function,
  // so that internal const/function declarations don't collide with icon names
  // at the top level.  E.g.  const Settings (icon) vs function Settings() (page).
  const pageWrappers: string[] = [];
  for (const p of pages) {
    // The component is either "function CompName()" or "const CompName = ..."
    // We wrap the entire block and expose only the component to the outer scope.
    // Add try-catch to isolate errors in individual components
    pageWrappers.push(
      `// ─── ${p.componentName} ───\nvar ${p.componentName} = (function(){\ntry{\n${p.code}\nreturn ${p.componentName};\n}catch(e){\nconsole.error('[Page ${p.componentName} Error]', e);\nreturn function(){return React.createElement('div',{className:'p-8 bg-red-50 border border-red-200 rounded'},React.createElement('h3',{className:'text-red-700 font-bold'},'Error loading ${p.label}'),React.createElement('p',{className:'text-red-600 text-sm mt-2'},e.message));};\n}\n})();`
    );
  }
  const pageCodeBlocks = pageWrappers.join('\n\n');

  const iconDeclarations = allIcons.map(i => `var ${i}=_icon('${i}');`).join('\n    ');

  const tabEntries = pages.map(p =>
    `{ id:'${p.id}', label:'${p.label.replace(/'/g, "\\'")}', Component:${p.componentName} }`
  ).join(',\n      ');

  // Build the JSX source that will be compiled by Babel at runtime.
  // IMPORTANT: This goes into a <script type="text/plain"> to avoid
  // the browser parsing JSX tags as HTML (which would break </script>).
  const jsxSource = `
var{useState,useEffect,useRef,useCallback,useMemo,Fragment,createContext,useContext}=React;
var lucideReact=window.LucideReact||window.lucideReact||{};
function _icon(n){return lucideReact[n]||function(p){return React.createElement('span',{className:p?.className})}}
${iconDeclarations}

${pageCodeBlocks}

// ─── App Shell ───
function App() {
  const pages = [
    ${tabEntries}
  ];
  const [activePage, setActivePage] = useState(pages[0]?.id || '');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const ActiveComponent = pages.find(p => p.id === activePage)?.Component || (function(){return React.createElement('div',{className:'p-8 text-gray-400'},'Select a page')});

  return (
    React.createElement('div',{className:'min-h-screen bg-gray-50 flex flex-col'},
      React.createElement('nav',{className:'bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-sm z-10'},
        React.createElement('div',{className:'flex items-center gap-3'},
          React.createElement('button',{onClick:function(){setSidebarOpen(!sidebarOpen)},className:'p-1.5 hover:bg-gray-100 rounded-lg'},
            React.createElement(sidebarOpen?X:Menu,{className:'w-5 h-5'})
          ),
          React.createElement(LayoutDashboard,{className:'w-6 h-6 text-gray-900'}),
          React.createElement('h1',{className:'text-lg font-bold text-gray-900'},${JSON.stringify(projectName)})
        ),
        React.createElement('div',{className:'text-sm text-gray-500'},pages.length+' Screens')
      ),
      React.createElement('div',{className:'flex flex-1 overflow-hidden'},
        React.createElement('aside',{className:(sidebarOpen?'w-60':'w-0 overflow-hidden')+' bg-white border-r border-gray-200 transition-all duration-200 flex-shrink-0'},
          React.createElement('div',{className:'p-4'},
            React.createElement('h2',{className:'text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3'},'Pages'),
            React.createElement('nav',{className:'space-y-1'},
              pages.map(function(page){return React.createElement('button',{key:page.id,onClick:function(){setActivePage(page.id)},className:'w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center justify-between transition-colors '+(activePage===page.id?'bg-gray-900 text-white':'text-gray-600 hover:bg-gray-100')},
                React.createElement('span',{className:'truncate'},page.label),
                activePage===page.id&&React.createElement(ChevronRight,{className:'w-4 h-4'})
              )})
            )
          )
        ),
        React.createElement('main',{className:'flex-1 overflow-auto'},React.createElement(ActiveComponent))
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));
`;

  // We put the JSX source in a <script type="text/plain"> so the browser
  // doesn't try to execute or parse it. Then we manually call Babel.transform()
  // and eval() the result with full error handling.
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(projectName)} — Sandbox Preview</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin><\/script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin><\/script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <script>window.react=window.React;window.reactDOM=window.ReactDOM;<\/script>
  <script src="https://unpkg.com/lucide-react@latest/dist/umd/lucide-react.js" crossorigin><\/script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Inter',sans-serif}#root{min-height:100vh}</style>
  <script>tailwind.config={theme:{extend:{fontFamily:{sans:['Inter','system-ui','sans-serif']}}}}<\/script>
</head>
<body>
<div id="root"></div>
<script id="jsx-source" type="text/plain">${jsxSource.replace(/<\/script/gi, '<\\/script')}<\/script>
<script>
(function(){
  var root=document.getElementById('root');
  function showError(title,msg){
    root.innerHTML='<div style="padding:40px;font-family:monospace;max-width:900px;margin:0 auto"><h2 style="color:#dc2626;margin-bottom:12px">'+title+'</h2><pre style="white-space:pre-wrap;background:#fef2f2;padding:16px;border-radius:8px;border:1px solid #fecaca;color:#991b1b;font-size:13px;overflow:auto">'+msg+'</pre></div>';
  }
  try{
    var jsxCode=document.getElementById('jsx-source').textContent;
    var compiled=Babel.transform(jsxCode,{presets:['react'],plugins:['proposal-optional-chaining','proposal-nullish-coalescing-operator'],sourceType:'script'}).code;
    var fn=new Function(compiled);
    fn();
    // Debug: log the pages array
    setTimeout(function(){
      console.log('[Preview Debug] Pages loaded:', typeof pages !== 'undefined' ? pages.length : 'undefined');
      if(typeof pages !== 'undefined'){
        console.log('[Preview Debug] Pages:', pages.map(function(p){return {id:p.id,label:p.label};}));
      }
    }, 100);
  }catch(err){
    console.error('[Preview Error]', err);
    showError('Preview Error',err.message+'\\n\\n'+(err.stack||''));
  }
})();
<\/script>
</body></html>`;
}

/**
 * HEAD /api/sandbox-preview/{workflowId}
 *
 * Check if mockup project exists for the workflow
 */
export async function HEAD(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workflowId } = await params;
    const mockupsPath = join(DOCS_DIR, workflowId, 'mockups');

    if (!existsSync(mockupsPath)) {
      return new NextResponse('Mockup project not found', { status: 404 });
    }

    // Check if it's a valid Vite project by checking for package.json
    const packageJsonPath = join(mockupsPath, 'package.json');
    if (!existsSync(packageJsonPath)) {
      return new NextResponse('Invalid mockup project (missing package.json)', { status: 404 });
    }

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error('[sandbox-preview API] HEAD Error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}

/**
 * GET /api/sandbox-preview/{workflowId}
 *
 * Reads the mockup project source files, bundles them into a single
 * self-contained HTML page with React/Tailwind/Babel CDN, and returns it.
 * No WebContainer needed — loads instantly in any tab.
 *
 * If the workflowId doesn't match a mockup folder, returns the first available mockup.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workflowId } = await params;
    let mockupsPath = join(DOCS_DIR, workflowId, 'mockups');

    // If the specified workflowId doesn't have mockups, try to find the first available mockup folder
    if (!existsSync(mockupsPath)) {
      console.log(`[sandbox-preview] Mockup folder not found for workflow: ${workflowId}, looking for alternatives...`);

      // List all directories in docs folder
      const workflowDirs = readdirSync(DOCS_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name);

      // Find the first one that has a mockups folder
      for (const dir of workflowDirs) {
        const testPath = join(DOCS_DIR, dir, 'mockups');
        if (existsSync(testPath)) {
          mockupsPath = testPath;
          console.log(`[sandbox-preview] Using alternative mockup folder: ${dir}`);
          break;
        }
      }

      // If still not found, return 404
      if (!existsSync(mockupsPath)) {
        return new NextResponse('No mockup projects found', { status: 404 });
      }
    }

    if (!mockupsPath.startsWith(DOCS_DIR)) {
      return new NextResponse('Access denied', { status: 403 });
    }

    const { pages, projectName, allIcons } = readMockupProject(mockupsPath);

    console.log('[sandbox-preview] Final pages array:', pages.map(p => ({ id: p.id, label: p.label, componentName: p.componentName })));

    if (pages.length === 0) {
      console.error('[sandbox-preview] No pages found in mockup project');
      return new NextResponse('No mockup pages found', { status: 404 });
    }

    const html = buildPreviewHtml(pages, projectName, allIcons);

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('[sandbox-preview API] Error:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}
