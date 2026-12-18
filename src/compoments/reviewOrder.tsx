import {Link, useNavigate, useParams} from "react-router-dom";
import "../styles/ReviewOrder.css";
import useAPI from "../hook/useAPI";
import {ReviewOrder} from "../types/Review";
export default function ReviewOrder() {
    const navigate = useNavigate();
    const { data, loading, error } = useAPI("/products.json");
    const { orderId } = useParams();
    const uid = getUserId();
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
            if(list[i].order_id == orderId  ){
                re.push(list[i]);
            }
        }
        return re;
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
    return (
        <section className="review-page">
            <div className="review-header">
                <h1>Đánh giá đơn hàng #{orderId}</h1>
                <Link to="/profile?tab=orders" className="review-back-link">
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


                        <div className="review-actions">
                            {item.isReviewed == true? (
                                <>
                                <button type="button"  className="review-btn-submit-Reviewed">
                                    Đã đánh giá
                                </button>

                                </>
                            ):(
                            <button type="button" onClick={() => navigate(`/review-single/${orderId}/${item.product_id}`)} className="review-btn-submit">
                                Đánh giá
                            </button>
                                )};
                        </div>
                        {item.isReviewed == true && (
                            <span className="review-star-bottom-left">{item.star} ★</span>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}
