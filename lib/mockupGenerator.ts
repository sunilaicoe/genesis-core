/**
 * Mockup Screen Generator — React Project Edition
 *
 * Generates a complete React project with Tailwind CSS from use cases and PRD data.
 * Creates an organized folder structure with:
 *   - Full React project (package.json, vite.config.js, src/ components)
 *   - Individual React components per use case
 */

import { writeFileSync, mkdirSync, existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

export interface UseCase {
  id: string; // UC001, UC002, etc.
  title: string;
  description: string;
  actors: string[];
  steps: WorkflowStep[];
  uiRequirements?: string[];
}

export interface WorkflowStep {
  stepNumber: number;
  action: string;
  expectedResponse?: string;
}

export interface MockupConfig {
  projectName: string;
  version: string;
  generationDate: string;
  useCases: UseCase[];
  outputPath: string; // Path to docs/ folder
  workflowId?: string; // Optional: Store in docs/{workflowId}/mockups/
}

export interface GeneratedMockup {
  useCaseId: string;
  filename: string;
  title: string;
  htmlPath: string;
  stepCount: number;
  actorCount: number;
}

/**
 * Main Mockup Generator Class — generates React projects
 */
export class MockupGenerator {
  private config: MockupConfig;
  private generatedMockups: GeneratedMockup[] = [];

  constructor(config: MockupConfig) {
    this.config = config;
  }

  /**
   * Generate all mockup files and the React project
   */
  async generateAll(): Promise<{
    mockups: GeneratedMockup[];
    indexPath: string;
    stats: {
      totalMockups: number;
      totalUseCases: number;
      totalActors: number;
      totalSteps: number;
    };
  }> {
    console.log('[MockupGenerator] Starting React project generation...');

    // Ensure output directory exists
    this.ensureOutputDirectory();

    const outputPath = this.getActualOutputPath();

    // 1. Generate package.json
    this.writePackageJson(outputPath);

    // 2. Generate vite.config.js
    this.writeViteConfig(outputPath);

    // 3. Generate tailwind.config.js + postcss.config.js
    this.writeTailwindConfig(outputPath);

    // 4. Generate src/ directory structure
    const srcPath = join(outputPath, 'src');
    if (!existsSync(srcPath)) mkdirSync(srcPath, { recursive: true });

    const componentsPath = join(srcPath, 'components');
    if (!existsSync(componentsPath)) mkdirSync(componentsPath, { recursive: true });

    // 5. Generate individual React component for each use case
    for (const useCase of this.config.useCases) {
      const mockup = this.generateReactComponent(useCase, componentsPath);
      if (mockup) {
        this.generatedMockups.push(mockup);
      }
    }

    // 6. Generate App.jsx (main component with tab navigation)
    this.writeAppComponent(srcPath);

    // 7. Generate index.jsx (entry point)
    this.writeEntryPoint(srcPath);

    // 8. Generate index.css (Tailwind directives)
    this.writeIndexCss(srcPath);

    // 9. Generate public/index.html for Vite
    this.writePublicIndexHtml(outputPath);

    // Calculate statistics
    const uniqueActors = new Set<string>();
    let totalSteps = 0;
    this.config.useCases.forEach(uc => {
      uc.actors.forEach(actor => uniqueActors.add(actor));
      totalSteps += uc.steps.length;
    });

    const stats = {
      totalMockups: this.generatedMockups.length,
      totalUseCases: this.config.useCases.length,
      totalActors: uniqueActors.size,
      totalSteps,
    };

    console.log('[MockupGenerator] React project generation complete:', stats);

    return {
      mockups: this.generatedMockups,
      indexPath: this.config.workflowId
        ? `docs/${this.config.workflowId}/mockups/index.html`
        : `docs/index.html`,
      stats,
    };
  }

  /**
   * Generate a React component file for a use case
   */
  private generateReactComponent(useCase: UseCase, componentsPath: string): GeneratedMockup | null {
    try {
      const componentName = this.toComponentName(useCase.title);
      const filename = `${componentName}.jsx`;
      const filePath = join(componentsPath, filename);

      const componentCode = this.buildReactComponent(useCase, componentName);
      writeFileSync(filePath, componentCode, 'utf-8');

      console.log(`[MockupGenerator] Generated component: ${filename}`);

      const relativePath = this.config.workflowId
        ? `docs/${this.config.workflowId}/mockups/src/components/${filename}`
        : `docs/src/components/${filename}`;

      return {
        useCaseId: useCase.id,
        filename,
        title: useCase.title,
        htmlPath: relativePath,
        stepCount: useCase.steps.length,
        actorCount: useCase.actors.length,
      };
    } catch (error) {
      console.error(`[MockupGenerator] Error generating component for ${useCase.id}:`, error);
      return null;
    }
  }

  /**
   * Build React component code for a use case
   */
  private buildReactComponent(useCase: UseCase, componentName: string): string {
    const stepsJsx = useCase.steps.map((step, i) => `
            <div key={${i}} className="flex gap-4 p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                ${step.stepNumber}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-900">${this.escapeJsx(step.action)}</div>
                ${step.expectedResponse ? `<div className="text-sm text-gray-500 mt-1"><span className="font-medium">Expected:</span> ${this.escapeJsx(step.expectedResponse)}</div>` : ''}
              </div>
            </div>`).join('\n');

    const actorsJsx = useCase.actors.map((actor, i) =>
      `            <span key={${i}} className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700">
              <Users className="w-3.5 h-3.5" />
              ${this.escapeJsx(actor)}
            </span>`).join('\n');

    const uiReqsJsx = useCase.uiRequirements && useCase.uiRequirements.length > 0
      ? `
          {/* UI Requirements */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">UI Requirements</h2>
            <ul className="space-y-3">
              ${useCase.uiRequirements.map((req, i) => `
              <li key={${i}} className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">${this.escapeJsx(req)}</span>
              </li>`).join('')}
            </ul>
          </div>`
      : '';

    return `import React from 'react';
import { Users, ArrowRight, CheckCircle, Layers } from 'lucide-react';

export default function ${componentName}() {
  const [activeStep, setActiveStep] = React.useState(null);

  return (
    <div className="space-y-6">
      {/* Use Case Header */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-700 rounded-xl p-6 text-white">
        <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-sm font-semibold mb-3">
          ${useCase.id}
        </span>
        <h1 className="text-2xl font-bold mb-2">${this.escapeJsx(useCase.title)}</h1>
        <p className="text-gray-300">${this.escapeJsx(useCase.description)}</p>
      </div>

      {/* Actors */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Actors</h2>
        <div className="flex flex-wrap gap-2">
${actorsJsx}
        </div>
      </div>

      {/* Workflow Steps */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Layers className="w-5 h-5" />
          Workflow Steps
        </h2>
        <div className="space-y-3">
${stepsJsx}
        </div>
      </div>
${uiReqsJsx}
    </div>
  );
}
`;
  }

  /**
   * Write the main App.jsx with tab navigation between use cases
   */
  private writeAppComponent(srcPath: string): void {
    const imports = this.config.useCases.map(uc => {
      const componentName = this.toComponentName(uc.title);
      return `import ${componentName} from './components/${componentName}';`;
    }).join('\n');

    const tabData = this.config.useCases.map(uc => {
      const componentName = this.toComponentName(uc.title);
      return `  { id: '${uc.id}', label: '${this.escapeJsx(uc.title)}', component: ${componentName} }`;
    }).join(',\n');

    const appCode = `import React from 'react';
import { LayoutDashboard, ChevronRight, Info } from 'lucide-react';
${imports}

const tabs = [
${tabData}
];

export default function AppShell() {
  const [activeTab, setActiveTab] = React.useState(tabs[0]?.id || '');

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || (() => <div>Select a use case</div>);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="w-6 h-6 text-gray-900" />
          <h1 className="text-lg font-bold text-gray-900">${this.escapeJsx(this.config.projectName)}</h1>
          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">${this.config.version}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Info className="w-4 h-4" />
          <span>{tabs.length} Use Cases</span>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-56px)] p-4">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Use Cases</h2>
          <nav className="space-y-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={\`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between transition-colors \${
                  activeTab === tab.id
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }\`}
              >
                <span className="flex items-center gap-2">
                  <span className="text-xs font-mono opacity-60">{tab.id}</span>
                  <span className="truncate">{tab.label}</span>
                </span>
                {activeTab === tab.id && <ChevronRight className="w-4 h-4" />}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-auto">
          <ActiveComponent />
        </main>
      </div>
    </div>
  );
}
`;

    writeFileSync(join(srcPath, 'App.jsx'), appCode, 'utf-8');
    console.log('[MockupGenerator] Generated App.jsx');
  }

  /**
   * Write entry point index.jsx
   */
  private writeEntryPoint(srcPath: string): void {
    const indexCode = `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const root = createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;
    writeFileSync(join(srcPath, 'index.jsx'), indexCode, 'utf-8');
    console.log('[MockupGenerator] Generated index.jsx');
  }

  /**
   * Write Tailwind CSS directives
   */
  private writeIndexCss(srcPath: string): void {
    const css = `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}
`;
    writeFileSync(join(srcPath, 'index.css'), css, 'utf-8');
  }

  /**
   * Write package.json for the React project - optimized with pinned versions for faster installs
   */
  private writePackageJson(outputPath: string): void {
    const pkg = {
      name: this.sanitizeTitle(this.config.projectName) + '-mockups',
      version: '1.0.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        preview: 'vite preview',
      },
      dependencies: {
        react: '18.2.0',
        'react-dom': '18.2.0',
        'lucide-react': '0.294.0',
      },
      devDependencies: {
        '@vitejs/plugin-react': '4.2.0',
        vite: '5.0.0',
        tailwindcss: '3.4.0',
        postcss: '8.4.32',
        autoprefixer: '10.4.16',
      },
    };
    writeFileSync(join(outputPath, 'package.json'), JSON.stringify(pkg, null, 2), 'utf-8');
    
    // Write .npmrc for faster installs using mirror
    const npmrc = `registry=https://registry.npmmirror.com
prefer-offline=true
fetch-retries=5
fetch-retry-mintimeout=5000
fetch-retry-maxtimeout=30000
`;
    writeFileSync(join(outputPath, '.npmrc'), npmrc, 'utf-8');
    console.log('[MockupGenerator] Generated package.json and .npmrc');
  }

  /**
   * Write Vite config
   */
  private writeViteConfig(outputPath: string): void {
    const config = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 3000, open: true },
});
`;
    writeFileSync(join(outputPath, 'vite.config.js'), config, 'utf-8');
  }

  /**
   * Write Tailwind + PostCSS configs
   */
  private writeTailwindConfig(outputPath: string): void {
    const tailwind = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
`;
    const postcss = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;
    writeFileSync(join(outputPath, 'tailwind.config.js'), tailwind, 'utf-8');
    writeFileSync(join(outputPath, 'postcss.config.js'), postcss, 'utf-8');
  }

  /**
   * Write public/index.html for Vite dev server
   */
  private writePublicIndexHtml(outputPath: string): void {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${this.config.projectName} Mockups</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/index.jsx"></script>
</body>
</html>
`;
    writeFileSync(join(outputPath, 'index.html'), html, 'utf-8');
  }

  /**
   * Convert title to a valid React component name (PascalCase)
   */
  private static RESERVED_NAMES = new Set(['React', 'Component', 'Fragment']);

  private toComponentName(title: string): string {
    const name = title
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('');
    if (MockupGenerator.RESERVED_NAMES.has(name)) return `${name}Page`;
    return name;
  }

  /**
   * Escape string for use inside JSX
   */
  private escapeJsx(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/\n/g, ' ');
  }

  /**
   * Escape string for use inside JavaScript strings
   */
  private escapeJs(str: string): string {
    return str
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n');
  }

  /**
   * Get the next file number based on existing files
   */
  private getNextFileNumber(): string {
    const outputPath = this.getActualOutputPath();
    if (!existsSync(outputPath)) return '09';
    const files = readdirSync(outputPath);
    const numbers: number[] = [];
    for (const file of files) {
      const match = file.match(/^(\d+)-/);
      if (match) numbers.push(parseInt(match[1], 10));
    }
    if (numbers.length === 0) return '09';
    return String(Math.max(...numbers) + 1).padStart(2, '0');
  }

  /**
   * Ensure output directory exists
   */
  private ensureOutputDirectory(): void {
    let targetPath = this.config.outputPath;
    if (this.config.workflowId) {
      targetPath = join(this.config.outputPath, this.config.workflowId, 'mockups');
    }
    if (!existsSync(targetPath)) {
      mkdirSync(targetPath, { recursive: true });
      console.log(`[MockupGenerator] Created output directory: ${targetPath}`);
    }
  }

  /**
   * Get the actual output path (considering workflowId)
   */
  private getActualOutputPath(): string {
    if (this.config.workflowId) {
      return join(this.config.outputPath, this.config.workflowId, 'mockups');
    }
    return this.config.outputPath;
  }

  /**
   * Sanitize title for use in filenames
   */
  private sanitizeTitle(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  }
}

/**
 * Helper function to generate mockups from a workflow/artifact data
 */
export async function generateMockupsFromWorkflow(workflowData: {
  projectName: string;
  version: string;
  useCases: UseCase[];
  docsPath: string;
  workflowId?: string;
}): Promise<GeneratedMockup[]> {
  const generator = new MockupGenerator({
    projectName: workflowData.projectName,
    version: workflowData.version,
    generationDate: new Date().toISOString().split('T')[0],
    useCases: workflowData.useCases,
    outputPath: workflowData.docsPath,
    workflowId: workflowData.workflowId,
  });

  const result = await generator.generateAll();
  return result.mockups;
}
