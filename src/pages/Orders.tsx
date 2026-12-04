
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ActionModal from "../compoments/ActionModal";
import { getCurrentUserId } from "../store/slice/CartSlice";
import "../styles/Orders.css";

type OrderItem = {
    productId: number;
    variantId: number;
    name: string;
    price: number;
    image: string;
    size: number;
    color: string;
    quantity: number;
};

type Order = {
    id: string;
    userId: string;
    fullName: string;
    phone: string;
    address: string;
    note?: string;
    paymentMethod: string;
    paymentStatus?: string;
    vnpayBank?: string;
    vnpayTransactionNo?: string;
    status: string;
    items: OrderItem[];
    total: number;
    createdAt: string;
};

const formatPrice = (value: number) =>
    Number(value).toLocaleString("vi-VN") + " đ";

export default function Orders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [error, setError] = useState("");
    const [loggedIn, setLoggedIn] = useState(true);
    const [statusFilter, setStatusFilter] = useState("Tất cả");
    const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);
    const [actionError, setActionError] = useState("");
    const filterTabs = ["Tất cả", "Chờ xác nhận", "Đã hủy"];
    const filteredOrders = statusFilter === "Tất cả"
        ? orders
        : orders.filter(order => order.status === statusFilter);

    useEffect(() => {
        const localId = localStorage.getItem("id");
        const sessionId = sessionStorage.getItem("id");
        const userId = getCurrentUserId();

        if (localId && sessionId && localId !== sessionId) {
            setError("Phiên đăng nhập không hợp lệ. Vui lòng đăng xuất và đăng nhập lại.");
            return;
        }

        if (!userId) {
            setLoggedIn(false);
            return;
        }

        try {
            const saved = JSON.parse(
                localStorage.getItem(`orders_${userId}`) || "[]"
            );

            if (!Array.isArray(saved)) {
                throw new Error("Invalid orders");
            }

            setOrders(
                saved
                    .filter((order): order is Order =>
                        order !== null &&
                        typeof order === "object" &&
                        String(order.userId) === userId
                    )
                    .reverse()
            );
        } catch {
            setError("Không đọc được lịch sử đơn hàng.");
        }
    }, []);

    const confirmCancelOrder = () => {
        if (!pendingCancelId) return;

        const orderId = pendingCancelId;
        setPendingCancelId(null);

        const userId = getCurrentUserId();
        if (!userId) return;

        const storageKey = `orders_${userId}`;

        try {
            const saved: Order[] = JSON.parse(
                localStorage.getItem(storageKey) || "[]"
            );

            if (!Array.isArray(saved)) {
                throw new Error("Invalid orders");
            }

            const target = saved.find(order =>
                order && order.id === orderId &&
                String(order.userId) === userId
            );

            if (!target || target.status !== "Chờ xác nhận") {
                setActionError("Đơn hàng này không thể hủy.");
                return;
            }

            const nextPaymentStatus = target.paymentMethod === "VNPAY"
                ? "Đã hoàn tiền"
                : target.paymentStatus;

            const updated = saved.map(order =>
                order === target
                    ? { ...order, status: "Đã hủy", paymentStatus: nextPaymentStatus }
                    : order
            );

            localStorage.setItem(storageKey, JSON.stringify(updated));

            setOrders(current => current.map(order =>
                order.id === orderId
                    ? { ...order, status: "Đã hủy", paymentStatus: nextPaymentStatus }
                    : order
            ));
        } catch {
            setActionError("Không thể hủy đơn hàng. Vui lòng thử lại.");
        }
    };

    return (
        <section className="orders-page">
            <div className="orders-container">
                <h1>Đơn hàng của tôi</h1>

                {!loggedIn ? (
                    <div className="orders-empty">
                        <p>Vui lòng đăng nhập để xem đơn hàng.</p>
                        <Link to="/login">Đăng nhập</Link>
                    </div>
                ) : error ? (
                    <div className="orders-empty">
                        <p>{error}</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="orders-empty">
                        <h2>Bạn chưa có đơn hàng nào</h2>
                        <p>Hãy chọn sản phẩm yêu thích để bắt đầu mua sắm.</p>
                        <Link to="/">Tiếp tục mua sắm</Link>
                    </div>
                ) : (
                    <>
                        <div className="orders-filters">
                            {filterTabs.map(tab => (
                                <button
                                    key={tab}
                                    type="button"
                                    className={statusFilter === tab ? "orders-filter-btn active" : "orders-filter-btn"}
                                    onClick={() => setStatusFilter(tab)}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {actionError && (
                            <p className="orders-action-error" role="alert">{actionError}</p>
                        )}

                        {filteredOrders.length === 0 ? (
                            <div className="orders-empty">
                                <p>Không có đơn hàng nào ở trạng thái "{statusFilter}".</p>
                            </div>
                        ) : (
                            <div className="orders-list">
                                {filteredOrders.map(order => (
                                    <article className="orders-card" key={order.id}>
                                        <div className="orders-card-header">
                                            <div>
                                                <strong>Mã đơn: {order.id}</strong>
                                                <p>
                                                    Ngày đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}
                                                </p>
                                            </div>

                                            <div className="orders-card-actions">
                                                <span className={order.status === "Đã hủy" ? "orders-status orders-status--cancelled" : "orders-status"}>
                                                    {order.status}
                                                </span>
                                        {order.status === "Chờ xác nhận" && (
                                            <button
                                                type="button"
                                                className="orders-cancel"
                                                onClick={() => {
                                                    setActionError("");
                                                    setPendingCancelId(order.id);
                                                }}
                                            >
                                                Hủy đơn hàng
                                            </button>
                                        )}
                                    </div>

                                </div>

                                {order.items.map(item => (
                                    <div
                                        className="orders-product"
                                        key={`${item.productId}-${item.variantId}`}
                                    >
                                        <img src={item.image} alt={item.name} />
                                        <div className="orders-product-info">
                                            <h3>{item.name}</h3>
                                            <p>Size: {item.size} | Màu: {item.color}</p>
                                            <p>Số lượng: {item.quantity}</p>
                                        </div>
                                        <strong>
                                            {formatPrice(item.price * item.quantity)}
                                        </strong>
                                    </div>
                                ))}

                                <div className="orders-total">
                                    <span>
                                        Thanh toán: {order.paymentMethod}
                                        {order.paymentStatus ? ` (${order.paymentStatus})` : ""}
                                    </span>
                                    <strong>
                                        Tổng tiền: {formatPrice(order.total)}
                                    </strong>
                                </div>

                                <details className="orders-details">
                                    <summary>Thông tin giao hàng</summary>
                                    <p>Người nhận: {order.fullName}</p>
                                    <p>Số điện thoại: {order.phone}</p>
                                    <p>Địa chỉ: {order.address}</p>
                                    {order.vnpayTransactionNo && (
                                        <p>
                                            Mã giao dịch VNPAY: {order.vnpayTransactionNo}
                                            {order.vnpayBank ? ` (${order.vnpayBank})` : ""}
                                        </p>
                                    )}
                                    {order.note && (
                                        <p>Ghi chú: {order.note}</p>
                                    )}
                                </details>
                            </article>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>

            <ActionModal
                isOpen={Boolean(pendingCancelId)}
                title="Xác nhận hủy đơn hàng"
                message={`Bạn có chắc muốn hủy đơn hàng ${pendingCancelId ?? ""}? Thao tác này không thể hoàn tác.`}
                variant="danger"
                confirmLabel="Xác nhận hủy"
                cancelLabel="Đóng"
                onConfirm={confirmCancelOrder}
                onCancel={() => setPendingCancelId(null)}
            />
        </section>
    );
}
