/**
 * @module commands/sessions
 * @description Sessions command — list and manage sessions
 */

import { Command } from "commander";
import { loadConfig } from "./login";

export const sessionsCommand = new Command("sessions")
  .description("Manage sessions")
  .addCommand(
    new Command("list")
      .description("List sessions")
      .option("-s, --status <status>", "Filter by status")
      .option("-l, --limit <n>", "Max results", "20")
      .action(async (options) => {
        const config = loadConfig();
        if (!config.token) {
          console.error("Error: Not logged in. Run 'genesis login' first.");
          process.exit(1);
        }

        const params = new URLSearchParams();
        if (options.status) params.set("status", options.status);
        params.set("limit", options.limit);

        const response = await fetch(`${config.api_url}/api/v1/sessions?${params}`, {
          headers: { Authorization: `Bearer ${config.token}` },
        });

        if (!response.ok) {
          console.error("Failed to list sessions");
          process.exit(1);
        }

        const { sessions, total } = await response.json();

        if (sessions.length === 0) {
          console.log("No sessions found");
          return;
        }

        console.log(`\n📋 Sessions (${total} total):\n`);
        for (const s of sessions) {
          const status = s.status === "completed" ? "✅" : s.status === "failed" ? "❌" : "⏳";
          console.log(`${status} ${s.id}  ${s.name || "Unnamed"}  ${s.domain || "?"}  ${s.artifacts_count || 0} artifacts  $${(s.cost || 0).toFixed(2)}`);
        }
      })
  )
  .addCommand(
    new Command("get")
      .description("Get session details")
      .argument("<id>", "Session ID")
      .action(async (id) => {
        const config = loadConfig();
        if (!config.token) {
          console.error("Error: Not logged in.");
          process.exit(1);
        }

        const response = await fetch(`${config.api_url}/api/v1/sessions/${id}`, {
          headers: { Authorization: `Bearer ${config.token}` },
        });

        if (!response.ok) {
          console.error("Session not found");
          process.exit(1);
        }

        const session = await response.json();
        console.log(JSON.stringify(session, null, 2));
      })
  )
  .addCommand(
    new Command("cancel")
      .description("Cancel a running session")
      .argument("<id>", "Session ID")
      .action(async (id) => {
        const config = loadConfig();
        if (!config.token) {
          console.error("Error: Not logged in.");
          process.exit(1);
        }

        const response = await fetch(`${config.api_url}/api/v1/sessions/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${config.token}` },
        });

        if (response.ok) {
          console.log(`✅ Session ${id} cancelled`);
        } else {
          console.error("Failed to cancel session");
        }
      })
  );
