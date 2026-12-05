import {createBrowserRouter} from "react-router-dom";
import {Layout} from "./Layout";
import {ErrorPage} from "./ErrorPage";
import Home from "../pages/Home";
import Cart from "../pages/Cart";
import ProductDetail from "../pages/ProductDetail";
import ListProduct from "../compoments/ListProduct";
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
                path: "products",
                element: <ListProduct />
            },
            {
                path: "products/:id",
                element: <ProductDetail />
            }
        ]
    }
])