import {useEffect, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import '../styles/product-list.css';
import '../styles/CartToast.css';
import useAPI from "../hook/useAPI";
import {Link, useLocation, useNavigate} from "react-router-dom";
import {wishList} from "../types/wish-list";
import {addToCart} from "../store/slice/CartSlice";
import {buildCartItem, findFirstAvailableVariant} from "../utils/cartHelper";
import Pagination, {getPaginationData} from "./Pagination";
import type {Product} from "../types/product";

export function isProductInWishList(listPId: number[], pid: number): boolean {
    for (let i = 0; i < listPId.length; i++) {
        if (listPId[i] === pid) {
            return true;
        }
    }
    return false;
}

export function getUserId() {
    let uid ;
    if (localStorage.getItem("id") == null) {
        uid = Number(sessionStorage.getItem("id"));
    } else {
        uid = Number(localStorage.getItem("id"));
    }
    return uid;
}

export function loadWishList(uid:number) {
    if (uid == null) {
        return [];
    }
    const raw = localStorage.getItem("wish-list");
    if (raw == null) {
        return [];
    }
    const list: wishList[] = JSON.parse(raw);
    for (let i = 0; i < list.length; i++) {
        if (list[i].uid === uid) {
            return list[i].listPId;
        }
    }
    return [];
}

export function checkLogin() {
    if (localStorage.getItem("id") == null && sessionStorage.getItem("id") == null) {
        return false;
    }
    return true;
}

export function isExistWishListId(uid : number){
    const wlList = JSON.parse(localStorage.getItem("wish-list"));
    for (let i = 0 ;i < wlList.length ; i++){
        if(wlList[i].uid === uid ){
            return true;
        }

    }
    return false;
}

const ITEMS_PER_PAGE = 9;

export default function ListProduct(){
    const [cateFilter, setCateFilter] = useState("all");
    const[brandFilter, setBrandFilter] = useState("all");
    const [priceFilter, setPriceFilter] = useState("all");
    const [sortFtilter, setSortFilter] = useState("new");
    const [NameFilter, setNameFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [wl , setwl] = useState([]);
    const [cartNotice, setCartNotice] = useState("");
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const brands = useSelector((state:any)=>state.brands );
    const categories = useSelector((state : any) => state.categories);

    const { data, loading, error } = useAPI("/products.json");
    const location = useLocation();

    useEffect(() => {
        const s = location.state as {category : number};
        const s1 = location.state as {brand : number};
        let c ;
        let b;
        if(s != undefined && s != null ){
            if (s.category != undefined && s.category != null) {
                c = s.category;
                setCateFilter(String(c));
            } else {
                setCateFilter("all");
            }
        }


        if(s1 != undefined && s1 != null ){
            if (s1.brand != undefined && s1.brand != null) {
                b = s1.brand;
                setBrandFilter(String(b));
            } else {
                setBrandFilter("all");
            }
        }

    }, [location.state]);
    useEffect(() => {
        const uid = getUserId();
        setwl(loadWishList(uid));
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [cateFilter, brandFilter, priceFilter, sortFtilter, location.state]);

    useEffect(() => {
        if (cartNotice === "") {
            return;
        }
        const timer = setTimeout(() => {
            setCartNotice("");
        }, 2500);
        return () => clearTimeout(timer);
    }, [cartNotice]);
    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }

    function filterProduct(){
        let re =[];
        if(data == null){
             return [];
        }
        re = filterCate(data);
        re = filterBrand(re);
        re = filterPrice(re);
        re = filterSort(re);
        re = search(re);


        return re;


    }

    function filterCate(arr: Product[]){
        let re = [];
        if(cateFilter == "all"){
            return arr;
        }
        for (let i = 0; i < arr.length; i++){
            if(arr[i].category_id == Number(cateFilter)){
                re.push(arr[i]);
            }
        }
        return re;
    }
    function filterBrand(arr: Product[]){
        let re = [];
        if(brandFilter == "all"){
            return arr;
        }
        for (let i = 0; i < arr.length; i++){
            if(arr[i].brand_id == Number(brandFilter)){
                re.push(arr[i]);
            }
        }
        return re;
    }
    function filterPrice(arr: Product[]){
        let re = [];
        if(priceFilter == "all"){
            return arr;
        }
        for (let i = 0; i < arr.length; i++){
           if(priceFilter =="<"){
               if(arr[i].price < 1000000){
                   re.push(arr[i]);
               }
           }
           else if(priceFilter =="-"){
               if(1000000 <= arr[i].price && arr[i].price <= 3000000  ){
                   re.push(arr[i]);
               }

           }
           else {
if(arr[i].price >= 3000000  ){
    re.push(arr[i]);
}
           }
        }
        return re;
    }

    function filterSort(arr: Product[]){
        let re = [...arr];
        if(sortFtilter =="old"){
            return re;
        }
        else if(sortFtilter =="new"){

            return re.reverse();
        }
        else if(sortFtilter =="asc"){
            return re.sort((a, b) => a.price - b.price);
        }
        else{
            return re.sort((a, b) => b.price - a.price);
        }

    }
    function search(arr : Product[]){
        let re = [];
        const s = location.state as {search: string};
        let c ;
        if(s != undefined && s != null ){
            if(s.search != "" && s.search != null){
                c = s.search;
                for (let i = 0 ; i < arr.length ; i++){
                    if(arr[i].name.toLowerCase().includes(c.toLowerCase())){
                        re.push(arr[i]);
                    }
                }
                return re;
            }
            else{
                return arr;
            }
        }
        else{
            return arr;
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

    function handleCartAction(e, product: Product, goToCheckout: boolean) {
        e.preventDefault();
        e.stopPropagation();

        const variant = findFirstAvailableVariant(product.variants);
        if (variant === null) {
            setCartNotice("Sản phẩm hiện đã hết hàng.");
            return;
        }

        const cartItem = buildCartItem(product, variant);

        if (goToCheckout) {
            navigate("/checkout", {
                state: { buyNowItem: cartItem }
            });
        } else {
            dispatch(addToCart(cartItem));
            setCartNotice("Đã thêm vào giỏ hàng.");
        }
    }




    const filteredProducts = filterProduct();
    const {
        pageItems: pagedProducts,
        safePage,
        totalPages
    } = getPaginationData(filteredProducts, currentPage, ITEMS_PER_PAGE);

    function handleChangePage(nextPage: number) {
        setCurrentPage(nextPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    return (<>
        <main className="main-content">
            <div className="container">
                <div className="shop-layout" style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', marginTop: '20px' }}>
                    <aside className="shop-sidebar">
                        <div className="filter-group">
                            <h3>Danh mục giày</h3>
                            <select value={cateFilter} onChange={(e) => setCateFilter(e.target.value)}>
                                <option value="all">Tất cả danh mục</option>
                                {categories.map(cate => (
                                    <option key ={cate.id} value={cate.id}>{cate.name}</option>

                                ))}

                            </select>
                        </div>

                        <div className="filter-group">
                            <h3>Thương hiệu</h3>
                            <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)}>
                                <option value="all">Tất cả thương hiệu</option>
                                {brands.map(b => {
                                    return (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                    )
                                })}
                            </select>
                        </div>

                        <div className="filter-group">
                            <h3>Khoảng giá</h3>
                            <select value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}>
                                <option value="">Tất cả mức giá</option>
                                <option value="<">Dưới 1 triệu</option>
                                <option value="-">1 - 3 triệu</option>
                                <option value=">">Trên 3 triệu</option>
                            </select>
                        </div>
                    </aside>

                    <div className="shop-main">
                        <div className="shop-header">
                            <h1>Tất cả giày</h1>
                            <div className="sort-box">
                                <label>Sắp xếp:</label>
                                <select value={sortFtilter} onChange={(e) => setSortFilter(e.target.value)}>
                                    <option value="new">Mới nhất</option>
                                    <option value="old">Cũ nhất</option>
                                    <option value="asc">Giá tăng dần</option>
                                    <option value="desc">Giá giảm dần</option>
                                </select>
                            </div>
                        </div>

                        {cartNotice !== "" && (
                            <div className="cart-toast" role="status">
                                <i className="fa fa-check-circle"></i>
                                <span>{cartNotice}</span>
                            </div>
                        )}

                        <div className="shop-product-grid">
                            {filteredProducts.length === 0 ?
                        (<>
                            <div className="shop-empty">
                                <p>Không tìm thấy sản phẩm nào phù hợp.</p>

                            </div>
                        </>) :
                            (

                            pagedProducts.map((product) => (

                                <Link key={product.id} to={"/product-detail/" + product.id} className="product-card" style={{ textDecoration: 'none' }}>
                                    <button type="button" aria-label="Yêu thích" className={isProductInWishList(wl, product.id) ? "btn-wishlist active" : "btn-wishlist"} onClick={(e) => { e.preventDefault(); e.stopPropagation(); addWishList(product.id); }}>
                                        <i className="fa fa-heart"></i>
                                    </button>
                                    <img src={product.images[0]} alt={product.name} />
                                    <h3>{product.name}</h3>
                                    <div className="price">{product.price.toLocaleString("vi-VN") + " đ"}</div>

                                    <div style={{ padding: '0 14px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <button type="button" className="btn-buy" onClick={(e) => handleCartAction(e, product, false)}>
                                            <i className="fa fa-shopping-cart"></i> Thêm vào giỏ hàng
                                        </button>
                                        <button type="button" className="btn" style={{ margin: 0, width: '100%', background: '#ff4d4f' }} onClick={(e) => handleCartAction(e, product, true)}>
                                            Mua ngay
                                        </button>
                                    </div>
                                </Link>
                            ))
                            )}
                        </div>

                        <Pagination
                            currentPage={safePage}
                            totalPages={totalPages}
                            totalItems={filteredProducts.length}
                            itemLabel="sản phẩm"
                            onPageChange={handleChangePage}
                        />
                    </div>
                </div>
            </div>
        </main>
    </>);
}