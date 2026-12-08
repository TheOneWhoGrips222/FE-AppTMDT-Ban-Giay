import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
    name: "cart",
    initialState: [] as any[],
    reducers: {
        addToCart(state, action) {
            const { product, variant, quantity } = action.payload;
            const found = state.find((i) => i.variantId === variant.id);
            if (found) {
                found.quantity = Math.min(found.quantity + quantity, variant.stock);
            } else {
                state.push({
                    productId: product.id, name: product.name, price: product.price,
                    image: product.images[0], variantId: variant.id,
                    size: variant.size, color: variant.color,
                    stock: variant.stock, quantity,
                });
            }
        },
        removeFromCart(state, action) {
            return state.filter((i) => i.variantId !== action.payload);
        },
    },
});
export const { addToCart, removeFromCart } = cartSlice.actions;
export default cartSlice.reducer;