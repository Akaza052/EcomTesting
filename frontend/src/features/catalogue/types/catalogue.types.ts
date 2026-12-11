export interface Category {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    isActive: boolean;
}

export interface Brand {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    logoUrl?: string | null;
    isActive: boolean;
}

export interface ProductVariant {
    id: string;
    productId: string;
    sku: string;
    price?: number | string | null;
    stock: number;
    name?: string | null;
    isActive: boolean;
}

export interface ProductImage {
    id: string;
    productId: string;
    variantId?: string | null;
    url: string;
    altText?: string | null;
    isPrimary: boolean;
    sortOrder: number;
}

export interface ProductAttribute {
    id: string;
    productId: string;
    attributeId: string;
    value: string;
    attribute: {
        id: string;
        name: string;
        type: string;
    };
}

export interface Product {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    categoryId: string;
    price: number | string;
    brandId: string;
    category: Category;
    brand: Brand;
    variants: ProductVariant[];
    images: ProductImage[];
    attributes?: ProductAttribute[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ProductListResponse {
    products: Product[];
    pagination: Pagination;
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

