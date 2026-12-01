
import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ActionModal from "../compoments/ActionModal";
import { getCurrentUserId, removeFromCart } from "../store/slice/CartSlice";
import type { RootState } from "../store/store";
import "../styles/Checkout.css";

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
    const selectedKeys = (
        location.state as { selectedKeys?: string[] } | null
    )?.selectedKeys ?? [];

    const selectedItems = cartItems.filter(item =>
        selectedKeys.includes(`${item.productId}-${item.variantId}`)
    );

    const subtotal = selectedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [formError, setFormError] = useState("");
    const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);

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

        const storageKey = `orders_${userId}`;
        let orders;

        try {
            orders = JSON.parse(localStorage.getItem(storageKey) || "[]");
        } catch {
            setFormError("Không đọc được dữ liệu đơn hàng.");
            return;
        }

        if (!Array.isArray(orders)) {
            setFormError("Dữ liệu đơn hàng không hợp lệ.");
            return;
        }

        const order = {
            id: `COD-${Date.now()}`,
            userId,
            fullName,
            phone,
            address,
            note,
            paymentMethod: "COD",
            status: "Chờ xác nhận",
            items: selectedItems.map(item => ({ ...item })),
            total: subtotal,
            createdAt: new Date().toISOString()
        };

        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify([...orders, order])
            );
        } catch {
            setFormError("Không thể lưu đơn hàng. Vui lòng thử lại.");
            return;
        }

        selectedItems.forEach(item => {
            dispatch(removeFromCart({
                productId: item.productId,
                variantId: item.variantId
            }));
        });

        setCreatedOrderId(order.id);
    };

    return (
        <section className="checkout-page">
            <div className="checkout-container">
                <h1>Thanh toán đơn hàng</h1>

                {createdOrderId ? (
                    <div className="checkout-empty">
                        <h2>Đặt hàng thành công!</h2>
                        <p>Mã đơn hàng của bạn là {createdOrderId}.</p>
                        <Link to="/orders">Xem đơn hàng</Link>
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

                            <div className="checkout-payment">
                                <label>
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="COD"
                                        defaultChecked
                                    />
                                    Thanh toán khi nhận hàng (COD)
                                </label>
                                <p>Thanh toán bằng tiền mặt khi nhận hàng.</p>
                            </div>

                            {formError && (
                                <p className="checkout-error" role="alert">{formError}</p>
                            )}

                            <button
                                type="submit"
                                className="checkout-submit"
                            >
                                Đặt hàng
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

            <ActionModal
                isOpen={Boolean(createdOrderId)}
                title="Đặt hàng thành công!"
                message={`Đơn hàng ${createdOrderId ?? ""} đã được ghi nhận với phương thức thanh toán COD.`}
                variant="primary"
                confirmLabel="Xem đơn hàng"
                onConfirm={() => navigate("/orders")}
            />
        </section>
    );
}
