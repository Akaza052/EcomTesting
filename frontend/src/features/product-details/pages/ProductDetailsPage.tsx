import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useProductDetails } from "../hooks/useProductDetails";

import ProductInfo from "./components/ProductInfo";
import ProductGallery from "./components/ProductGallery";
import VariantSelector, {
  type ProductVariant,
} from "./components/VariantSelector";
import AttributeList from "./components/AttributeList";
import RelatedProducts from "./components/RelatedProducts";

function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const { product, loading, error } = useProductDetails(id);

  const [selectedVariant, setSelectedVariant] =
    useState<ProductVariant | null>(null);

  if (loading) {
    return <p>Loading product details...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!product) {
    return <p>Product not found.</p>;
  }

  return (
    <main>
      <Link className="back-link" to="/products">
        ← Back to products
      </Link>

      {/* Product Images */}
      <ProductGallery images={product.images ?? []} />

      {/* Product Information */}
      <ProductInfo product={product} />

      <section className="product-actions" aria-label="Order options">
        <button type="button" disabled>
          Order now
        </button>
        <button type="button" className="button-secondary" disabled>
          Add to cart
        </button>
        <p>Ordering and cart actions are placeholders for now.</p>
      </section>

      {/* Product Variants */}
      <VariantSelector
        variants={product.variants ?? []}
        defaultPrice={product.price}
        onVariantChange={setSelectedVariant}
      />

      {/* Selected Variant */}
      {selectedVariant && (
        <section>
          <h2>Current Selection</h2>
          <p>SKU: {selectedVariant.sku}</p>
          <p>
            Price:{" "}
            {Number(selectedVariant.price ?? product.price).toFixed(2)}
          </p>
          <p>Stock: {selectedVariant.stock}</p>
        </section>
      )}

      {/* Product Attributes */}
      <AttributeList
        attributes={product.attributes ?? []}
      />

      {/* Related Products */}
      <RelatedProducts
        categoryId={product.category?.id}
        currentProductId={product.id}
      />
    </main>
  );
}

export default ProductDetailsPage;

