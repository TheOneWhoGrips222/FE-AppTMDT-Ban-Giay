import {createBrowserRouter} from "react-router-dom";
import {Layout} from "./Layout";
import Home from "../pages/Home";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Orders from "../pages/Orders";
import Profile from "../pages/Profile";
import {WishListPage} from "../pages/WishListPage";
import {LoginPage} from "../pages/LoginPage";
import {ProductListPage} from "../pages/ProductListPage";
import {RegisterPage} from "../pages/RegisterPage";
import{dataProduct} from "../data/products";
import {store} from "../store/store";
import {load} from "../store/slice/ProductSlice";
import {ErrorPage} from "./ErrorPage";
import {ProductDetailPage} from "../pages/ProductDetailPage";

const productLoader: () => Promise<boolean> = async () => {
    const data = dataProduct ;
    store.dispatch(load(data));
    return true;
};
export const router = createBrowserRouter([
    {
        path: '/',
        element:<Layout />,
        errorElement: <ErrorPage />,
        children: [
            {
                index : true,
                element: <Home />
            },
            {
                path: "cart",
                element: <Cart />
            },

            {
                path: "checkout",
                element: <Checkout />
            },

            {
                path: "orders",
                element: <Orders />
            },

            {
                path: "profile",
                element: <Profile />
            },

            {
                path: "wish-list",
                element: <WishListPage />
            },
            {
                path: "login",
                element: <LoginPage />
            },
            {
                path: "register",
                element: <RegisterPage />
            },

            {
                path: "product-list",
                element: <ProductListPage />,
                loader: productLoader
            },
            {
                path: "product-detail/:id",
                element: <ProductDetailPage/>,

            }

        ]
    }
])