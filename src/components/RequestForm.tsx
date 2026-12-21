"use client";

import { useState } from "react";

type Skill = "api" | "ui" | "data" | "security";

interface RequestFormProps {
  onCreated: () => Promise<void>;
}

export default function RequestForm({ onCreated }: RequestFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState(2);
  const [skill, setSkill] = useState<Skill>("api");
  const [effortPoints, setEffortPoints] = useState(2);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");

    const cleanTitle = title.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 120) {
      setError("Title must be between 3 and 120 characters.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          priority,
          skill,
          effortPoints,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = data.details
          ? (Object.values(data.details).flat()[0] as string)
          : data.error;
        setError(msg || "Could not create request.");
        return;
      }

      setTitle("");
      setPriority(2);
      setSkill("api");
      setEffortPoints(2);
      setNotice(`Added ${data.id}.`);
      await onCreated();
    } catch {
      setError("Network error while saving request.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-sm">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-50">
          <label htmlFor="req-title" className="block mb-1">
            Title
          </label>
          <input
            id="req-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Request title"
            required
            minLength={3}
            maxLength={120}
            className="w-full border border-gray-400 px-2 py-1"
          />
        </div>

        <div>
          <label htmlFor="req-priority" className="block mb-1">
            Priority
          </label>
          <select
            id="req-priority"
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
            className="border border-gray-400 bg-white px-2 py-1"
          >
            <option value={1}>1 (High)</option>
            <option value={2}>2 (Medium)</option>
            <option value={3}>3 (Low)</option>
          </select>
        </div>

        <div>
          <label htmlFor="req-skill" className="block mb-1">
            Skill
          </label>
          <select
            id="req-skill"
            value={skill}
            onChange={(e) => setSkill(e.target.value as Skill)}
            className="border border-gray-400 bg-white px-2 py-1"
          >
            <option value="api">api</option>
            <option value="ui">ui</option>
            <option value="data">data</option>
            <option value="security">security</option>
          </select>
        </div>

        <div>
          <label htmlFor="req-effort" className="block mb-1">
            Effort
          </label>
          <select
            id="req-effort"
            value={effortPoints}
            onChange={(e) => setEffortPoints(Number(e.target.value))}
            className="border border-gray-400 bg-white px-2 py-1"
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="border border-black bg-black px-3 py-1 text-white disabled:opacity-50"
        >
          {saving ? "Adding..." : "Add Request"}
        </button>
      </div>

      {error && <p className="text-red-700">{error}</p>}
      {notice && <p className="text-green-700">{notice}</p>}
    </form>
  );
}