
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isActive: boolean;
}

interface CategoryListProps {
  categories: Category[];
  selectedCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
}

function CategoryList({
  categories,
  selectedCategoryId,
  onCategoryChange,
}: CategoryListProps) {
  return (
    <section>
      <h3>Categories</h3>

      <button
        type="button"
        onClick={() => onCategoryChange("")}
      >
        All Categories
      </button>

      {categories
        .filter((category) => category.isActive)
        .map((category) => (
          <button
            type="button"
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            disabled={selectedCategoryId === category.id}
          >
            {category.name}
          </button>
        ))}
    </section>
  );
}

export default CategoryList;

