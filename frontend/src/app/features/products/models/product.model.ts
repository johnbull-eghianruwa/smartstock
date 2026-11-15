export interface Product {
    _id: string;
    name: string;
    sku: string;
    barcode?: string;
    category: string;
    description?: string;
    brand?: string;
    unit: ProductUnit;
    costPrice: number;
    sellingPrice: number;
    quantity: number;
    minimumStock: number;
    image?: string;
    status: ProductStatus;
    business: string;
    createdAt: string;
    updatedAt: string;
}

export type ProductUnit =
    | 'piece'
    | 'box'
    | 'pack'
    | 'pair'
    | 'kg'
    | 'g'
    | 'litre'
    | 'ml'
    | 'metre'
    | 'other';

export type ProductStatus = 'active' | 'inactive';

export interface ProductsResponse {
    success: boolean;
    count: number;
    data: Product[];
}

export interface ProductResponse {
    success: boolean;
    message: string;
    data: Product;
}
