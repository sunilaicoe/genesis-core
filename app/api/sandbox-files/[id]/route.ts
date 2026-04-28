import { NextRequest, NextResponse } from 'next/server';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const DOCS_DIR = join(process.cwd(), 'docs');
const TEXT_EXTS = new Set([
  'js', 'jsx', 'ts', 'tsx', 'json', 'html', 'css', 'md', 'txt', 'mjs', 'cjs',
]);

/**
 * Recursively read all text files and return as flat { relativePath: content }.
 */
function readProjectTree(dirPath: string, relativePath = ''): Record<string, string> {
  const tree: Record<string, string> = {};
  const entries = readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const fullPath = join(dirPath, entry.name);
    const relPath = relativePath ? `${relativePath}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      Object.assign(tree, readProjectTree(fullPath, relPath));
    } else {
      const ext = entry.name.split('.').pop()?.toLowerCase();
      if (ext && TEXT_EXTS.has(ext)) {
        try {
          tree[relPath] = readFileSync(fullPath, 'utf-8');
        } catch {
          // skip unreadable files
        }
      }
    }
  }
  return tree;
}

/**
 * GET /api/sandbox-files/{workflowId}
 *
 * Returns the full project file tree for a mockup project as JSON.
 * Used by the standalone sandbox page to boot WebContainer.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workflowId } = await params;
    const mockupsPath = join(DOCS_DIR, workflowId, 'mockups');

    if (!mockupsPath.startsWith(DOCS_DIR)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    if (!existsSync(mockupsPath)) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const fileTree = readProjectTree(mockupsPath);

    return NextResponse.json(fileTree, {
      headers: { 'Cache-Control': 'no-cache' },
    });
  } catch (error) {
    console.error('[sandbox-files API] Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
