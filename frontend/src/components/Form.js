"use client";
import { useState } from "react";

// field: [key, label, type, options]. A "?" after type means an empty value clears it (sends null).
export default function Form({ fields, initial, submit, label = "Save" }) {
  const [values, set] = useState(initial || { isActive: true });
  const [note, setNote] = useState("");
  async function onSubmit(e) {
    e.preventDefault();
    const body = {};
    for (const [key, , spec = "text"] of fields) {
      const type = spec.replace("?", ""), v = values[key];
      if (type === "checkbox") body[key] = !!v;
      else if (type === "pairs") body[key] = Object.fromEntries((v || "").split("\n").filter((l) => l.includes(":")).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
      else if (v === "" || v == null) { if (initial && spec.endsWith("?")) body[key] = null; }
      else body[key] = type === "number" ? Number(v) : v;
    }
    try { await submit(body); setNote("Saved"); if (!initial) set({ isActive: true }); }
    catch (err) { setNote(err.message); }
  }
  return (
    <form onSubmit={onSubmit}>
      {fields.map(([key, text, spec = "text", options]) => {
        const type = spec.replace("?", "");
        const props = { value: values[key] ?? "", onChange: (e) => { setNote(""); set({ ...values, [key]: e.target.value }); } };
        return (
          <label key={key} className={type}>{text}
            {type === "select" ? <select {...props}><option value="">Choose…</option>{options?.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
              : type === "area" || type === "pairs" ? <textarea {...props} />
              : type === "checkbox" ? <input type="checkbox" checked={!!values[key]} onChange={(e) => set({ ...values, [key]: e.target.checked })} />
              : <input type={type} step="any" min="0" {...props} />}
          </label>
        );
      })}
      <button>{label}</button> <span role="status">{note}</span>
    </form>
  );
}
