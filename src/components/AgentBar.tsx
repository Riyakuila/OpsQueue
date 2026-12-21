"use client";

export interface Agent {
  id: string;
  name: string;
  skills: string[];
  capacity: number;
  usedCapacity: number;
  remainingCapacity: number;
}

interface AgentBarProps {
  agents: Agent[];
}

export default function AgentBar({ agents }: AgentBarProps) {
  if (agents.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {agents.map((agent) => (
        <div
          key={agent.id}
          className="border border-neutral-200 bg-white px-4 py-3"
        >
          <div className="flex items-baseline justify-between">
            <div className="font-medium text-neutral-900">
              {agent.name}{" "}
              <span className="font-mono text-xs text-neutral-500">
                ({agent.id})
              </span>
            </div>
            <div className="font-mono text-sm text-neutral-800">
              {agent.remainingCapacity}/{agent.capacity} pts left
            </div>
          </div>

          <div className="mt-1.5 text-xs text-neutral-600">
            Skills: {agent.skills.join(", ")}
          </div>

          <div className="mt-2.5 flex gap-1">
            {Array.from({ length: agent.capacity }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-xs ${
                  i < agent.usedCapacity ? "bg-neutral-900" : "bg-neutral-200"
                }`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}