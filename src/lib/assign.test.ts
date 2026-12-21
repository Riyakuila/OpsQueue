import { describe, it, expect } from "vitest";
import { runAssignment, AgentInput, RequestInput } from "./assign";
import { createRequestSchema } from "./validation";

const seedAgents: AgentInput[] = [
  { id: "A1", name: "Anika", skills: ["api", "ui"], capacity: 4 },
  { id: "A2", name: "Dev", skills: ["api", "data"], capacity: 5 },
  { id: "A3", name: "Mira", skills: ["ui", "data"], capacity: 3 },
];

const seedRequests: RequestInput[] = [
  {
    id: "R101",
    title: "Production API timeout",
    priority: 1,
    createdAt: "2026-11-10T09:00:00Z",
    skill: "api",
    effortPoints: 3,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R102",
    title: "Dashboard layout broken",
    priority: 2,
    createdAt: "2026-11-10T09:10:00Z",
    skill: "ui",
    effortPoints: 2,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R103",
    title: "Daily export failing",
    priority: 1,
    createdAt: "2026-11-10T09:20:00Z",
    skill: "data",
    effortPoints: 2,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R104",
    title: "Add API filter",
    priority: 3,
    createdAt: "2026-11-10T09:30:00Z",
    skill: "api",
    effortPoints: 1,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R105",
    title: "Security review request",
    priority: 1,
    createdAt: "2026-11-10T09:40:00Z",
    skill: "security",
    effortPoints: 1,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R106",
    title: "API retry handling",
    priority: 2,
    createdAt: "2026-11-10T09:50:00Z",
    skill: "api",
    effortPoints: 3,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R107",
    title: "Mobile navigation issue",
    priority: 2,
    createdAt: "2026-11-10T10:00:00Z",
    skill: "ui",
    effortPoints: 2,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R108",
    title: "Data cleanup",
    priority: 2,
    createdAt: "2026-11-10T10:10:00Z",
    skill: "data",
    effortPoints: 3,
    assignedAgentId: null,
    unassignedReason: null,
  },
  {
    id: "R109",
    title: "Export field mapping",
    priority: 3,
    createdAt: "2026-11-10T10:20:00Z",
    skill: "data",
    effortPoints: 1,
    assignedAgentId: null,
    unassignedReason: null,
  },
];

function applyUpdates(
  requests: RequestInput[],
  updates: ReturnType<typeof runAssignment>["updates"]
): RequestInput[] {
  const map = new Map(updates.map((u) => [u.id, u]));
  return requests.map((req) => {
    const update = map.get(req.id);
    return update
      ? {
          ...req,
          assignedAgentId: update.assignedAgentId,
          unassignedReason: update.unassignedReason,
        }
      : req;
  });
}

describe("runAssignment", () => {
  it("assigns the full seed dataset deterministically", () => {
    const result = runAssignment(seedAgents, seedRequests);

    expect(result.assignedCount).toBe(6);
    expect(result.unassignedIds).toEqual(["R105", "R106", "R108"]);

    const byId = new Map(result.updates.map((u) => [u.id, u]));
    expect(byId.get("R101")?.assignedAgentId).toBe("A2");
    expect(byId.get("R103")?.assignedAgentId).toBe("A3");
    expect(byId.get("R105")?.unassignedReason).toBe("no_matching_skill");
    expect(byId.get("R102")?.assignedAgentId).toBe("A1");
    expect(byId.get("R106")?.unassignedReason).toBe("no_capacity");
    expect(byId.get("R107")?.assignedAgentId).toBe("A1");
    expect(byId.get("R108")?.unassignedReason).toBe("no_capacity");
    expect(byId.get("R104")?.assignedAgentId).toBe("A2");
    expect(byId.get("R109")?.assignedAgentId).toBe("A2");
  });

  it("records no_matching_skill when no agent has the required skill", () => {
    const req: RequestInput[] = [
      {
        id: "R201",
        title: "Audit auth tokens",
        priority: 1,
        createdAt: "2026-11-10T11:00:00Z",
        skill: "security",
        effortPoints: 1,
        assignedAgentId: null,
        unassignedReason: null,
      },
    ];

    const result = runAssignment(seedAgents, req);
    expect(result.assignedCount).toBe(0);
    expect(result.unassignedIds).toEqual(["R201"]);
    expect(result.updates[0].unassignedReason).toBe("no_matching_skill");
  });

  it("records no_capacity when skilled agents lack sufficient remaining capacity", () => {
    const req: RequestInput[] = [
      {
        id: "R202",
        title: "Huge UI rewrite",
        priority: 1,
        createdAt: "2026-11-10T11:00:00Z",
        skill: "ui",
        effortPoints: 5,
        assignedAgentId: null,
        unassignedReason: null,
      },
    ];

    const result = runAssignment(seedAgents, req);
    expect(result.assignedCount).toBe(0);
    expect(result.unassignedIds).toEqual(["R202"]);
    expect(result.updates[0].unassignedReason).toBe("no_capacity");
  });

  it("breaks capacity ties by choosing the lowest agent ID", () => {
    const agents: AgentInput[] = [
      { id: "A2", name: "Second", skills: ["api"], capacity: 4 },
      { id: "A1", name: "First", skills: ["api"], capacity: 4 },
    ];
    const req: RequestInput[] = [
      {
        id: "R301",
        title: "Tie break test",
        priority: 1,
        createdAt: "2026-11-10T11:00:00Z",
        skill: "api",
        effortPoints: 2,
        assignedAgentId: null,
        unassignedReason: null,
      },
    ];

    const result = runAssignment(agents, req);
    expect(result.assignedCount).toBe(1);
    expect(result.updates[0].assignedAgentId).toBe("A1");
  });

  it("is idempotent on a second run with no new requests", () => {
    const firstRun = runAssignment(seedAgents, seedRequests);
    const stateAfterFirst = applyUpdates(seedRequests, firstRun.updates);

    const secondRun = runAssignment(seedAgents, stateAfterFirst);
    const stateAfterSecond = applyUpdates(stateAfterFirst, secondRun.updates);

    expect(secondRun.assignedCount).toBe(0);
    expect(secondRun.unassignedIds).toEqual(["R105", "R106", "R108"]);
    expect(stateAfterSecond).toEqual(stateAfterFirst);
  });
});

describe("createRequestSchema validation", () => {
  it("accepts a valid request payload", () => {
    const parsed = createRequestSchema.safeParse({
      title: "Fix checkout latency",
      priority: 1,
      skill: "api",
      effortPoints: 3,
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects titles shorter than 3 or longer than 120 characters", () => {
    expect(
      createRequestSchema.safeParse({
        title: "Hi",
        priority: 1,
        skill: "api",
        effortPoints: 2,
      }).success
    ).toBe(false);

    expect(
      createRequestSchema.safeParse({
        title: "a".repeat(121),
        priority: 1,
        skill: "api",
        effortPoints: 2,
      }).success
    ).toBe(false);
  });

  it("rejects invalid priority, skill, and effortPoints", () => {
    expect(
      createRequestSchema.safeParse({
        title: "Valid title",
        priority: 4,
        skill: "api",
        effortPoints: 2,
      }).success
    ).toBe(false);

    expect(
      createRequestSchema.safeParse({
        title: "Valid title",
        priority: 2,
        skill: "devops",
        effortPoints: 2,
      }).success
    ).toBe(false);

    expect(
      createRequestSchema.safeParse({
        title: "Valid title",
        priority: 2,
        skill: "ui",
        effortPoints: 6,
      }).success
    ).toBe(false);
  });
});