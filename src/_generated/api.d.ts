/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accessRequests from "../accessRequests.js";
import type * as actions from "../actions.js";
import type * as admin from "../admin.js";
import type * as agentConfigs from "../agentConfigs.js";
import type * as agentExecutions from "../agentExecutions.js";
import type * as analytics from "../analytics.js";
import type * as apiKeys from "../apiKeys.js";
import type * as artifacts from "../artifacts.js";
import type * as auth from "../auth.js";
import type * as comments from "../comments.js";
import type * as continueWorkflow from "../continueWorkflow.js";
import type * as conversationSessions from "../conversationSessions.js";
import type * as debug from "../debug.js";
import type * as debug_check from "../debug_check.js";
import type * as debug_workflow_check from "../debug_workflow_check.js";
import type * as email from "../email.js";
import type * as extractProjectName from "../extractProjectName.js";
import type * as http from "../http.js";
import type * as lib_api_keys from "../lib/api_keys.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_constants from "../lib/constants.js";
import type * as lib_designConstants from "../lib/designConstants.js";
import type * as lib_uc from "../lib/uc.js";
import type * as notifications from "../notifications.js";
import type * as progress from "../progress.js";
import type * as queue from "../queue.js";
import type * as requirements from "../requirements.js";
import type * as scripts_seed_oracle_context from "../scripts/seed_oracle_context.js";
import type * as scripts_seed_oracle_prompt from "../scripts/seed_oracle_prompt.js";
import type * as scripts_seed_prompts_deps from "../scripts/seed_prompts_deps.js";
import type * as scripts_update_oracle_tech from "../scripts/update_oracle_tech.js";
import type * as seed from "../seed.js";
import type * as seedMockups from "../seedMockups.js";
import type * as sharing from "../sharing.js";
import type * as skills_skillLoader from "../skills/skillLoader.js";
import type * as systemPrompts from "../systemPrompts.js";
import type * as testHelpers from "../testHelpers.js";
import type * as userPreferences from "../userPreferences.js";
import type * as users from "../users.js";
import type * as whitelist from "../whitelist.js";
import type * as workflowGroups from "../workflowGroups.js";
import type * as workflows from "../workflows.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accessRequests: typeof accessRequests;
  actions: typeof actions;
  admin: typeof admin;
  agentConfigs: typeof agentConfigs;
  agentExecutions: typeof agentExecutions;
  analytics: typeof analytics;
  apiKeys: typeof apiKeys;
  artifacts: typeof artifacts;
  auth: typeof auth;
  comments: typeof comments;
  continueWorkflow: typeof continueWorkflow;
  conversationSessions: typeof conversationSessions;
  debug: typeof debug;
  debug_check: typeof debug_check;
  debug_workflow_check: typeof debug_workflow_check;
  email: typeof email;
  extractProjectName: typeof extractProjectName;
  http: typeof http;
  "lib/api_keys": typeof lib_api_keys;
  "lib/auth": typeof lib_auth;
  "lib/constants": typeof lib_constants;
  "lib/designConstants": typeof lib_designConstants;
  "lib/uc": typeof lib_uc;
  notifications: typeof notifications;
  progress: typeof progress;
  queue: typeof queue;
  requirements: typeof requirements;
  "scripts/seed_oracle_context": typeof scripts_seed_oracle_context;
  "scripts/seed_oracle_prompt": typeof scripts_seed_oracle_prompt;
  "scripts/seed_prompts_deps": typeof scripts_seed_prompts_deps;
  "scripts/update_oracle_tech": typeof scripts_update_oracle_tech;
  seed: typeof seed;
  seedMockups: typeof seedMockups;
  sharing: typeof sharing;
  "skills/skillLoader": typeof skills_skillLoader;
  systemPrompts: typeof systemPrompts;
  testHelpers: typeof testHelpers;
  userPreferences: typeof userPreferences;
  users: typeof users;
  whitelist: typeof whitelist;
  workflowGroups: typeof workflowGroups;
  workflows: typeof workflows;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
