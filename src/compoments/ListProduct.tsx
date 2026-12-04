

import {useEffect} from "react";
import {useDispatch, useSelector} from "react-redux";
import {load} from "../store/slice/ProductSlice";
import '../styles/product-list.css';
import useAPI from "../hook/useAPI";
export default function ListProduct(){
    const { data, loading, error } = useAPI("/products.json");

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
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
                        <button type="button" className="btn-buy">
                            <i className="fa fa-shopping-cart"></i> Thêm vào giỏ hàng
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