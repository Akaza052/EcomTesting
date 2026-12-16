"use client";

import Link from "next/link";
import { useState } from "react";
import { API_URL, useApi } from "../lib/api";
import styles from "./product-gallery.module.css";

function getImageUrl(image) {
  const url = image?.url ?? image?.imageUrl;
  if (!url) return null;

  return url.startsWith("/")
    ? `${API_URL.replace(/\/$/, "")}${url}`
    : url;
}

export default function Detail({ id }) {
  const { data: product, error } = useApi(`/products/${id}`);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [notice, setNotice] = useState("");

  if (error) {
    return (
      <section className="empty">
        {error}
        <p><Link href="/products">Back to shop</Link></p>
      </section>
    );
  }

  if (!product) {
    return <section className="empty">Loading product…</section>;
  }

  const images = [...(product.images ?? [])]
    .filter((image) => image.url || image.imageUrl)
    .sort(
      (left, right) =>
        Number(right.isPrimary) - Number(left.isPrimary) ||
        (left.sortOrder ?? 0) - (right.sortOrder ?? 0),
    );
  const currentIndex =
    activeImageIndex < images.length ? activeImageIndex : 0;
  const activeImage = images[currentIndex];
  const activeImageUrl = getImageUrl(activeImage);

  function changeImage(offset) {
    setActiveImageIndex(
      (currentIndex + offset + images.length) % images.length,
    );
  }

  function addToList(listName) {
    const key = listName === "Wishlist" ? "wishlist" : "cart";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    localStorage.setItem(
      key,
      JSON.stringify([
        ...existing,
        {
          id: product.id,
          name: product.name,
          price: product.salePrice || product.price,
        },
      ]),
    );
    setNotice(`${product.name} added to ${listName.toLowerCase()}.`);
  }

  return (
    <section className="detail">
      <div className={styles.gallery}>
        <div className={`detail-art ${styles.hero}`}>
          {activeImageUrl ? (
            <img
              src={activeImageUrl}
              alt={activeImage?.altText || product.name}
              style={{ objectFit: "contain" }}
            />
          ) : (
            <span>✳</span>
          )}
          {images.length > 1 && (
            <>
              <button
                type="button"
                className={`${styles.navigation} ${styles.previous}`}
                aria-label="Previous product image"
                onClick={() => changeImage(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                className={`${styles.navigation} ${styles.next}`}
                aria-label="Next product image"
                onClick={() => changeImage(1)}
              >
                ›
              </button>
              <span className={styles.counter} aria-live="polite">
                {currentIndex + 1} / {images.length}
              </span>
            </>
          )}
        </div>
        {images.length > 1 && (
          <div className={styles.thumbnails} role="group" aria-label="Product images">
            {images.map((image, index) => {
              const imageUrl = getImageUrl(image);
              return (
                <button
                  type="button"
                  key={image.id ?? imageUrl}
                  className={`${styles.thumbnail} ${
                    index === currentIndex ? styles.selected : ""
                  }`}
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={index === currentIndex}
                  onClick={() => setActiveImageIndex(index)}
                >
                  <img src={imageUrl} alt="" loading="lazy" />
                </button>
              );
            })}
          </div>
        )}
      </div>
      <div className="detail-copy">
        <Link className="text-link" href="/products">
          ← Back to shop
        </Link>
        <span className="eyebrow">
          {product.brand?.name ||
            product.category?.name ||
            "THE GOOD STORE"}
        </span>
        <h1>{product.name}</h1>
        <div className="detail-price">
          ${Number(product.salePrice || product.price).toFixed(2)}
        </div>
        <p>
          {product.shortDescription ||
            product.description ||
            "Thoughtfully selected for everyday use. Simple, useful, and made to last."}
        </p>
        <div className="buy-row">
          <button className="primary" onClick={() => addToList("Cart")}>
            Add to cart
          </button>
          <button className="secondary" onClick={() => addToList("Wishlist")}>
            ♡ Wishlist
          </button>
        </div>
        <button
          className="buy-now"
          onClick={() => {
            addToList("Cart");
            setNotice("Your demo order is ready in your cart.");
          }}
        >
          Buy now
        </button>
        {notice && <p role="status" className="success">{notice}</p>}
        <div className="detail-meta">
          <span>SKU</span>
          <b>{product.sku}</b>
          <span>Availability</span>
          <b>
            {product.stock > 0 ? "In stock" : "Available to order"}
          </b>
        </div>
      </div>
    </section>
  );
}
