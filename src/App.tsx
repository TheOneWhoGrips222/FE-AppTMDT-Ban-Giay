
import './App.css'
import {RouterProvider} from "react-router-dom";
import {router} from "./router/Router";
import {useDispatch} from "react-redux";
import {useEffect} from "react";
import {brandsList} from "./data/brands"
import {bannerList} from "./data/banners"
import {loadBrand} from "./store/slice/BrandsSlice";
import {loadBanner} from "./store/slice/BannerSlice";
import {loadCate} from "./store/slice/CategorySlice";
import {categoriesList} from "./data/categories";
function App() {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(loadBrand(brandsList)),
        dispatch(loadBanner(bannerList)),
        dispatch(loadCate(categoriesList))
    },[dispatch]);
    useEffect(() => {
        if (localStorage.getItem("comments") == null) {
            localStorage.setItem("comments", JSON.stringify([]));
        }
        if(localStorage.getItem("reviews") == null){
            localStorage.setItem("reviews", JSON.stringify([]));
        }
    }, []);

  return <RouterProvider router={router}/>
}
export default App
