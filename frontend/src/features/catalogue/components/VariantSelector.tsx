
import type { ProductDetails } from "../../product-details/hooks/useProductDetails";

interface VariantSelectorProps {
  variants: ProductDetails["variants"];
  selectedVariantId: string | null;
  onVariantChange: (variantId: string) => void;
}

function VariantSelector({
  variants,
  selectedVariantId,
  onVariantChange,
}: VariantSelectorProps) {
  const activeVariants = variants.filter(
    (variant) => variant.isActive
  );

  if (activeVariants.length === 0) {
    return <p>No active variants available.</p>;
  }

  return (
    <section>
      <h2>Select Variant</h2>

      {activeVariants.map((variant) => (
        <div key={variant.id}>
          <label>
            <input
              type="radio"
              name="productVariant"
              value={variant.id}
              checked={selectedVariantId === variant.id}
              onChange={() => onVariantChange(variant.id)}
            />

            {variant.name || variant.sku}
            {" - "}
            {variant.price}
            {" - "}
            {variant.stock > 0
              ? `${variant.stock} available`
              : "Out of stock"}
          </label>
        </div>
      ))}
    </section>
  );
}

export default VariantSelector;

