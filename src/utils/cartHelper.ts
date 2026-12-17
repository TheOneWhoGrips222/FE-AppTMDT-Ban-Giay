import type { CartItem } from "../store/slice/CartSlice";
import type { Product, productVariant } from "../types/product";

export function findFirstAvailableVariant(variants: productVariant[]): productVariant | null {
    if (!Array.isArray(variants)) {
        return null;
    }

    for (let i = 0; i < variants.length; i++) {
        if (variants[i].stock > 0) {
            return variants[i];
        }
    }

    return null;
}

export function findMatchingVariant(
    variants: productVariant[],
    selectedSize: string,
    selectedColor: string
): productVariant | null {
    if (!Array.isArray(variants)) {
        return null;
    }

    for (let i = 0; i < variants.length; i++) {
        if (
            String(variants[i].size) === selectedSize &&
            variants[i].color === selectedColor &&
            variants[i].stock > 0
        ) {
            return variants[i];
        }
    }

    return null;
}

export function buildCartItem(product: Product, variant: productVariant): CartItem {
    let image = "";
    if (variant.image && variant.image !== "") {
        image = variant.image;
    } else if (Array.isArray(product.images) && product.images.length > 0) {
        image = product.images[0];
    }

    return {
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        price: product.price,
        image: image,
        size: variant.size,
        color: variant.color,
        stock: variant.stock,
        quantity: 1
    };
}

export function findProductById(products: Product[] | null, productId: number): Product | null {
    if (!Array.isArray(products)) {
        return null;
    }

    for (let i = 0; i < products.length; i++) {
        if (products[i].id === productId) {
            return products[i];
        }
    }

    return null;
}

export function findVariantById(variants: productVariant[], variantId: number): productVariant | null {
    if (!Array.isArray(variants)) {
        return null;
    }

    for (let i = 0; i < variants.length; i++) {
        if (variants[i].id === variantId) {
            return variants[i];
        }
    }

    return null;
}

export function syncCartItemWithProducts(item: CartItem, products: Product[] | null): CartItem {
    const product = findProductById(products, item.productId);
    if (product === null) {
        return item;
    }

    let image = item.image;
    if (Array.isArray(product.images) && product.images.length > 0) {
        image = product.images[0];
    }

    let size = item.size;
    let color = item.color;
    let stock = item.stock;
    const variant = findVariantById(product.variants, item.variantId);
    if (variant !== null) {
        size = variant.size;
        color = variant.color;
        stock = variant.stock;
        if (variant.image && variant.image !== "") {
            image = variant.image;
        }
    }

    return {
        ...item,
        name: product.name,
        price: product.price,
        image: image,
        size: size,
        color: color,
        stock: stock
    };
}
