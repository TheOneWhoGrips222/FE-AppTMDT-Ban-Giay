import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { dataProduct } from "../data/products";
import { brandsList } from "../data/brands";
import { categoriesList } from "../data/categories";
import { addToCart } from "../store/slice/CartSlice";
import ProductCard from "../compoments/ProductCard";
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
    return <ProductView key={product.id} product={product} list={list} />;
}

function ProductView({ product, list }: { product: any; list: any[] }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [mainImg, setMainImg] = useState(product.images[0]);
    const colors = [...new Set(product.variants.map((v: any) => v.color))] as string[];
    const [color, setColor] = useState<string>(colors[0]);
    const [size, setSize] = useState<number | null>(null);
    const [qty, setQty] = useState(1);
    const [msg, setMsg] = useState("");
    const [tab, setTab] = useState<"desc" | "spec">("desc");

    const brand = brandsList.find((b) => b.id === product.brand_id);
    const category = categoriesList.find((c) => c.id === product.category_id);
    const totalStock = product.variants.reduce((s: number, v: any) => s + v.stock, 0);
    const discount = product.oldPrice > product.price
        ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;

    const variantsOfColor = product.variants.filter((v: any) => v.color === color);
    const variant = variantsOfColor.find((v: any) => v.size === size);

    const related = list
        .filter((p: any) => p.id !== product.id &&
            (p.brand_id === product.brand_id || p.category_id === product.category_id))
        .slice(0, 4);

    const handleAdd = (): boolean => {
        if (!variant) { setMsg("Vui lòng chọn size"); return false; }
        dispatch(addToCart({ product, variant, quantity: qty }));
        setMsg("Đã thêm vào giỏ hàng ✓");
        return true;
    };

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

                        <div className="pd-option">
                            <b>Màu:</b>
                            {colors.map((c) => (
                                <button key={c} className={c === color ? "active" : ""}
                                        onClick={() => { setColor(c); setSize(null); setQty(1); setMsg(""); }}>{c}</button>
                            ))}
                        </div>
                        <div className="pd-option">
                            <b>Size:</b>
                            {variantsOfColor.map((v: any) => (
                                <button key={v.id} disabled={v.stock === 0}
                                        className={v.size === size ? "active" : ""}
                                        onClick={() => { setSize(v.size); setQty(1); setMsg(""); }}>{v.size}</button>
                            ))}
                        </div>
                        {variant && <p className="pd-stockline">Còn {variant.stock} sản phẩm</p>}

                        <div className="pd-qty">
                            <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                            <span>{qty}</span>
                            <button onClick={() => setQty((q) => Math.min(variant?.stock ?? 1, q + 1))}>+</button>
                        </div>
                        {msg && <p className="pd-msg">{msg}</p>}
                        <div className="pd-actions">
                            <button className="btn btn-primary" onClick={handleAdd}>Thêm vào giỏ</button>
                            <button className="btn btn-secondary" onClick={() => handleAdd() && navigate("/cart")}>Mua ngay</button>
                        </div>
                    </div>
                </div>

                <div className="pd-tabs">
                    <div className="pd-tab-head">
                        <button className={tab === "desc" ? "active" : ""} onClick={() => setTab("desc")}>Mô tả</button>
                        <button className={tab === "spec" ? "active" : ""} onClick={() => setTab("spec")}>Thông số</button>
                    </div>
                    <div className="pd-tab-body">
                        {tab === "desc" ? (
                            <p>{product.description}</p>
                        ) : (
                            <table>
                                <tbody>
                                <tr><td>Thương hiệu</td><td>{brand?.name}</td></tr>
                                <tr><td>Loại giày</td><td>{category?.name}</td></tr>
                                <tr><td>Màu sắc</td><td>{colors.join(", ")}</td></tr>
                                <tr><td>Size có sẵn</td><td>{[...new Set(product.variants.map((v: any) => v.size))].join(", ")}</td></tr>
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {related.length > 0 && (
                    <div className="pd-related">
                        <h2 className="section-title">Sản phẩm liên quan</h2>
                        <div className="product-grid">
                            {related.map((p: any) => <ProductCard key={p.id} product={p} />)}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}