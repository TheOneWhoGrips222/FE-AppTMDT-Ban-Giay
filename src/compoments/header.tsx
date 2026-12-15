import '../styles/header.css';
import {Link, useNavigate} from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import {useState} from "react";


type UserItem = {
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

export default function Header(){
    const [NameFilter, setNameFilter] = useState("");
    const brands = useSelector((state:any)=>state.brands )
    const categories = useSelector((state:any)=>state.categories)
    const cartCount = useSelector((state: RootState) =>
        state.cart.reduce((total, item) => total + item.quantity, 0)
    );
const navigate = useNavigate();
    function isLogin(){
        if(localStorage.getItem("id") !== null){

            return true;
        }
        else if(sessionStorage.getItem("id") !== null){
            return true;
        }
        return false;
    }

    function findNameById(a){
        const users = localStorage.getItem("users");
        if(users === null ){
            return false;
        }
        const listU :UserItem[] = JSON.parse(users);
        for(let i=0; i < listU.length; i++){
            if(listU[i].id == a){
                avatar = listU[i].avatar;
                return listU[i].loginName;
            }
        }
    }

    function logout(){
        localStorage.removeItem("id");
        sessionStorage.removeItem("id");
        window.location.reload();
    }


    let uid = null;

    if (localStorage.getItem("id") != null) {
        uid = localStorage.getItem("id");
    }
    else if (sessionStorage.getItem("id") != null) {
        uid = sessionStorage.getItem("id");
    }
    else {
        uid = null;
    }
    let avatar = "";
    let user = findNameById(uid);



    return (<>
        <header className="header">
            <div className="header__top-bar">
                <div className="container">
                    <span><i className="fa fa-phone"></i> Hỗ trợ Kỹ thuật: 1900.1234</span>
                    <span className="spacer"></span>
                    {isLogin() === true ?
                        <>
                            <div className="user_box">
                                <Link to="/profile" className="user_profile_link">
                                    <img className="user_avatar" src={avatar} alt="avatar" />
                                    <span className="user_name">{user}</span>
                                </Link>
                                <Link to="/login" onClick={logout}>Đăng xuất</Link>
                            </div>
                        </>
                        : <><Link to="/login">Đăng nhập</Link>
                            <Link to="/register">Đăng ký</Link>
                        </> }


                </div>
            </div>
            <div className="header__main">
                <div className="container">
                    <Link to="/" className="header__logo">
                        <img src="/logo.png" alt="TTB"/>
                    </Link>
                    <div className="header__search">
                        <input type="text" value ={NameFilter} onChange={(e) => setNameFilter(e.target.value)} placeholder="Tìm kiếm giày Adidas, Nike, Sneaker..."/>
                        <button onClick={() => navigate("/product-list", { state: { search: NameFilter } })}><i className="fa fa-search"></i></button>
                    </div>
                    <div className="header__actions">
                        <Link to="/profile"><i className="fa fa-user"></i> Tài khoản</Link>
                        <Link to="/wish-list"><i className="fa fa-heart"></i> Yêu thích</Link>
                        <Link to="/cart"><i className="fa fa-shopping-cart"></i> Giỏ hàng ({cartCount})</Link>
                    </div>
                </div>
            </div>
            <nav className="header__nav">
                <div className="container">
                    <ul>
                        <li className="nav-item has-megamenu">
                            <Link to="/product-list">Loại giày <i className="fa fa-chevron-down"></i></Link>
                            <div className="mega-menu">
                                {categories.map((item) => (
                                    <div className="subitem" key={item.id}>
                                        <Link to="/product-list" state={{ category: item.id }}> {item.name} </Link>
                                    </div>
                                ))}
                            </div>
                        </li>

                        <li className="nav-item has-megamenu">
                            <Link to="/product-list">Hãng <i className="fa fa-chevron-down"></i></Link>
                            <div className="mega-menu">
                                {brands.map((item) => (
                                    <div className="subitem" key={item.id}>
                                        <Link to="/product-list" state={{ brand: item.id }}> {item.name} </Link>
                                    </div>
                                ))}
                            </div>
                        </li>
                        <li className="nav-item">
                            <Link to="/about">Về chúng tôi</Link>
                        </li>
                    </ul>
                </div>
            </nav>
        </header>
    </>)
}
