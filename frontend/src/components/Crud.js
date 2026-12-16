"use client";
import { useState } from "react";
import { act, api, useApi } from "../lib/api";
import Form from "./Form";

export default function Crud({ title, list, item = list, fields, fromServer = (x) => x }) {
  const { data, error, reload } = useApi(list);
  const [edit, setEdit] = useState(null);
  const open = (id) => act(async () => setEdit(fromServer(await api(`${item}/${id}`))));
  const remove = (id) => confirm("Delete this record?") && act(async () => { await api(`${item}/${id}`, "DELETE"); setEdit(null); reload(); });
  return (
    <section>
      <h2>{title}</h2>
      {error && <p className="error">{error}</p>}
      <table><tbody>
        {data?.map((r) => (
          <tr key={r.id}><td>{r.name || r.sku}</td><td>{r.slug || r.type || (r.sku && `${r.price} · stock ${r.stock}`)}</td>
            <td><button onClick={() => open(r.id)}>Edit</button> <button onClick={() => remove(r.id)}>Delete</button></td></tr>
        ))}
      </tbody></table>
      {data?.length === 0 && <p>Nothing here yet. Add the first one below.</p>}
      <h3>{edit ? "Edit" : "Add new"}</h3>
      <Form key={edit?.id || "new"} fields={fields} initial={edit}
        submit={async (b) => { await (edit ? api(`${item}/${edit.id}`, "PATCH", b) : api(list, "POST", b)); setEdit(null); reload(); }} />
      {edit && <button onClick={() => setEdit(null)}>Cancel edit</button>}
    </section>
  );
}
