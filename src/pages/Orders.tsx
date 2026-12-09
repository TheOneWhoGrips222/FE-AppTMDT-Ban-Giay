
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import ActionModal from "../compoments/ActionModal";
import useAPI from "../hook/useAPI";
import { addToCart, getCurrentUserId } from "../store/slice/CartSlice";
import { findProductById, syncCartItemWithProducts } from "../utils/cartHelper";
import "../styles/Orders.css";

type OrderItem = {
    productId: number;
    variantId: number;
    name: string;
    price: number;
    image: string;
    size: number;
    color: string;
    stock?: number;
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
    cancelReason?: string;
    cancelledAt?: string;
    items: OrderItem[];
    total: number;
    createdAt: string;
};

const CANCEL_REASONS = [
    "Muốn thay đổi size hoặc màu sản phẩm",
    "Muốn thay đổi địa chỉ hoặc số điện thoại nhận hàng",
    "Đổi ý, không muốn mua nữa",
    "Tìm được giá tốt hơn",
    "Lý do khác"
];

const formatPrice = (value: number) =>
    Number(value).toLocaleString("vi-VN") + " đ";

type OrdersProps = {
    embedded?: boolean;
};

export default function Orders({ embedded = false }: OrdersProps) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [orders, setOrders] = useState<Order[]>([]);
    const [error, setError] = useState("");
    const [loggedIn, setLoggedIn] = useState(true);
    const [statusFilter, setStatusFilter] = useState("Tất cả");
    const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);
    const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);
    const [otherReason, setOtherReason] = useState("");
    const [reasonError, setReasonError] = useState("");
    const [actionError, setActionError] = useState("");
    const { data, loading, error: apiError } = useAPI("/products.json");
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

    if (loading) {
        return <div>Loading...</div>;
    }
    if (apiError) {
        return <div>Lỗi: {apiError}</div>;
    }

    const openCancelModal = (orderId: string) => {
        setActionError("");
        setReasonError("");
        setSelectedReason(CANCEL_REASONS[0]);
        setOtherReason("");
        setPendingCancelId(orderId);
    };

    const closeCancelModal = () => {
        setReasonError("");
        setPendingCancelId(null);
    };

    const canBuyAgain = (status: string) => {
        if (status === "Đã hủy" || status === "Đã hoàn thành" || status === "Hoàn thành") {
            return true;
        }
        return false;
    };

    const handleBuyAgain = (order: Order) => {
        setActionError("");

        if (!Array.isArray(order.items) || order.items.length === 0) {
            setActionError("Đơn hàng không có sản phẩm để mua lại.");
            return;
        }

        let addedCount = 0;
        for (let i = 0; i < order.items.length; i++) {
            const item = order.items[i];

            let itemStock = item.stock;
            if (typeof itemStock !== "number" || itemStock <= 0) {
                itemStock = Math.max(item.quantity, 10);
            }

            let itemQuantity = item.quantity;
            if (typeof itemQuantity !== "number" || itemQuantity < 1) {
                itemQuantity = 1;
            }

            const syncedItem = syncCartItemWithProducts({
                productId: item.productId,
                variantId: item.variantId,
                name: item.name,
                price: item.price,
                image: item.image,
                size: item.size,
                color: item.color,
                stock: itemStock,
                quantity: itemQuantity
            }, data);

            dispatch(addToCart(syncedItem));
            addedCount = addedCount + 1;
        }

        if (addedCount > 0) {
            navigate("/cart");
        }
    };

    const confirmCancelOrder = () => {
        if (!pendingCancelId) return;

        let finalReason = selectedReason;
        if (selectedReason === "Lý do khác") {
            finalReason = otherReason.trim();
            if (finalReason === "") {
                setReasonError("Vui lòng nhập lý do hủy đơn hàng.");
                return;
            }
        }

        const orderId = pendingCancelId;
        const cancelledAt = new Date().toISOString();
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

            let nextPaymentStatus = target.paymentStatus;
            if (target.paymentMethod === "VNPAY") {
                nextPaymentStatus = "Đã hoàn tiền";
            }

            const updated = saved.map(order => {
                if (order === target) {
                    return {
                        ...order,
                        status: "Đã hủy",
                        paymentStatus: nextPaymentStatus,
                        cancelReason: finalReason,
                        cancelledAt
                    };
                }
                return order;
            });

            localStorage.setItem(storageKey, JSON.stringify(updated));

            setOrders(current => current.map(order => {
                if (order.id === orderId) {
                    return {
                        ...order,
                        status: "Đã hủy",
                        paymentStatus: nextPaymentStatus,
                        cancelReason: finalReason,
                        cancelledAt
                    };
                }
                return order;
            }));
        } catch {
            setActionError("Không thể hủy đơn hàng. Vui lòng thử lại.");
        }
    };

    let cancelModalMessage = "";
    if (pendingCancelId !== null) {
        cancelModalMessage = `Vui lòng chọn lý do hủy đơn hàng ${pendingCancelId}:`;
    }

    let pageClassName = "orders-page";
    if (embedded) {
        pageClassName = "orders-page orders-page--embedded";
    }

    return (
        <section className={pageClassName}>
            <div className="orders-container">
                {!embedded && <h1>Đơn hàng của tôi</h1>}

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
                                                onClick={() => openCancelModal(order.id)}
                                            >
                                                Hủy đơn hàng
                                            </button>
                                        )}
                                        {canBuyAgain(order.status) && (
                                            <button
                                                type="button"
                                                className="orders-reorder"
                                                onClick={() => handleBuyAgain(order)}
                                            >
                                                Mua lại
                                            </button>
                                        )}
                                    </div>

                                </div>

                                {order.items.map(item => {
                                    const matchedProduct = findProductById(data, item.productId);
                                    let displayName = item.name;
                                    let displayImage = item.image;
                                    if (matchedProduct !== null) {
                                        displayName = matchedProduct.name;
                                        if (Array.isArray(matchedProduct.images) && matchedProduct.images.length > 0) {
                                            displayImage = matchedProduct.images[0];
                                        }
                                    }

                                    return (
                                        <div
                                            className="orders-product"
                                            key={`${item.productId}-${item.variantId}`}
                                        >
                                            <img src={displayImage} alt={displayName} />
                                            <div className="orders-product-info">
                                                <h3>{displayName}</h3>
                                                <p>Size: {item.size} | Màu: {item.color}</p>
                                                <p>Số lượng: {item.quantity}</p>
                                            </div>
                                            <strong>
                                                {formatPrice(item.price * item.quantity)}
                                            </strong>
                                        </div>
                                    );
                                })}

                                {order.status === "Đã hủy" && order.cancelReason && (
                                    <div className="orders-cancel-reason">
                                        <strong>Lý do hủy:</strong> {order.cancelReason}
                                    </div>
                                )}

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
                message={cancelModalMessage}
                variant="danger"
                confirmLabel="Xác nhận hủy"
                cancelLabel="Đóng"
                onConfirm={confirmCancelOrder}
                onCancel={closeCancelModal}
            >
                <div className="orders-reason-list">
                    {CANCEL_REASONS.map(reason => (
                        <label className="orders-reason-option" key={reason}>
                            <input
                                type="radio"
                                name="cancelReason"
                                value={reason}
                                checked={selectedReason === reason}
                                onChange={() => {
                                    setSelectedReason(reason);
                                    setReasonError("");
                                }}
                            />
                            <span>{reason}</span>
                        </label>
                    ))}

                    {selectedReason === "Lý do khác" && (
                        <textarea
                            className="orders-reason-input"
                            rows={3}
                            value={otherReason}
                            onChange={event => {
                                setOtherReason(event.target.value);
                                setReasonError("");
                            }}
                            placeholder="Nhập lý do hủy đơn của bạn..."
                        />
                    )}

                    {reasonError !== "" && (
                        <p className="orders-reason-error" role="alert">{reasonError}</p>
                    )}
                </div>
            </ActionModal>
        </section>
    );
}
