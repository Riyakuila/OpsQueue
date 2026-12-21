import fs from "fs";
import path from "path";
import { prisma } from "./prisma";

interface SeedAgent {
  id: string;
  name: string;
  skills: string[];
  capacityPoints: number;
}

interface SeedRequest {
  id: string;
  title: string;
  priority: number;
  createdAt: string;
  skill: string;
  effortPoints: number;
}

interface SeedData {
  agents: SeedAgent[];
  requests: SeedRequest[];
}

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const agentCount = await prisma.agent.count();
      if (agentCount > 0) return;

      const seedPath = path.join(process.cwd(), "seed.json");
      const raw = fs.readFileSync(seedPath, "utf-8");
      const data: SeedData = JSON.parse(raw);

      await prisma.$transaction([
        ...data.agents.map((agent) =>
          prisma.agent.create({
            data: {
              id: agent.id,
              name: agent.name,
              skills: JSON.stringify(agent.skills),
              capacity: agent.capacityPoints,
            },
          })
        ),
        ...data.requests.map((req) =>
          prisma.request.create({
            data: {
              id: req.id,
              title: req.title,
              priority: req.priority,
              createdAt: new Date(req.createdAt),
              skill: req.skill,
              effortPoints: req.effortPoints,
              assignedAgentId: null,
              unassignedReason: null,
            },
          })
        ),
      ]);
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }

  return seedPromise;
}