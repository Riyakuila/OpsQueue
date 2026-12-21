import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import { createRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    await ensureSeeded();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const parsed = createRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const id = `R-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const created = await prisma.request.create({
      data: {
        id,
        title: parsed.data.title,
        priority: parsed.data.priority,
        skill: parsed.data.skill,
        effortPoints: parsed.data.effortPoints,
        createdAt: new Date(),
        assignedAgentId: null,
        unassignedReason: null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/requests error:", error);
    return NextResponse.json(
      { error: "Failed to create request" },
      { status: 500 }
    );
  }
}