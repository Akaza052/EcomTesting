import { Link } from "react-router-dom";

interface ProductVariant {
  id: string;
  price?: number | string | null;
  stock: number;
  isActive: boolean;
}

interface ProductImage {
  id: string;
  url: string;
  altText?: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price: number | string;
  variants: ProductVariant[];
  images: ProductImage[];
}

interface ProductCardProps {
  product: Product;
}

function ProductCard({ product }: ProductCardProps) {
  const primaryImage =
    product.images.find((image) => image.isPrimary) ??
    [...product.images].sort(
      (a, b) => a.sortOrder - b.sortOrder
    )[0];

  const activeVariants = product.variants.filter(
    (variant) => variant.isActive
  );

  // A variant without its own price uses the product price
  const prices = activeVariants.map((variant) =>
    Number(variant.price ?? product.price)
  );

  const productPrice = Number(product.price);
  const lowestPrice =
    prices.length > 0
      ? Math.min(...prices)
      : Number.isFinite(productPrice)
        ? productPrice
        : null;

  const totalStock = activeVariants.reduce(
    (total, variant) => total + variant.stock,
    0
  );

  return (
    <Link to={`/products/${product.id}`}>
      <article className="product-card">
        <div className="product-card__image">
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={primaryImage.altText || product.name}
            />
          ) : (
            <div className="product-card__placeholder">
              No image available
            </div>
          )}
        </div>

        <div className="product-card__content">
          <h3>{product.name}</h3>

          {product.description && (
            <p className="product-card__description">{product.description}</p>
          )}

          {lowestPrice !== null ? (
            <p className="product-card__price">
              ₹{lowestPrice.toFixed(2)}
            </p>
          ) : (
            <p className="product-card__price">Price unavailable</p>
          )}

          <p
            className={`product-card__stock ${
              totalStock > 0
                ? "product-card__stock--available"
                : "product-card__stock--unavailable"
            }`}
          >
            {totalStock > 0 ? "In Stock" : "Out of Stock"}
          </p>
        </div>
      </article>
    </Link>
  );
}

export default ProductCard;

