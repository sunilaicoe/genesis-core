/**
 * @module commands/config
 * @description Config command — manage CLI configuration
 */

import { Command } from "commander";
import { loadConfig, saveConfig } from "./login";

export const configCommand = new Command("config")
  .description("Manage Genesis CLI configuration")
  .addCommand(
    new Command("show")
      .description("Show current configuration")
      .action(() => {
        const config = loadConfig();
        console.log("\n📋 Genesis CLI Configuration:\n");
        console.log(`   API URL: ${config.api_url}`);
        console.log(`   API Key: ${config.api_key ? "****" + config.api_key.slice(-4) : "not set"}`);
        console.log(`   Token: ${config.token ? "valid" : "not set"}`);
        console.log(`   Org ID: ${config.org_id || "not set"}`);
      })
  )
  .addCommand(
    new Command("set")
      .description("Set configuration value")
      .argument("<key>", "Configuration key")
      .argument("<value>", "Configuration value")
      .action((key, value) => {
        const config = loadConfig();
        (config as Record<string, unknown>)[key] = value;
        saveConfig(config);
        console.log(`✅ Set ${key} = ${key === "api_key" ? "****" + value.slice(-4) : value}`);
      })
  )
  .addCommand(
    new Command("reset")
      .description("Reset configuration to defaults")
      .action(() => {
        saveConfig({ api_url: "https://api.genesis.aicoe.io" });
        console.log("✅ Configuration reset to defaults");
      })
  );
