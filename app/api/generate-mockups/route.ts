/**
 * Mockup Generation API Endpoint
 *
 * Generates interactive HTML mockup screens from workflow data.
 * POST /api/generate-mockups
 */

import { NextRequest, NextResponse } from 'next/server';
import { MockupGenerator } from '@/lib/mockupGenerator';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    if (!body.workflowId) {
      return NextResponse.json(
        { error: 'Missing workflowId' },
        { status: 400 }
      );
    }

    // Extract use cases from the workflow data
    // This would normally come from Convex database
    const useCases = body.useCases || [];

    if (useCases.length === 0) {
      return NextResponse.json(
        { error: 'No use cases provided' },
        { status: 400 }
      );
    }

    // Create docs directory if it doesn't exist
    const docsPath = join(process.cwd(), 'docs');
    if (!existsSync(docsPath)) {
      mkdirSync(docsPath, { recursive: true });
    }

    // Generate mockups
    const generator = new MockupGenerator({
      projectName: body.projectName || 'Genesis',
      version: body.version || 'v1.0',
      generationDate: new Date().toISOString().split('T')[0],
      useCases: useCases.map((uc: any) => ({
        id: uc.id || uc.useCaseId,
        title: uc.title || uc.name,
        description: uc.description || '',
        actors: uc.actors || [],
        steps: uc.steps || uc.workflowSteps || [],
        uiRequirements: uc.uiRequirements || [],
      })),
      outputPath: docsPath,
      workflowId: body.workflowId, // Pass workflowId for organized folder structure
    });

    const result = await generator.generateAll();

    return NextResponse.json({
      success: true,
      data: {
        mockups: result.mockups,
        indexPath: result.indexPath,
        stats: result.stats,
        viewUrl: `/api/docs/${body.workflowId}/mockups/${result.indexPath.split('/').pop()}`,
      },
    });
  } catch (error) {
    console.error('[MockupGenerationAPI] Error:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate mockups',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// GET endpoint to check status
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const workflowId = searchParams.get('workflowId');

  if (!workflowId) {
    return NextResponse.json(
      { error: 'Missing workflowId parameter' },
      { status: 400 }
    );
  }

  // Check if mockups exist for this workflow
  const docsPath = join(process.cwd(), 'docs');

  try {
    const fs = await import('fs');
    const files = fs.readdirSync(docsPath);

    // Look for mockup files related to this workflow
    const mockupFiles = files.filter(file =>
      file.includes('mockup') || file.match(/^\d+-uc\d+/)
    );

    return NextResponse.json({
      success: true,
      data: {
        workflowId,
        mockupExists: mockupFiles.length > 0,
        mockupCount: mockupFiles.length,
        files: mockupFiles,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Failed to check mockup status',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
