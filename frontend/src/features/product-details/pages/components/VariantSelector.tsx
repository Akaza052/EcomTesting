import { useState } from "react";

export interface ProductVariant {
  id: string;
  sku: string;
  name?: string | null;
  price?: number | string | null;
  stock: number;
  isActive: boolean;
}

interface VariantSelectorProps {
  variants: ProductVariant[];
  onVariantChange: (variant: ProductVariant) => void;
  // Used when a variant has no price of its own
  defaultPrice?: number | string;
}

function VariantSelector({
  variants,
  onVariantChange,
  defaultPrice,
}: VariantSelectorProps) {
  const [selectedVariantId, setSelectedVariantId] =
    useState<string | null>(null);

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
              onChange={() => {
                setSelectedVariantId(variant.id);
                onVariantChange(variant);
              }}
            />

            {variant.name || variant.sku}
            {" - "}
            {variant.price ?? defaultPrice}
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

