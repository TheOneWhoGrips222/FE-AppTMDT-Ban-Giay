import { useSelector } from "react-redux";
import ProductCard from "./ProductCard";

export default function FeaturedProducts() {
    const products = useSelector((s: any) => s.products);
    return (
        <section className="best-sellers section-padding bg-light">
            <div className="container">
                <h2 className="section-title">Sản Phẩm Nổi Bật</h2>
                <div className="product-grid">
                    {products.filter((p: any) => p.isFeatured).map((p: any) => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            </div>
        </section>
    );
}