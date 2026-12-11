import CategoryList, { type Category } from "./CategoryList";
import BrandList, { type Brand } from "./BrandList";

interface ProductFiltersProps {
  categories: Category[];
  brands: Brand[];
  selectedCategoryId: string;
  selectedBrandId: string;
  onCategoryChange: (categoryId: string) => void;
  onBrandChange: (brandId: string) => void;
  onClearFilters: () => void;
}

function ProductFilters({
  categories,
  brands,
  selectedCategoryId,
  selectedBrandId,
  onCategoryChange,
  onBrandChange,
  onClearFilters,
}: ProductFiltersProps) {
  return (
    <section>
      <CategoryList
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onCategoryChange={onCategoryChange}
      />

      <BrandList
        brands={brands}
        selectedBrandId={selectedBrandId}
        onBrandChange={onBrandChange}
      />

      <button type="button" onClick={onClearFilters}>
        Clear Filters
      </button>
    </section>
  );
}

export default ProductFilters;

