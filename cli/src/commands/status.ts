/**
 * @module commands/status
 * @description Status command — check system health
 */

import { Command } from "commander";
import { loadConfig } from "./login";

export const statusCommand = new Command("status")
  .description("Check Genesis system status")
  .action(async () => {
    const config = loadConfig();
    const url = config.api_url || "https://api.genesis.aicoe.io";

    console.log(`\n🔍 Checking Genesis status at ${url}...\n`);

    try {
      const response = await fetch(`${url}/api/v1/health`);
      const health = await response.json();

      const statusIcon = health.status === "healthy" ? "✅" : health.status === "degraded" ? "⚠️" : "❌";
      console.log(`${statusIcon} Status: ${health.status}`);
      console.log(`   Version: ${health.version || "unknown"}`);
      console.log(`   Uptime: ${formatUptime(health.uptime || 0)}`);

      if (config.token) {
        const usageResponse = await fetch(`${url}/api/v1/org/usage`, {
          headers: { Authorization: `Bearer ${config.token}` },
        });

        if (usageResponse.ok) {
          const usage = await usageResponse.json();
          console.log(`\n📊 Usage:`);
          console.log(`   Sessions: ${usage.sessions_this_month}/${usage.sessions_limit === -1 ? "∞" : usage.sessions_limit}`);
          console.log(`   Cost this month: $${(usage.cost_this_month || 0).toFixed(2)}`);
          console.log(`   API calls today: ${usage.api_calls_today || 0}`);
        }
      }
    } catch (error) {
      console.error(`❌ Cannot reach Genesis at ${url}`);
      console.error(`   ${error}`);
      process.exit(1);
    }
  });

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}
