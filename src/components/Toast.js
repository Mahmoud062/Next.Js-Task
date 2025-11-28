"use client";
import { useEffect, useState } from "react";

export default function Toast({ message, type = "info", duration = 2500, onClose }) {
  const [show, setShow] = useState(!!message);
  useEffect(()=>{
    if (!message) return;
    setShow(true);
    const t = setTimeout(()=>{ setShow(false); onClose && onClose(); }, duration);
    return ()=> clearTimeout(t);
  }, [message, duration, onClose]);

  if (!show || !message) return null;
  const cls = type === "success" ? "bg-success" : type === "error" ? "bg-danger" : "bg-dark";
  return (
    <div style={{ position: "fixed", bottom: 16, right: 16, zIndex: 1050 }}>
      <div className={`text-white px-3 py-2 rounded shadow ${cls}`}>{message}</div>
    </div>
  );
}
