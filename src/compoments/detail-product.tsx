import '../styles/product-detail.css';
import {useParams} from "react-router-dom";
import useAPI from "../hook/useAPI";
import {useState} from "react";
export default function DetailProduct(){
const[activeImage, setActiveImage]=useState(0);
  const {id} = useParams();
    const { data, loading, error } = useAPI("/products.json");

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }

    let product = null;
    if (data) {
        for (let i = 0; i < data.length; i++) {
            if (String(data[i].id) === id) {
                product = data[i];
                break;
            }
        }

    }
    if (product === null) {
        return <div>Không tìm thấy sản phẩm</div>;
    }
    let mainImage = "";
    if (product.images.length > 0) {
        mainImage = product.images[activeImage];
    }
    else {
        mainImage = product.images[0];
    }



    return (<>
        <main>
            <section className="product-info">
                <div className="product-detail">
                    <div className="image">
                        <img
                            className="main-img"
                            src={mainImage}
                            alt={product.name}
                        />

                        <div className="sub-images">
                            {product.images.map((imgUrl, index) => {
                                let subClass = "sub-img";
                                if (index === activeImage) {
                                    subClass = "sub-img active";
                                }

                                return (
                                    <img
                                        key={index}
                                        src={imgUrl}
                                        alt={product.name + " - " + String(index + 1)}
                                        className={subClass}
                                        onClick={() => {
                                            setActiveImage(index);
                                        }}
                                    />
                                );
                            })}
                        </div>
                    </div>
                    <div className="details">
                        <h2>{product.name}</h2>

                        <p className="price">{product.price.toLocaleString("vi-VN")}₫</p>
                        {product.oldPrice !== undefined && (
                            <p className="old-price">
                                {product.oldPrice.toLocaleString("vi-VN")}₫
                            </p>
                        )}

                        <p className="desc">
                            {product.description}
                        </p>

                        <div className="size-selector">
                            <span className="size-label">Chọn size (EU):</span>
                            <div className="size-list">
                                {product.variants.map((variant, index) => {
                                    let buttonClassName = "size-btn";
                                    if (index === 0) {
                                        buttonClassName = "size-btn active";
                                    }

                                    return (
                                        <button
                                            key={variant.id}
                                            type="button"
                                            className={buttonClassName}
                                        >
                                            {variant.size}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="buttons">
                            <button type="button" className="btn add-cart">
                                <i className="fa fa-shopping-cart"></i> Thêm vào giỏ
                            </button>
                            <button type="button" className="btn buy-now">
                                <i className="fa fa-bolt"></i> Mua ngay
                            </button>
                            <button type="button" className="btn favorite">
                                <i className="fa fa-heart"></i> Yêu thích
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="product-features">
                <h3>Đặc điểm nổi bật</h3>
                <ul>
                    <li>Chất liệu da cao cấp bền bỉ, giữ form tốt và dễ dàng vệ sinh.</li>
                    <li>Công nghệ đệm khí êm ái giúp giảm chấn, thoải mái khi di chuyển nhiều.</li>
                    <li>Thiết kế thoáng khí ở mũi giày giúp hạn chế hầm bí.</li>
                    <li>Đế ngoài bằng cao su nguyên khối với rãnh chống trượt bám đường tốt.</li>
                    <li>Cam kết chính hãng 100%, hỗ trợ đổi size trong vòng 7 ngày.</li>
                </ul>
            </section>
        </main>
    </>)
}