/**
 * Mockup Preview API Route
 *
 * Serves mockup files directly from the generated files in the docs folder.
 * This bypasses E2B security restrictions for iframe embedding.
 */

import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Build the Vite project if dist/ doesn't exist
 */
async function ensureBuild(workflowId: string): Promise<{ success: boolean; error?: string }> {
  const docsDir = join(process.cwd(), 'docs');
  const mockupsPath = join(docsDir, workflowId, 'mockups');
  const distDir = join(mockupsPath, 'dist');

  // If dist already exists, we're good
  if (existsSync(distDir)) {
    return { success: true };
  }

  console.log('[Mockup Preview] dist/ not found, building Vite project...');

  try {
    // Install dependencies
    console.log('[Mockup Preview] Installing dependencies...');
    execSync('npm install --legacy-peer-deps', {
      cwd: mockupsPath,
      stdio: 'inherit',
      timeout: 120000, // 2 minutes
    });

    // Build project
    console.log('[Mockup Preview] Building project...');
    execSync('npm run build', {
      cwd: mockupsPath,
      stdio: 'inherit',
      timeout: 120000, // 2 minutes
    });

    console.log('[Mockup Preview] Build completed successfully');
    return { success: true };
  } catch (error) {
    console.error('[Mockup Preview] Build failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/**
 * GET - Serve mockup files directly
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const searchParams = request.nextUrl.searchParams;
    const workflowId = searchParams.get('workflowId');

    if (!workflowId) {
      return NextResponse.json(
        { error: 'Missing workflowId parameter' },
        { status: 400 }
      );
    }

    // Build the path to the mockup files
    // Files are in: docs/{workflowId}/mockups/dist/
    const docsDir = join(process.cwd(), 'docs');
    const mockupsPath = join(docsDir, workflowId, 'mockups');
    const distDir = join(mockupsPath, 'dist');

    // Ensure dist exists by building if needed
    const buildResult = await ensureBuild(workflowId);
    if (!buildResult.success) {
      return NextResponse.json(
        {
          error: 'Failed to build mockup project',
          details: buildResult.error,
        },
        { status: 500 }
      );
    }

    // The path includes the file path after /api/mockup-preview/
    // Default to index.html if no path is provided
    const filePath = path.length > 0 ? join(distDir, ...path) : join(distDir, 'index.html');

    console.log('[Mockup Preview] Serving file:', filePath);

    // Check if file exists
    if (!existsSync(filePath)) {
      console.warn('[Mockup Preview] File not found:', filePath);
      // Try to serve index.html as fallback
      const indexPath = join(distDir, 'index.html');
      if (existsSync(indexPath)) {
        const content = readFileSync(indexPath, 'utf-8');
        return new NextResponse(content, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=30',
            'X-Frame-Options': 'SAMEORIGIN',
            'Content-Security-Policy': "frame-ancestors 'self' http://localhost:* ws://localhost:*;",
          },
        });
      }
      return NextResponse.json(
        { error: 'File not found', path: filePath },
        { status: 404 }
      );
    }

    // Determine content type based on file extension
    const ext = filePath.split('.').pop()?.toLowerCase();
    const contentTypes: Record<string, string> = {
      'html': 'text/html; charset=utf-8',
      'js': 'application/javascript; charset=utf-8',
      'css': 'text/css; charset=utf-8',
      'json': 'application/json',
      'png': 'image/png',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'gif': 'image/gif',
      'svg': 'image/svg+xml',
      'ico': 'image/x-icon',
      'woff': 'font/woff',
      'woff2': 'font/woff2',
      'ttf': 'font/ttf',
    };

    const contentType = contentTypes[ext || ''] || 'application/octet-stream';

    // Read and serve the file
    const content = readFileSync(filePath);

    return new NextResponse(content, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=60',
        'X-Frame-Options': 'SAMEORIGIN',
        'Content-Security-Policy': "frame-ancestors 'self' http://localhost:* ws://localhost:*;",
      },
    });
  } catch (error) {
    console.error('[Mockup Preview] Error:', error);
    return NextResponse.json(
      {
        error: 'Server error',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
