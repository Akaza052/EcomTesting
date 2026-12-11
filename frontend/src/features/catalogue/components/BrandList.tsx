export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logoUrl?: string | null;
  isActive: boolean;
}

interface BrandListProps {
  brands: Brand[];
  selectedBrandId: string;
  onBrandChange: (brandId: string) => void;
}

function BrandList({
  brands,
  selectedBrandId,
  onBrandChange,
}: BrandListProps) {
  return (
    <section>
      <h3>Brands</h3>

      <button
        type="button"
        onClick={() => onBrandChange("")}
      >
        All Brands
      </button>

      {brands
        .filter((brand) => brand.isActive)
        .map((brand) => (
          <button
            type="button"
            key={brand.id}
            onClick={() => onBrandChange(brand.id)}
            disabled={selectedBrandId === brand.id}
          >
            {brand.name}
          </button>
        ))}
    </section>
  );
}

export default BrandList;

