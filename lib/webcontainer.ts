import { WebContainer } from '@webcontainer/api';

let webcontainerInstance: WebContainer | null = null;
let isBooting = false;
let bootPromise: Promise<WebContainer> | null = null;
let bootError: Error | null = null;
let mountedWorkflowId: string | null = null;

/**
 * Get the current WebContainer instance without booting a new one
 */
export function getExistingWebContainer(): WebContainer | null {
  return webcontainerInstance;
}

/**
 * Check if a specific workflow is already mounted
 */
export function isWorkflowMounted(workflowId: string): boolean {
  return mountedWorkflowId === workflowId && webcontainerInstance !== null;
}

/**
 * Set the currently mounted workflow ID
 */
export function setMountedWorkflowId(workflowId: string | null): void {
  mountedWorkflowId = workflowId;
}

export async function getWebContainer(): Promise<WebContainer> {
  // Return existing instance if already booted
  if (webcontainerInstance) {
    console.log('[webcontainer] Reusing existing WebContainer instance');
    return webcontainerInstance;
  }

  // If we had a previous boot error, clear it and try again
  if (bootError) {
    console.log('[webcontainer] Clearing previous boot error, retrying...');
    bootError = null;
  }

  // Return existing boot promise if booting in progress
  if (isBooting && bootPromise) {
    console.log('[webcontainer] Waiting for existing boot promise');
    return bootPromise;
  }

  // Start booting process
  isBooting = true;
  
  try {
    console.log('[webcontainer] Starting WebContainer.boot()');
    bootPromise = WebContainer.boot();
    webcontainerInstance = await bootPromise;
    console.log('[webcontainer] WebContainer booted successfully');
    return webcontainerInstance;
  } catch (err) {
    console.error('[webcontainer] Boot failed:', err);
    bootError = err instanceof Error ? err : new Error('WebContainer boot failed');
    webcontainerInstance = null;
    throw bootError;
  } finally {
    isBooting = false;
    bootPromise = null;
  }
}

/**
 * Reset the WebContainer instance
 * Use this when you need to force a fresh instance (e.g., after HMR)
 */
export async function resetWebContainer(): Promise<void> {
  if (webcontainerInstance) {
    try {
      // Try to clean up the instance
      // Note: WebContainer doesn't have an explicit destroy method,
      // but we can clear our reference and let it be garbage collected
      webcontainerInstance = null;
    } catch (error) {
      console.warn('[webcontainer] Error during reset:', error);
    }
  }
  isBooting = false;
  bootPromise = null;
}

/**
 * Check if WebContainer is available
 */
export function isWebContainerSupported(): boolean {
  return typeof window !== 'undefined' && 'crossOriginIsolated' in window && window.crossOriginIsolated === true;
}

/**
 * Get a helpful error message for WebContainer issues
 */
export function getWebContainerErrorMessage(error: unknown): string {
  if (!isWebContainerSupported()) {
    return 'WebContainer requires cross-origin isolation. Please open this page in a new tab.';
  }

  if (error instanceof Error) {
    if (error.message.includes('Only a single WebContainer instance')) {
      return 'WebContainer is already in use. Please refresh the page.';
    }
    return error.message;
  }

  return 'An unknown error occurred with WebContainer.';
}

export const files = {
  'index.js': {
    file: {
      contents: `
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

const root = createRoot(document.getElementById('root'));
root.render(<App />);
`,
    },
  },
  'App.js': {
    file: {
      contents: `
import React from 'react';

export default function App() {
  return (
    <div className="p-8 flex items-center justify-center min-h-screen bg-gray-900 text-white">
      <h1 className="text-4xl font-bold">Genesis Preview</h1>
    </div>
  );
}
`,
    },
  },
  'package.json': {
    file: {
      contents: `
{
  "name": "genesis-preview",
  "dependencies": {
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "lucide-react": "0.294.0",
    "clsx": "2.0.0",
    "tailwind-merge": "2.0.0"
  },
  "scripts": {
    "start": "vite"
  },
  "devDependencies": {
    "vite": "5.0.0",
    "@vitejs/plugin-react": "4.2.0",
    "autoprefixer": "10.4.16",
    "postcss": "8.4.32",
    "tailwindcss": "3.4.0"
  }
}
`,
    },
  },
  '.npmrc': {
    file: {
      contents: `
registry=https://registry.npmmirror.com
fetch-retries=5
fetch-retry-mintimeout=5000
fetch-retry-maxtimeout=30000
prefer-offline=true
`,
    },
  },
  'tailwind.config.js': {
    file: {
      contents: `
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./App.js",
  ],
  theme: {
    extend: {
      colors: {
        genesis: {
          primary: '#FF0000',
          accent: '#FF0000',
        }
      }
    },
  },
  plugins: [],
}
`,
    },
  },
  'postcss.config.js': {
    file: {
      contents: `
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
`,
    },
  },
  'index.html': {
    file: {
      contents: `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Genesis Preview</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/index.js"></script>
  </body>
</html>
`,
    },
  },
  'style.css': {
    file: {
      contents: `
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: sans-serif;
}
`,
    },
  },
  'vite.config.js': {
    file: {
      contents: `
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`,
    },
  },
};
