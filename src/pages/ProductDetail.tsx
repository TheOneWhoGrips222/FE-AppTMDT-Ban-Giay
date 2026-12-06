import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { dataProduct } from "../data/products";
import { brandsList } from "../data/brands";
import { categoriesList } from "../data/categories";
import { formatVND } from "../utils/format";
import "../styles/ProductDetail.css";

export default function ProductDetail() {
    const { id } = useParams();
    const stored = useSelector((s: any) => s.products);
    const list = stored?.length ? stored : dataProduct;
    const product = list.find((p: any) => p.id === Number(id));

    if (!product) {
        return (
            <div className="container pd-notfound">
                <h2>Không tìm thấy sản phẩm</h2>
                <Link to="/products">← Quay lại danh sách</Link>
            </div>
        );
    }
    return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }: { product: any }) {
    const [mainImg, setMainImg] = useState(product.images[0]);

    const brand = brandsList.find((b) => b.id === product.brand_id);
    const category = categoriesList.find((c) => c.id === product.category_id);
    const totalStock = product.variants.reduce((s: number, v: any) => s + v.stock, 0);
    const discount = product.oldPrice > product.price
        ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

    return (
        <section className="pd">
            <div className="container">
                <nav className="pd-breadcrumb">
                    <Link to="/">Trang chủ</Link> / <Link to="/products">Sản phẩm</Link> / {product.name}
                </nav>

                <div className="pd-main">
                    <div className="pd-gallery">
                        <img className="pd-main-img" src={mainImg} alt={product.name} />
                        <div className="pd-thumbs">
                            {product.images.map((img: string) => (
                                <img key={img} src={img} alt="" onClick={() => setMainImg(img)}
                                     className={img === mainImg ? "active" : ""} />
                            ))}
                        </div>
                    </div>

                    <div className="pd-info">
                        <h1>{product.name}</h1>
                        <p className="pd-meta">Hãng: <b>{brand?.name}</b> | Loại: <b>{category?.name}</b></p>
                        <div className="pd-price">
                            <strong>{formatVND(product.price)}</strong>
                            {discount > 0 && (
                                <>
                                    <del>{formatVND(product.oldPrice)}</del>
                                    <span className="pd-badge">-{discount}%</span>
                                </>
                            )}
                        </div>
                        <p className={totalStock > 0 ? "pd-instock" : "pd-outstock"}>
                            {totalStock > 0 ? `Còn hàng (${totalStock} sản phẩm)` : "Hết hàng"}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}