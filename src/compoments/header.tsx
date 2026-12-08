import './header.css';
import { Link } from "react-router-dom";
import { categoriesList } from "../data/categories";
import { brandsList } from "../data/brands";
import { useSelector } from "react-redux";

export default function Header() {
    const count = useSelector((s: any) =>
        s.cart.reduce((t: number, i: any) => t + i.quantity, 0)
    );
    return (<>
        <header className="header">
            <div className="header__top-bar">
                <div className="container">
                    <span><i className="fa fa-phone"></i> Hỗ trợ Kỹ thuật: 1900.1234</span>
                    <span className="spacer"></span>
                    <a href="">Đăng nhập</a>
                    <a href="">Đăng ký</a>
                </div>
            </div>
            <div className="header__main">
                <div className="container">
                    <Link to="/" className="header__logo">
                        <img src="/logo.png" alt="TTB" />
                    </Link>
                    <div className="header__search">
                        <input type="text" placeholder="Tìm kiếm giày Adidas, Nike, Sneaker..." />
                        <button><i className="fa fa-search"></i></button>
                    </div>
                    <div className="header__actions">
                        <a href=""><i className="fa fa-user"></i> Tài khoản</a>
                        <a href=""><i className="fa fa-heart"></i> Yêu thích</a>
                        <Link to="/cart"><i className="fa fa-shopping-cart"></i> Giỏ hàng ({count})</Link>
                    </div>
                </div>
            </div>
            <nav className="header__nav">
                <div className="container">
                    <ul>
                        <li className="nav-item">
                            <Link to="/products">Sản phẩm</Link>
                        </li>
                        <li className="nav-item has-megamenu">
                            <a href="">Loại giày <i className="fa fa-chevron-down"></i></a>
                            <div className="mega-menu">
                                {categoriesList.map((item) => (
                                    <div className="subitem" key={item.id}>
                                        <a href="#!">{item.name}</a>
                                    </div>
                                ))}
                            </div>
                        </li>
                        <li className="nav-item has-megamenu">
                            <a href="">Hãng <i className="fa fa-chevron-down"></i></a>
                            <div className="mega-menu">
                                {brandsList.map((item) => (
                                    <div className="subitem" key={item.id}>
                                        <a href="#!">{item.name}</a>
                                    </div>
                                ))}
                            </div>
                        </li>
                        <li className="nav-item"><a href="">Khuyến mãi</a></li>
                        <li className="nav-item"><a href="">Tin tức</a></li>
                    </ul>
                </div>
            </nav>
        </header>
    </>);
}