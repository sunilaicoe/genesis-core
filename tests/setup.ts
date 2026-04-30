/**
 * @module tests/setup
 * @description Vitest setup — ensures _generated stubs are loaded
 *
 * The convex/_generated/ directory contains stub modules that make
 * `action`, `query`, `mutation` etc. available as identity wrappers.
 * In production, `npx convex dev` generates the real versions.
 */
