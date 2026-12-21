"use client";

import { useEffect, useState } from "react";
import AgentBar, { type Agent } from "@/components/AgentBar";
import RequestForm from "@/components/RequestForm";
import QueueTable, { type QueueRequest } from "@/components/QueueTable";

export default function HomePage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [requests, setRequests] = useState<QueueRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [assigning, setAssigning] = useState(false);
  const [assignMessage, setAssignMessage] = useState("");
  const [assignError, setAssignError] = useState("");

  async function refreshQueue() {
    try {
      const res = await fetch("/api/queue", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load queue.");
      const data = await res.json();
      setLoadError("");
      setAgents(data.agents);
      setRequests(data.requests);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Could not load queue."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/queue", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load queue.");
        const data = await res.json();
        if (!cancelled) {
          setLoadError("");
          setAgents(data.agents);
          setRequests(data.requests);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Could not load queue."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRunAssignment() {
    setAssigning(true);
    setAssignMessage("");
    setAssignError("");

    try {
      const res = await fetch("/api/assign", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setAssignError(data.error || "Assignment failed.");
        return;
      }

      const unassigned = data.unassignedIds as string[];
      const suffix =
        unassigned.length > 0
          ? `${unassigned.length} unassigned (${unassigned.join(", ")}).`
          : "All requests assigned.";

      setAssignMessage(`Assigned ${data.assignedCount} request(s). ${suffix}`);
      await refreshQueue();
    } catch {
      setAssignError("Network error while running assignment.");
    } finally {
      setAssigning(false);
    }
  }

  const visibleRequests = requests.filter((req) => {
    if (priorityFilter !== "all" && req.priority !== Number(priorityFilter)) {
      return false;
    }
    if (statusFilter === "assigned" && !req.assignedAgentId) {
      return false;
    }
    if (statusFilter === "unassigned" && req.assignedAgentId) {
      return false;
    }
    return true;
  });

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Ops Queue</h1>
            <p className="text-sm text-gray-600">
              Request triage and deterministic assignment
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunAssignment}
            disabled={assigning || loading}
            className="border border-black bg-black px-3 py-1.5 text-sm text-white disabled:opacity-50"
          >
            {assigning ? "Running..." : "Run assignment"}
          </button>
        </header>

        {assignMessage && (
          <p className="border border-gray-400 p-2 text-sm">
            {assignMessage}
          </p>
        )}
        {assignError && <p className="text-sm text-red-700">{assignError}</p>}
        {loadError && <p className="text-sm text-red-700">{loadError}</p>}

        <hr className="border-gray-300" />

        <section className="space-y-2">
          <h2 className="text-base font-semibold">Agents</h2>
          <AgentBar agents={agents} />
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-2">
          <h2 className="text-base font-semibold">Add Request</h2>
          <RequestForm onCreated={refreshQueue} />
        </section>

        <hr className="border-gray-300" />

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">
              Requests ({visibleRequests.length})
            </h2>

            <div className="flex gap-2 text-sm">
              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="border border-gray-400 bg-white px-2 py-1"
              >
                <option value="all">All priorities</option>
                <option value="1">P1 (High)</option>
                <option value="2">P2 (Medium)</option>
                <option value="3">P3 (Low)</option>
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-400 bg-white px-2 py-1"
              >
                <option value="all">All statuses</option>
                <option value="assigned">Assigned</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-gray-600">Loading...</p>
          ) : (
            <QueueTable requests={visibleRequests} agents={agents} />
          )}
        </section>
      </div>
    </main>
  );
}