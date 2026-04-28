/**
 * CodeSandbox Sandbox API Route
 *
 * Creates and manages CodeSandbox sandboxes for mockup preview.
 * Uses the CodeSandbox SDK to programmatically create sandboxes.
 *
 * Flow:
 * 1. Check if mockups exist in docs/{workflowId}/mockups/
 * 2. If not, generate them from workflow artifacts
 * 3. Create/reuse CodeSandbox sandbox
 * 4. Upload files and start dev server
 *
 * Documentation: https://codesandbox.io/docs/sdk
 */

import { NextRequest, NextResponse } from 'next/server';
import { existsSync, readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'fs';
import { join } from 'path';
import { generateMockupsForWorkflow } from '@/app/actions/generateMockups';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface SandboxStatusResponse {
  success: boolean;
  data?: {
    workflowId: string;
    sandboxId?: string;
    previewUrl?: string;
    status?: string;
    message?: string;
  };
  error?: string;
  details?: string;
  hint?: string;
}

interface SandboxState {
  workflowId: string;
  sandboxId: string;
  previewUrl: string;
  createdAt: number;
  lastUsedAt: number;
}

/**
 * POST - Create a CodeSandbox sandbox from mockup files
 *
 * Automatically generates mockups if they don't exist.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workflowId } = await params;

    // Check if mockup files exist
    const docsDir = join(process.cwd(), 'docs');
    const mockupsPath = join(docsDir, workflowId, 'mockups');

    // If mockups don't exist, generate them automatically
    if (!existsSync(mockupsPath)) {
      console.log('[CodeSandbox Sandbox] Mockups not found, generating automatically...');

      const result = await generateMockupsForWorkflow(workflowId);

      if (!result.success) {
        return NextResponse.json(
          {
            error: 'Failed to generate mockups',
            details: result.error || 'Unknown error',
            hint: 'Make sure the workflow has required artifacts (vision, personas, roadmap, gtm)',
          },
          { status: 500 }
        );
      }

      console.log('[CodeSandbox Sandbox] Mockups generated successfully:', result.folderPath);
    }

    // Check if CodeSandbox API key is configured
    if (!process.env.CSB_API_KEY) {
      return NextResponse.json(
        {
          error: 'CodeSandbox API key not configured',
          hint: 'Please set CSB_API_KEY in your .env file',
        },
        { status: 500 }
      );
    }

    return await createCodeSandboxSandbox(workflowId, mockupsPath);

  } catch (error: any) {
    console.error('[CodeSandbox Sandbox] Error:', error);

    // Check if it's a rate limit error
    const isRateLimit = error.type === 'rate-limit' ||
        error.message?.includes('rate limit') ||
        error.message?.includes('RateLimitError') ||
        error.name === '_RateLimitError';

    if (isRateLimit) {
      // Extract rate limit info from error message if available
      const rateLimitMatch = error.message?.match(/Limit resets at (.+)/);
      const resetTime = rateLimitMatch ? rateLimitMatch[1] : 'the top of each hour';

      return NextResponse.json(
        {
          error: 'CodeSandbox rate limit reached',
          details: error.message || 'You have used all your available sandboxes.',
          hint: `Please wait until ${resetTime} or contact hello@codesandbox.io to raise your rate limit.`,
        },
        { status: 429 } // 429 Too Many Requests
      );
    }

    return NextResponse.json(
      {
        error: 'Failed to create sandbox',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * Create CodeSandbox sandbox
 */
async function createCodeSandboxSandbox(workflowId: string, mockupsPath: string) {
  const { existsSync, mkdirSync, writeFileSync } = await import('fs');
  const { join } = await import('path');

  // Import CodeSandbox SDK dynamically
  const { CodeSandbox } = await import('@codesandbox/sdk');
  const sdk = new CodeSandbox(process.env.CSB_API_KEY);

  // Check if we already have an active sandbox for this workflow
  const stateDir = join(process.cwd(), '.codesandbox-state');
  if (!existsSync(stateDir)) {
    mkdirSync(stateDir, { recursive: true });
  }
  const statePath = join(stateDir, `${workflowId}.json`);

  // Try to reuse existing sandbox
  if (existsSync(statePath)) {
    const state: SandboxState = JSON.parse(readFileSync(statePath, 'utf-8'));

    if (state.sandboxId && state.previewUrl) {
      console.log(`[CodeSandbox Sandbox] Found existing sandbox: ${state.sandboxId}`);

      // Verify sandbox is still accessible AND server is running
      try {
        // First check if the sandbox can be resumed
        const sandbox = await sdk.sandboxes.resume(state.sandboxId);
        const client = await sandbox.connect();

        // Then check if the preview server is still running
        console.log(`[CodeSandbox Sandbox] Checking if preview server is still running...`);
        try {
          const healthCheck = await fetch(state.previewUrl, {
            method: 'GET',
            signal: AbortSignal.timeout(5000),
            headers: {
              'Accept': 'text/html',
            },
          });

          if (healthCheck.ok) {
            const contentType = healthCheck.headers.get('content-type') || '';
            if (contentType.includes('text/html')) {
              const content = await healthCheck.text();
              if (content.length > 100 && (content.includes('<html') || content.includes('<!DOCTYPE'))) {
                console.log(`[CodeSandbox Sandbox] Existing sandbox is still active and serving content`);
                // Upload fresh files
                await uploadFilesToSandbox(client, mockupsPath);
                // Update lastUsedAt
                state.lastUsedAt = Date.now();
                writeFileSync(statePath, JSON.stringify(state, null, 2));
                return NextResponse.json({
                  success: true,
                  data: {
                    workflowId,
                    sandboxId: state.sandboxId,
                    previewUrl: state.previewUrl,
                    message: 'Reusing existing sandbox',
                  },
                });
              }
            }
          }
          console.log(`[CodeSandbox Sandbox] Preview server is not responding, will create new sandbox`);
        } catch (fetchError) {
          console.log(`[CodeSandbox Sandbox] Preview server health check failed:`, fetchError instanceof Error ? fetchError.message : String(fetchError));
          console.log(`[CodeSandbox Sandbox] Will create a new sandbox`);
        }

        // If we get here, the sandbox exists but the server is not running properly
        // Upload files and restart server
        console.log(`[CodeSandbox Sandbox] Restarting preview server for existing sandbox...`);
        await uploadFilesToSandbox(client, mockupsPath);

        // Kill any existing server
        try {
          await client.commands.run('pkill -f "python3 -m http.server 3000"', {
            cwd: client.workspacePath,
          });
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (e) {
          // Ignore
        }

        // Start the server
        await client.commands.runBackground(
          `cd dist && python3 -m http.server 3000 --bind 0.0.0.0`,
          { name: 'preview-server', cwd: client.workspacePath }
        );

        // Wait for server to start
        await new Promise(resolve => setTimeout(resolve, 3000));

        // Verify server is running
        const previewUrl = client.hosts.getUrl(3000, 'http');
        console.log(`[CodeSandbox Sandbox] Preview URL: ${previewUrl}`);

        // Quick health check
        try {
          const healthCheck = await fetch(previewUrl, {
            method: 'GET',
            signal: AbortSignal.timeout(5000),
          });
          if (healthCheck.ok) {
            const content = await healthCheck.text();
            if (content.length > 100) {
              console.log(`[CodeSandbox Sandbox] Server restarted successfully`);
              // Update state with new preview URL
              state.previewUrl = previewUrl;
              state.lastUsedAt = Date.now();
              writeFileSync(statePath, JSON.stringify(state, null, 2));
              return NextResponse.json({
                success: true,
                data: {
                  workflowId,
                  sandboxId: state.sandboxId,
                  previewUrl: state.previewUrl,
                  message: 'Restarted existing sandbox',
                },
              });
            }
          }
        } catch (e) {
          console.log(`[CodeSandbox Sandbox] Server health check after restart failed:`, e instanceof Error ? e.message : String(e));
        }

        // If restart failed, continue to create new sandbox
        console.log(`[CodeSandbox Sandbox] Server restart failed, will create new sandbox`);
      } catch (e) {
        console.log(`[CodeSandbox Sandbox] Existing sandbox not accessible:`, e instanceof Error ? e.message : String(e));
      }

      // Delete old state and create new sandbox
      try {
        unlinkSync(statePath);
      } catch (e) {
        // Ignore unlink errors
      }
    }
  }

  // Create new sandbox with 4 minute lifetime
  console.log(`[CodeSandbox Sandbox] Creating new sandbox with 4 minute lifetime...`);

  const sandbox = await sdk.sandboxes.create({
  });
  const sandboxId = sandbox.id;
  console.log(`[CodeSandbox Sandbox] Created sandbox: ${sandboxId}`);

  // Connect to the sandbox
  const client = await sandbox.connect();
  console.log(`[CodeSandbox Sandbox] Connected to sandbox`);

  // Upload files to the sandbox
  await uploadFilesToSandbox(client, mockupsPath);
  console.log(`[CodeSandbox Sandbox] Files uploaded successfully`);

  // Install dependencies and start the dev server
  console.log(`[CodeSandbox Sandbox] Installing dependencies...`);
  await client.commands.run('npm install --legacy-peer-deps', {
    cwd: client.workspacePath,
  });

  console.log(`[CodeSandbox Sandbox] Building project...`);
  await client.commands.run('npm run build', {
    cwd: client.workspacePath,
  });

  console.log(`[CodeSandbox Sandbox] Starting preview server...`);
  // Kill any existing server on port 3000
  try {
    await client.commands.run('pkill -f "python3 -m http.server 3000"', {
      cwd: client.workspacePath,
    });
    // Wait a bit for the kill to take effect
    await new Promise(resolve => setTimeout(resolve, 1000));
  } catch (e) {
    // Ignore error if no server running
  }

  // Start a simple HTTP server in the background
  await client.commands.runBackground(
    `cd dist && python3 -m http.server 3000 --bind 0.0.0.0`,
    { name: 'preview-server', cwd: client.workspacePath }
  );
  console.log(`[CodeSandbox Sandbox] Preview server started in background`);

  // Wait a bit for the server to start up
  console.log(`[CodeSandbox Sandbox] Waiting for server to start up...`);
  await new Promise(resolve => setTimeout(resolve, 3000));

  // Get the preview URL from the client's hosts
  const previewUrl = client.hosts.getUrl(3000, 'http');
  console.log(`[CodeSandbox Sandbox] Preview URL: ${previewUrl}`);

  // Wait for server to be ready with health check
  console.log(`[CodeSandbox Sandbox] Waiting for server to be ready...`);
  const maxRetries = 20; // Increased to 20 retries (40 seconds total)
  const retryDelay = 2000; // 2 seconds

  for (let i = 0; i < maxRetries; i++) {
    await new Promise(resolve => setTimeout(resolve, retryDelay));

    try {
      // Try to fetch from the preview URL to check if server is ready
      // Use GET to ensure content is actually being served
      const healthCheck = await fetch(previewUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(10000), // 10 second timeout
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      });

      if (healthCheck.ok) {
        const contentType = healthCheck.headers.get('content-type') || '';
        // Verify that we're getting HTML content, not just any response
        if (contentType.includes('text/html')) {
          // Also verify the content is not empty or an error page
          const content = await healthCheck.text();
          if (content.length > 100 && (content.includes('<html') || content.includes('<!DOCTYPE'))) {
            console.log(`[CodeSandbox Sandbox] Server is ready after ${(i + 1) * retryDelay / 1000}s (Content-Type: ${contentType}, Content-Length: ${content.length})`);
            break;
          } else {
            console.log(`[CodeSandbox Sandbox] Health check attempt ${i + 1}/${maxRetries}: Server returned HTML but content might be incomplete (${content.length} bytes)`);
          }
        } else {
          console.log(`[CodeSandbox Sandbox] Health check attempt ${i + 1}/${maxRetries}: Server returned non-HTML content (${contentType})`);
        }
      } else {
        console.log(`[CodeSandbox Sandbox] Health check attempt ${i + 1}/${maxRetries} returned status ${healthCheck.status}`);
      }
    } catch (e) {
      console.log(`[CodeSandbox Sandbox] Health check attempt ${i + 1}/${maxRetries} failed:`, e instanceof Error ? e.message : String(e));
      if (i === maxRetries - 1) {
        console.error(`[CodeSandbox Sandbox] Server failed health check after ${maxRetries * retryDelay / 1000}s`);
        console.error(`[CodeSandbox Sandbox] Preview URL: ${previewUrl}`);
        // Don't proceed if health check fails - return an error
        throw new Error(`Preview server failed to start after ${maxRetries * retryDelay / 1000}s. The server may not be running correctly.`);
      }
    }
  }

  // Store sandbox info for later retrieval
  const sandboxState: SandboxState = {
    workflowId,
    sandboxId,
    previewUrl,
    createdAt: Date.now(),
    lastUsedAt: Date.now(),
  };
  writeFileSync(statePath, JSON.stringify(sandboxState, null, 2));

  return NextResponse.json({
    success: true,
    data: {
      workflowId,
      sandboxId,
      previewUrl,
      message: 'CodeSandbox created successfully',
    },
  });
}

/**
 * GET - Get sandbox status and preview URL
 * Verifies the sandbox is actually running before returning active status
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workflowId } = await params;

    const { existsSync, readFileSync, unlinkSync } = await import('fs');
    const { join } = await import('path');

    const statePath = join(process.cwd(), '.codesandbox-state', `${workflowId}.json`);

    if (!existsSync(statePath)) {
      return NextResponse.json(
        {
          success: false,
          data: {
            workflowId,
            status: 'not_found',
            message: 'No active sandbox found for this workflow',
          },
        },
        { status: 404 }
      );
    }

    const state: SandboxState = JSON.parse(readFileSync(statePath, 'utf-8'));

    // Verify the sandbox is still actually running
    console.log(`[CodeSandbox Sandbox GET] Verifying sandbox ${state.sandboxId} is still running...`);

    // Check if the preview server is still accessible
    let isServerRunning = false;
    try {
      if (state.previewUrl) {
        const healthCheck = await fetch(state.previewUrl, {
          method: 'GET',
          signal: AbortSignal.timeout(5000),
          headers: {
            'Accept': 'text/html',
          },
        });

        if (healthCheck.ok) {
          const contentType = healthCheck.headers.get('content-type') || '';
          if (contentType.includes('text/html')) {
            const content = await healthCheck.text();
            if (content.length > 100 && (content.includes('<html') || content.includes('<!DOCTYPE'))) {
              isServerRunning = true;
              console.log(`[CodeSandbox Sandbox GET] Sandbox ${state.sandboxId} is still running and serving content`);
            }
          }
        }
      }
    } catch (fetchError) {
      console.log(`[CodeSandbox Sandbox GET] Sandbox ${state.sandboxId} preview server not accessible:`, fetchError instanceof Error ? fetchError.message : String(fetchError));
    }

    // If the server is not running, try to verify the sandbox itself exists
    if (!isServerRunning && process.env.CSB_API_KEY && state.sandboxId) {
      try {
        const { CodeSandbox } = await import('@codesandbox/sdk');
        const sdk = new CodeSandbox(process.env.CSB_API_KEY);

        // Try to resume the sandbox to see if it still exists
        await sdk.sandboxes.resume(state.sandboxId);
        console.log(`[CodeSandbox Sandbox GET] Sandbox ${state.sandboxId} exists but server is not running`);

        // Sandbox exists but server is not running - delete state so a new one will be created
        try {
          unlinkSync(statePath);
          console.log(`[CodeSandbox Sandbox GET] Deleted stale state for sandbox ${state.sandboxId}`);
        } catch (e) {
          // Ignore unlink errors
        }

        return NextResponse.json(
          {
            success: false,
            data: {
              workflowId,
              status: 'not_found',
              message: 'Sandbox exists but preview server is not running',
            },
          },
          { status: 404 }
        );
      } catch (resumeError) {
        console.log(`[CodeSandbox Sandbox GET] Sandbox ${state.sandboxId} no longer exists:`, resumeError instanceof Error ? resumeError.message : String(resumeError));

        // Sandbox no longer exists - delete state
        try {
          unlinkSync(statePath);
          console.log(`[CodeSandbox Sandbox GET] Deleted state for expired sandbox ${state.sandboxId}`);
        } catch (e) {
          // Ignore unlink errors
        }

        return NextResponse.json(
          {
            success: false,
            data: {
              workflowId,
              status: 'not_found',
              message: 'Sandbox has expired or been deleted',
            },
          },
          { status: 404 }
        );
      }
    }

    if (!isServerRunning) {
      // Couldn't verify server is running and couldn't check sandbox status
      // Delete state to force recreation
      try {
        unlinkSync(statePath);
        console.log(`[CodeSandbox Sandbox GET] Deleted unverified state for sandbox ${state.sandboxId}`);
      } catch (e) {
        // Ignore unlink errors
      }

      return NextResponse.json(
        {
          success: false,
          data: {
            workflowId,
            status: 'not_found',
            message: 'Sandbox status could not be verified',
          },
        },
        { status: 404 }
      );
    }

    // Sandbox is verified to be running
    return NextResponse.json({
      success: true,
      data: {
        workflowId,
        sandboxId: state.sandboxId,
        previewUrl: state.previewUrl,
        status: 'active',
      },
    });

  } catch (error) {
    console.error('[CodeSandbox Sandbox] Error getting status:', error);
    return NextResponse.json(
      {
        error: 'Failed to get sandbox status',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Hibernate/kill the sandbox
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workflowId } = await params;

    const { existsSync, readFileSync, unlinkSync } = await import('fs');
    const { join } = await import('path');

    const statePath = join(process.cwd(), '.codesandbox-state', `${workflowId}.json`);

    // Try to hibernate the sandbox if we have the ID
    if (existsSync(statePath)) {
      const state: SandboxState = JSON.parse(readFileSync(statePath, 'utf-8'));

      if (process.env.CSB_API_KEY && state.sandboxId) {
        try {
          const { CodeSandbox } = await import('@codesandbox/sdk');
          const sdk = new CodeSandbox(process.env.CSB_API_KEY);

          // Hibernate the sandbox (saves state for faster resume)
          await sdk.sandboxes.hibernate(state.sandboxId);
          console.log(`[CodeSandbox Sandbox] Hibernated sandbox: ${state.sandboxId}`);
        } catch (e) {
          console.warn(`[CodeSandbox Sandbox] Failed to hibernate sandbox:`, e);
        }
      }

      // Remove the state file
      unlinkSync(statePath);
    }

    return NextResponse.json({
      success: true,
      data: {
        workflowId,
        message: 'Sandbox hibernated successfully',
      },
    });

  } catch (error) {
    console.error('[CodeSandbox Sandbox] Error hibernating sandbox:', error);
    return NextResponse.json(
      {
        error: 'Failed to hibernate sandbox',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

/**
 * Upload all project files to the sandbox
 */
async function uploadFilesToSandbox(
  client: any,
  mockupsPath: string
): Promise<void> {
  const { readdirSync } = await import('fs');
  const { join } = await import('path');

  const uploadDir = async (dirPath: string, relativePath = '') => {
    const entries = readdirSync(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.name === 'node_modules' ||
          entry.name === '.git' ||
          entry.name === 'dist' ||
          entry.name === '.next') {
        continue;
      }

      const fullPath = join(dirPath, entry.name);
      const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;

      if (entry.isDirectory()) {
        await uploadDir(fullPath, relPath);
      } else {
        const { readFileSync } = await import('fs');
        const content = readFileSync(fullPath, 'utf-8');

        try {
          // Use client.fs.writeTextFile to write files
          await client.fs.writeTextFile(relPath, content);
          console.log(`[CodeSandbox Sandbox] Uploaded: ${relPath}`);
        } catch (e) {
          console.warn(`[CodeSandbox Sandbox] Failed to write ${relPath}:`, e);
          throw e;
        }
      }
    }
  };

  await uploadDir(mockupsPath);
}
