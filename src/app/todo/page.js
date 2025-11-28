"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";

export default function TodoList() {
  const [alltodos, setAlltodos] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [title, setTitle] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetch("/api/todos")
      .then((res) => res.json())
      .then((todos) => {
        setAlltodos(todos.data || []);
      });
  }, []);

  useEffect(() => {
    function onUpdated(e) {
      const { id, updates } = e.detail;
      setAlltodos((prev) => prev.map((t) => (t._id === id ? { ...t, ...updates } : t)));
    }
    function onDeleted(e) {
      const { id } = e.detail;
      setAlltodos((prev) => prev.filter((t) => t._id !== id));
    }
    function onRestored(e) {
      const { data } = e.detail;
      setAlltodos((prev) => {
        const exists = prev.find((t) => t._id === data._id);
        if (exists) return prev.map((t) => (t._id === data._id ? data : t));
        return [data, ...prev];
      });
    }
    window.addEventListener("todo-updated", onUpdated);
    window.addEventListener("todo-deleted", onDeleted);
    window.addEventListener("todo-restored", onRestored);
    return () => {
      window.removeEventListener("todo-updated", onUpdated);
      window.removeEventListener("todo-deleted", onDeleted);
      window.removeEventListener("todo-restored", onRestored);
    };
  }, []);

  useEffect(() => {
    let list = [...alltodos];
    if (status !== "all") list = list.filter((t) => t.status === status);
    if (search.trim()) list = list.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
    setFiltered(list);
  }, [alltodos, search, status]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    const optimistic = { _id: `temp-${Date.now()}`, title, status: "todo" };
    setAlltodos((prev) => [optimistic, ...prev]);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, status: "todo" }),
      });
      const data = await res.json();
      if (res.ok) {
        setAlltodos((prev) => [data.data, ...prev.filter((t) => t._id !== optimistic._id)]);
        setTitle("");
      } else {
        setAlltodos((prev) => prev.filter((t) => t._id !== optimistic._id));
      }
    } catch {
      setAlltodos((prev) => prev.filter((t) => t._id !== optimistic._id));
    } finally {
      setCreating(false);
    }
  }
  return (
    <div className="container py-3">
      <div className="d-flex align-items-end gap-2 mb-3">
        <div className="flex-grow-1">
          <label className="form-label mb-1">Search</label>
          <input className="form-control" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search by title" />
        </div>
        <div>
          <label className="form-label mb-1">Status</label>
          <select className="form-select" value={status} onChange={(e)=>setStatus(e.target.value)}>
            <option value="all">All</option>
            <option value="todo">Todo</option>
            <option value="in progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="ms-auto text-muted">Showing {filtered.length} of {alltodos.length}</div>
      </div>

      <form onSubmit={handleCreate} className="d-flex gap-2 mb-3">
        <input className="form-control" placeholder="New todo title" value={title} onChange={(e)=>setTitle(e.target.value)} />
        <button className="btn btn-primary" type="submit" disabled={creating}>{creating?"Adding...":"Add"}</button>
        <Link href="/todo/stats" className="btn btn-outline-secondary">View Stats</Link>
        <Link href="/admin/users" className="btn btn-outline-dark">Users</Link>
      </form>

      {filtered.map((todo) => (
        <div key={todo._id} className="border rounded p-2 mb-2 d-flex justify-content-between align-items-center">
          <div>
            <h6 className="mb-1">{todo.title}</h6>
            <span className="badge text-bg-light">{todo.status}</span>
          </div>
          <Link href={`/todo/${todo._id}`} className="btn btn-success">See Details</Link>
        </div>
      ))}
    </div>
  );
}
