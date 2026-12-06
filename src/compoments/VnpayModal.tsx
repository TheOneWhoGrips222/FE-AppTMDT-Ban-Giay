import { useEffect, useState } from "react";
import "../styles/VnpayModal.css";

type VnpayModalProps = {
    isOpen: boolean;
    orderCode: string;
    amount: number;
    onSuccess: (bankCode: string, transactionNo: string) => void;
    onCancel: () => void;
};

const BANK_OPTIONS = [
    { code: "VNPAYQR", name: "VNPAY-QR" },
    { code: "NCB", name: "Ngân hàng NCB" },
    { code: "VCB", name: "Vietcombank" },
    { code: "BIDV", name: "BIDV" },
    { code: "TCB", name: "Techcombank" },
    { code: "MB", name: "MBBank" }
];

export default function VnpayModal({
    isOpen,
    orderCode,
    amount,
    onSuccess,
    onCancel
}: VnpayModalProps) {
    const [selectedChannel, setSelectedChannel] = useState<"QR" | "ATM">("QR");
    const [selectedBank, setSelectedBank] = useState("NCB");

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onCancel();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onCancel]);

    if (!isOpen) {
        return null;
    }

    const handleConfirm = () => {
        const bankLabel = selectedChannel === "QR" ? "VNPAY-QR" : selectedBank;
        const transactionNo = `VNP${String(Date.now()).slice(-8)}`;
        onSuccess(bankLabel, transactionNo);
    };

    return (
        <div
            className="vnpay-modal-backdrop"
            role="presentation"
            onClick={onCancel}
        >
            <div
                className="vnpay-modal-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="vnpay-modal-title"
                onClick={event => event.stopPropagation()}
            >
                <div className="vnpay-modal-header">
                    <div className="vnpay-brand" aria-label="VNPAY">
                        <span className="vnpay-brand-vn">VN</span>
                        <span className="vnpay-brand-pay">PAY</span>
                    </div>
                    <span>Cổng thanh toán trực tuyến</span>
                </div>

                <h2 id="vnpay-modal-title">Xác nhận thanh toán đơn hàng</h2>

                <div className="vnpay-order-info">
                    <div>
                        <span>Mã đơn hàng</span>
                        <strong>{orderCode}</strong>
                    </div>
                    <div>
                        <span>Số tiền thanh toán</span>
                        <strong className="vnpay-amount">
                            {amount.toLocaleString("vi-VN")} đ
                        </strong>
                    </div>
                </div>

                <div className="vnpay-tabs" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedChannel === "QR"}
                        className={selectedChannel === "QR" ? "vnpay-tab active" : "vnpay-tab"}
                        onClick={() => setSelectedChannel("QR")}
                    >
                        Quét mã VNPAY-QR
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedChannel === "ATM"}
                        className={selectedChannel === "ATM" ? "vnpay-tab active" : "vnpay-tab"}
                        onClick={() => setSelectedChannel("ATM")}
                    >
                        Thẻ ATM / Ngân hàng
                    </button>
                </div>

                {selectedChannel === "QR" ? (
                    <div className="vnpay-qr-box">
                        <svg
                            className="vnpay-qr-svg"
                            viewBox="0 0 120 120"
                            aria-label="Mã QR thanh toán VNPAY"
                        >
                            <rect width="120" height="120" fill="#ffffff" />
                            <rect x="8" y="8" width="32" height="32" fill="#005baa" rx="3" />
                            <rect x="14" y="14" width="20" height="20" fill="#ffffff" />
                            <rect x="19" y="19" width="10" height="10" fill="#005baa" />

                            <rect x="80" y="8" width="32" height="32" fill="#005baa" rx="3" />
                            <rect x="86" y="14" width="20" height="20" fill="#ffffff" />
                            <rect x="91" y="19" width="10" height="10" fill="#005baa" />

                            <rect x="8" y="80" width="32" height="32" fill="#005baa" rx="3" />
                            <rect x="14" y="86" width="20" height="20" fill="#ffffff" />
                            <rect x="19" y="91" width="10" height="10" fill="#005baa" />

                            <rect x="48" y="12" width="8" height="8" fill="#111827" />
                            <rect x="64" y="12" width="8" height="8" fill="#111827" />
                            <rect x="56" y="24" width="8" height="16" fill="#111827" />
                            <rect x="44" y="48" width="32" height="24" fill="#ed1c24" rx="4" />
                            <text x="60" y="64" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="bold">
                                VNPAY
                            </text>
                            <rect x="12" y="52" width="16" height="8" fill="#111827" />
                            <rect x="88" y="52" width="20" height="8" fill="#111827" />
                            <rect x="52" y="82" width="12" height="12" fill="#111827" />
                            <rect x="74" y="82" width="12" height="26" fill="#111827" />
                            <rect x="94" y="82" width="14" height="12" fill="#111827" />
                            <rect x="52" y="100" width="16" height="8" fill="#111827" />
                            <rect x="94" y="100" width="14" height="8" fill="#111827" />
                        </svg>
                        <p>Mở ứng dụng ngân hàng hoặc ví điện tử hỗ trợ VNPAY-QR để quét mã.</p>
                    </div>
                ) : (
                    <div className="vnpay-bank-grid">
                        {BANK_OPTIONS.filter(bank => bank.code !== "VNPAYQR").map(bank => (
                            <button
                                key={bank.code}
                                type="button"
                                className={selectedBank === bank.code ? "vnpay-bank-btn active" : "vnpay-bank-btn"}
                                onClick={() => setSelectedBank(bank.code)}
                            >
                                <strong>{bank.code}</strong>
                                <span>{bank.name}</span>
                            </button>
                        ))}
                    </div>
                )}

                <div className="vnpay-modal-actions">
                    <button
                        type="button"
                        className="vnpay-btn vnpay-btn--cancel"
                        onClick={onCancel}
                    >
                        Hủy giao dịch
                    </button>
                    <button
                        type="button"
                        className="vnpay-btn vnpay-btn--confirm"
                        onClick={handleConfirm}
                    >
                        Xác nhận thanh toán
                    </button>
                </div>
            </div>
        </div>
    );
}
