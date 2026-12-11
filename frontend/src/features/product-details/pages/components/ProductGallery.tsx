import { useEffect, useMemo, useState } from "react";

interface ProductImage {
  id: string;
  url: string;
  altText?: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

interface ProductGalleryProps {
  images: ProductImage[];
}

function ProductGallery({ images }: ProductGalleryProps) {
  const sortedImages = useMemo(() => {
    return [...images].sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) {
        return a.isPrimary ? -1 : 1;
      }

      return a.sortOrder - b.sortOrder;
    });
  }, [images]);

  const [selectedImageId, setSelectedImageId] = useState<string | null>(
    null
  );

  useEffect(() => {
    const primaryImage = sortedImages[0];

    setSelectedImageId(primaryImage?.id ?? null);
  }, [sortedImages]);

  const selectedImage = sortedImages.find(
    (image) => image.id === selectedImageId
  );

  if (sortedImages.length === 0) {
    return <p>No product images available.</p>;
  }

  return (
    <section>
      <h2>Product Images</h2>

      {selectedImage && (
        <figure>
          <img
            src={selectedImage.url}
            alt={selectedImage.altText || "Product image"}
          />
          {selectedImage.isPrimary && (
            <figcaption>Primary Image</figcaption>
          )}
        </figure>
      )}

      <div>
        <h3>Choose an Image</h3>

        {sortedImages.map((image) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setSelectedImageId(image.id)}
            aria-pressed={selectedImageId === image.id}
          >
            <img
              src={image.url}
              alt={image.altText || "Product thumbnail"}
              width={80}
              height={80}
            />
            {image.isPrimary ? "Primary" : "View Image"}
          </button>
        ))}
      </div>
    </section>
  );
}

export default ProductGallery;

