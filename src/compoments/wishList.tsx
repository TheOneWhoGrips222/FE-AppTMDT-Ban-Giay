import '../styles/wishList.css';
import {useEffect, useState} from "react";
import {useDispatch} from "react-redux";
import {useNavigate} from "react-router-dom";
import useAPI from "../hook/useAPI";
import {Product} from "../types/product";
export default function WishList() {

      const navigate = useNavigate();
      const [list, setList] = useState([]);
    const { data, loading, error } = useAPI("/products.json");
      const dispatch = useDispatch();
      useEffect(() => {
          if((localStorage.getItem("id") == null) && (sessionStorage.getItem("id") == null)) {
              navigate("/login");
              return;
          }
          if (data) {
              getListProductWL();
          }
      },[data]);

    function getUserId() {
        let uid ;
        if (localStorage.getItem("id") == null) {
            uid = Number(sessionStorage.getItem("id"));
        } else {
            uid = Number(localStorage.getItem("id"));
        }
        return uid;
    }


    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }


      function getProduct(pid : number): Product{

          let p  = null;
          for(let i=0; i<data.length; i++){
              if(data[i].id == pid){
                p = data[i];
                break;
              }
          }
          return p;

      }

    function getListProductWL(){
        const uid = getUserId();
        const raw = localStorage.getItem("wish-list");
        if(raw == null){
            return [];
        }
        const wishList = JSON.parse(raw);
        let newList : Product[] = [];
        for(let i=0; i<wishList.length; i++){
            if(wishList[i].uid == uid){
                for (let j = 0; j < wishList[i].listPId.length; j++){
                    let p = getProduct(wishList[i].listPId[j]);
                    newList.push(p);
                }
            }
        }
        setList(newList);
    }




    return (
        <>
            <main className="main-content">
                <section className="wishlist-section section-padding">
                    <div className="container">
                        <h1 className="section-title">Sản phẩm Yêu thích</h1>

                        <div className="wishlist-grid">
                            {list.map((product) => (
                            <div className="product-card wishlist-item">
                                <a href="#" className="wishlist-remove-btn"><i className="fa fa-times"></i></a>
                                <img src={product.images[0]} alt={product.name}/>
                                <h3>{product.name}</h3>
                                <div className="price">{product.price.toLocaleString("vi-VN") + " đ"}</div>
                                <a href="#" className="btn btn-primary">Thêm vào giỏ hàng</a>
                            </div>


                            ))}


                        </div>
                    </div>
                </section>
            </main>
        </>
    )
}