/**
 * @module commands/login
 * @description Login command — authenticate with Genesis API
 */

import { Command } from "commander";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const CONFIG_DIR = path.join(os.homedir(), ".genesis");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

interface GenesisConfig {
  api_key?: string;
  token?: string;
  api_url: string;
  org_id?: string;
}

function loadConfig(): GenesisConfig {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
    }
  } catch {}
  return { api_url: "https://api.genesis.aicoe.io" };
}

function saveConfig(config: GenesisConfig): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export const loginCommand = new Command("login")
  .description("Authenticate with Genesis API")
  .option("-k, --api-key <key>", "API key (or set GENESIS_API_KEY env)")
  .option("-u, --url <url>", "API URL", "https://api.genesis.aicoe.io")
  .action(async (options) => {
    const apiKey = options.apiKey || process.env.GENESIS_API_KEY;

    if (!apiKey) {
      console.error("Error: API key required. Use --api-key or set GENESIS_API_KEY env");
      process.exit(1);
    }

    try {
      const response = await fetch(`${options.url}/api/v1/auth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: apiKey }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error(`Login failed: ${error.message || response.statusText}`);
        process.exit(1);
      }

      const { token } = await response.json();

      const config = loadConfig();
      config.api_key = apiKey;
      config.token = token;
      config.api_url = options.url;
      saveConfig(config);

      console.log("✅ Logged in successfully");
      console.log(`   API URL: ${options.url}`);
      console.log(`   Token expires in 24 hours`);
    } catch (error) {
      console.error(`Login failed: ${error}`);
      process.exit(1);
    }
  });

export { loadConfig, saveConfig };
