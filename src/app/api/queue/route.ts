import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";


export async function GET() {
  try {
    await ensureSeeded();

    const [agents, requests] = await Promise.all([
      prisma.agent.findMany({ orderBy: { id: "asc" } }),
      prisma.request.findMany({
        orderBy: [{ priority: "asc" }, { createdAt: "asc" }, { id: "asc" }],
      }),
    ]);

    const usedByAgent = new Map<string, number>();
    for (const req of requests) {
      if (req.assignedAgentId) {
        usedByAgent.set(
          req.assignedAgentId,
          (usedByAgent.get(req.assignedAgentId) ?? 0) + req.effortPoints
        );
      }
    }

    const formattedAgents = agents.map((agent) => {
      const usedCapacity = usedByAgent.get(agent.id) ?? 0;
      return {
        id: agent.id,
        name: agent.name,
        skills: JSON.parse(agent.skills) as string[],
        capacity: agent.capacity,
        usedCapacity,
        remainingCapacity: agent.capacity - usedCapacity,
      };
    });

    return NextResponse.json({
      agents: formattedAgents,
      requests,
    });
  } catch (error) {
    console.error("GET /api/queue error:", error);
    return NextResponse.json(
      { error: "Failed to load queue data" },
      { status: 500 }
    );
  }
}