import { Link } from "react-router-dom";
import { formatVND } from "../utils/format";

export default function ProductCard({ product }: { product: any }) {
    return (
        <div className="product-card">
            <img src={product.images[0]} alt={product.name} />
            <h3>{product.name}</h3>
            <div className="price">{formatVND(product.price)}</div>
            <Link to={`/products/${product.id}`} className="btn btn-secondary">Xem chi tiết</Link>
        </div>
    );
}