
import type { ProductDetails } from "../../product-details/hooks/useProductDetails";

interface ProductInfoProps {
  product: ProductDetails;
}

function ProductInfo({ product }: ProductInfoProps) {
const activeVariants = (product.variants ?? []).filter(
  (variant) => variant.isActive
);

  const prices = activeVariants.map((variant) =>
    Number(variant.price)
  );

  const minimumPrice =
    prices.length > 0 ? Math.min(...prices) : null;

  const totalStock = activeVariants.reduce(
    (total, variant) => total + variant.stock,
    0
  );

  return (
    <section>
      <h1>{product.name}</h1>

      <p>{product.description || "No description available."}</p>

      {minimumPrice !== null ? (
        <p>Starting Price: {minimumPrice}</p>
      ) : (
        <p>Price unavailable</p>
      )}

      <p>
        Availability: {totalStock > 0 ? "In Stock" : "Out of Stock"}
      </p>

      <p>Active Variants: {activeVariants.length}</p>
    </section>
  );
}

export default ProductInfo;

