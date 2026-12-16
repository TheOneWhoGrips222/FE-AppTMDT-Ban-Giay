import {Link, useNavigate, useParams} from "react-router-dom";
import "../styles/ReviewOrder.css";
import {useState} from "react";
import useAPI from "../hook/useAPI";
import {ReviewOrder} from "../types/Review";

export default function ReviewSingle() {
    const { orderId, productId } = useParams();
    const [star, setStar] = useState(5);
    const[content, setContent] = useState("");
    const navigate = useNavigate();

    const { data, loading, error } = useAPI("/products.json");
    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }

    function changeReviewStatus(){
        let re = [];
        const raw = localStorage.getItem("reviews");
        const list = JSON.parse(raw);
        for (let i = 0; i < list.length; i++) {
            if(list[i].product_id === Number(productId) && list[i].order_id === orderId){
                let newrR : ReviewOrder = {
                    id: list[i].id,
                    user_id : list[i].user_id,
                    order_id : list[i].order_id,
                    product_id : list[i].product_id,
                    product_name : list[i].product_name,
                    size: list[i].size,
                    color: list[i].color,
                    image_url: list[i].image_url,
                    star: star,
                    content: content,
                    quanlity:list[i].quanlity,
                    date: list[i].date,
                    isReviewed:true
                }
                re.push(newrR);
            }
            else{
                re.push(list[i]);
            }
        }
        localStorage.setItem("reviews", JSON.stringify(re));
        navigate("/review/" + orderId);
    }

    function getProductReview(): ReviewOrder{

        const raw = localStorage.getItem("reviews");
        if (raw == null) {
            return null
        }
        const list = JSON.parse(raw);
        for(let i = 0; i < list.length; i++) {
            if(list[i].product_id === Number(productId) && list[i].order_id === orderId) {
                return list[i];
            }
        }
        return null;
    }
    const rproduct = getProductReview();



    return (
        <section className="review-page">
            <div className="review-header">
                <h1>Đánh giá sản phẩm #{productId}</h1>
                <Link to={"/review/" + orderId } className="review-back-link">
                    ← Quay lại
                </Link>
            </div>

            <article className="review-card">
                <div className="review-product">
                    <img src={rproduct.image_url} alt={rproduct.product_name} />
                    <div className="review-product-info">
                        <h3>{rproduct.product_name}</h3>
                        <p>Size: {rproduct.size} - | Màu: {rproduct.color}</p>
                    </div>
                </div>

                <div className="review-stars-row">
                    <label htmlFor="single-review-star" className="review-stars-label">
                        Chất lượng sản phẩm:
                    </label>
                    <select id="single-review-star" value={star} onChange={(e)=>setStar(Number(e.target.value))} className="review-select">
                        <option value={5}>5 ★</option>
                        <option value={4}>4 ★</option>
                        <option value={3}>3 ★</option>
                        <option value={2}>2 ★</option>
                        <option value={1}>1 ★</option>
                    </select>
                </div>

                <textarea className="review-textarea" rows={4} value={content} onChange={(e)=>setContent(e.target.value)} placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                />

                <div className="review-actions">
                    <button type="button" onClick={changeReviewStatus} className="review-btn-submit">
                        Gửi đánh giá
                    </button>
                </div>
            </article>
        </section>
    );
}