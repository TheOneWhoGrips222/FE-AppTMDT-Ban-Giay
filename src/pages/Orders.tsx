
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import ActionModal from "../compoments/ActionModal";
import useAPI from "../hook/useAPI";
import { addToCart, getCurrentUserId } from "../store/slice/CartSlice";
import { findProductById, findVariantById, syncCartItemWithProducts } from "../utils/cartHelper";
import "../styles/Orders.css";
import {ReviewOrder} from "../types/Review";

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
    deliveredAt?: string;
    items: OrderItem[];
    total: number;
    createdAt: string;
};

const ORDER_STATUS_STEPS = [
    "Chờ xác nhận",
    "Đang giao",
    "Giao thành công"
];

function isDeliveredStatus(status: string) {
    if (status === "Giao thành công" || status === "Đã hoàn thành" || status === "Hoàn thành") {
        return true;
    }
    return false;
}

function getStatusClassName(status: string) {
    if (status === "Đã hủy") {
        return "orders-status orders-status--cancelled";
    }
    if (status === "Đang giao") {
        return "orders-status orders-status--shipping";
    }
    if (isDeliveredStatus(status)) {
        return "orders-status orders-status--delivered";
    }
    return "orders-status";
}

function getStatusStepIndex(status: string) {
    if (isDeliveredStatus(status)) {
        return 2;
    }
    if (status === "Đang giao") {
        return 1;
    }
    return 0;
}

const CANCEL_REASONS = [
    "Muốn thay đổi size hoặc màu sản phẩm",
    "Muốn thay đổi địa chỉ hoặc số điện thoại nhận hàng",
    "Đổi ý, không muốn mua nữa",
    "Tìm được giá tốt hơn",
    "Lý do khác"
];

const formatPrice = (value: number) =>
    Number(value).toLocaleString("vi-VN") + " đ";

const ORDERS_STEP = 4;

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
    const [visibleCount, setVisibleCount] = useState(ORDERS_STEP);
    const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);
    const [pendingReceiveId, setPendingReceiveId] = useState<string | null>(null);
    const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);
    const [otherReason, setOtherReason] = useState("");
    const [reasonError, setReasonError] = useState("");
    const [actionError, setActionError] = useState("");
    const { data, loading, error: apiError } = useAPI("/products.json");
    const filterTabs = ["Tất cả", "Chờ xác nhận", "Đang giao", "Giao thành công", "Đã hủy"];

    const filteredOrders: Order[] = [];
    for (let i = 0; i < orders.length; i++) {
        const item = orders[i];
        if (statusFilter === "Tất cả") {
            filteredOrders.push(item);
        } else if (statusFilter === "Giao thành công") {
            if (isDeliveredStatus(item.status)) {
                filteredOrders.push(item);
            }
        } else if (item.status === statusFilter) {
            filteredOrders.push(item);
        }
    }

    let visibleOrders = filteredOrders;
    if (filteredOrders.length > visibleCount) {
        visibleOrders = filteredOrders.slice(0, visibleCount);
    }

    let remainingOrders = filteredOrders.length - visibleOrders.length;
    if (remainingOrders < 0) {
        remainingOrders = 0;
    }

    const handleSelectStatusFilter = (tab: string) => {
        setStatusFilter(tab);
        setVisibleCount(ORDERS_STEP);
    };

    const handleLoadMoreOrders = () => {
        setVisibleCount(visibleCount + ORDERS_STEP);
    };

    const handleCollapseOrders = () => {
        setVisibleCount(ORDERS_STEP);
    };

    const countOrdersByTab = (tab: string) => {
        if (tab === "Tất cả") {
            return orders.length;
        }
        let count = 0;
        for (let i = 0; i < orders.length; i++) {
            if (tab === "Giao thành công") {
                if (isDeliveredStatus(orders[i].status)) {
                    count = count + 1;
                }
            } else if (orders[i].status === tab) {
                count = count + 1;
            }
        }
        return count;
    };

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
        if (status === "Đã hủy" || isDeliveredStatus(status)) {
            return true;
        }
        return false;
    };

    const openReceiveModal = (orderId: string) => {
        setActionError("");
        setPendingReceiveId(orderId);
    };

    const closeReceiveModal = () => {
        setPendingReceiveId(null);
    };

    const confirmReceiveOrder = () => {
        if (pendingReceiveId === null) {
            return;
        }

        const orderId = pendingReceiveId;
        const deliveredAt = new Date().toISOString();
        setPendingReceiveId(null);

        const userId = getCurrentUserId();
        if (!userId) {
            return;
        }

        const storageKey = `orders_${userId}`;

        try {
            const rawOrders = localStorage.getItem(storageKey);
            let saved: Order[] = [];
            if (rawOrders !== null) {
                saved = JSON.parse(rawOrders);
            }

            if (!Array.isArray(saved)) {
                throw new Error("Invalid orders");
            }

            let target: Order | null = null;
            for (let i = 0; i < saved.length; i++) {
                const current = saved[i];
                if (current && current.id === orderId && String(current.userId) === userId) {
                    target = current;
                    break;
                }
            }

            if (target === null || target.status !== "Đang giao") {
                setActionError("Đơn hàng này không thể xác nhận đã nhận.");
                return;
            }

            let nextPaymentStatus = target.paymentStatus;
            if (target.paymentMethod === "COD") {
                nextPaymentStatus = "Đã thanh toán";
            }

            const updated: Order[] = [];
            for (let i = 0; i < saved.length; i++) {
                if (saved[i] === target) {
                    updated.push({
                        ...saved[i],
                        status: "Giao thành công",
                        paymentStatus: nextPaymentStatus,
                        deliveredAt
                    });
                } else {
                    updated.push(saved[i]);
                }
            }

            localStorage.setItem(storageKey, JSON.stringify(updated));
            const uid = JSON.parse(localStorage.getItem("id"));
            const listReviews: ReviewOrder[] = JSON.parse(localStorage.getItem("reviews"));
            const baseId = listReviews.length;

            for (let i = 0; i < target.items.length; i++) {
                const prod = target.items[i];
                listReviews.push({
                    id: baseId + i,
                    user_id:uid,
                    order_id: target.id,
                    product_id: prod.productId,
                    product_name: prod.name,
                    size: prod.size,
                    color: prod.color,
                    image_url: prod.image,
                    star:0,
                    content:"",
                    quanlity: prod.quantity,
                    date:String(Date.now()),
                    isReviewed: false
                });
            }

            localStorage.setItem("reviews", JSON.stringify(listReviews));

            setOrders(current => {
                const nextList: Order[] = [];
                for (let i = 0; i < current.length; i++) {
                    if (current[i].id === orderId) {
                        nextList.push({
                            ...current[i],
                            status: "Giao thành công",
                            paymentStatus: nextPaymentStatus,
                            deliveredAt
                        });
                    } else {
                        nextList.push(current[i]);
                    }
                }
                return nextList;
            });
        } catch {
            setActionError("Không thể cập nhật trạng thái đơn hàng. Vui lòng thử lại.");
        }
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

    let receiveModalMessage = "";
    if (pendingReceiveId !== null) {
        receiveModalMessage = `Bạn xác nhận đã nhận đủ sản phẩm của đơn hàng ${pendingReceiveId}?`;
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
                            {filterTabs.map(tab => {
                                let tabClass = "orders-filter-btn";
                                if (statusFilter === tab) {
                                    tabClass = "orders-filter-btn active";
                                }
                                const tabCount = countOrdersByTab(tab);

                                return (
                                    <button
                                        key={tab}
                                        type="button"
                                        className={tabClass}
                                        onClick={() => handleSelectStatusFilter(tab)}
                                    >
                                        <span>{tab}</span>
                                        {tabCount > 0 && (
                                            <span className="orders-filter-count">{tabCount}</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {actionError && (
                            <p className="orders-action-error" role="alert">{actionError}</p>
                        )}

                        {filteredOrders.length === 0 ? (
                            <div className="orders-empty">
                                <p>Không có đơn hàng nào ở trạng thái "{statusFilter}".</p>
                            </div>
                        ) : (
                            <>
                            <div className="orders-list">
                                {visibleOrders.map(order => {
                                    const statusClassName = getStatusClassName(order.status);
                                    const currentStep = getStatusStepIndex(order.status);
                                    let reviewLink = "";
                                    if (Array.isArray(order.items) && order.items.length > 0) {
                                        reviewLink = "/product-detail/" + order.items[0].productId;
                                    }

                                    return (
                                    <article className="orders-card" key={order.id}>
                                        <div className="orders-card-header">
                                            <div>
                                                <strong>Mã đơn: {order.id}</strong>
                                                <p>
                                                    Ngày đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}
                                                </p>
                                            </div>

                                            <div className="orders-card-actions">
                                                <span className={statusClassName}>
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
                                        {order.status === "Đang giao" && (
                                            <button
                                                type="button"
                                                className="orders-receive"
                                                onClick={() => openReceiveModal(order.id)}
                                            >
                                                Đã nhận được hàng
                                            </button>
                                        )}
                                        {isDeliveredStatus(order.status) && reviewLink !== "" && (
                                            <Link to={"/review/" + order.id } className="orders-review">
                                                Đánh giá
                                            </Link>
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

                                {order.status !== "Đã hủy" && (
                                    <div className="orders-progress" aria-label="Tiến trình đơn hàng">
                                        {ORDER_STATUS_STEPS.map((stepLabel, stepIndex) => {
                                            let stepClass = "orders-step";
                                            let stepMark = String(stepIndex + 1);
                                            if (stepIndex < currentStep) {
                                                stepClass = "orders-step orders-step--done";
                                                stepMark = "✓";
                                            } else if (stepIndex === currentStep) {
                                                if (currentStep === 2) {
                                                    stepClass = "orders-step orders-step--completed";
                                                    stepMark = "✓";
                                                } else {
                                                    stepClass = "orders-step orders-step--active";
                                                }
                                            }

                                            return (
                                                <div className={stepClass} key={stepLabel}>
                                                    <span className="orders-step-dot">{stepMark}</span>
                                                    <span className="orders-step-label">{stepLabel}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {order.items.map(item => {
                                    const matchedProduct = findProductById(data, item.productId);
                                    let displayName = item.name;
                                    let displayImage = item.image;
                                    if (matchedProduct !== null) {
                                        displayName = matchedProduct.name;
                                        if (Array.isArray(matchedProduct.images) && matchedProduct.images.length > 0) {
                                            displayImage = matchedProduct.images[0];
                                        }
                                        const matchedVariant = findVariantById(matchedProduct.variants, item.variantId);
                                        if (matchedVariant !== null && matchedVariant.image) {
                                            displayImage = matchedVariant.image;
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
                                    {order.deliveredAt && (
                                        <p>Ngày nhận hàng: {new Date(order.deliveredAt).toLocaleString("vi-VN")}</p>
                                    )}
                                    {order.note && (
                                        <p>Ghi chú: {order.note}</p>
                                    )}
                                </details>
                            </article>
                                    );
                                })}
                            </div>
                            {remainingOrders > 0 && (
                                <div className="orders-load-more">
                                    <button
                                        type="button"
                                        className="orders-load-more-btn"
                                        onClick={handleLoadMoreOrders}
                                    >
                                        <span>Xem thêm đơn hàng (còn {remainingOrders})</span>
                                        <i className="fa-solid fa-chevron-down"></i>
                                    </button>
                                </div>
                            )}
                            {remainingOrders === 0 && filteredOrders.length > ORDERS_STEP && (
                                <div className="orders-load-more">
                                    <button
                                        type="button"
                                        className="orders-load-more-btn"
                                        onClick={handleCollapseOrders}
                                    >
                                        <span>Thu gọn</span>
                                        <i className="fa-solid fa-chevron-up"></i>
                                    </button>
                                </div>
                            )}
                            </>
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

            <ActionModal
                isOpen={pendingReceiveId !== null}
                title="Xác nhận đã nhận hàng"
                message={receiveModalMessage}
                variant="primary"
                confirmLabel="Đã nhận hàng"
                cancelLabel="Chưa nhận"
                onConfirm={confirmReceiveOrder}
                onCancel={closeReceiveModal}
            />
        </section>
    );
}
