import { Link, useSearchParams } from "react-router-dom";
import ProfileInfo from "../compoments/ProfileInfo";
import Orders from "./Orders";
import { getCurrentUserId } from "../store/slice/CartSlice";
import "../styles/Profile.css";

type ProfileTab = "info" | "orders" | "password";

function getTabFromQuery(tabParam: string | null): ProfileTab {
    if (tabParam === "orders") {
        return "orders";
    }
    if (tabParam === "password") {
        return "password";
    }
    return "info";
}

export default function Profile() {
    const [searchParams, setSearchParams] = useSearchParams();
    const activeTab = getTabFromQuery(searchParams.get("tab"));

    const handleSelectTab = (tabName: ProfileTab) => {
        if (tabName === "info") {
            setSearchParams({});
        } else {
            setSearchParams({ tab: tabName });
        }
    };

    const localId = localStorage.getItem("id");
    const sessionId = sessionStorage.getItem("id");
    let hasSessionMismatch = false;
    if (localId !== null && sessionId !== null && localId !== sessionId) {
        hasSessionMismatch = true;
    }

    const userId = getCurrentUserId();

    const getTabClassName = (tabName: ProfileTab) => {
        if (activeTab === tabName) {
            return "profile-tab-btn active";
        }
        return "profile-tab-btn";
    };

    if (hasSessionMismatch) {
        return (
            <section className="profile-page">
                <div className="profile-container">
                    <h1>Tài khoản của tôi</h1>
                    <div className="profile-empty">
                        <p>Phiên đăng nhập không hợp lệ. Vui lòng đăng xuất và đăng nhập lại.</p>
                    </div>
                </div>
            </section>
        );
    }

    if (!userId) {
        return (
            <section className="profile-page">
                <div className="profile-container">
                    <h1>Tài khoản của tôi</h1>
                    <div className="profile-empty">
                        <h2>Bạn chưa đăng nhập</h2>
                        <p>Vui lòng đăng nhập để xem và quản lý thông tin tài khoản của bạn.</p>
                        <Link to="/login" className="profile-login-link">
                            Đăng nhập
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    let tabTitle = "";
    let tabDescription = "";
    if (activeTab === "info") {
        tabTitle = "Thông tin cá nhân";
        tabDescription = "Quản lý họ tên, số điện thoại, địa chỉ và ảnh đại diện tài khoản của bạn.";
    } else if (activeTab === "orders") {
        tabTitle = "Lịch sử đơn hàng";
        tabDescription = "Theo dõi danh sách đơn hàng đã đặt và trạng thái xử lý đơn hàng.";
    } else {
        tabTitle = "Đổi mật khẩu";
        tabDescription = "Cập nhật mật khẩu mới để bảo vệ tài khoản của bạn.";
    }

    return (
        <section className="profile-page">
            <div className="profile-container">
                <h1>Tài khoản của tôi</h1>

                <div className="profile-layout">
                    <aside className="profile-sidebar">
                        <nav className="profile-tabs" aria-label="Danh mục tài khoản">
                            <button
                                type="button"
                                className={getTabClassName("info")}
                                onClick={() => handleSelectTab("info")}
                            >
                                <i className="fa fa-user"></i>
                                <span>Thông tin cá nhân</span>
                            </button>

                            <button
                                type="button"
                                className={getTabClassName("orders")}
                                onClick={() => handleSelectTab("orders")}
                            >
                                <i className="fa fa-box"></i>
                                <span>Lịch sử đơn hàng</span>
                            </button>

                            <button
                                type="button"
                                className={getTabClassName("password")}
                                onClick={() => handleSelectTab("password")}
                            >
                                <i className="fa fa-lock"></i>
                                <span>Đổi mật khẩu</span>
                            </button>
                        </nav>
                    </aside>

                    <div className="profile-content">
                        <div className="profile-content-header">
                            <h2>{tabTitle}</h2>
                            <p>{tabDescription}</p>
                        </div>

                        {activeTab === "info" && (
                            <ProfileInfo userId={userId} />
                        )}

                        {activeTab === "orders" && (
                            <Orders embedded />
                        )}

                        {activeTab === "password" && (
                            <div className="profile-placeholder">
                                Nội dung mục "{tabTitle}" sẽ được hiển thị tại đây.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
