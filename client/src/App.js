import { Routes, Route } from "react-router-dom";

// Main pages
import Layout from "./components/Layout";

// Main site pages
import Home from "./pages/Home";
import ProductPage from "./pages/ProductPage";
import CategoryPage from "./pages/CategoryPage";
import Bestsellers from "./pages/Bestsellers";
import SearchResults from "./pages/SearchResults";

// Cart, checkout, and orders
import Cart from "./pages/Checkout/Cart";
import PlaceOrder from "./pages/Checkout/PlaceOrder";
import Confirmation from "./pages/Checkout/Confirmation";
import Orders from "./pages/Orders/Orders";
import OrderDetails from "./pages/Orders/OrderDetails";

// User Account pages
import Login from "./pages/UserAccount/Login";
import Signup from "./pages/UserAccount/Signup";
import ForgotPassword from "./pages/UserAccount/ForgotPassword";
import Account from "./pages/UserAccount/Account";

// Admin Dashboard pages
import AdminDashboard from "./pages/AdminAccount/AdminDashboard";

// Authentication context
import { AuthProvider } from "./pages/UserAccount/AuthContext";

//Error Page
import ErrorPage from "./pages/ErrorPage";

function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route path="/admin" element={<AdminDashboard />} />

                <Route element={<Layout />}>
                    {/* Main site routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/products/:id" element={<ProductPage />} />
                    <Route path="/category/:id" element={<CategoryPage />} />
                    <Route path="/bestsellers" element={<Bestsellers />} />
                    <Route path="/search" element={<SearchResults />} />

                    <Route path="/cart" element={<Cart />} />
                    <Route path="/checkout" element={<PlaceOrder />} />
                    <Route path="/confirmation" element={<Confirmation />} />
                    <Route path="/orders/:filter" element={<Orders />} />
                    <Route path="/orders/details/:orderNumber" element={<OrderDetails />} />

                    {/* User Account routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/account" element={<Account />} />
                </Route>

                {/* 404 error page */}
                <Route path="*" element={<ErrorPage />} />
                
            </Routes>
        </AuthProvider>
    );
}

export default App;