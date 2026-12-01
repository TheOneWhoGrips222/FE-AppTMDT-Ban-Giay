
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type CartItem = {
    productId: number;
    variantId: number;
    name: string;
    price: number;
    image: string;
    size: number;
    color: string;
    stock: number;
    quantity: number;
};

type CartState = CartItem[];

export const getCurrentUserId = (): string | null => {
    return localStorage.getItem("id") ?? sessionStorage.getItem("id");
};

export const getCartStorageKey = (userId: string | null): string => {
    return `cart_${userId ?? "guest"}`;
};

const readCartItems = (storageUserId: string | null): CartItem[] => {
    try {
        const savedCart = localStorage.getItem(getCartStorageKey(storageUserId));

        if (!savedCart) return [];

        const parsedCart = JSON.parse(savedCart) as {
            userId: string | null;
            items: CartItem[];
        };

        if (parsedCart.userId !== storageUserId || !Array.isArray(parsedCart.items)) {
            return [];
        }

        return parsedCart.items;
    } catch {
        return [];
    }
};

const mergeCartItem = (items: CartItem[], newItem: CartItem) => {
    if (newItem.stock <= 0) {
        return;
    }

    const existingItem = items.find(
        item =>
            item.productId === newItem.productId &&
            item.variantId === newItem.variantId
    );

    if (existingItem) {
        existingItem.quantity = Math.min(
            existingItem.quantity + newItem.quantity,
            existingItem.stock
        );
    } else {
        items.push({
            ...newItem,
            quantity: Math.max(1, Math.min(newItem.quantity, newItem.stock))
        });
    }
};

const loadCartFromStorage = (): CartState => {
    const userId = getCurrentUserId();
    const userItems = readCartItems(userId);

    if (!userId) {
        return userItems;
    }

    const guestItems = readCartItems(null);
    if (guestItems.length === 0) {
        return userItems;
    }

    const mergedItems = userItems.map(item => ({ ...item }));
    guestItems.forEach(item => mergeCartItem(mergedItems, item));

    try {
        localStorage.setItem(
            getCartStorageKey(userId),
            JSON.stringify({ userId, items: mergedItems })
        );
        localStorage.removeItem(getCartStorageKey(null));
    } catch {
        // Bỏ qua lỗi ghi storage để không chặn khởi tạo giỏ hàng
    }

    return mergedItems;
};

const initialState: CartState = loadCartFromStorage();

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        addToCart: (state, action: PayloadAction<CartItem>) => {
            mergeCartItem(state, action.payload);
        },

        removeFromCart: (
            state,
            action: PayloadAction<{ productId: number; variantId: number }>
        ) => {
            return state.filter(
                item =>
                    item.productId !== action.payload.productId ||
                    item.variantId !== action.payload.variantId
            );
        },

        updateQuantity: (
            state,
            action: PayloadAction<{
                productId: number;
                variantId: number;
                quantity: number;
            }>
        ) => {
            const item = state.find(
                item =>
                    item.productId === action.payload.productId &&
                    item.variantId === action.payload.variantId
            );

            if (item) {
                item.quantity = Math.max(
                    1,
                    Math.min(action.payload.quantity, item.stock)
                );
            }
        },

        clearCart: () => []
    }
});

export const {
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
