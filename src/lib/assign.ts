export type UnassignedReason = "no_matching_skill" | "no_capacity";

export interface AgentInput {
  id: string;
  name: string;
  skills: string[];
  capacity: number;
}

export interface RequestInput {
  id: string;
  title: string;
  priority: number;
  createdAt: Date | string;
  skill: string;
  effortPoints: number;
  assignedAgentId: string | null;
  unassignedReason: UnassignedReason | null;
}

export interface RequestUpdate {
  id: string;
  assignedAgentId: string | null;
  unassignedReason: UnassignedReason | null;
}

export interface AssignmentResult {
  updates: RequestUpdate[];
  assignedCount: number;
  unassignedIds: string[];
}

export function runAssignment(
  agents: AgentInput[],
  requests: RequestInput[]
): AssignmentResult {
  const remainingCapacity = new Map<string, number>();
  for (const agent of agents) {
    remainingCapacity.set(agent.id, agent.capacity);
  }

  for (const req of requests) {
    if (req.assignedAgentId !== null) {
      const current = remainingCapacity.get(req.assignedAgentId);
      if (current !== undefined) {
        remainingCapacity.set(req.assignedAgentId, current - req.effortPoints);
      }
    }
  }

  const unassigned = requests
    .filter((req) => req.assignedAgentId === null)
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;

      const timeDiff =
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (timeDiff !== 0) return timeDiff;

      return a.id.localeCompare(b.id);
    });

  const updates: RequestUpdate[] = [];
  const unassignedIds: string[] = [];
  let assignedCount = 0;

  for (const req of unassigned) {
    const skilledAgents = agents.filter((agent) =>
      agent.skills.includes(req.skill)
    );

    if (skilledAgents.length === 0) {
      updates.push({
        id: req.id,
        assignedAgentId: null,
        unassignedReason: "no_matching_skill",
      });
      unassignedIds.push(req.id);
      continue;
    }

    const eligibleAgents = skilledAgents.filter((agent) => {
      const cap = remainingCapacity.get(agent.id) ?? 0;
      return cap >= req.effortPoints;
    });

    if (eligibleAgents.length === 0) {
      updates.push({
        id: req.id,
        assignedAgentId: null,
        unassignedReason: "no_capacity",
      });
      unassignedIds.push(req.id);
      continue;
    }

    eligibleAgents.sort((a, b) => {
      const aAfter = (remainingCapacity.get(a.id) ?? 0) - req.effortPoints;
      const bAfter = (remainingCapacity.get(b.id) ?? 0) - req.effortPoints;

      if (bAfter !== aAfter) return bAfter - aAfter;
      return a.id.localeCompare(b.id);
    });

    const chosen = eligibleAgents[0];
    const currentCap = remainingCapacity.get(chosen.id) ?? 0;
    remainingCapacity.set(chosen.id, currentCap - req.effortPoints);

    updates.push({
      id: req.id,
      assignedAgentId: chosen.id,
      unassignedReason: null,
    });
    assignedCount++;
  }

  return {
    updates,
    assignedCount,
    unassignedIds,
  };
}