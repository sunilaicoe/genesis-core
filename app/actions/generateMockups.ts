"use server";

/**
 * Server Action to Generate Mockups
 *
 * This action integrates with the artifact system to generate mockup HTML files
 * when all required artifacts are complete.
 */

import {
  generateMockupsFromArtifacts,
  checkMockupsExist,
  getMockupFiles,
  type UltraContextData,
} from "@/lib/mockupService";
import { Id } from "@/convex/_generated/dataModel";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { existsSync, readdirSync, readFileSync } from "fs";
import { join } from "path";

export interface GenerateMockupsResult {
  success: boolean;
  mockupFiles?: string[];
  indexPath?: string;
  folderPath?: string;
  error?: string;
}

/**
 * Generate mockups for a workflow from its artifacts
 */
export async function generateMockupsForWorkflow(
  workflowId: string,
): Promise<GenerateMockupsResult> {
  try {
    // Fetch workflow to get contextId for UltraContext integration
    const workflow = await fetchQuery(api.workflows.getWorkflow, {
      workflowId: workflowId as Id<"workflows">,
    });

    // Fetch all artifacts for this workflow
    const artifacts = await fetchQuery(api.artifacts.listArtifacts, {
      workflowId: workflowId as Id<"workflows">,
    });

    if (!artifacts || artifacts.length === 0) {
      return {
        success: false,
        error: "No artifacts found for this workflow",
      };
    }

    // Transform artifacts to the format expected by the service
    const transformedArtifacts = artifacts.map((artifact: any) => ({
      type: artifact.type,
      content: artifact.content,
      title: artifact.title || artifact.type,
    }));

    // Fetch UltraContext data for better output quality (direct integration)
    let ultraContextData: UltraContextData | undefined = undefined;
    if (workflow?.contextId) {
      try {
        const ultraContextResponse = await fetch("/api/ultracontext", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "get",
            contextId: workflow.contextId,
            history: true,
          }),
        });

        if (ultraContextResponse.ok) {
          const contextData = await ultraContextResponse.json();
          ultraContextData = {
            messages: contextData.data || [],
            version: contextData.version || 0,
          };
          console.log("[generateMockups] Loaded UltraContext data:", {
            messages: ultraContextData.messages.length,
            version: ultraContextData.version,
          });
        }
      } catch (error) {
        console.warn(
          "[generateMockups] Failed to fetch UltraContext, continuing without it:",
          error,
        );
      }
    }

    // Generate mockups with UltraContext integration for best output quality
    const result = await generateMockupsFromArtifacts(
      transformedArtifacts,
      workflowId,
      join(process.cwd(), "docs"),
      ultraContextData, // NEW: Direct UltraContext integration
    );

    if (result.success) {
      return {
        success: true,
        mockupFiles: result.mockupFiles,
        indexPath: result.indexPath,
        folderPath: result.folderPath,
      };
    } else {
      return {
        success: false,
        error: result.error || "Failed to generate mockups",
      };
    }
  } catch (error) {
    console.error("[generateMockupsForWorkflow] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Check if mockups exist for a workflow
 */
export async function checkWorkflowMockups(workflowId: string): Promise<{
  exists: boolean;
  files: string[];
}> {
  const defaultResult = { exists: false, files: [] };
  try {
    if (!workflowId || typeof workflowId !== 'string') {
      console.warn('[checkWorkflowMockups] Invalid workflowId:', workflowId);
      return defaultResult;
    }
    let exists: boolean;
    try {
      exists = checkMockupsExist(workflowId);
    } catch (err) {
      console.error('[checkWorkflowMockups] checkMockupsExist failed:', err);
      return defaultResult;
    }
    let files: string[] = [];
    if (exists) {
      try {
        files = getMockupFiles(workflowId);
      } catch (err) {
        console.error('[checkWorkflowMockups] getMockupFiles failed:', err);
        files = [];
      }
    }
    return { exists, files };
  } catch (error) {
    console.error('[checkWorkflowMockups] Unexpected error:', error);
    return defaultResult;
  }
}

export async function getMockupProjectTree(
  workflowId: string,
): Promise<Record<string, string>> {
  try {
    const docsPath = join(process.cwd(), "docs");
    const mockupsPath = join(docsPath, workflowId, "mockups");

    if (!existsSync(mockupsPath)) {
      return {};
    }

    const fileTree: Record<string, string> = {};
    const TEXT_EXTS = new Set([
      "js",
      "jsx",
      "ts",
      "tsx",
      "json",
      "html",
      "css",
      "md",
      "txt",
      "mjs",
      "cjs",
    ]);

    const readDir = (dirPath: string, relativePath: string = "") => {
      const entries = readdirSync(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.name === "node_modules" || entry.name === ".git") continue;
        const fullPath = join(dirPath, entry.name);
        const relPath = relativePath
          ? `${relativePath}/${entry.name}`
          : entry.name;

        if (entry.isDirectory()) {
          readDir(fullPath, relPath);
        } else {
          const ext = entry.name.split(".").pop()?.toLowerCase();
          if (ext && TEXT_EXTS.has(ext)) {
            try {
              fileTree[relPath] = readFileSync(fullPath, "utf-8");
            } catch (e) {
              console.error(
                `[getMockupProjectTree] Failed to read: ${fullPath}`,
                e,
              );
            }
          }
        }
      }
    };

    readDir(mockupsPath);
    return fileTree;
  } catch (error) {
    console.error("[getMockupProjectTree] Error:", error);
    return {};
  }
}
