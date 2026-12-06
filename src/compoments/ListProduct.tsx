

import {useEffect} from "react";
import {useDispatch, useSelector} from "react-redux";
import {load} from "../store/slice/ProductSlice";
import '../styles/product-list.css';
import useAPI from "../hook/useAPI";
import {Link, useNavigate} from "react-router-dom";
import {wishList} from "../types/wish-list";


export default function ListProduct(){

    const navigate = useNavigate();
    const { data, loading, error } = useAPI("/products.json");

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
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
           return
        }
        const newList = JSON.parse(localStorage.getItem("wish-list"));

            if(isExistWishListId(uid) == true){
                for(let i = 0; i < newList.length; i++) {
                    if (newList[i].uid == uid && !newList[i].listPId.includes(pid)) {
                       newList[i].listPId.push(pid);
                   }
                }
            }
            else{
                newWP.listPId.push(pid);
                newList.push(newWP);


        }

        localStorage.setItem("wish-list",JSON.stringify(newList));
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
                <a href="#" className="product-card" style={{ textDecoration: 'none' }}>
                    <img src={product.images[0]} alt="Giày Nike Air Force 1" />
                    <h3>{product.name}</h3>
                    <div className="price">{product.price.toLocaleString("vi-VN") + " đ"}</div>

                    <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button type="button" className="btn-buy" onClick={() =>addWishList(product.id)}>
                            <i className="fa fa-shopping-cart" ></i> Thêm vào giỏ hàng
                        </button>
                        <button type="button" className="btn" style={{ margin: 0, width: '100%', background: '#ff4d4f' }}>
                            Mua ngay
                        </button>
                    </div>
                </a>


                ))}
            </div>
        </div>
    </>);
}