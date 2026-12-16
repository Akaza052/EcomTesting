"use client";
import Link from "next/link";
import { useState } from "react";
import { API_URL, api, useApi } from "../../lib/api";
import Form from "../../components/Form";
import { clearAdminToken, saveAdminToken, useAdminSession } from "../../lib/session";

export default function Admin() {
  const logged = useAdminSession();
  const [error, setError] = useState("");
  const { data, error: loadError, reload } = useApi(logged ? "/products?includeDrafts=true" : null);
  const rows = Array.isArray(data) ? data : [];
  const demoLogin = process.env.NEXT_PUBLIC_ENABLE_LOCAL_DEMO_LOGIN === "true";
  async function signIn(body) {
    const session = await api("/auth/login", "POST", body);
    saveAdminToken(session.token);
    setError("");
  }
  async function remove(id) {
    if (!confirm("Delete this product? This action cannot be undone.")) return;
    try { await api(`/products/${id}`, "DELETE"); setError(""); reload(); }
    catch (e) { setError(e.message); }
  }
  if (!logged) return <section className="admin-login">
    <span className="eyebrow">GOODTHINGS · STORE MANAGEMENT</span><h1>Welcome back</h1>
    <p>Sign in with an administrator account to manage your products and catalogue.</p>
    <Form label="Sign in" initial={demoLogin ? { email: "admin@zecser.com", password: "Admin@123" } : {}} fields={[["email", "Email address", "email"], ["password", "Password", "password"], ["rememberMe", "Keep me signed in", "checkbox"]]} submit={signIn} />
    {error && <p role="alert" className="error">{error}</p>}
  </section>;
  return <section className="admin">
    <div className="admin-title"><div><span className="eyebrow">GOODTHINGS · STORE MANAGEMENT</span><h1>Products</h1><p>Manage the products shown in your shop.</p></div>
      <div className="admin-actions"><Link className="primary" href="/admin/products/new">＋ Add product</Link><button className="quiet-button" onClick={() => { clearAdminToken(); }}>Sign out</button></div>
    </div>
    <div className="admin-links"><Link href="/categories">Categories ↗</Link><Link href="/brands">Brands ↗</Link><Link href="/attributes">Attributes ↗</Link></div>
    {(error || loadError) && <p role="alert" className="error">{error || loadError}</p>}
    <div className="admin-table-wrap"><table><thead><tr><th>Product</th><th>SKU</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{rows.map(p => {
        const image = p.images?.find((item) => item.isPrimary) ?? p.images?.[0];
        const imageUrl = image?.url ?? image?.imageUrl;
        return <tr key={p.id}>
          <td className="admin-product-cell" style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {imageUrl
              ? <img className="admin-product-thumbnail" style={{ width: 56, height: 56, objectFit: "cover", flexShrink: 0, background: "#eeeee7" }} src={imageUrl.startsWith("/") ? `${API_URL}${imageUrl}` : imageUrl} alt={p.name} loading="lazy" />
              : <span className="admin-product-placeholder" style={{ width: 56, height: 56, flexShrink: 0, display: "grid", placeItems: "center", background: "#eeeee7", color: "#737970", fontSize: 10 }} aria-label="No product image">No image</span>}
            <strong>{p.name}</strong>
          </td>
          <td>{p.sku}</td><td>${Number(p.price).toFixed(2)}</td><td><span className={`status status-${String(p.status).toLowerCase()}`}>{p.status}</span></td><td className="row-actions"><Link href={`/admin/products/${p.id}`}>Edit</Link><button onClick={() => remove(p.id)}>Delete</button></td>
        </tr>;
      })}</tbody></table>
      {!loadError && data && rows.length === 0 && <p className="empty">No products yet. Add your first product to get started.</p>}
      {!data && !loadError && <p className="empty">Loading products…</p>}
    </div>
  </section>;
}
