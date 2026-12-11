
interface ProductInfoProps {
  product: {
    id: string;
    name: string;
    description?: string | null;
    shortDescription?: string | null;
    price: number | string;
    salePrice?: number | string | null;

    category?: {
      id: string;
      name: string;
    } | null;

    brand?: {
      id: string;
      name: string;
    } | null;

    variants: {
      id: string;
      stock: number;
      isActive: boolean;
    }[];
  };
}

function ProductInfo({ product }: ProductInfoProps) {
  const activeVariants = product.variants.filter(
    (variant) => variant.isActive
  );

  const totalStock = activeVariants.reduce(
    (total, variant) => total + variant.stock,
    0
  );

  const isAvailable = totalStock > 0;

  return (
    <section>
      <h1>{product.name}</h1>

      <p>
        {product.shortDescription ||
          product.description ||
          "No description available."}
      </p>

      <p className="product-detail__price">
        {product.salePrice != null ? (
          <>
            <strong>₹{Number(product.salePrice).toFixed(2)}</strong>
            <del>₹{Number(product.price).toFixed(2)}</del>
          </>
        ) : (
          <strong>₹{Number(product.price).toFixed(2)}</strong>
        )}
      </p>

      {product.description && product.shortDescription && (
        <p>{product.description}</p>
      )}

      <p>
        Category: {product.category?.name ?? "Not available"}
      </p>

      <p>
        Brand: {product.brand?.name ?? "Not available"}
      </p>

      <p>Product ID: {product.id}</p>

      <p>
        Availability: {isAvailable ? "In Stock" : "Out of Stock"}
      </p>

      <p>Available Variants: {activeVariants.length}</p>

      <p>Total Available Stock: {totalStock}</p>
    </section>
  );
}

export default ProductInfo;

