/**
 * @module commands/trigger
 * @description Trigger command — trigger artifact generation
 */

import { Command } from "commander";
import * as fs from "fs";
import { loadConfig } from "./login";

export const triggerCommand = new Command("trigger")
  .description("Trigger artifact generation")
  .argument("<input>", "Text input or file path")
  .option("-d, --domain <domain>", "Override domain (software, healthcare, fintech, marketing, legal, research)")
  .option("-c, --compliance <standards...>", "Compliance standards (HIPAA, PCI-DSS, GDPR)")
  .option("--cloud <provider>", "Cloud provider (aws, gcp, azure)")
  .option("-a, --artifacts <types...>", "Specific artifacts to generate")
  .option("-w, --webhook <url>", "Webhook URL for completion notification")
  .option("-o, --output <dir>", "Output directory for artifacts", "./genesis-output")
  .option("--watch", "Watch for completion and auto-download")
  .action(async (input, options) => {
    const config = loadConfig();

    if (!config.token) {
      console.error("Error: Not logged in. Run 'genesis login' first.");
      process.exit(1);
    }

    // Read input (file or text)
    let content = input;
    if (fs.existsSync(input)) {
      content = fs.readFileSync(input, "utf-8");
      console.log(`📄 Reading from file: ${input}`);
    }

    console.log("🚀 Triggering artifact generation...");

    try {
      const response = await fetch(`${config.api_url}/api/v1/sessions/trigger`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.token}`,
        },
        body: JSON.stringify({
          input_type: "text",
          content,
          domain: options.domain,
          compliance: options.compliance,
          cloud_provider: options.cloud,
          artifacts: options.artifacts,
          callback_url: options.webhook,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error(`Trigger failed: ${error.message || response.statusText}`);
        process.exit(1);
      }

      const result = await response.json();
      console.log(`\n✅ Session created: ${result.session_id}`);
      console.log(`   Status: ${result.status}`);
      console.log(`   Agents: ${result.dag?.agents_count || "planning..."}`);
      console.log(`   Est. cost: $${result.dag?.estimated_cost?.toFixed(2) || "calculating"}`);
      console.log(`   Est. duration: ${result.estimated_duration || "?"}s`);

      if (options.watch) {
        console.log("\n👀 Watching for completion...");
        await watchSession(config, result.session_id, options.output);
      } else {
        console.log(`\n📋 Check status: genesis sessions get ${result.session_id}`);
        console.log(`📥 Download when ready: genesis artifacts download ${result.session_id}`);
      }
    } catch (error) {
      console.error(`Trigger failed: ${error}`);
      process.exit(1);
    }
  });

async function watchSession(
  config: ReturnType<typeof loadConfig>,
  sessionId: string,
  outputDir: string
): Promise<void> {
  const pollInterval = 5000; // 5 seconds
  const maxWait = 600000; // 10 minutes
  const startTime = Date.now();

  while (Date.now() - startTime < maxWait) {
    try {
      const response = await fetch(`${config.api_url}/api/v1/sessions/${sessionId}`, {
        headers: { Authorization: `Bearer ${config.token}` },
      });

      if (response.ok) {
        const session = await response.json();

        if (session.status === "completed") {
          console.log("\n✅ Generation complete!");
          await downloadArtifacts(config, sessionId, outputDir);
          return;
        }

        if (session.status === "failed") {
          console.error("\n❌ Generation failed");
          process.exit(1);
        }

        process.stdout.write(`\r   Status: ${session.status} (${Math.round((Date.now() - startTime) / 1000)}s elapsed)`);
      }
    } catch {}

    await new Promise((resolve) => setTimeout(resolve, pollInterval));
  }

  console.error("\n⏰ Timeout: generation took too long");
  process.exit(1);
}

async function downloadArtifacts(
  config: ReturnType<typeof loadConfig>,
  sessionId: string,
  outputDir: string
): Promise<void> {
  const response = await fetch(`${config.api_url}/api/v1/sessions/${sessionId}/artifacts`, {
    headers: { Authorization: `Bearer ${config.token}` },
  });

  if (!response.ok) {
    console.error("Failed to fetch artifacts");
    return;
  }

  const { artifacts } = await response.json();

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log(`\n📁 Downloading ${artifacts.length} artifacts to ${outputDir}/`);

  for (const artifact of artifacts) {
    const filename = `${artifact.type}.md`;
    const filepath = `${outputDir}/${filename}`;
    fs.writeFileSync(filepath, artifact.content);
    console.log(`   ✅ ${filename} (${artifact.word_count} words)`);
  }

  console.log(`\n✨ Done! ${artifacts.length} artifacts saved to ${outputDir}/`);
}
