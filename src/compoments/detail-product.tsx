import '../styles/product-detail.css';
import '../styles/CartToast.css';
import {Link, useNavigate, useParams} from "react-router-dom";
import useAPI from "../hook/useAPI";
import {useEffect, useState, type MouseEvent} from "react";
import {useDispatch, useSelector} from "react-redux";
import { checkLogin, getUserId, isExistWishListId, isProductInWishList, loadWishList, } from "./ListProduct";
import {wishList} from "../types/wish-list";
import {addToCart} from "../store/slice/CartSlice";
import {buildCartItem, findFirstAvailableVariant, findMatchingVariant} from "../utils/cartHelper";
import {Product} from "../types/product";
import {Comments} from "../types/comments";
import {ReviewOrder} from "../types/Review";
import SizeTable from "./sizeTable";

const REVIEWS_STEP = 3;
const COMMENTS_STEP = 3;


export default function DetailProduct(){

    const[activeImage, setActiveImage]=useState(0);
    const [zoomLevel, setZoomLevel] = useState(1);
    const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
    const {id} = useParams();
    const[Colors , setColor] = useState([]);
    const[Sizes, setSize]=useState([]);
    const [selectedSize, setSelectedSize] = useState("");
    const [selectedColor, setSelectedColor] = useState("");
    const [cartMessage, setCartMessage] = useState("");
    const [cartError, setCartError] = useState("");
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [wl, setwl] = useState<number[]>([]);
    const[commentList,setCommentList]=useState<Comments[]>([]);
    const[commentContent, setCommentContent]=useState("");
    const[commentMessage, setCommentMessage]=useState("");
    const[anonymous, setAnonymous] = useState(false);
    const[filterCmt, setFilterCmt]=useState("new");
    const[filterReview, setFilterReview]=useState("new");
    const [filterStar, setFilterStar]=useState("all");
    const [visibleReviewCount, setVisibleReviewCount] = useState(REVIEWS_STEP);
    const [visibleCommentCount, setVisibleCommentCount] = useState(COMMENTS_STEP);
    const brands = useSelector((state:any)=>state.brands );
    const categories = useSelector((state:any)=>state.categories);
    const { data, loading, error } = useAPI("/products.json");

    let product = null;
    if (data) {
        for (let i = 0; i < data.length; i++) {
            if (String(data[i].id) === id) {
                product = data[i];
                break;
            }
        }

    }

    useEffect(() => {
        setZoomLevel(1);
        setZoomOrigin({ x: 50, y: 50 });
    }, [id, activeImage]);

    useEffect(() => {
        setVisibleReviewCount(REVIEWS_STEP);
    }, [id, filterStar, filterReview]);

    useEffect(() => {
        setVisibleCommentCount(COMMENTS_STEP);
    }, [id, filterCmt]);

    useEffect(() => {
        if (localStorage.getItem("comments") == null) {
            localStorage.setItem("comments", JSON.stringify([]));
        }
        const list = JSON.parse(localStorage.getItem("comments"));
        setCommentList(list);
    }, []);

    useEffect(() => {
        const uid = getUserId();
        setwl(loadWishList(uid));
        if (product == null) {
            setColor([]);
            setSize([]);
            return;
        }

        const listC: string[] = [];
        const listS: string[] = [];

        for (let i = 0; i < product.variants.length; i++) {
            const variant = product.variants[i];
            if (variant.stock > 0) {
                if (variant.color && listC.includes(variant.color) === false) {
                    listC.push(variant.color);
                }
                const sizeText = String(variant.size);
                if (listS.includes(sizeText) === false) {
                    listS.push(sizeText);
                }
            }
        }

        setColor(listC);
        setSize(listS);

        const firstVariant = findFirstAvailableVariant(product.variants);
        if (firstVariant !== null) {
            setSelectedSize(String(firstVariant.size));
            setSelectedColor(firstVariant.color);
        } else {
            setSelectedSize("");
            setSelectedColor("");
        }
        setActiveImage(0);
        setCartMessage("");
        setCartError("");
    }, [id,data]);

    useEffect(() => {
        if (cartMessage === "" && cartError === "") {
            return;
        }
        const timer = setTimeout(() => {
            setCartMessage("");
            setCartError("");
        }, 2500);
        return () => clearTimeout(timer);
    }, [cartMessage, cartError]);

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }

    if (product === null) {
        return <div>Không tìm thấy sản phẩm</div>;
    }
    let mainImage = "";
    if (product.images.length > 0) {
        if (activeImage < product.images.length) {
            mainImage = product.images[activeImage];
        } else {
            mainImage = product.images[0];
        }
    }


    function findCategoryName(id: number) {
        for (let i = 0; i < categories.length; i++) {
            if(categories[i].id === id) {
                return categories[i].name;
            }
        }
    }
    function findBrandName(id: number) {
        for (let i = 0; i < brands.length; i++) {
            if(brands[i].id === id) {
                return brands[i].name;
            }
        }
    }

    function addWishList(pid : number){
        if(checkLogin() == false){
            navigate("/login");
            return;
        }
        let uid ;
        if (localStorage.getItem("id") == null) {
            uid = Number(sessionStorage.getItem("id"));
        } else {
            uid = Number(localStorage.getItem("id"));
        }

        const newWP : wishList = {
            uid: uid,
            listPId: []
        };
        if(localStorage.getItem("wish-list") == null){
            newWP.listPId.push(pid);
            localStorage.setItem("wish-list",JSON.stringify([newWP]));
            setwl([pid]);
            return
        }
        const newList = JSON.parse(localStorage.getItem("wish-list"));

        if(isExistWishListId(uid) == true){
            for(let i = 0; i < newList.length; i++) {
                if (newList[i].uid == uid ) {
                    if(isProductInWishList(newList[i].listPId,pid)){
                        const raw = [];
                        for (let j = 0; j < newList[i].listPId.length; j++) {
                            if (newList[i].listPId[j] !== pid) {
                                raw.push(newList[i].listPId[j]);
                            }
                            newList[i].listPId = raw;
                        }
                    }
                    else {
                        newList[i].listPId.push(pid);
                    }

                }
            }
        }
        else{
            newWP.listPId.push(pid);
            newList.push(newWP);


        }

        localStorage.setItem("wish-list",JSON.stringify(newList));

        const updatedPIds: number[] = [];
        const currentList = loadWishList(uid);
        for (let i = 0; i < currentList.length; i++) {
            updatedPIds.push(currentList[i]);
        }
        setwl(updatedPIds);
    }

    function handleSelectSize(sizeItem: string) {
        setSelectedSize(sizeItem);
        setCartMessage("");
        setCartError("");
    }

    function handleSelectColor(colorItem: string) {
        setSelectedColor(colorItem);
        setCartMessage("");
        setCartError("");

        if (product !== null && Array.isArray(product.variants) && Array.isArray(product.images)) {
            let colorImage = "";
            for (let i = 0; i < product.variants.length; i++) {
                if (product.variants[i].color === colorItem && product.variants[i].image) {
                    colorImage = product.variants[i].image;
                    break;
                }
            }
            if (colorImage !== "") {
                for (let j = 0; j < product.images.length; j++) {
                    if (product.images[j] === colorImage) {
                        setActiveImage(j);
                        break;
                    }
                }
            }
        }
    }

    const currentVariant = findMatchingVariant(product.variants, selectedSize, selectedColor);

    function handleCartAction(goToCheckout: boolean) {
        setCartMessage("");
        setCartError("");

        if (currentVariant === null) {
            setCartError("Size " + selectedSize + " - Màu " + selectedColor + " hiện đã hết hàng.");
            return;
        }

        const cartItem = buildCartItem(product, currentVariant);

        if (goToCheckout) {
            navigate("/checkout", {
                state: { buyNowItem: cartItem }
            });
        } else {
            dispatch(addToCart(cartItem));
            setCartMessage("Đã thêm vào giỏ hàng.");
        }
    }

    function relateProductList() {
        let re : Product[] = [];
        let count = 0;
        if(data == null || product == null) {
            return [];
        }
        for(let i = data.length - 1; i >= 0; i--) {
            if(count < 6) {
                if ((data[i].brand_id === product.brand_id) && (data[i].id !== product.id)) {
                    re.push(data[i]);
                    count++;
                }
            }

        }
        return re ;
    }

    function addComment(){
        if (localStorage.getItem("comments") == null) {
            localStorage.setItem("comments", JSON.stringify([]));
        }

        if(checkLogin() == false){
            navigate("/login");
            return;
        }

        let uid = Number(sessionStorage.getItem("id"));
        let pid = product.id;
        let content = commentContent;
        let list = JSON.parse(localStorage.getItem("comments"));
        let newComment :Comments = {
            id : list.length + 1 ,
            user_id : uid,
            product_id : pid,
            content : content,
            date: new Date().toLocaleDateString("vi-VN"),
            isAnonymous: anonymous
        }
        list.push(newComment);
        localStorage.setItem("comments", JSON.stringify(list));
        setCommentList(list);
        setCommentContent("");
        setCommentMessage("Đã gửi thành công !");
    }


    function getUserName(a){
        const listUser = JSON.parse(localStorage.getItem("users"));
        for(let i = 0;i < listUser.length ; i++){
            if(listUser[i].id == a){
                return listUser[i].fullName;
            }
        }
    }

    function getAvatar(a){
        const listUser = JSON.parse(localStorage.getItem("users"));
        for(let i = 0;i < listUser.length ; i++){
            if(listUser[i].id == a){
                return listUser[i].avatar;
            }
        }
    }

    function filterComment(pid) {
        let re = [];

        for (let i = 0; i < commentList.length; i++) {
            if (commentList[i].product_id == pid) {
                re.push(commentList[i]);
            }
        }

        re = filter(re);
        return re;
    }

    function filter(arr: Comments[]) {
        let re = [...arr];
        if(filterCmt == "new"){
            return re.reverse();
        }
        re =arr;
        return re;

    }
function getListReviews(){
        let re = [];
        const raw = localStorage.getItem("reviews");
        if(raw == null || raw.length == 0){
            return [];
        }
        const list = JSON.parse(raw);
        for (let i = 0; i < list.length; i++) {
            if(list[i].product_id == id && list[i].isReviewed == true){
                re.push(list[i]);
            }
        }
        re = starFilter(re);
        re = reviewFilter(re);
        return re;
}
function starFilter(arr:ReviewOrder[]){
        let re = [];
        if(filterStar == "all"){
            return arr;
        }
        for(let i = 0; i < arr.length ; i++){
            if (String(arr[i].star) == filterStar){
                re.push(arr[i]);
            }
        }
        return re;
}
function reviewFilter(arr:ReviewOrder[]){
    let re = [...arr];
    if(filterReview == "new"){
        return re.reverse();
    }
    re =arr;
    return re;

}

    const filteredReviews = getListReviews();
    let visibleReviews = filteredReviews;
    if (filteredReviews.length > visibleReviewCount) {
        visibleReviews = filteredReviews.slice(0, visibleReviewCount);
    }

    let remainingReviews = filteredReviews.length - visibleReviews.length;
    if (remainingReviews < 0) {
        remainingReviews = 0;
    }

    const filteredComments = filterComment(product.id);
    let visibleComments = filteredComments;
    if (filteredComments.length > visibleCommentCount) {
        visibleComments = filteredComments.slice(0, visibleCommentCount);
    }

    let remainingComments = filteredComments.length - visibleComments.length;
    if (remainingComments < 0) {
        remainingComments = 0;
    }

    function handleZoomIn() {
        let nextZoom = zoomLevel + 0.5;
        if (nextZoom > 2.5) {
            nextZoom = 2.5;
        }
        setZoomLevel(nextZoom);
    }

    function handleZoomOut() {
        let nextZoom = zoomLevel - 0.5;
        if (nextZoom < 1) {
            nextZoom = 1;
        }
        setZoomLevel(nextZoom);
        if (nextZoom === 1) {
            setZoomOrigin({ x: 50, y: 50 });
        }
    }

    function handleResetZoom() {
        setZoomLevel(1);
        setZoomOrigin({ x: 50, y: 50 });
    }

    function handleToggleImageZoom(event: MouseEvent<HTMLImageElement>) {
        if (zoomLevel > 1) {
            handleResetZoom();
            return;
        }
        const rect = event.currentTarget.getBoundingClientRect();
        const xPercent = ((event.clientX - rect.left) / rect.width) * 100;
        const yPercent = ((event.clientY - rect.top) / rect.height) * 100;
        setZoomOrigin({ x: xPercent, y: yPercent });
        setZoomLevel(2);
    }

    function handleImageMouseMove(event: MouseEvent<HTMLDivElement>) {
        if (zoomLevel <= 1) {
            return;
        }
        const rect = event.currentTarget.getBoundingClientRect();
        let xPercent = ((event.clientX - rect.left) / rect.width) * 100;
        let yPercent = ((event.clientY - rect.top) / rect.height) * 100;
        if (xPercent < 0) {
            xPercent = 0;
        } else if (xPercent > 100) {
            xPercent = 100;
        }
        if (yPercent < 0) {
            yPercent = 0;
        } else if (yPercent > 100) {
            yPercent = 100;
        }
        setZoomOrigin({ x: xPercent, y: yPercent });
    }

    let mainImgClass = "main-img";
    if (zoomLevel > 1) {
        mainImgClass = "main-img is-zoomed";
    }
    const zoomPercentText = String(Math.round(zoomLevel * 100)) + "%";

    return (<>
        <main>
            <section className="product-info">
                <div className="product-detail">
                    <div className="image">
                        <div className="main-img-box" onMouseMove={handleImageMouseMove}>
                            <img
                                className={mainImgClass}
                                src={mainImage}
                                alt={product.name}
                                style={{
                                    transform: `scale(${zoomLevel})`,
                                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`
                                }}
                                onClick={handleToggleImageZoom}
                            />
                            <div className="zoom-controls" aria-label="Điều khiển phóng to thu nhỏ ảnh">
                                <button
                                    type="button"
                                    className="zoom-btn"
                                    disabled={zoomLevel <= 1}
                                    onClick={handleZoomOut}
                                    aria-label="Thu nhỏ ảnh"
                                    title="Thu nhỏ"
                                >
                                    <i className="fa-solid fa-magnifying-glass-minus"></i>
                                </button>
                                <button
                                    type="button"
                                    className="zoom-level-btn"
                                    onClick={handleResetZoom}
                                    title="Đặt lại kích thước gốc"
                                >
                                    {zoomPercentText}
                                </button>
                                <button
                                    type="button"
                                    className="zoom-btn"
                                    disabled={zoomLevel >= 2.5}
                                    onClick={handleZoomIn}
                                    aria-label="Phóng to ảnh"
                                    title="Phóng to"
                                >
                                    <i className="fa-solid fa-magnifying-glass-plus"></i>
                                </button>
                            </div>
                        </div>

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
                        <p className="product-meta">
                            <span>Hãng: <strong>{findBrandName(product.brand_id)}</strong></span> | <span>Loại : <strong>{findCategoryName(product.category_id)}</strong></span>
                        </p>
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
                            <span className="size-label">Chọn size :</span>
                            <div className="size-list">
                                {Sizes.map((sizeItem) => {
                                    let sizeClass = "size-btn";
                                    if (sizeItem === selectedSize) {
                                        sizeClass = "size-btn active";
                                    }
                                    if (selectedColor !== "" && findMatchingVariant(product.variants, sizeItem, selectedColor) === null) {
                                        sizeClass = sizeClass + " unavailable";
                                    }
                                    return (
                                        <button
                                            key={sizeItem}
                                            type="button"
                                            className={sizeClass}
                                            onClick={() => handleSelectSize(sizeItem)}
                                        >
                                            {sizeItem}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="color-selector">
                            <span className="color-label">Chọn màu:</span>
                            <div className="color-list">
                                {Colors.map((colorItem) => {
                                    let colorClass = "color-btn";
                                    if (colorItem === selectedColor) {
                                        colorClass = "color-btn active";
                                    }
                                    if (selectedSize !== "" && findMatchingVariant(product.variants, selectedSize, colorItem) === null) {
                                        colorClass = colorClass + " unavailable";
                                    }
                                    return (
                                        <button
                                            key={colorItem}
                                            type="button"
                                            className={colorClass}
                                            onClick={() => handleSelectColor(colorItem)}
                                        >
                                            {colorItem}
                                        </button>
                                    );
                                })}
                            </div>
                            {currentVariant === null && (
                                <p className="stock-status stock-status--out">
                                    Size {selectedSize} - Màu {selectedColor} hiện đã hết hàng
                                </p>
                            )}
                        </div>

                        <div className="buttons">
                            <button type="button" className="btn add-cart" onClick={() => handleCartAction(false)}>
                                <i className="fa fa-shopping-cart"></i> Thêm vào giỏ
                            </button>
                            <button type="button" className="btn buy-now" onClick={() => handleCartAction(true)}>
                                <i className="fa fa-bolt"></i> Mua ngay
                            </button>
                            <button
                                type="button"
                                className={isProductInWishList(wl, product.id) ? "btn favorite active" : "btn favorite"}
                                onClick={() => addWishList(product.id)}
                            >
                                <i className="fa fa-heart"></i> Yêu thích
                            </button>
                        </div>

                        {cartError !== "" && (
                            <div className="cart-toast cart-toast--error" role="alert">
                                <i className="fa fa-circle-exclamation"></i>
                                <span>{cartError}</span>
                            </div>
                        )}

                        {cartMessage !== "" && (
                            <div className="cart-toast" role="status">
                                <i className="fa fa-check-circle"></i>
                                <span>{cartMessage}</span>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="product-features">
                <h3>Đặc điểm nổi bật</h3>
                <ul>
                    <li>Chất liệu cao cấp bền bỉ, giữ form tốt và dễ dàng vệ sinh.</li>
                    <li>Công nghệ đệm khí êm ái giúp giảm chấn, thoải mái khi di chuyển nhiều.</li>
                    <li>Thiết kế thoáng khí ở mũi giày giúp hạn chế hầm bí.</li>
                    <li>Đế ngoài bằng cao su nguyên khối với rãnh chống trượt bám đường tốt.</li>
                    <li>Cam kết chính hãng 100%, hỗ trợ đổi size trong vòng 7 ngày.</li>
                </ul>
            </section>

            <SizeTable/>

            <div className="related-products">
                <h3>Sản phẩm đề xuất</h3>
                <div className="product-section">
                    {relateProductList().map((item: any ) => (
                        <Link key={item.id} to={"/product-detail/" + item.id} onClick={(e) => {e.preventDefault();window.location.href = `/product-detail/${item.id}`;}} className="product-card" style={{ textDecoration: 'none' }}>
                            <img src={item.images[0]} alt={item.name} />
                            <h3>{item.name}</h3>
                            <div className="price">{item.price.toLocaleString("vi-VN") + " đ"}</div>
                        </Link>
                    ))}
                </div>
            </div>
            <section className="product-reviews">
                <h3>Đánh giá sản phẩm ({filteredReviews.length})</h3>

                <div className="comment-filter-bar">
                    <div className="filter-item">
                        <label htmlFor="review-star-filter">Số sao:</label>
                        <select
                            id="review-star-filter"
                            value={filterStar}
                            onChange={(e) => setFilterStar(e.target.value)}
                        >
                            <option value="all">Tất cả</option>
                            <option value={5}>5 ★</option>
                            <option value={4}>4 ★</option>
                            <option value={3}>3 ★</option>
                            <option value={2}>2 ★</option>
                            <option value={1}>1 ★</option>
                        </select>
                    </div>

                    <div className="filter-item">
                        <label htmlFor="review-sort-filter">Sắp xếp:</label>
                        <select
                            id="review-sort-filter"
                            value={filterReview}
                            onChange={(e) => setFilterReview(e.target.value)}
                        >
                            <option value="new">Mới nhất</option>
                            <option value="old">Cũ nhất</option>
                        </select>
                    </div>
                </div>

                {filteredReviews.length === 0 ? (
                    <p className="comment-empty">Chưa có đánh giá nào cho sản phẩm này.</p>
                ) : (
                    <>
                    <div className="review-list-static">
                        {visibleReviews.map((rv) => (
                            <article className="review-item-static" key={rv.id}>
                                <div className="review-item-header">
                                    <img
                                        src={getAvatar(rv.user_id)}
                                        alt={getUserName(rv.user_id)}
                                        className="comment-avatar"
                                    />
                                    <span className="review-user">{getUserName(rv.user_id)}</span>
                                    <span className="review-stars">{rv.star} ★</span>
                                    <span className="review-date">{new Date(Number(rv.date)).toLocaleDateString("vi-VN")}</span>

                                </div>
                                <p className="review-variant">
                                    Phân loại: Size {rv.size} | Màu {rv.color} | SL: {rv.quanlity}
                                </p>
                                <p className="review-content">{rv.content}</p>
                            </article>
                        ))}
                    </div>
                    {remainingReviews > 0 && (
                        <div className="detail-list-toggle">
                            <button
                                type="button"
                                className="detail-toggle-btn"
                                onClick={() => setVisibleReviewCount(visibleReviewCount + REVIEWS_STEP)}
                            >
                                <span>Xem thêm đánh giá (còn {remainingReviews})</span>
                                <i className="fa-solid fa-chevron-down"></i>
                            </button>
                        </div>
                    )}
                    {remainingReviews === 0 && filteredReviews.length > REVIEWS_STEP && (
                        <div className="detail-list-toggle">
                            <button
                                type="button"
                                className="detail-toggle-btn"
                                onClick={() => setVisibleReviewCount(REVIEWS_STEP)}
                            >
                                <span>Thu gọn đánh giá</span>
                                <i className="fa-solid fa-chevron-up"></i>
                            </button>
                        </div>
                    )}
                    </>
                )}
            </section>
            <form className="comment-form">
                <h4>Viết bình luận</h4>
                <div className="form-group">
                    <label>Chế độ hiển thị</label>
                    <div className="comment-privacy-row">
                        <label>
                            <input type="checkbox" checked={anonymous} className="comment-private" onChange={(e) => setAnonymous(e.target.checked)}/>
                            - Ẩn danh
                        </label>
                    </div>
                </div>
                <div className="form-group">
                    <label htmlFor="comment-content">Nội dung bình luận</label>
                    <textarea id="comment-content" value = {commentContent} onChange={(e)=>{setCommentContent(e.target.value)}} rows={4} placeholder="Nhập bình luận về sản phẩm"></textarea>
                    {commentMessage === "" ? null : <span className="comment-success">{commentMessage}</span> }
                </div>


                <button type="button" onClick={addComment} className="btn-submit-comment">Gửi bình luận</button>
            </form>
            <div className="product-comments">
                <h3>Bình luận ({filteredComments.length})</h3>
                <div className="comment-filter-bar">

                    <div className="comment-filter-bar">
                        <div className="filter-item">
                            <label htmlFor="comment-sort-filter">Sắp xếp:</label>
                            <select id="comment-sort-filter" value={filterCmt} onChange={(e) => setFilterCmt(e.target.value)} >
                                <option value="new">Mới nhất</option>
                                <option value="old">Cũ nhất</option>
                            </select>
                        </div>
                    </div>
                </div>
                {filteredComments.length == 0 ? <p className="comment-empty">Chưa có bình luận nào cho sản phẩm này.</p> : (
                    <>
                    <div className="comment-list">
                        {visibleComments.map((cmt) => (
                            <div key={cmt.id} className="comment-item">
                                <div className="comment-header">
                                    {cmt.isAnonymous == true ?
                                        <>
                                            <>
                                                <img src="/anonymous-avatar.svg" alt="Ẩn danh" className="comment-avatar" />
                                                <span className="comment-user">Ẩn danh</span>
                                            </>
                                        </>
                                        : (
                                            <>
                                                <img src={getAvatar(cmt.user_id)} alt={getUserName(cmt.user_id)} className="comment-avatar"/>
                                                <span className="comment-user">{getUserName(cmt.user_id) }</span>
                                            </>
                                        )}
                                    <span className="comment-meta">{cmt.date}</span>
                                </div>
                                <p className="comment-content">{cmt.content}</p>
                            </div>
                        ))}
                    </div>
                    {remainingComments > 0 && (
                        <div className="detail-list-toggle">
                            <button
                                type="button"
                                className="detail-toggle-btn"
                                onClick={() => setVisibleCommentCount(visibleCommentCount + COMMENTS_STEP)}
                            >
                                <span>Xem thêm bình luận (còn {remainingComments})</span>
                                <i className="fa-solid fa-chevron-down"></i>
                            </button>
                        </div>
                    )}
                    {remainingComments === 0 && filteredComments.length > COMMENTS_STEP && (
                        <div className="detail-list-toggle">
                            <button
                                type="button"
                                className="detail-toggle-btn"
                                onClick={() => setVisibleCommentCount(COMMENTS_STEP)}
                            >
                                <span>Thu gọn bình luận</span>
                                <i className="fa-solid fa-chevron-up"></i>
                            </button>
                        </div>
                    )}
                    </>
                ) }
            </div>

        </main>
    </>)
}