// Tells the type check what lock.mjs offers to its tests.
export type Decision = { decision: "deny" | "ask"; reason: string } | null;
export function decide(event: {
  hook_event_name?: string;
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  agent_type?: string;
  cwd?: string;
}): Decision;
