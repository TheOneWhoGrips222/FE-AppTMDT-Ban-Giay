import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { brandsList } from "../data/brands";
import "../styles/About.css";

type BrandItem = {
    id: number;
    name: string;
    image: string;
};

const HIGHLIGHTS = [
    { number: "8+", label: "Thương hiệu chính hãng" },
    { number: "100%", label: "Cam kết chính hãng" },
    { number: "7 ngày", label: "Hỗ trợ đổi size" },
    { number: "24/7", label: "Tư vấn chọn giày" }
];

const CORE_VALUES = [
    {
        icon: "fa-solid fa-certificate",
        title: "Hàng chính hãng 100%",
        desc: "Toàn bộ sản phẩm đều được tuyển chọn kỹ lưỡng từ các thương hiệu lớn, đầy đủ hộp và phụ kiện."
    },
    {
        icon: "fa-solid fa-rotate",
        title: "Đổi size linh hoạt 7 ngày",
        desc: "Hỗ trợ đổi size nhanh chóng trong vòng 7 ngày nếu sản phẩm còn nguyên tem mác và chưa qua sử dụng."
    },
    {
        icon: "fa-solid fa-truck-fast",
        title: "Giao hàng toàn quốc",
        desc: "Đóng gói chống móp hộp cẩn thận, theo dõi trạng thái đơn hàng minh bạch từ lúc đặt tới khi nhận."
    },
    {
        icon: "fa-solid fa-shield-halved",
        title: "Thanh toán an toàn",
        desc: "Hỗ trợ thanh toán khi nhận hàng (COD) và thanh toán trực tuyến qua VNPAY nhanh gọn, bảo mật."
    }
];

export default function About() {
    const storeBrands = useSelector((state: { brands?: BrandItem[] }) => state.brands);
    let brands: BrandItem[] = brandsList;
    if (Array.isArray(storeBrands) && storeBrands.length > 0) {
        brands = storeBrands;
    }

    return (
        <main className="about-page">
            <section className="about-hero">
                <div className="about-container about-hero-grid">
                    <div className="about-hero-content">
                        <span className="about-badge">Cửa hàng giày thể thao chính hãng</span>
                        <h1>Về Cửa hàng Giày TTB</h1>
                        <p>
                            Công ty TNHH Giày Dép Thể Thao TTB là điểm đến tin cậy dành cho những người
                            yêu thích Sneaker, giày chạy bộ, giày bóng rổ và giày thời trang hằng ngày.
                            Chúng tôi mang đến trải nghiệm mua sắm dễ dàng, minh bạch và mức giá phù hợp
                            cho học sinh, sinh viên cũng như người chơi thể thao.
                        </p>
                        <div className="about-hero-actions">
                            <Link to="/product-list" className="about-btn about-btn--primary">
                                Khám phá sản phẩm
                                <i className="fa-solid fa-arrow-right"></i>
                            </Link>
                            <a href="#about-contact" className="about-btn about-btn--outline">
                                Thông tin cửa hàng
                            </a>
                        </div>
                    </div>

                    <div className="about-hero-card">
                        <img src="/logo.png" alt="Logo Cửa hàng Giày TTB" className="about-hero-logo" />
                        <h2>TTB Sneaker Store</h2>
                        <p>Đồng hành cùng từng bước chân năng động của bạn.</p>
                        <div className="about-hero-tags">
                            <span>Sneaker</span>
                            <span>Running</span>
                            <span>Bóng rổ</span>
                            <span>Casual</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="about-stats">
                <div className="about-container about-stats-grid">
                    {HIGHLIGHTS.map(item => (
                        <div className="about-stat-card" key={item.label}>
                            <strong>{item.number}</strong>
                            <span>{item.label}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="about-section">
                <div className="about-container about-story-grid">
                    <div className="about-story-card">
                        <h2>Câu chuyện của TTB</h2>
                        <p>
                            Xuất phát từ niềm đam mê với văn hóa Sneaker và thể thao học đường tại
                            TP. Thủ Đức, TTB được xây dựng với mong muốn giúp khách hàng dễ dàng tìm
                            được đôi giày chuẩn form, êm chân và đúng phong cách mà không phải lo lắng
                            về chất lượng.
                        </p>
                        <p>
                            Mỗi mẫu giày tại TTB đều có đầy đủ thông tin size, màu sắc, hình ảnh nhiều
                            góc chụp và đánh giá thực tế từ người mua để bạn an tâm lựa chọn ngay tại nhà.
                        </p>
                    </div>

                    <div className="about-values-grid">
                        {CORE_VALUES.map(value => (
                            <article className="about-value-card" key={value.title}>
                                <div className="about-value-icon">
                                    <i className={value.icon}></i>
                                </div>
                                <h3>{value.title}</h3>
                                <p>{value.desc}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="about-section about-section--light">
                <div className="about-container">
                    <div className="about-heading">
                        <h2>Thương hiệu đồng hành</h2>
                        <p>Tuyển chọn những dòng giày nổi bật từ các hãng thể thao hàng đầu.</p>
                    </div>

                    <div className="about-brands-grid">
                        {brands.map(brand => (
                            <Link to="/product-list" className="about-brand-card" key={brand.id}>
                                <img src={brand.image} alt={brand.name} />
                                <span>{brand.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section className="about-section" id="about-contact">
                <div className="about-container">
                    <div className="about-heading">
                        <h2>Thông tin cửa hàng &amp; Liên hệ</h2>
                        <p>Ghé trực tiếp cửa hàng hoặc liên hệ đội ngũ TTB để được hỗ trợ chọn size.</p>
                    </div>

                    <div className="about-contact-grid">
                        <div className="about-contact-card">
                            <i className="fa-solid fa-location-dot"></i>
                            <h3>Địa chỉ</h3>
                            <p>Khu phố 6, Phường Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh</p>
                        </div>

                        <div className="about-contact-card">
                            <i className="fa-solid fa-phone"></i>
                            <h3>Hotline hỗ trợ</h3>
                            <p>1900.1234</p>
                        </div>

                        <div className="about-contact-card">
                            <i className="fa-solid fa-envelope"></i>
                            <h3>Email</h3>
                            <p>23130024@hcmuaf.edu.vn</p>
                        </div>

                        <div className="about-contact-card">
                            <i className="fa-solid fa-clock"></i>
                            <h3>Giờ mở cửa</h3>
                            <p>08:30 – 21:30 (Thứ 2 – Chủ Nhật)</p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
