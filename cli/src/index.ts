#!/usr/bin/env node

/**
 * @module genesis-cli
 * @description Genesis CLI — Dynamic Autonomous Agent Platform
 * 
 * Commands:
 *   genesis init          Initialize a new Genesis project
 *   genesis login         Authenticate with Genesis API
 *   genesis trigger       Trigger artifact generation
 *   genesis sessions      List sessions
 *   genesis artifacts     Download artifacts
 *   genesis status        Check system status
 *   genesis config        Manage configuration
 *   genesis version       Show version
 */

import { Command } from "commander";
import { loginCommand } from "./commands/login";
import { triggerCommand } from "./commands/trigger";
import { sessionsCommand } from "./commands/sessions";
import { artifactsCommand } from "./commands/artifacts";
import { statusCommand } from "./commands/status";
import { configCommand } from "./commands/config";
import { initCommand } from "./commands/init";

const program = new Command();

program
  .name("genesis")
  .description("Genesis CLI — Dynamic Autonomous Agent Platform")
  .version("0.1.0");

// Register commands
program.addCommand(loginCommand);
program.addCommand(triggerCommand);
program.addCommand(sessionsCommand);
program.addCommand(artifactsCommand);
program.addCommand(statusCommand);
program.addCommand(configCommand);
program.addCommand(initCommand);

// Parse and execute
program.parse(process.argv);
