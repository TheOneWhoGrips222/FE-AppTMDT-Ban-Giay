import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { dataProduct } from "../data/products";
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
    return (
        <section className="pd">
            <div className="container">
                <nav className="pd-breadcrumb">
                    <Link to="/">Trang chủ</Link> / <Link to="/products">Sản phẩm</Link> / {product.name}
                </nav>
                <div className="pd-main">
                    <h1>{product.name}</h1>
                </div>
            </div>
        </section>
    );
}