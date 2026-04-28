import { NextRequest, NextResponse } from 'next/server';
import { readFile, access } from 'fs/promises';
import { join } from 'path';
import { constants } from 'fs';

const DOCS_DIR = join(process.cwd(), 'docs');

function normalizeMockupHtmlLinks(content: string, pathSegments: string[]): string {
  const mockupsIndex = pathSegments.lastIndexOf('mockups');
  if (mockupsIndex === -1) return content;

  const baseHref = `/api/docs/${pathSegments.slice(0, mockupsIndex + 1).join('/')}/`;
  let normalized = content;

  // Ensure relative links resolve inside /api/docs/{workflowId}/mockups/
  if (!/<base\s+/i.test(normalized)) {
    normalized = normalized.replace(
      /<head([^>]*)>/i,
      `<head$1>\n    <base href="${baseHref}">`
    );
  }

  // In mockups, "/" should return to the local index page instead of app root.
  normalized = normalized.replace(
    /(<a\b[^>]*\bhref\s*=\s*["'])\/(["'][^>]*>)/gi,
    '$1index.html$2'
  );

  return normalized;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;

    // Build the file path
    const filePath = join(DOCS_DIR, ...pathSegments);

    // Security check: ensure the path is within docs directory
    if (!filePath.startsWith(DOCS_DIR)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Check if file exists
    try {
      await access(filePath, constants.R_OK);
    } catch {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Read the file
    let content = await readFile(filePath, 'utf-8');

    // Determine content type based on file extension
    const ext = pathSegments[pathSegments.length - 1]?.split('.').pop()?.toLowerCase();
    let contentType = 'text/plain';

    switch (ext) {
      case 'html':
        contentType = 'text/html';
        break;
      case 'css':
        contentType = 'text/css';
        break;
      case 'js':
      case 'jsx':
      case 'mjs':
      case 'ts':
      case 'tsx':
        contentType = 'application/javascript';
        break;
      case 'json':
        contentType = 'application/json';
        break;
      case 'xml':
        contentType = 'application/xml';
        break;
      case 'svg':
        contentType = 'image/svg+xml';
        break;
      case 'png':
        contentType = 'image/png';
        break;
      case 'jpg':
      case 'jpeg':
        contentType = 'image/jpeg';
        break;
      case 'gif':
        contentType = 'image/gif';
        break;
      case 'md':
        contentType = 'text/markdown';
        break;
    }

    if (ext === 'html') {
      content = normalizeMockupHtmlLinks(content, pathSegments);
    }

    return new NextResponse(content, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('[docs API] Error serving file:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
