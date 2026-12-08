import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

export type StoredUser = {
    id: number;
    email: string;
    password: string;
    fullName: string;
    loginName: string;
    phone: string;
    address: string;
    wishlist: string[];
    avatar: string;
};

type ProfileInfoProps = {
    userId: string;
};

function makeAvatar(backgroundColor: string): string {
    const svg =
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>" +
        "<rect width='100' height='100' fill='" + backgroundColor + "'/>" +
        "<circle cx='50' cy='38' r='18' fill='#ffffff'/>" +
        "<path d='M14 100 C14 70 32 60 50 60 C68 60 86 70 86 100 Z' fill='#ffffff'/>" +
        "</svg>";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

const AVATAR_LIST: string[] = [
    DEFAULT_AVATAR,
    makeAvatar("#6258f5"),
    makeAvatar("#ef4444"),
    makeAvatar("#f59e0b"),
    makeAvatar("#10b981"),
    makeAvatar("#0ea5e9"),
    makeAvatar("#ec4899"),
    makeAvatar("#374151")
];

export function readUsers(): StoredUser[] {
    const raw = localStorage.getItem("users");
    if (raw === null) {
        return [];
    }

    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            return parsed;
        }
        return [];
    } catch {
        return [];
    }
}

export function findUserIndex(users: StoredUser[], userId: string): number {
    for (let i = 0; i < users.length; i++) {
        if (String(users[i].id) === userId) {
            return i;
        }
    }
    return -1;
}

export default function ProfileInfo({ userId }: ProfileInfoProps) {
    const users = readUsers();
    const userIndex = findUserIndex(users, userId);

    let currentUser: StoredUser | null = null;
    let firstFullName = "";
    let firstPhone = "";
    let firstAddress = "";
    let firstAvatar = "";
    if (userIndex !== -1) {
        currentUser = users[userIndex];
        firstFullName = currentUser.fullName;
        firstPhone = currentUser.phone;
        firstAddress = currentUser.address;
        firstAvatar = currentUser.avatar;
    }

    const [fullName, setFullName] = useState(firstFullName);
    const [phone, setPhone] = useState(firstPhone);
    const [address, setAddress] = useState(firstAddress);
    const [avatar, setAvatar] = useState(firstAvatar);
    const [showAvatarList, setShowAvatarList] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    if (currentUser === null) {
        return (
            <div className="profile-empty profile-empty--inner">
                <p>Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại.</p>
                <Link to="/login" className="profile-login-link">
                    Đăng nhập
                </Link>
            </div>
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        const newFullName = fullName.trim();
        const newPhone = phone.trim();
        const newAddress = address.trim();

        if (newFullName === "") {
            setErrorMessage("Vui lòng nhập họ và tên.");
            return;
        }

        if (!/^0\d{9}$/.test(newPhone)) {
            setErrorMessage("Số điện thoại phải gồm 10 số và bắt đầu bằng 0.");
            return;
        }

        const latestUsers = readUsers();
        const latestIndex = findUserIndex(latestUsers, userId);
        if (latestIndex === -1) {
            setErrorMessage("Không tìm thấy tài khoản để cập nhật.");
            return;
        }

        let finalAvatar = avatar;
        if (finalAvatar === "") {
            finalAvatar = latestUsers[latestIndex].avatar;
        }

        latestUsers[latestIndex].fullName = newFullName;
        latestUsers[latestIndex].phone = newPhone;
        latestUsers[latestIndex].address = newAddress;
        latestUsers[latestIndex].avatar = finalAvatar;

        try {
            localStorage.setItem("users", JSON.stringify(latestUsers));
        } catch {
            setErrorMessage("Không thể lưu thông tin. Vui lòng thử lại.");
            return;
        }

        setFullName(newFullName);
        setPhone(newPhone);
        setAddress(newAddress);
        setAvatar(finalAvatar);
        setSuccessMessage("Cập nhật thông tin cá nhân thành công.");
    }

    let toggleLabel = "Đổi ảnh đại diện";
    if (showAvatarList) {
        toggleLabel = "Đóng";
    }

    return (
        <form className="profile-info-form" onSubmit={handleSubmit}>
            <div className="profile-info-avatar">
                <img src={avatar} alt="Ảnh đại diện" />
                <div>
                    <strong>{currentUser.loginName}</strong>
                    <p>{currentUser.email}</p>
                    <button
                        type="button"
                        className="profile-avatar-toggle"
                        onClick={() => setShowAvatarList(!showAvatarList)}
                    >
                        {toggleLabel}
                    </button>
                </div>
            </div>

            {showAvatarList && (
                <div className="profile-avatar-list">
                    {AVATAR_LIST.map((item, index) => {
                        let itemClassName = "profile-avatar-option";
                        if (item === avatar) {
                            itemClassName = "profile-avatar-option active";
                        }
                        return (
                            <button
                                key={index}
                                type="button"
                                className={itemClassName}
                                onClick={() => setAvatar(item)}
                                aria-label={"Chọn ảnh đại diện số " + (index + 1)}
                            >
                                <img src={item} alt="" />
                            </button>
                        );
                    })}
                </div>
            )}

            <label htmlFor="profile-fullname">Họ và tên</label>
            <input
                id="profile-fullname"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Nhập họ và tên"
            />

            <label htmlFor="profile-phone">Số điện thoại</label>
            <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Nhập số điện thoại"
            />

            <label htmlFor="profile-address">Địa chỉ</label>
            <input
                id="profile-address"
                type="text"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố"
            />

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
                Lưu thay đổi
            </button>
        </form>
    );
}
