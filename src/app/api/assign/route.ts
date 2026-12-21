import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import { runAssignment, UnassignedReason } from "@/lib/assign";

export async function POST() {
  try {
    await ensureSeeded();

    const result = await prisma.$transaction(async (tx) => {
      const [agents, requests] = await Promise.all([
        tx.agent.findMany({ orderBy: { id: "asc" } }),
        tx.request.findMany(),
      ]);

      const assignmentResult = runAssignment(
        agents.map((a) => ({
          id: a.id,
          name: a.name,
          skills: JSON.parse(a.skills) as string[],
          capacity: a.capacity,
        })),
        requests.map((r) => ({
          id: r.id,
          title: r.title,
          priority: r.priority,
          createdAt: r.createdAt,
          skill: r.skill,
          effortPoints: r.effortPoints,
          assignedAgentId: r.assignedAgentId,
          unassignedReason: r.unassignedReason as UnassignedReason | null,
        }))
      );

      for (const update of assignmentResult.updates) {
        await tx.request.update({
          where: { id: update.id },
          data: {
            assignedAgentId: update.assignedAgentId,
            unassignedReason: update.unassignedReason,
          },
        });
      }

      return {
        assignedCount: assignmentResult.assignedCount,
        unassignedIds: assignmentResult.unassignedIds,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("POST /api/assign error:", error);
    return NextResponse.json(
      { error: "Failed to run assignment" },
      { status: 500 }
    );
  }
}