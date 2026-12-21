"use client";

import type { Agent } from "./AgentBar";

export interface QueueRequest {
  id: string;
  title: string;
  priority: number;
  createdAt: string;
  skill: string;
  effortPoints: number;
  assignedAgentId: string | null;
  unassignedReason: "no_matching_skill" | "no_capacity" | null;
}

interface QueueTableProps {
  requests: QueueRequest[];
  agents: Agent[];
}

function formatPriority(p: number) {
  if (p === 1) return "P1 · High";
  if (p === 2) return "P2 · Med";
  return "P3 · Low";
}

function formatReason(reason: QueueRequest["unassignedReason"]) {
  if (reason === "no_matching_skill") return "Unassigned (no_matching_skill)";
  if (reason === "no_capacity") return "Unassigned (no_capacity)";
  return "Pending";
}

export default function QueueTable({ requests, agents }: QueueTableProps) {
  const agentById = new Map(agents.map((a) => [a.id, a]));

  if (requests.length === 0) {
    return (
      <div className="border border-neutral-200 bg-white p-6 text-center text-sm text-neutral-500 rounded-md">
        No requests match the current filters.
      </div>
    );
  }

  return (
    <div className="border border-neutral-200 bg-white rounded-md overflow-hidden">
      
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50 text-xs text-neutral-600">
              <th className="px-4 py-2.5 font-medium">Request</th>
              <th className="px-4 py-2.5 font-medium">Priority</th>
              <th className="px-4 py-2.5 font-medium">Skill</th>
              <th className="px-4 py-2.5 font-medium">Effort</th>
              <th className="px-4 py-2.5 font-medium">Assignment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {requests.map((req) => {
              const agent = req.assignedAgentId
                ? agentById.get(req.assignedAgentId)
                : null;

              return (
                <tr key={req.id} className="hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-neutral-900">
                      {req.title}
                    </div>
                    <div className="font-mono text-xs text-neutral-500">
                      {req.id} · {new Date(req.createdAt).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    <span
                      className={
                        req.priority === 1
                          ? "font-semibold text-red-700"
                          : "text-neutral-700"
                      }
                    >
                      {formatPriority(req.priority)}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-neutral-700">
                    {req.skill}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-neutral-700">
                    {req.effortPoints} pts
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {agent ? (
                      <span className="font-medium text-green-800">
                        {agent.name} ({agent.id})
                      </span>
                    ) : (
                      <span
                        className={
                          req.unassignedReason
                            ? "text-red-700"
                            : "text-neutral-500"
                        }
                      >
                        {formatReason(req.unassignedReason)}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-neutral-200 md:hidden">
        {requests.map((req) => {
          const agent = req.assignedAgentId
            ? agentById.get(req.assignedAgentId)
            : null;

          return (
            <div key={req.id} className="p-4 space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="font-medium text-sm text-neutral-900">
                  {req.title}
                </div>
                <span
                  className={`font-mono text-xs shrink-0 ${
                    req.priority === 1
                      ? "font-semibold text-red-700"
                      : "text-neutral-600"
                  }`}
                >
                  {formatPriority(req.priority)}
                </span>
              </div>

              <div className="font-mono text-xs text-neutral-500">
                {req.id} · {req.skill} · {req.effortPoints} pts
              </div>

              <div className="text-xs pt-1">
                {agent ? (
                  <span className="font-medium text-green-800">
                    Assigned to {agent.name} ({agent.id})
                  </span>
                ) : (
                  <span
                    className={
                      req.unassignedReason ? "text-red-700" : "text-neutral-500"
                    }
                  >
                    {formatReason(req.unassignedReason)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}