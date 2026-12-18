import {createBrowserRouter} from "react-router-dom";
import {Layout} from "./Layout";
import Home from "../pages/Home";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Orders from "../pages/Orders";
import Profile from "../pages/Profile";
import About from "../pages/About";
import {WishListPage} from "../pages/WishListPage";
import {LoginPage} from "../pages/LoginPage";
import {ProductListPage} from "../pages/ProductListPage";
import {RegisterPage} from "../pages/RegisterPage";
import {ErrorPage} from "./ErrorPage";
import {ProductDetailPage} from "../pages/ProductDetailPage";
import {Review} from "../pages/Review";
import ReviewSingle from "../pages/ReviewSingle";
import {ForgetPWPage} from "../pages/ForgetPWPage";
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
                path: "about",
                element: <About />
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
            },
            {
                path: "product-detail/:id",
                element: <ProductDetailPage/>,

            },
            {
                path:"review/:orderId",
                element:<Review/>
            },
            {
                path:"review-single/:orderId/:productId",
                element: <ReviewSingle/>
            },
            {
                path:"forget-pw",
                element: <ForgetPWPage/>
            },
        ]
    }
])