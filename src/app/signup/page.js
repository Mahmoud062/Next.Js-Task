"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Toast from "@/components/Toast";

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Signup failed");
      } else {
        setSuccess(data.message || "Signed up successfully");
        setForm({ name: "", email: "", password: "" });
        setTimeout(() => {
          router.push("/todo");
        }, 1200);
      }
    } catch (e) {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: 420 }}>
      <h2 className="mb-3">Create Account</h2>
      <form onSubmit={handleSubmit} className="d-grid gap-3">
        <div>
          <label className="form-label">Full Name</label>
          <input
            name="name"
            type="text"
            className="form-control"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="form-label">Email</label>
          <input
            name="email"
            type="email"
            className="form-control"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label className="form-label">Password</label>
          <input
            name="password"
            type="password"
            className="form-control"
            placeholder="Password (min 6 chars)"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        {error && <div className="alert alert-danger py-2 mb-0">{error}</div>}
        {success && <div className="alert alert-success py-2 mb-0">{success}</div>}
        <button className="btn btn-primary" disabled={loading} type="submit">
          {loading ? "Processing..." : "Sign Up"}
        </button>
      </form>
      <Toast
        message={error || success}
        type={error ? "error" : success ? "success" : "info"}
        onClose={() => {
          if (success) setSuccess("");
          if (error) setError("");
        }}
      />
    </div>
  );
}
