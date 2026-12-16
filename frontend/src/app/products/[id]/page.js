"use client";
import { use } from "react";
import { useRouter } from "next/navigation";
import Crud from "../../../components/Crud";
import Form from "../../../components/Form";
import { act, api, API_URL, useApi } from "../../../lib/api";

export default function Product({ params }) {
  const { id } = use(params);
  const isNew = id === "new";
  const router = useRouter();
  const { data: p, error, reload } = useApi(isNew ? null : `/products/${id}?includeDrafts=true`);
  const { data: categories } = useApi("/categories");
  const { data: brands } = useApi("/brands");
  const images = useApi(isNew ? null : `/products/${id}/images`);
  const fields = [["name", "Name"], ["slug", "Slug"], ["sku", "SKU"], ["price", "Price", "number"], ["salePrice", "Sale price", "number?"], ["costPrice", "Cost price", "number?"], ["taxRate", "Tax rate", "number?"], ["weight", "Weight", "number?"],
    ["categoryId", "Category", "select", categories], ["brandId", "Brand", "select", brands], ["status", "Status", "select", ["DRAFT", "ACTIVE", "ARCHIVED"].map((s) => ({ id: s, name: s }))],
    ["shortDescription", "Short description", "area?"], ["description", "Description", "area?"], ["attributes", "Attributes, one “Name: value” per line", "pairs"], ["isFeatured", "Featured", "checkbox"], ["isTrending", "Trending", "checkbox"]];
  if (error) return <p className="error">{error}</p>;
  if (!isNew && !p) return <p>Loading…</p>;
  const initial = p && { ...p, attributes: p.attributes?.map((a) => `${a.attribute.name}: ${a.value}`).join("\n") };
  const change = (fn) => act(async () => { await fn(); images.reload(); });
  async function save(body) {
    const saved = await api(isNew ? "/products" : `/products/${id}`, isNew ? "POST" : "PATCH", body);
    if (isNew) router.push(`/products/${saved.id}`); else reload();
  }
  return (
    <section>
      <h2>{p?.name || "New product"}</h2>
      <Form fields={fields} initial={initial} submit={save} />
      {!isNew && <>
        <button onClick={() => confirm("Archive this product?") && act(async () => { await api(`/products/${id}`, "DELETE"); router.push("/products"); })}>Archive product</button>
        <Crud title="Variants" list={`/products/${id}/variants`} item="/variants" fields={[["sku", "SKU"], ["name", "Name", "text?"], ["price", "Price", "number"], ["stock", "Stock", "number"], ["isActive", "Active", "checkbox"]]} />
        <h2>Images</h2>
        {images.error && <p className="error">{images.error}</p>}
        <input type="file" multiple accept="image/*" aria-label="Upload images" onChange={(e) => { const data = new FormData(); [...e.target.files].forEach((file) => data.append("images", file)); e.target.value = ""; change(() => api(`/products/${id}/images/upload`, "POST", data)); }} />
        {images.data?.map((img) => (
          <div key={img.id} className="image">
            <img src={img.url.startsWith("/") ? API_URL + img.url : img.url} alt={img.altText || ""} />{img.isPrimary && <b>Primary image</b>}
            <Form fields={[["imageUrl", "URL"], ["altText", "Alt text", "text?"], ["variantId", "Variant", "select?", p.variants.map((v) => ({ id: v.id, name: v.name || v.sku }))], ["sortOrder", "Order", "number"], ["isPrimary", "Primary", "checkbox"]]}
              initial={{ ...img, imageUrl: img.url }} submit={async (b) => { await api(`/products/${id}/images/${img.id}`, "PATCH", b); images.reload(); }} />
            <button onClick={() => confirm("Delete this image?") && change(() => api(`/products/${id}/images/${img.id}`, "DELETE"))}>Delete image</button>
          </div>
        ))}
        <h3>Add image by URL</h3>
        <Form fields={[["imageUrl", "URL"], ["altText", "Alt text"]]} submit={async (b) => { await api(`/products/${id}/images`, "POST", b); images.reload(); }} />
      </>}
    </section>
  );
}
