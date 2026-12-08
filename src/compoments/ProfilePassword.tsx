import { useState, type FormEvent } from "react";
import { findUserIndex, readUsers } from "./ProfileInfo";

type ProfilePasswordProps = {
    userId: string;
};

export default function ProfilePassword({ userId }: ProfilePasswordProps) {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    let inputType = "password";
    if (showPassword) {
        inputType = "text";
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        if (currentPassword === "") {
            setErrorMessage("Vui lòng nhập mật khẩu hiện tại.");
            return;
        }

        if (newPassword === "") {
            setErrorMessage("Vui lòng nhập mật khẩu mới.");
            return;
        }

        if (newPassword.length < 3) {
            setErrorMessage("Mật khẩu mới phải có ít nhất 3 ký tự.");
            return;
        }

        if (confirmPassword === "") {
            setErrorMessage("Vui lòng xác nhận mật khẩu mới.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMessage("Mật khẩu xác nhận không khớp.");
            return;
        }

        const users = readUsers();
        const userIndex = findUserIndex(users, userId);
        if (userIndex === -1) {
            setErrorMessage("Không tìm thấy tài khoản để đổi mật khẩu.");
            return;
        }

        if (users[userIndex].password !== currentPassword) {
            setErrorMessage("Mật khẩu hiện tại không chính xác.");
            return;
        }

        if (newPassword === currentPassword) {
            setErrorMessage("Mật khẩu mới không được trùng với mật khẩu hiện tại.");
            return;
        }

        users[userIndex].password = newPassword;

        try {
            localStorage.setItem("users", JSON.stringify(users));
        } catch {
            setErrorMessage("Không thể lưu mật khẩu mới. Vui lòng thử lại.");
            return;
        }

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setSuccessMessage("Đổi mật khẩu thành công.");
    }

    return (
        <form className="profile-info-form" onSubmit={handleSubmit}>
            <label htmlFor="profile-current-password">Mật khẩu hiện tại</label>
            <input
                id="profile-current-password"
                type={inputType}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Nhập mật khẩu hiện tại"
            />

            <label htmlFor="profile-new-password">Mật khẩu mới</label>
            <input
                id="profile-new-password"
                type={inputType}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Nhập mật khẩu mới"
            />

            <label htmlFor="profile-confirm-password">Xác nhận mật khẩu mới</label>
            <input
                id="profile-confirm-password"
                type={inputType}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Nhập lại mật khẩu mới"
            />

            <label className="profile-password-toggle">
                <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(event) => setShowPassword(event.target.checked)}
                />
                <span>Hiển thị mật khẩu</span>
            </label>

            {errorMessage !== "" && (
                <p className="profile-message profile-message--error" role="alert">
                    {errorMessage}
                </p>
            )}

            {successMessage !== "" && (
                <p className="profile-message profile-message--success" role="status">
                    {successMessage}
                </p>
            )}

            <button type="submit" className="profile-save-btn">
                Đổi mật khẩu
            </button>
        </form>
    );
}
