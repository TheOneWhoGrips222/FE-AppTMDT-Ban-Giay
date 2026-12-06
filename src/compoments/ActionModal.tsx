import { useEffect, type ReactNode } from "react";
import "../styles/ActionModal.css";

type ActionModalProps = {
    isOpen: boolean;
    title: string;
    message: string;
    variant?: "primary" | "danger";
    confirmLabel: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel?: () => void;
    children?: ReactNode;
};

export default function ActionModal({
    isOpen,
    title,
    message,
    variant = "primary",
    confirmLabel,
    cancelLabel,
    onConfirm,
    onCancel,
    children
}: ActionModalProps) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (onCancel) {
                    onCancel();
                } else {
                    onConfirm();
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onCancel, onConfirm]);

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="action-modal-backdrop"
            role="presentation"
            onClick={() => onCancel?.()}
        >
            <div
                className="action-modal-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="action-modal-title"
                onClick={event => event.stopPropagation()}
            >
                <div className={`action-modal-icon action-modal-icon--${variant}`}>
                    {variant === "danger" ? "!" : "✓"}
                </div>

                <h2 id="action-modal-title">{title}</h2>
                <p>{message}</p>
                {children}

                <div className="action-modal-actions">
                    {cancelLabel && onCancel && (
                        <button
                            type="button"
                            className="action-modal-btn action-modal-btn--cancel"
                            onClick={onCancel}
                        >
                            {cancelLabel}
                        </button>
                    )}

                    <button
                        type="button"
                        className={`action-modal-btn action-modal-btn--${variant}`}
                        onClick={onConfirm}
                        autoFocus
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
