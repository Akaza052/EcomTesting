import type { ProductDetails } from "../../product-details/hooks/useProductDetails";

interface ProductGalleryProps {
  images: ProductDetails["images"];
}

function ProductGallery({ images }: ProductGalleryProps) {
  const sortedImages = [...images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) {
      return a.isPrimary ? -1 : 1;
    }

    return a.sortOrder - b.sortOrder;
  });

  if (sortedImages.length === 0) {
    return <p>No product images available.</p>;
  }

  return (
    <section>
      <h2>Product Images</h2>

      {sortedImages.map((image) => (
        <figure key={image.id}>
          <img
            src={image.url}
            alt={image.altText || "Product image"}
          />

          {image.isPrimary && <figcaption>Primary Image</figcaption>}
        </figure>
      ))}
    </section>
  );
}

export default ProductGallery;

