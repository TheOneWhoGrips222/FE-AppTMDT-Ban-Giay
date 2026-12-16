import '../styles/wishList.css';
import {useEffect, useState} from "react";
import {useDispatch} from "react-redux";
import {Link, useNavigate} from "react-router-dom";
import useAPI from "../hook/useAPI";
import Pagination, { getPaginationData } from "./Pagination";
import {Product} from "../types/product";
import {wishList} from "../types/wish-list";

const WISHLIST_PER_PAGE = 8;

export default function WishList() {

      const navigate = useNavigate();
      const [list, setList] = useState([]);
      const[listPWishList, setListPWishList] = useState([]);
      const [currentPage, setCurrentPage] = useState(1);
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

    function findUserWishList(uid:number){
        const raw = localStorage.getItem("wish-list");
        if(raw == null){
            return [];
        }
        const wl = JSON.parse(raw);
        for(let i=0; i<wl.length; i++){
            if(wl[i].uid == uid){

                return wl[i].listPId;
            }
        }
     return [];
    }

    function getListProductWL(){
        const uid = getUserId();
        const raw = localStorage.getItem("wish-list");
        if(raw == null){
            return [];
        }
        const wishList = JSON.parse(raw);
        let newList : Product[] = [];
        let listId = findUserWishList(uid);

                for (let j = 0; j < listId.length; j++){
                    let p = getProduct(listId[j]);
                    if (p) {
                        newList.push(p);
                    }

        }
        setListPWishList(listId);
        setList(newList);
    }
     function  deleteId(pid:number){
        const re = [];
        for(let i=0; i<listPWishList.length; i++){
            if(listPWishList[i] != pid){
                re.push(listPWishList[i]);

            }
        }

        return re;
     }
    function deleteProduct(pid : number){
            const uid = getUserId();
        const raw = localStorage.getItem("wish-list");
        if (raw == null || raw == "") return;
        const wl = JSON.parse(raw);
            let newWl  = [];
        const updatedIds = deleteId(pid);
            for(let i=0; i<wl.length; i++){
                if(wl[i].uid == uid ){
                    const p = {
                        uid: uid,
                        listPId: deleteId(pid),
                    };

                    newWl.push(p);

                }
                else{
                    newWl.push(wl[i]);
            }
                setListPWishList(updatedIds);
                setList(list.filter((product) => product.id != pid));
         localStorage.setItem("wish-list",JSON.stringify(newWl));
        }




    }



    const {
        pageItems: pagedWishlist,
        safePage: safeWishPage,
        totalPages: totalWishPages
    } = getPaginationData(list, currentPage, WISHLIST_PER_PAGE);

    function handleWishPageChange(nextPage: number) {
        setCurrentPage(nextPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    return (
        <>
            <main className="main-content">
                <section className="wishlist-section section-padding">
                    <div className="container">
                        <h1 className="section-title">Sản phẩm Yêu thích</h1>

                        <div className="wishlist-grid">
                            {pagedWishlist.map((product) => (
                                <Link key={product.id} to={"/product-detail/"+product.id}>
                            <div className="product-card wishlist-item">
                                <button type="button" className="wishlist-remove-btn" onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteProduct(product.id); }}>
                                    <i className="fa fa-times"></i>
                                </button>
                                <img src={product.images[0]} alt={product.name}/>
                                <h3>{product.name}</h3>
                                <div className="price">{product.price.toLocaleString("vi-VN") + " đ"}</div>
                                <a href="#" className="btn btn-primary">Thêm vào giỏ hàng</a>
                            </div>

                                </Link>
                            ))}


                        </div>

                        <Pagination
                            currentPage={safeWishPage}
                            totalPages={totalWishPages}
                            totalItems={list.length}
                            itemLabel="sản phẩm yêu thích"
                            onPageChange={handleWishPageChange}
                        />
                    </div>
                </section>
            </main>
        </>
    )
}