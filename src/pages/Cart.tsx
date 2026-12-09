
import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Cart.css";
import { useDispatch, useSelector } from "react-redux";
import ActionModal from "../compoments/ActionModal";
import useAPI from "../hook/useAPI";
import { type CartItem, clearCart, removeFromCart, updateQuantity } from "../store/slice/CartSlice";
import type { RootState } from "../store/store";
import { syncCartItemWithProducts } from "../utils/cartHelper";

type PendingRemove =
    | { mode: "single"; productId: number; variantId: number; title: string; message: string }
    | { mode: "selected"; title: string; message: string };

export default function Cart() {
    const rawCartItems = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch();
    const [unchecked, setUnchecked] = useState<string[]>([]);
    const [pendingRemove, setPendingRemove] = useState<PendingRemove | null>(null);
    const { data, loading, error } = useAPI("/products.json");

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }

    const cartItems = rawCartItems.map(item => syncCartItemWithProducts(item, data));
    const keyOf = (productId: number, variantId: number) => `${productId}-${variantId}`;
    const selectedItems = cartItems.filter(item => !unchecked.includes(keyOf(item.productId, item.variantId)));
    const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length;
    const selectedCount = selectedItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = selectedItems.reduce((total, item) => total + item.price * item.quantity, 0);
    const removeItem = (productId: number, variantId: number) => {
        dispatch(removeFromCart({ productId, variantId }));
        setUnchecked(current => current.filter(key => key !== keyOf(productId, variantId)));
    };

    const openRemoveSingleModal = (item: CartItem) => {
        setPendingRemove({
            mode: "single",
            productId: item.productId,
            variantId: item.variantId,
            title: "Xóa sản phẩm",
            message: "Bạn chắc chắn muốn bỏ sản phẩm này?"
        });
    };

    const handleDecreaseQuantity = (item: CartItem) => {
        if (item.quantity <= 1) {
            openRemoveSingleModal(item);
        } else {
            dispatch(updateQuantity({
                productId: item.productId,
                variantId: item.variantId,
                quantity: item.quantity - 1
            }));
        }
    };

    const handleRequestRemoveSelected = () => {
        if (selectedItems.length === 0) {
            return;
        }
        setPendingRemove({
            mode: "selected",
            title: "Xóa sản phẩm",
            message: "Bạn có muốn bỏ " + String(selectedItems.length) + " sản phẩm khỏi giỏ hàng?"
        });
    };

    const handleConfirmRemove = () => {
        if (pendingRemove === null) {
            return;
        }
        if (pendingRemove.mode === "selected") {
            if (allSelected) {
                dispatch(clearCart());
                setUnchecked([]);
            } else {
                for (let i = 0; i < selectedItems.length; i++) {
                    removeItem(selectedItems[i].productId, selectedItems[i].variantId);
                }
            }
        } else {
            removeItem(pendingRemove.productId, pendingRemove.variantId);
        }
        setPendingRemove(null);
    };

    let removeSelectedLabel = "Xóa";
    if (allSelected) {
        removeSelectedLabel = "Xóa tất cả";
    } else if (selectedItems.length > 0) {
        removeSelectedLabel = "Xóa (" + String(selectedItems.length) + ")";
    }

    let modalTitle = "";
    let modalMessage = "";
    if (pendingRemove !== null) {
        modalTitle = pendingRemove.title;
        modalMessage = pendingRemove.message;
    }

    return (
        <section className="cart-page">
            <div className="container">
                <h1 className="cart-title">
                    Giỏ hàng của bạn
                </h1>

                {cartItems.length === 0 ? (
                    <div className="cart-empty">
                    <i className="fa fa-shopping-cart"></i>

                    <h2>Giỏ hàng đang trống</h2>

                    <p>
                        Bạn chưa có sản phẩm nào trong giỏ hàng.
                    </p>

                    <Link to="/" className="cart-continue">
                        Tiếp tục mua sắm
                    </Link>

                    </div>
                ) : (
                    <div className="cart-content">
                        <div className="cart-list">
                            <div className="cart-list-actions">
                                <label>
                                    <input type="checkbox" checked={allSelected}
                                        onChange={e => setUnchecked(e.target.checked ? [] : cartItems.map(item => keyOf(item.productId, item.variantId)))} />
                                    Chọn tất cả
                                </label>
                                <button
                                    type="button"
                                    className="cart-action"
                                    disabled={selectedItems.length === 0}
                                    onClick={handleRequestRemoveSelected}
                                >
                                    {removeSelectedLabel}
                                </button>
                            </div>
                            {cartItems.map((item) => (
                                <div className="cart-item" key={`${item.productId}-${item.variantId}`}>
                                    <input type="checkbox" className="cart-checkbox"
                                        checked={!unchecked.includes(keyOf(item.productId, item.variantId))}
                                        aria-label={`Chọn ${item.name}`}
                                        onChange={() => setUnchecked(current => current.includes(keyOf(item.productId, item.variantId))
                                            ? current.filter(key => key !== keyOf(item.productId, item.variantId))
                                            : [...current, keyOf(item.productId, item.variantId)])} />
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="cart-item-image"
                                    />
                                    <div className="cart-item-info">
                                        <h2>{item.name}</h2>
                                        <p>Size: {item.size} | Màu: {item.color}</p>
                                        <div className="cart-controls">
                                            <button type="button"
                                                aria-label={`Giảm số lượng ${item.name}`}
                                                onClick={() => handleDecreaseQuantity(item)}>−</button>
                                            <span>{item.quantity}</span>
                                            <button type="button" disabled={item.quantity >= item.stock}
                                                aria-label={`Tăng số lượng ${item.name}`}
                                                onClick={() => dispatch(updateQuantity({ productId: item.productId, variantId: item.variantId, quantity: item.quantity + 1 }))}>+</button>
                                            <button type="button" className="cart-action"
                                                onClick={() => openRemoveSingleModal(item)}>Xóa</button>
                                        </div>
                                    </div>
                                    <strong className="cart-item-price">
                                        {(item.price * item.quantity).toLocaleString("vi-VN")} đ
                                    </strong>
                                </div>
                            ))}
                        </div>
                        <div className="cart-summary">
                            <h2>Tóm tắt đơn hàng</h2>
                            <div className="cart-summary-row">
                                <span>Đã chọn</span>
                                <strong>{selectedCount} sản phẩm</strong>
                            </div>
                            <div className="cart-summary-row">
                                <span>Tạm tính</span>
                                <strong>
                                    {subtotal.toLocaleString("vi-VN")} đ
                                </strong>
                            </div>

                            {selectedItems.length > 0 ? (
                                <Link
                                    to="/checkout"
                                    state={{
                                        selectedKeys: selectedItems.map(item =>
                                            keyOf(item.productId, item.variantId)
                                        )
                                    }}
                                    className="cart-continue"
                                >
                                    Tiến hành thanh toán
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    className="cart-continue"
                                    disabled
                                >
                                    Tiến hành thanh toán
                                </button>
                            )}

                            <Link to="/">Tiếp tục mua sắm</Link>

                        </div>
                    </div>
                )}

            </div>

            <ActionModal
                isOpen={pendingRemove !== null}
                title={modalTitle}
                message={modalMessage}
                variant="danger"
                confirmLabel="Đồng ý"
                cancelLabel="Không"
                onConfirm={handleConfirmRemove}
                onCancel={() => setPendingRemove(null)}
            />
        </section>
    );
}
