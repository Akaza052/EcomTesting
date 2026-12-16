"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Crud from "../components/Crud";
import Form from "../components/Form";
import { act, api, API_URL, useApi } from "../lib/api";
import { useAdminSession } from "../lib/session";
import Link from "next/link";

export default function Product({ id }) {
  const isNew = id === "new";
  const router = useRouter();
  const { data: p, error, reload } = useApi(isNew ? null : `/products/${id}?includeDrafts=true`);
  const { data: categories } = useApi("/categories");
  const { data: brands } = useApi("/brands");
  const images = useApi(isNew ? null : `/products/${id}/images`);
  const [newImages, setNewImages] = useState([]);
  const authorized = useAdminSession();
  const [createdProductId, setCreatedProductId] = useState(null);
  const [imageSelectionError, setImageSelectionError] = useState("");
  const fields = [["name", "Name"], ["slug", "Slug"], ["sku", "SKU"], ["price", "Price", "number"], ["salePrice", "Sale price", "number?"], ["costPrice", "Cost price", "number?"], ["taxRate", "Tax rate", "number?"], ["weight", "Weight", "number?"],
    ["categoryId", "Category", "select", categories], ["brandId", "Brand", "select", brands], ["status", "Status", "select", ["DRAFT", "ACTIVE", "ARCHIVED"].map((s) => ({ id: s, name: s }))],
    ["shortDescription", "Short description", "area?"], ["description", "Description", "area?"], ["attributes", "Attributes, one “Name: value” per line", "pairs"], ["isFeatured", "Featured", "checkbox"], ["isTrending", "Trending", "checkbox"]];
  if (!authorized) return <section className="admin-login"><h1>Admin sign in required</h1><p>You need an administrator session to add or edit products.</p><Link className="primary" href="/admin">Go to admin sign in</Link></section>;
  if (error) return <section className="product-admin"><p role="alert" className="error">{error}</p><Link href="/admin">Back to products</Link></section>;
  if (!isNew && !p) return <section className="product-admin"><p>Loading product…</p></section>;
  const initial = p && { ...p, attributes: p.attributes?.map((a) => `${a.attribute.name}: ${a.value}`).join("\n") };
  const change = (fn) => act(async () => { await fn(); images.reload(); });
  async function save(body) {
    if (isNew) {
      if (imageSelectionError) throw new Error(imageSelectionError);

      let productId = createdProductId;
      if (productId) {
        await api(`/products/${productId}`, "PATCH", body);
      } else {
        const saved = await api("/products", "POST", body);
        productId = saved.id;
        setCreatedProductId(productId);
      }

      if (newImages.length) {
        const data = new FormData();
        newImages.forEach((file) => data.append("images", file));
        await api(`/products/${productId}/images/upload`, "POST", data);
      }

      router.push(`/products/${productId}`);
      return;
    }

    await api(`/products/${id}`, "PATCH", body);
    reload();
  }
  return (
    <section>
      <h2>{p?.name || "New product"}</h2>
      <Form fields={fields} initial={initial} submit={save} />
      {isNew && <>
        <h2>Product images</h2>
        <p>Select up to 10 images. They will upload when you save the product.</p>
        <input type="file" multiple accept="image/*" aria-label="Select product images" onChange={(e) => {
          const files = Array.from(e.target.files || []);
          if (files.length > 10) {
            setImageSelectionError("Select no more than 10 images.");
            e.target.value = "";
            return;
          }
          setImageSelectionError("");
          setNewImages(files);
        }} />
        {imageSelectionError && <p className="error">{imageSelectionError}</p>}
        {newImages.length > 0 && <>
          <p>{newImages.length} image{newImages.length === 1 ? "" : "s"} selected</p>
          <ul>{newImages.map((file, index) => <li key={`${file.name}-${index}`}>{file.name}</li>)}</ul>
          <button type="button" onClick={() => setNewImages([])}>Clear selected images</button>
        </>}
      </>}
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
