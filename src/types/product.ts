export type productVariant = {
    id: number;
    size: number;
    color: string;
    colorcode: string;
    stock: number;
    image?: string;
};

export type Product = {
    id: number;
    name: string;
    price: number;
    oldPrice?: number;
    images: string[];
    category_id: number;
    brand_id: number;
    variants: productVariant[];
    description: string;
    isFeatured: boolean;
};