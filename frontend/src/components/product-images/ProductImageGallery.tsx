
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Star, Trash2, X, Upload } from "lucide-react";
import "./ProductImageGallery.css";

interface Props {
  product: {
    id: number;
    name: string;
  };
  onClose: () => void;
}

interface GalleryImage {
  id: string;
  file: File;
  preview: string;
  isPrimary: boolean;
}

function ProductImageGallery({ product, onClose }: Props) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [error, setError] = useState("");
  const imagesRef = useRef<GalleryImage[]>([]);

  const updateImages = (next: GalleryImage[]) => {
    imagesRef.current = next;
    setImages(next);
  };

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) =>
        URL.revokeObjectURL(image.preview)
      );
    };
  }, []);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setError("");

    const validFiles = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        setError("Only image files are allowed.");
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Each image must be smaller than 5 MB.");
        return false;
      }

      return true;
    });

    const newImages: GalleryImage[] = validFiles.map((file, index) => ({
      id: `${Date.now()}-${index}`,
      file,
      preview: URL.createObjectURL(file),
      isPrimary: false,
    }));

    const combined = [...imagesRef.current, ...newImages];

    if (imagesRef.current.length === 0 && combined.length > 0) {
      combined[0].isPrimary = true;
    }

    updateImages(combined);
    event.target.value = "";
  };

  const setPrimaryImage = (id: string) => {
    updateImages(
      imagesRef.current.map((image) => ({
        ...image,
        isPrimary: image.id === id,
      }))
    );
  };

  const deleteImage = (id: string) => {
    const imageToDelete = imagesRef.current.find(
      (image) => image.id === id
    );

    if (imageToDelete) {
      URL.revokeObjectURL(imageToDelete.preview);
    }

    const remaining = imagesRef.current.filter(
      (image) => image.id !== id
    );

    if (remaining.length > 0 && !remaining.some((image) => image.isPrimary)) {
      remaining[0].isPrimary = true;
    }

    updateImages(remaining);
  };

  return (
    <div className="gallery-overlay">
      <div className="gallery-modal" role="dialog" aria-modal="true">
        <div className="gallery-header">
          <div>
            <h2>Product Image Gallery</h2>
            <p>{product.name} · Product ID: {product.id}</p>
          </div>

          <button
            type="button"
            className="gallery-close"
            onClick={onClose}
            aria-label="Close gallery"
          >
            <X size={21} />
          </button>
        </div>

        <div className="gallery-upload-area">
          <ImagePlus size={36} />
          <h3>Upload Product Images</h3>
          <p>Select multiple product images. Maximum 5 MB per image.</p>

          <label className="gallery-upload-btn">
            <Upload size={17} />
            Choose Images
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              hidden
            />
          </label>
        </div>

        {error && <p className="gallery-error">{error}</p>}

        <div className="gallery-content">
          <div className="gallery-section-heading">
            <h3>Uploaded Images</h3>
            <span>{images.length} Images</span>
          </div>

          {images.length === 0 ? (
            <div className="gallery-empty">
              <ImagePlus size={38} />
              <p>No images added yet.</p>
            </div>
          ) : (
            <div className="gallery-grid">
              {images.map((image) => (
                <div className="gallery-image-card" key={image.id}>
                  <img src={image.preview} alt={image.file.name} />

                  {image.isPrimary && (
                    <span className="gallery-primary-badge">
                      <Star size={13} />
                      Primary
                    </span>
                  )}

                  <p title={image.file.name}>{image.file.name}</p>

                  <div className="gallery-image-actions">
                    <button
                      type="button"
                      title="Set as primary image"
                      onClick={() => setPrimaryImage(image.id)}
                      disabled={image.isPrimary}
                    >
                      <Star size={15} />
                    </button>

                    <button
                      type="button"
                      title="Delete image"
                      onClick={() => deleteImage(image.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="gallery-footer">
          <p>Previews are temporary until image storage is connected.</p>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductImageGallery;
