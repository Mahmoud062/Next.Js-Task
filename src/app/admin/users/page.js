import React from "react";

async function fetchUsers() {
  const res = await fetch("http://localhost:3000/api/user", { cache: "no-store" });
  const data = await res.json();
  return data.data || [];
}

export default async function AdminUsers() {
  const users = await fetchUsers();
  return (
    <div className="container py-4">
      <h2 className="mb-3">Users</h2>
      <div className="table-responsive">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u)=> (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{new Date(u.createdAt || u._id.toString().substring(0,8)).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
