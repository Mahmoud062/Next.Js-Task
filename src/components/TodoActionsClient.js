"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Toast from "@/components/Toast";

export default function TodoActionsClient({ id, initialTitle, initialStatus, source }) {
  const [title, setTitle] = useState(initialTitle || "");
  const [status, setStatus] = useState(initialStatus || "todo");
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState([]);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const router = useRouter();

  useEffect(() => {
    // Load previous activity log from localStorage (simple client tracking)
    try {
      const stored = localStorage.getItem("todo_activity_log");
      if (stored) setLog(JSON.parse(stored));
    } catch {}
  }, []);

  function appendLog(entry) {
    setLog((prev) => {
      const updated = [entry, ...prev].slice(0, 25); 
      try {
        localStorage.setItem("todo_activity_log", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setLoading(true);
    setFeedback({ type: "", message: "" });
    const previous = { title: initialTitle, status: initialStatus };

    // Optimistic event dispatch
    window.dispatchEvent(
      new CustomEvent("todo-updated", {
        detail: { id, updates: { title, status }, previous },
      })
    );

    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, status, source: source || "client" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFeedback({ type: "success", message: "Updated successfully" });
        appendLog({
          id,
          action: "update",
          timestamp: new Date().toISOString(),
          from: previous,
          to: { title, status },
          source: source || "client",
        });
      } else {
        // revert optimistic change
        window.dispatchEvent(
          new CustomEvent("todo-updated", {
            detail: { id, updates: previous, previous: { title, status } },
          })
        );
        setFeedback({ type: "error", message: data.message || "Update failed" });
      }
    } catch (error) {
      window.dispatchEvent(
        new CustomEvent("todo-updated", {
          detail: { id, updates: previous, previous: { title, status } },
        })
      );
      setFeedback({ type: "error", message: "Update failed" });
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this todo?")) return;
    setLoading(true);
    setFeedback({ type: "", message: "" });

    // optimistic removal event
    window.dispatchEvent(
      new CustomEvent("todo-deleted", {
        detail: { id, previous: { title, status } },
      })
    );

    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFeedback({ type: "success", message: "Deleted" });
        appendLog({
          id,
          action: "delete",
          timestamp: new Date().toISOString(),
          from: { title, status },
          to: null,
          source: source || "client",
        });
        setTimeout(() => router.push("/todo"), 400);
      } else {
        // revert delete
        window.dispatchEvent(
          new CustomEvent("todo-restored", {
            detail: { id, data: { _id: id, title, status } },
          })
        );
        setFeedback({ type: "error", message: data.message || "Delete failed" });
      }
    } catch (error) {
      window.dispatchEvent(
        new CustomEvent("todo-restored", {
          detail: { id, data: { _id: id, title, status } },
        })
      );
      setFeedback({ type: "error", message: "Delete failed" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card my-3 shadow-sm">
      <div className="card-header d-flex justify-content-between align-items-center">
        <span className="fw-semibold">Todo Actions</span>
        <span className="badge text-bg-secondary">ID: {id}</span>
      </div>
      <div className="card-body">
        {source && (
          <p className="small text-muted mb-2">Source: <span className="badge bg-info text-dark">{source}</span></p>
        )}
        <form onSubmit={handleUpdate} className="mb-3">
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-control"
              placeholder="Todo title"
              disabled={loading}
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="form-select"
              disabled={loading}
            >
              <option value="todo">Todo</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <Toast message={feedback.message} type={feedback.type === "success" ? "success" : feedback.type === "error" ? "error" : "info"} onClose={()=> setFeedback({ type: "", message: "" })} />
          <div className="d-flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </button>
            <button type="button" className="btn btn-outline-danger" onClick={handleDelete} disabled={loading}>
              {loading ? "..." : "Delete"}
            </button>
          </div>
        </form>
        {log.length > 0 && (
          <div>
            <h6 className="fw-semibold">Recent Activity</h6>
            <ul className="list-unstyled small mb-0" style={{ maxHeight: 180, overflowY: "auto" }}>
              {log.map((item, idx) => (
                <li key={idx} className="border-bottom py-1">
                  <span className="badge bg-light text-dark me-1">{item.action}</span>
                  <code className="me-1">{item.id}</code>
                  <span className="text-muted">{new Date(item.timestamp).toLocaleTimeString()}</span>
                  {item.action === "update" && (
                    <span className="ms-1">→ {item.to.title} ({item.to.status})</span>
                  )}
                  {item.action === "delete" && <span className="ms-1 text-danger">deleted</span>}
                  {item.source && <span className="ms-2 badge bg-info text-dark">{item.source}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
