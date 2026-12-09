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
    if (Array.isArray(product.images) && product.images.length > 0) {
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
