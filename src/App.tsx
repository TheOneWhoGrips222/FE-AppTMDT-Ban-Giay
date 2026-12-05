
import './App.css'
import {RouterProvider} from "react-router-dom";
import {router} from "./router/Router";
import {useDispatch} from "react-redux";
import {useEffect} from "react";
import {brandsList} from "./data/brands"
import {bannerList} from "./data/banners"
import { dataProduct } from "./data/products"
import {loadBrand} from "./store/slice/BrandsSlice";
import {loadBanner} from "./store/slice/BannerSlice";
import { load as loadProduct } from "./store/slice/ProductSlice";
function App() {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(loadBrand(brandsList))
        dispatch(loadBanner(bannerList))
        dispatch(loadProduct(dataProduct))
    },[dispatch]);
  return <RouterProvider router={router}/>
}
export default App
