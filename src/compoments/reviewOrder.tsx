import { Link, useParams } from "react-router-dom";
import "../styles/ReviewOrder.css";
import useAPI from "../hook/useAPI";

export default function ReviewOrder() {
    const { data, loading, error } = useAPI("/products.json");
    const { orderId } = useParams();
    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }
    function getListProductOrder(){
        let re = [];
        const list : ReviewOrder[] = JSON.parse(localStorage.getItem("reviews"));
        for (let i = 0; i < list.length; i++) {
            if(list[i].order_id == Number(orderId)){
                re.push(list[i]);
            }
        }
        return re;
    }

    return (
        <section className="review-page">
            <div className="review-header">
                <h1>Đánh giá đơn hàng #{orderId}</h1>
                <Link to="/orders" className="review-back-link">
                    ← Quay lại đơn hàng
                </Link>
            </div>

            <div className="review-list">
                {getListProductOrder().map((item) => (
                    <article
                        className="review-card"
                        key={item.product_id}
                    >
                        <div className="review-product">
                            <img src={item.image_url} alt={item.product_name} />
                            <div className="review-product-info">
                                <h3>{item.product_name}</h3>
                                <p>
                                    Size: {item.size} | Màu: {item.color} | Số lượng: {item.quanlity}
                                </p>
                            </div>
                        </div>

                        <div className="review-stars-row">
                            <label
                                htmlFor={`star-${item.product_id}`}
                                className="review-stars-label"
                            >
                                Chất lượng sản phẩm:
                            </label>
                            <select
                                id={`star-${item.product_id}`}
                                className="review-select"
                                defaultValue={5}
                            >
                                <option value={5}>5 ★</option>
                                <option value={4}>4 ★</option>
                                <option value={3}>3 ★</option>
                                <option value={2}>2 ★</option>
                                <option value={1}>1 ★</option>
                            </select>
                        </div>

                        <textarea
                            className="review-textarea"
                            rows={3}
                            placeholder={`Chia sẻ cảm nhận của bạn về ${item.product_name}...`}
                        />

                        <div className="review-actions">
                            <button type="button" className="review-btn-submit">
                                Gửi đánh giá
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
