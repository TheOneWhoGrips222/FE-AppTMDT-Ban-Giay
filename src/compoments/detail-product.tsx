import '../styles/product-detail.css';
import '../styles/CartToast.css';
import {Link, useNavigate, useParams} from "react-router-dom";
import useAPI from "../hook/useAPI";
import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import { checkLogin, getUserId, isExistWishListId, isProductInWishList, loadWishList, } from "./ListProduct";
import {wishList} from "../types/wish-list";
import {addToCart} from "../store/slice/CartSlice";
import {buildCartItem, findFirstAvailableVariant, findMatchingVariant} from "../utils/cartHelper";
import {Product} from "../types/product";
import {Comments} from "../types/comments";


export default function DetailProduct(){

const[activeImage, setActiveImage]=useState(0);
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
    const[star, setStar]=useState(5);
    const[commentMessage, setCommentMessage]=useState("");
    const [commentColor, setCommentColor] = useState("");
    const [commentSize, setCommentSize] = useState("");
    const[anonymous, setAnonymous] = useState(false);
    const[filterCmt, setFilterCmt]=useState("new");
    const [filterStar, setFilterStar]=useState("all");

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
            setCommentColor(Colors[0]);
            setCommentSize(Sizes[0]);
    }, [Colors, Sizes]);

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
        mainImage = product.images[activeImage];
    }
    else {
        mainImage = product.images[0];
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
          star: star,
          date: new Date().toLocaleDateString("vi-VN"),
          color: commentColor,
          size: commentSize,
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
            if(filterStar == "all") {
                if (commentList[i].product_id == pid) {
                    re.push(commentList[i]);
                }
            }
            else{
                if (commentList[i].product_id == pid && commentList[i].star == Number(filterStar)) {
                    re.push(commentList[i]);
                }
            }
        }

        re = filter(re);
        return re;
    }

    function filter(arr: Comments[]) {
        let re = [];
     if(filterCmt == "new"){
         re = arr.reverse();
         return re ;
     }
     re =arr;
      return re;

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

            <div className="related-products">
                <h3>Sản phẩm đề xuất</h3>
                <div className="product-section">
                    {relateProductList().map((item: any ) => (
                        <Link key={item.id} to={"/product-detail/" + item.id} className="product-card" style={{ textDecoration: 'none' }}>
                            <img src={item.images[0]} alt={item.name} />
                            <h3>{item.name}</h3>
                            <div className="price">{item.price.toLocaleString("vi-VN") + " đ"}</div>
                        </Link>
                    ))}
                </div>
            </div>
            <form className="comment-form">
                <h4>Viết bình luận</h4>
                <div className="form-group">
                    <label htmlFor="comment-rating">Đánh giá</label>
                    <select id="comment-rating" value = {star} onChange={(e) => setStar(Number(e.target.value))} >
                        <option value="5">5 sao</option>
                        <option value="4">4 sao</option>
                        <option value="3">3 sao</option>
                        <option value="2">2 sao</option>
                        <option value="1">1 sao</option>
                    </select>
                </div>
                <div className="comment-variant-row">
                    <div className="form-group">
                        <label htmlFor="comment-color">Màu sắc</label>
                        <select id="comment-color" value={commentColor} onChange={(e) => setCommentColor(e.target.value)}
                        >
                            {Colors.map((colorItem) => (
                                <option key={colorItem} value={colorItem}>{colorItem}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="comment-size">Size</label>
                        <select id="comment-size" value={commentSize} onChange={(e) => setCommentSize(e.target.value)}>
                            {Sizes.map((sizeItem) => (
                                <option key={sizeItem} value={sizeItem}>{sizeItem}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="form-group">
                    <label>Chế độ hiển thị</label>
                    <div className="comment-privacy-row">
                        <label>
                            <input type="checkbox" checked={anonymous} className="comment-private" onChange={(e) => setAnonymous(e.target.checked)}/>
                             Ẩn danh
                        </label>
                    </div>
                </div>
                <div className="form-group">
                    <label htmlFor="comment-content">Nội dung bình luận</label>
                    <textarea id="comment-content" value = {commentContent} onChange={(e)=>{setCommentContent(e.target.value)}} rows={4} placeholder="Nhập cảm nhận về sản phẩm"></textarea>
                    {commentMessage === "" ? null : <span className="comment-success">{commentMessage}</span> }
                </div>


                <button type="button" onClick={addComment} className="btn-submit-comment">Gửi bình luận</button>
            </form>
            <div className="product-comments">
                <h3>Bình luận & Đánh giá ({filterComment(product.id).length})</h3>
                <div className="comment-filter-bar">

                    <div className="comment-filter-bar">
                        <div className="filter-item">
                            <label htmlFor="comment-star-filter">Sao:</label>
                            <select id="comment-star-filter" value={filterStar} onChange={(e) => setFilterStar(e.target.value)} >
                                <option value="all">Tất cả</option>
                                <option value="5">5 sao</option>
                                <option value="4">4 sao</option>
                                <option value="3">3 sao</option>
                                <option value="2">2 sao</option>
                                <option value="1">1 sao</option>
                            </select>
                        </div>

                        <div className="filter-item">
                            <label htmlFor="comment-sort-filter">Sắp xếp:</label>
                            <select id="comment-sort-filter" value={filterCmt} onChange={(e) => setFilterCmt(e.target.value)} >
                                <option value="new">Mới nhất</option>
                                <option value="old">Cũ nhất</option>
                            </select>
                        </div>
                    </div>
                </div>
                {filterComment(product.id).length == 0 ? <p className="comment-empty">Chưa có bình luận nào cho sản phẩm này.</p> : (
                <div className="comment-list">
                    {filterComment(product.id).map((cmt) => (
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
                                <span className="comment-rating">{"★".repeat(cmt.star)}</span>
                                <span className="comment-meta">{cmt.date}</span>
                            </div>
                            <div className="comment-variant">
                                <span>Màu: {cmt.color} | </span>
                                <span>Size: {cmt.size}</span>
                            </div>
                            <p className="comment-content">{cmt.content}</p>
                        </div>
                    ))}
                </div>
                ) }
            </div>

        </main>
    </>)
}