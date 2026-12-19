import { useEffect, useState } from "react";

const API_BASE = "http://localhost:5000";

export default function App() {
  const [health, setHealth] = useState("checking...");
  const [incidents, setIncidents] = useState([]);
  const [title, setTitle] = useState("");
  const [service, setService] = useState("Database");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("Medium");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setError("");
      const [hRes, iRes] = await Promise.all([
        fetch(`${API_BASE}/api/health`),
        fetch(`${API_BASE}/api/incidents`),
      ]);
      const hData = await hRes.json();
      setHealth(hData.ok ? "Connected" : "Error");

      const iData = await iRes.json();
      setIncidents(Array.isArray(iData) ? iData : iData.incidents || []);
    } catch (err) {
      setHealth("Disconnected");
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim() || !service.trim() || !description.trim()) {
      setError("Title, service, and description are required.");
      return;
    }
    try {
      setError("");
      const res = await fetch(`${API_BASE}/api/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          service: service.trim(),
          description: description.trim(),
          severity,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTitle("");
      setDescription("");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleStatus(item) {
    const id = item._id || item.id;
    const nextStatus = item.status === "Resolved" ? "Open" : "Resolved";
    try {
      setError("");
      const res = await fetch(`${API_BASE}/api/incidents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      setError("");
      const res = await fetch(`${API_BASE}/api/incidents/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main style={{ maxWidth: 820, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Cloud Incident Tracker</h1>
      <p>Backend status: <strong>{health}</strong></p>
      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}

      <form onSubmit={handleCreate} style={{ display: "grid", gap: 8, marginBottom: 24 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Incident title"
          style={{ padding: 8 }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={service}
            onChange={(e) => setService(e.target.value)}
            placeholder="Service (e.g., Auth API, S3)"
            style={{ flex: 1, padding: 8 }}
          />
          <select value={severity} onChange={(e) => setSeverity(e.target.value)} style={{ padding: 8 }}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>
        </div>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description of what failed"
          style={{ padding: 8 }}
        />
        <button type="submit" style={{ padding: "8px 16px" }}>Add</button>
      </form>

      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 10 }}>
        {incidents.map((item) => {
          const id = item._id || item.id;
          const isResolved = item.status === "Resolved";
          return (
            <li
              key={id}
              style={{
                border: "1px solid #444",
                borderRadius: 6,
                padding: 12,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <strong>{item.title}</strong> [{item.service || "Service"}] — {item.severity || "N/A"} (
                {item.status || "Open"})
                {item.description ? `: ${item.description}` : ""}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" onClick={() => handleToggleStatus(item)}>
                  {isResolved ? "Reopen" : "Resolve"}
                </button>
                <button type="button" onClick={() => handleDelete(id)}>
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}