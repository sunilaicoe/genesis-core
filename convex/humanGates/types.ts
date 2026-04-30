/**
 * @module humanGates/types
 * @description Type definitions for the Human Gates system
 *
 * GEN-031 to GEN-034: Three levels of human-in-the-loop:
 * 1. DAG Approval Gate — before execution starts
 * 2. Contract Escalation Gate — after 3 contract failures
 * 3. Mid-Execution Checkpoint — at phase transitions
 */

export type GateType = "dag_approval" | "contract_escalation" | "mid_checkpoint";

export type GateStatus = "pending" | "approved" | "rejected" | "skipped";

export interface HumanGate {
  gateId: string;
  workflowId: string;
  graphId: string;
  gateType: GateType;
  nodeId?: string;
  agentId?: string;
  reason: string;
  context: Record<string, unknown>;
  status: GateStatus;
  createdAt: number;
  resolvedAt?: number;
  resolvedBy?: string;
  resolution?: string;
  userGuidance?: string;
}

export interface GateResolution {
  gateId: string;
  action: "approve" | "reject" | "skip" | "modify";
  guidance?: string;
  modifications?: Record<string, unknown>;
}
