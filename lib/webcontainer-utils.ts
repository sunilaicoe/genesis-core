/**
 * WebContainer Utility Functions
 * Helper functions for optimized WebContainer usage
 */

/**
 * Spawn npm install with optimized settings and timeout
 * Uses npmmirror registry and aggressive caching for faster installs
 */
export async function spawnNpmInstall(
  wc: any,
  options: {
    timeout?: number;
    onOutput?: (chunk: string) => void;
  } = {}
): Promise<number> {
  const { timeout = 300000, onOutput } = options;

  const installProc = await wc.spawn("npm", [
    "install",
    "--prefer-offline",
    "--no-audit",
    "--no-fund",
    "--no-optional",
    "--legacy-peer-deps",
    "--loglevel=error",
    `--timeout=${timeout}`,
  ]);

  // Stream output if callback provided
  if (onOutput && installProc.output) {
    installProc.output.pipeTo(
      new WritableStream({
        write(chunk: string) {
          onOutput(chunk);
        },
      })
    );
  }

  // Race between install completion and timeout - but don't throw, return -1
  let exitCode: number;
  try {
    exitCode = await Promise.race([
      installProc.exit,
      new Promise<number>((resolve) =>
        setTimeout(() => resolve(-1), timeout)
      ),
    ]) as number;
  } catch (err) {
    console.warn('[webcontainer-utils] npm install error:', err);
    exitCode = -1;
  }
  
  return exitCode;
}

/**
 * Check if the current environment supports WebContainer
 */
export function supportsWebContainer(): boolean {
  return (
    typeof window !== "undefined" &&
    "crossOriginIsolated" in window &&
    window.crossOriginIsolated === true
  );
}

/**
 * Get a helpful error message for WebContainer failures
 */
export function getWebContainerError(error: unknown): string {
  if (!supportsWebContainer()) {
    return "WebContainer requires cross-origin isolation. Please open this page in a new tab with proper COOP/COEP headers.";
  }

  if (error instanceof Error) {
    if (error.message.includes("timeout")) {
      return "Dependency installation timed out. This can happen with slow networks or large projects. Try using the Babel fallback preview instead.";
    }
    return error.message;
  }

  return "An unknown error occurred while booting the sandbox.";
}

/**
 * Minimal set of dependencies for quick preview - pinned versions for faster resolution
 */
export const MINIMAL_DEPENDENCIES = {
  react: "18.2.0",
  "react-dom": "18.2.0",
};

/**
 * Create a minimal package.json for faster installs
 */
export function createMinimalPackageJson(): string {
  return JSON.stringify(
    {
      name: "genesis-minimal-preview",
      dependencies: MINIMAL_DEPENDENCIES,
    },
    null,
    2
  );
}

/**
 * Create .npmrc content for faster installs using mirror registry
 */
export function createNpmrc(): string {
  return `registry=https://registry.npmmirror.com
prefer-offline=true
fetch-retries=5
fetch-retry-mintimeout=5000
fetch-retry-maxtimeout=30000
`;
}
