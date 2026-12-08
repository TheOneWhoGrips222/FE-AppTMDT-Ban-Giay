

import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {load} from "../store/slice/ProductSlice";
import '../styles/product-list.css';
import useAPI from "../hook/useAPI";
import {Link, useNavigate} from "react-router-dom";
import {wishList} from "../types/wish-list";


export default function ListProduct(){
    const [wl , setwl] = useState([]);
    const navigate = useNavigate();
    const { data, loading, error } = useAPI("/products.json");
    useEffect(() => {
        const uid = getUserId();
        setwl(loadWishList(uid));
    }, []);
    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }

    function isProductInWishList(listPId: number[], pid: number): boolean {
        for (let i = 0; i < listPId.length; i++) {
            if (listPId[i] === pid) {
                return true;
            }
        }
        return false;
    }

    function getUserId() {
        let uid ;
        if (localStorage.getItem("id") == null) {
            uid = Number(sessionStorage.getItem("id"));
        } else {
            uid = Number(localStorage.getItem("id"));
        }
        return uid;
    }

    function loadWishList(uid:number) {
        if (uid == null) {
            return [];
        }
        const raw = localStorage.getItem("wish-list");
        if (raw == null) {
            return [];
        }
        const list: wishList[] = JSON.parse(raw);
        for (let i = 0; i < list.length; i++) {
            if (list[i].uid === uid) {
                return list[i].listPId;
            }
        }
        return [];
    }

    function checkLogin() {
        if (localStorage.getItem("id") == null && sessionStorage.getItem("id") == null) {
            return false;
        }
        return true;
    }

    function isExistWishListId(uid : number){
        const wlList = JSON.parse(localStorage.getItem("wish-list"));
        for (let i = 0 ;i < wlList.length ; i++){
            if(wlList[i].uid === uid ){
                return true;
            }

        }
        return false;
    }
    function addWishList(pid : number){
        if(checkLogin() == false){
            navigate("/login");
            return;
        }
        let uid ;
        if (localStorage.getItem("id") == null) {
            uid = Number(sessionStorage.getItem("id"));
        } else {
            uid = Number(localStorage.getItem("id"));
        }

        const newWP : wishList = {
            uid: uid,
            listPId: []
        };
        if(localStorage.getItem("wish-list") == null){
            newWP.listPId.push(pid);
           localStorage.setItem("wish-list",JSON.stringify([newWP]));
            setwl([pid]);
           return
        }
        const newList = JSON.parse(localStorage.getItem("wish-list"));

            if(isExistWishListId(uid) == true){
                for(let i = 0; i < newList.length; i++) {
                    if (newList[i].uid == uid ) {
                        if(isProductInWishList(newList[i].listPId,pid)){
                           const raw = [];
                            for (let j = 0; j < newList[i].listPId.length; j++) {
                                if (newList[i].listPId[j] !== pid) {
                                    raw.push(newList[i].listPId[j]);
                                }
                                newList[i].listPId = raw;
                            }
                        }
                        else {
                            newList[i].listPId.push(pid);
                        }

                   }
                }
            }
            else{
                newWP.listPId.push(pid);
                newList.push(newWP);


        }

        localStorage.setItem("wish-list",JSON.stringify(newList));

        const updatedPIds: number[] = [];
        const currentList = loadWishList(uid);
        for (let i = 0; i < currentList.length; i++) {
            updatedPIds.push(currentList[i]);
        }
        setwl(updatedPIds);
    }


    return (<>
        <div className="shop-main">
            <div className="shop-header">
                <h1>Tất cả giày</h1>
                <div className="sort-box">
                    <label>Sắp xếp:</label>
                    <select>
                        <option>Mới nhất</option>
                        <option>Bán chạy</option>
                        <option>Giá tăng dần</option>
                        <option>Giá giảm dần</option>
                    </select>
                </div>
            </div>

            <div className="shop-product-grid">
                {data.map((product) => (
                <Link to={"/product-detail/" + product.id} className="product-card" style={{ textDecoration: 'none' }}>
                    <button type="button"  aria-label="Yêu thích"  className={isProductInWishList(wl, product.id) ? "btn-wishlist active" : "btn-wishlist"} onClick={(e) => { e.preventDefault(); e.stopPropagation(); addWishList(product.id); }}>
                        <i className="fa fa-heart"></i>
                    </button>
                    <img src={product.images[0]} alt="Giày Nike Air Force 1" />
                    <h3>{product.name}</h3>
                    <div className="price">{product.price.toLocaleString("vi-VN") + " đ"}</div>

                    <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button type="button" className="btn-buy" >
                            <i className="fa fa-shopping-cart" ></i> Thêm vào giỏ hàng
                        </button>
                        <button type="button" className="btn" style={{ margin: 0, width: '100%', background: '#ff4d4f' }}>
                            Mua ngay
                        </button>
                    </div>
                </Link>


                ))}
            </div>
        </div>
    </>);
}