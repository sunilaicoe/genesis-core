/**
 * @module flywheel
 * @description Flywheel & Learning — the platform gets smarter from every session
 * 
 * Flow:
 * ```
 * Session Run
 *     ↓
 * Gap List (automatically generated)
 *     ↓
 * Demand Ranking (hit-count × priority)
 *     ↓
 * New Capability Created (when demand threshold met)
 *     ↓
 * Agent Memory Updated
 *     ↓
 * Better Next Session
 * ```
 * 
 * Components:
 * - Gap Detection: identify missing skills during execution
 * - Demand Ranking: prioritize gaps by frequency and importance
 * - Auto Skill Creation: generate skills from high-demand gaps
 * - Nightly Consolidation: batch process daily learnings
 * - Trajectory Evaluation: measure quality over time
 */

export {
  logGap,
  getUnresolvedGaps,
  resolveGap,
} from "./gapDetection";

export {
  getRankedGaps,
  updateDemandScores,
} from "./demandRanking";

export {
  generateSkillFromGap,
  updateSkillQuality,
} from "./autoSkillCreation";

export {
  runNightlyConsolidation,
} from "./consolidation";

export {
  evaluateTrajectory,
  getTrajectoryHistory,
} from "./trajectory";

export type {
  GapEntry,
} from "./gapDetection";

export type {
  TrajectoryResult,
} from "./trajectory";
