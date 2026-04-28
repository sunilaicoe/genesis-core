import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import { isUltraContextConfigured, ucAppend } from "./lib/uc";

// ============================================
// OPENROUTER HELPERS
// ============================================

async function callOpenRouter(prompt: string): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY not configured");
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://genesis.aicoe.io",
      "X-Title": "Genesis",
    },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [
        { 
          role: "system", 
          content: "You are a precise data extractor. Your ONLY job is to extract the Project Name from the provided text. Return ONLY the name. Do not add quotes, labels, or extra text." 
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.1, // Low temperature for precision
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content?.trim() || "";
}

export const extractAndSaveProjectName = action({
  args: {
    workflowId: v.id("workflows"),
    visionContent: v.string(),
  },
  handler: async (ctx, args) => {
    console.log(`[ProjectName] Extracting name for workflow ${args.workflowId}...`);

    try {
      // 1. Extract name using LLM
      const prompt = `
        Read the following Vision & Strategy document and identify the official Project Name / Product Name.
        
        It is usually found in the Title, Executive Summary, or Vision Statement.
        Examples: "Project Phoenix", "VoiceGenie", "EduTrack".
        
        DOCUMENT CONTENT START:
        ${args.visionContent.slice(0, 3000)} // First 3000 chars should be enough
        DOCUMENT CONTENT END:
        
        Return ONLY the project name.
      `;

      let extractedName = await callOpenRouter(prompt);

      // Clean up the name (remove markdown, quotes)
      extractedName = extractedName.replace(/["*_]/g, "").trim();

      if (!extractedName || extractedName.length < 2 || extractedName.toLowerCase().includes("unknown")) {
        console.warn("[ProjectName] Could not extract valid name, skipping update.");
        return { success: false, name: null };
      }

      console.log(`[ProjectName] Extracted name: "${extractedName}"`);

      // 2. Update the workflow in the database
      await ctx.runMutation(api.workflows.updateProductName, {
        workflowId: args.workflowId,
        productName: extractedName,
      });

      // 3. Update UltraContext Root (if available)
      // This ensures all future forks/agents see this name as the Source of Truth
      const workflow = await ctx.runQuery(api.workflows.getWorkflow, { workflowId: args.workflowId });
      if (workflow && workflow.contextId && isUltraContextConfigured(workflow.ultraContextKeyIndex)) {
        try {
          console.log(`[ProjectName] Injecting name into UltraContext root: ${workflow.contextId}`);
          
          await ucAppend(
            workflow.contextId, 
            {
              role: "system",
              type: "fact_update",
              content: `OFFICIAL PROJECT NAME ESTABLISHED: "${extractedName}"\n\nAll future agents and artifacts MUST use this exact name. Do not invent new names.`,
              metadata: {
                fact: "project_name",
                value: extractedName,
                source: "vision_extraction"
              }
            }, 
            workflow.ultraContextKeyIndex
          );
          
          console.log(`[ProjectName] Successfully updated UltraContext root`);
        } catch (ucError) {
          console.error("[ProjectName] Failed to update UltraContext root:", ucError);
          // Don't fail the whole action, just log it
        }
      }

      return { success: true, name: extractedName };

    } catch (error) {
      console.error("[ProjectName] Extraction failed:", error);
      return { success: false, error: String(error) };
    }
  },
});
