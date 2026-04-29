/**
 * @module commands/artifacts
 * @description Artifacts command — download and manage artifacts
 */

import { Command } from "commander";
import * as fs from "fs";
import { loadConfig } from "./login";

export const artifactsCommand = new Command("artifacts")
  .description("Manage artifacts")
  .addCommand(
    new Command("list")
      .description("List artifacts for a session")
      .argument("<session-id>", "Session ID")
      .action(async (sessionId) => {
        const config = loadConfig();
        if (!config.token) {
          console.error("Error: Not logged in.");
          process.exit(1);
        }

        const response = await fetch(`${config.api_url}/api/v1/sessions/${sessionId}/artifacts`, {
          headers: { Authorization: `Bearer ${config.token}` },
        });

        if (!response.ok) {
          console.error("Failed to list artifacts");
          process.exit(1);
        }

        const { artifacts } = await response.json();

        console.log(`\n📄 Artifacts (${artifacts.length}):\n`);
        for (const a of artifacts) {
          const contract = a.contract_status === "PASS" ? "✅" : "❌";
          console.log(`${contract} ${a.type.padEnd(20)} ${a.title.padEnd(30)} ${a.word_count} words  Score: ${a.quality_score || "?"}`);
        }
      })
  )
  .addCommand(
    new Command("download")
      .description("Download all artifacts for a session")
      .argument("<session-id>", "Session ID")
      .option("-o, --output <dir>", "Output directory", "./genesis-output")
      .action(async (sessionId, options) => {
        const config = loadConfig();
        if (!config.token) {
          console.error("Error: Not logged in.");
          process.exit(1);
        }

        const response = await fetch(`${config.api_url}/api/v1/sessions/${sessionId}/artifacts`, {
          headers: { Authorization: `Bearer ${config.token}` },
        });

        if (!response.ok) {
          console.error("Failed to fetch artifacts");
          process.exit(1);
        }

        const { artifacts } = await response.json();

        if (!fs.existsSync(options.output)) {
          fs.mkdirSync(options.output, { recursive: true });
        }

        console.log(`\n📁 Downloading ${artifacts.length} artifacts...`);

        for (const artifact of artifacts) {
          const filename = `${artifact.type}.md`;
          const filepath = `${options.output}/${filename}`;
          fs.writeFileSync(filepath, artifact.content);
          console.log(`   ✅ ${filename} (${artifact.word_count} words)`);
        }

        console.log(`\n✨ Done! Saved to ${options.output}/`);
      })
  )
  .addCommand(
    new Command("get")
      .description("Get a specific artifact")
      .argument("<session-id>", "Session ID")
      .argument("<type>", "Artifact type (brd, prd, architecture, etc.)")
      .option("--raw", "Output raw markdown")
      .action(async (sessionId, type, options) => {
        const config = loadConfig();
        if (!config.token) {
          console.error("Error: Not logged in.");
          process.exit(1);
        }

        const endpoint = options.raw
          ? `/api/v1/sessions/${sessionId}/artifacts/${type}/raw`
          : `/api/v1/sessions/${sessionId}/artifacts/${type}`;

        const response = await fetch(`${config.api_url}${endpoint}`, {
          headers: { Authorization: `Bearer ${config.token}` },
        });

        if (!response.ok) {
          console.error("Artifact not found");
          process.exit(1);
        }

        if (options.raw) {
          console.log(await response.text());
        } else {
          const artifact = await response.json();
          console.log(artifact.content);
        }
      })
  );
