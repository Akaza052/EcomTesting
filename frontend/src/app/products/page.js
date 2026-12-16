"use client";
import Link from "next/link";
import { useState } from "react";
import { useApi } from "../../lib/api";

const views = { all: "All (with drafts)", search: "Search", featured: "Featured", trending: "Trending", "new-arrivals": "New arrivals", "best-sellers": "Best sellers" };

export default function Products() {
  const [view, setView] = useState("all");
  const [page, setPage] = useState(1);
  const [f, setF] = useState({});
  const [query, setQuery] = useState({});
  const { data: categories } = useApi("/categories");
  const { data: brands } = useApi("/brands");
  const params = new URLSearchParams(Object.entries(view === "search" ? { ...query, page } : view === "all" ? { includeDrafts: true, ...(query.categoryId && { categoryId: query.categoryId }) } : { page }).filter(([, v]) => v !== ""));
  const { data, error } = useApi(`/products${view === "all" ? "" : `/${view}`}?${params}`);
  const rows = Array.isArray(data) ? data : data?.products;
  const pages = data?.pagination?.totalPages;
  const input = (k, placeholder, type = "text") => <input type={type} placeholder={placeholder} aria-label={placeholder} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />;
  const select = (k, text, options) => <select aria-label={text} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="">{text}</option>{options?.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;
  const named = (list) => list?.map((x) => [x.id, x.name]);
  return (
    <section>
      <h2>Products</h2>
      <Link href="/products/new">Add product</Link>
      <nav>{Object.entries(views).map(([k, t]) => <button key={k} aria-pressed={view === k} onClick={() => { setView(k); setPage(1); setQuery({}); setF({}); }}>{t}</button>)}</nav>
      {(view === "all" || view === "search") && (
        <form className="filters" onSubmit={(e) => { e.preventDefault(); setQuery(f); setPage(1); }}>
          {select("categoryId", "Any category", named(categories))}
          {view === "search" && <>
            {input("q", "Search text")}{select("brandId", "Any brand", named(brands))}
            {input("minPrice", "Min price", "number")}{input("maxPrice", "Max price", "number")}
            {select("inStock", "Any stock", [["true", "In stock"], ["false", "Out of stock"]])}
            {select("sortBy", "Sort by date", [["name", "Name"], ["price", "Price"]])}
            {select("order", "Descending", [["asc", "Ascending"]])}
            {input("limit", "Per page", "number")}
          </>}
          <button>Apply</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      <table><tbody>{rows?.map((p) => (
        <tr key={p.id}><td><Link href={`/products/${p.id}`}>{p.name}</Link></td><td>{p.sku}</td><td>{p.price}</td><td>{p.status}</td></tr>
      ))}</tbody></table>
      {rows?.length === 0 && <p>No products match this view.</p>}
      {pages > 1 && <p><button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button> {page} of {pages} <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></p>}
    </section>
  );
}
