import '../styles/product-detail.css';
import {useNavigate, useParams} from "react-router-dom";
import useAPI from "../hook/useAPI";
import {useEffect, useState} from "react";
import {useSelector} from "react-redux";
import { checkLogin, getUserId, isExistWishListId, isProductInWishList, loadWishList, } from "./ListProduct";
import {wishList} from "../types/wish-list";

export default function DetailProduct(){

const[activeImage, setActiveImage]=useState(0);
  const {id} = useParams();
  const[Colors , setColor] = useState([]);
  const[Sizes, setSize]=useState([]);
    const navigate = useNavigate();
    const [wl, setwl] = useState<number[]>([]);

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
    }, [id,data]);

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
                                {Sizes.map((sizeItem) => (
                                    <button key={sizeItem} type="button" className="size-btn">
                                        {sizeItem}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="color-selector">
                            <span className="color-label">Chọn màu:</span>
                            <div className="color-list">
                                {Colors.map((colorItem) => (
                                    <button key={colorItem} type="button" className="color-btn">
                                        {colorItem}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="buttons">
                            <button type="button" className="btn add-cart">
                                <i className="fa fa-shopping-cart"></i> Thêm vào giỏ
                            </button>
                            <button type="button" className="btn buy-now">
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
        </main>
    </>)
}