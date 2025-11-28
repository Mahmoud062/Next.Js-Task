import React from "react";

async function fetchTodos() {
  const res = await fetch("http://localhost:3000/api/todos", { cache: "no-store" });
  const data = await res.json();
  return data.data || [];
}

export default async function TodoStats() {
  const todos = await fetchTodos();
  const counts = {
    total: todos.length,
    todo: todos.filter((t)=>t.status === "todo").length,
    inProgress: todos.filter((t)=>t.status === "in progress").length,
    completed: todos.filter((t)=>t.status === "completed").length,
  };

  return (
    <div className="container py-4">
      <h2 className="mb-3">Todo Stats</h2>
      <div className="row g-3">
        <div className="col-sm-6 col-lg-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="display-6">{counts.total}</div>
              <div className="text-muted">Total</div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="display-6">{counts.todo}</div>
              <div className="text-muted">Todo</div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="display-6">{counts.inProgress}</div>
              <div className="text-muted">In Progress</div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card text-center">
            <div className="card-body">
              <div className="display-6">{counts.completed}</div>
              <div className="text-muted">Completed</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
