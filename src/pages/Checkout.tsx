
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ActionModal from "../compoments/ActionModal";
import VnpayModal from "../compoments/VnpayModal";
import useAPI from "../hook/useAPI";
import { type CartItem, getCurrentUserId, removeFromCart } from "../store/slice/CartSlice";
import type { RootState } from "../store/store";
import { syncCartItemWithProducts } from "../utils/cartHelper";
import "../styles/Checkout.css";

type PaymentMethod = "COD" | "VNPAY";

type CheckoutOrder = {
    id: string;
    userId: string;
    fullName: string;
    phone: string;
    address: string;
    note: string;
    paymentMethod: PaymentMethod;
    paymentStatus: string;
    status: string;
    items: CartItem[];
    total: number;
    createdAt: string;
    vnpayBank?: string;
    vnpayTransactionNo?: string;
};

type StoredUser = {
    id: number | string;
    fullName?: string;
    name?: string;
    phone?: string;
    address?: string;
};

const getSavedUserProfile = (userId: string | null) => {
    if (!userId) {
        return { fullName: "", phone: "", address: "" };
    }

    try {
        const users: StoredUser[] = JSON.parse(localStorage.getItem("users") || "[]");
        const matched = Array.isArray(users)
            ? users.find(user => String(user.id) === userId)
            : undefined;

        return {
            fullName: matched?.fullName ?? matched?.name ?? "",
            phone: matched?.phone ?? "",
            address: matched?.address ?? ""
        };
    } catch {
        return { fullName: "", phone: "", address: "" };
    }
};

export default function Checkout() {
    const cartItems = useSelector((state: RootState) => state.cart);
    const currentUserId = getCurrentUserId();
    const userProfile = getSavedUserProfile(currentUserId);

    const location = useLocation();
    const checkoutState = location.state as {
        selectedKeys?: string[];
        buyNowItem?: CartItem;
    } | null;

    let buyNowItem: CartItem | null = null;
    if (checkoutState !== null && checkoutState.buyNowItem) {
        buyNowItem = checkoutState.buyNowItem;
    }

    let selectedKeys: string[] = [];
    if (checkoutState !== null && Array.isArray(checkoutState.selectedKeys)) {
        selectedKeys = checkoutState.selectedKeys;
    }

    let rawSelectedItems: CartItem[] = [];
    if (buyNowItem !== null) {
        rawSelectedItems = [buyNowItem];
    } else {
        rawSelectedItems = cartItems.filter(item =>
            selectedKeys.includes(`${item.productId}-${item.variantId}`)
        );
    }

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [formError, setFormError] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
    const [pendingVnpayOrder, setPendingVnpayOrder] = useState<CheckoutOrder | null>(null);
    const [createdOrder, setCreatedOrder] = useState<CheckoutOrder | null>(null);
    const { data, loading, error } = useAPI("/products.json");

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }

    const selectedItems = rawSelectedItems.map(item => syncCartItemWithProducts(item, data));

    const subtotal = selectedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const readOrdersForUser = (userId: string) => {
        const storageKey = `orders_${userId}`;

        try {
            const parsed = JSON.parse(localStorage.getItem(storageKey) || "[]");
            if (!Array.isArray(parsed)) {
                setFormError("Dữ liệu đơn hàng không hợp lệ.");
                return null;
            }
            return { storageKey, orders: parsed };
        } catch {
            setFormError("Không đọc được dữ liệu đơn hàng.");
            return null;
        }
    };

    const saveCompletedOrder = (order: CheckoutOrder) => {
        const stored = readOrdersForUser(order.userId);
        if (!stored) return;

        try {
            localStorage.setItem(
                stored.storageKey,
                JSON.stringify([...stored.orders, order])
            );
        } catch {
            setFormError("Không thể lưu đơn hàng. Vui lòng thử lại.");
            return;
        }

        if (buyNowItem === null) {
            order.items.forEach(item => {
                dispatch(removeFromCart({
                    productId: item.productId,
                    variantId: item.variantId
                }));
            });
        }

        setCreatedOrder(order);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError("");

        const localId = localStorage.getItem("id");
        const sessionId = sessionStorage.getItem("id");

        if (localId && sessionId && localId !== sessionId) {
            setFormError("Phiên đăng nhập không hợp lệ. Vui lòng đăng xuất và đăng nhập lại.");
            return;
        }

        const userId = getCurrentUserId();

        if (!userId) {
            setFormError("Vui lòng đăng nhập trước khi đặt hàng.");
            return;
        }

        if (selectedItems.length === 0) {
            setFormError("Vui lòng chọn sản phẩm để thanh toán.");
            return;
        }

        const formData = new FormData(event.currentTarget);
        const fullName = String(formData.get("fullName") ?? "").trim();
        const phone = String(formData.get("phone") ?? "").trim();
        const address = String(formData.get("address") ?? "").trim();
        const note = String(formData.get("note") ?? "").trim();

        if (!fullName || !address || !/^0\d{9}$/.test(phone)) {
            setFormError("Vui lòng nhập đầy đủ thông tin và số điện thoại hợp lệ (10 số, bắt đầu bằng 0).");
            return;
        }

        if (!readOrdersForUser(userId)) {
            return;
        }

        const order: CheckoutOrder = {
            id: `${paymentMethod}-${Date.now()}`,
            userId,
            fullName,
            phone,
            address,
            note,
            paymentMethod,
            paymentStatus: paymentMethod === "VNPAY" ? "Đã thanh toán" : "Chưa thanh toán",
            status: "Chờ xác nhận",
            items: selectedItems.map(item => ({ ...item })),
            total: subtotal,
            createdAt: new Date().toISOString()
        };

        if (paymentMethod === "VNPAY") {
            setPendingVnpayOrder(order);
            return;
        }

        saveCompletedOrder(order);
    };

    return (
        <section className="checkout-page">
            <div className="checkout-container">
                <h1>Thanh toán đơn hàng</h1>

                {createdOrder ? (
                    <div className="checkout-empty">
                        <h2>Đặt hàng thành công!</h2>
                        <p>Mã đơn hàng của bạn là {createdOrder.id}.</p>
                        <Link to="/profile?tab=orders">Xem đơn hàng</Link>
                    </div>
                ) : !currentUserId ? (
                    <div className="checkout-empty">
                        <h2>Vui lòng đăng nhập để đặt hàng</h2>
                        <p>Bạn cần đăng nhập tài khoản trước khi tiến hành thanh toán.</p>
                        <Link to="/login">Đăng nhập</Link>
                    </div>
                ) : selectedItems.length === 0 ? (
                    <div className="checkout-empty">
                        <h2>
                            {cartItems.length === 0
                                ? "Giỏ hàng đang trống"
                                : "Chưa chọn sản phẩm thanh toán"}
                        </h2>
                        <p>
                            {cartItems.length === 0
                                ? "Vui lòng thêm sản phẩm trước khi thanh toán."
                                : "Vui lòng chọn sản phẩm trong giỏ hàng để thanh toán."}
                        </p>
                        <Link to="/cart">Quay lại giỏ hàng</Link>
                    </div>
                ) : (
                    <div className="checkout-layout">
                        <form
                            className="checkout-form"
                            onSubmit={handleSubmit}
                        >
                            <h2>Thông tin giao hàng</h2>

                            <label htmlFor="checkout-name">Họ và tên</label>
                            <input
                                id="checkout-name"
                                name="fullName"
                                type="text"
                                defaultValue={userProfile.fullName}
                                placeholder="Nhập họ và tên"
                                required
                            />

                            <label htmlFor="checkout-phone">Số điện thoại</label>
                            <input
                                id="checkout-phone"
                                name="phone"
                                type="tel"
                                defaultValue={userProfile.phone}
                                placeholder="Nhập số điện thoại"
                                required
                            />

                            <label htmlFor="checkout-address">Địa chỉ nhận hàng</label>
                            <input
                                id="checkout-address"
                                name="address"
                                type="text"
                                defaultValue={userProfile.address}
                                placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố"
                                required
                            />

                            <label htmlFor="checkout-note">Ghi chú đơn hàng</label>
                            <textarea
                                id="checkout-note"
                                name="note"
                                rows={4}
                                placeholder="Ghi chú cho đơn hàng (không bắt buộc)"
                            />

                            <h2>Phương thức thanh toán</h2>

                            <div className="checkout-payment-list">
                                <div className={paymentMethod === "COD" ? "checkout-payment active" : "checkout-payment"}>
                                    <label>
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="COD"
                                            checked={paymentMethod === "COD"}
                                            onChange={() => setPaymentMethod("COD")}
                                        />
                                        Thanh toán khi nhận hàng (COD)
                                    </label>
                                    <p>Thanh toán bằng tiền mặt khi nhận hàng.</p>
                                </div>

                                <div className={paymentMethod === "VNPAY" ? "checkout-payment active" : "checkout-payment"}>
                                    <label>
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="VNPAY"
                                            checked={paymentMethod === "VNPAY"}
                                            onChange={() => setPaymentMethod("VNPAY")}
                                        />
                                        Thanh toán trực tuyến qua VNPAY
                                    </label>
                                    <p>Quét mã VNPAY-QR hoặc thanh toán qua thẻ ATM / tài khoản ngân hàng.</p>
                                </div>
                            </div>

                            {formError && (
                                <p className="checkout-error" role="alert">{formError}</p>
                            )}

                            <button
                                type="submit"
                                className="checkout-submit"
                            >
                                {paymentMethod === "VNPAY" ? "Thanh toán qua VNPAY" : "Đặt hàng"}
                            </button>
                        </form>

                        <aside className="checkout-summary">
                            <h2>Đơn hàng của bạn</h2>

                            {selectedItems.map((item) => (
                                <div
                                    className="checkout-product"
                                    key={`${item.productId}-${item.variantId}`}
                                >
                                    <img src={item.image} alt={item.name} />
                                    <div>
                                        <h3>{item.name}</h3>
                                        <p>Size: {item.size} | Màu: {item.color}</p>
                                        <p>Số lượng: {item.quantity}</p>
                                        <strong>
                                            {(item.price * item.quantity).toLocaleString("vi-VN")} đ
                                        </strong>
                                    </div>
                                </div>
                            ))}

                            <div className="checkout-total">
                                <span>Tạm tính</span>
                                <strong>{subtotal.toLocaleString("vi-VN")} đ</strong>
                            </div>

                            <Link to="/cart" className="checkout-back">
                                Quay lại giỏ hàng
                            </Link>
                        </aside>
                    </div>
                )}
            </div>

            <VnpayModal
                isOpen={Boolean(pendingVnpayOrder)}
                orderCode={pendingVnpayOrder?.id ?? ""}
                amount={pendingVnpayOrder?.total ?? 0}
                onSuccess={(bankCode, transactionNo) => {
                    if (!pendingVnpayOrder) return;
                    const paidOrder: CheckoutOrder = {
                        ...pendingVnpayOrder,
                        vnpayBank: bankCode,
                        vnpayTransactionNo: transactionNo
                    };
                    setPendingVnpayOrder(null);
                    saveCompletedOrder(paidOrder);
                }}
                onCancel={() => {
                    setPendingVnpayOrder(null);
                    setFormError("Giao dịch VNPAY đã bị hủy. Bạn có thể thử lại hoặc chọn phương thức khác.");
                }}
            />

            <ActionModal
                isOpen={Boolean(createdOrder)}
                title={createdOrder?.paymentMethod === "VNPAY" ? "Thanh toán VNPAY thành công!" : "Đặt hàng thành công!"}
                message={
                    createdOrder?.paymentMethod === "VNPAY"
                        ? `Đơn hàng ${createdOrder.id} đã thanh toán thành công qua ${createdOrder.vnpayBank ?? "VNPAY"}.`
                        : `Đơn hàng ${createdOrder?.id ?? ""} đã được ghi nhận với phương thức thanh toán COD.`
                }
                variant="primary"
                confirmLabel="Xem đơn hàng"
                onConfirm={() => navigate("/profile?tab=orders")}
            />
        </section>
    );
}
