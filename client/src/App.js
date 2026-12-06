import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";

// Main site pages
import Home from "./pages/Home";
import ProductPage from "./pages/ProductPage";
import CategoryPage from "./pages/CategoryPage";
import Bestsellers from "./pages/Bestsellers";
import SearchResults from "./pages/SearchResults";

// User Account pages
import Login from "./pages/UserAccount/Login";
import Signup from "./pages/UserAccount/Signup";
import ForgotPassword from "./pages/UserAccount/ForgotPassword";
import Account from "./pages/UserAccount/Account";

// Authentication context
import { AuthProvider } from "./pages/UserAccount/AuthContext";

function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route element={<Layout />}>
                    {/* Main site routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/products/:id" element={<ProductPage />} />
                    <Route path="/category/:id" element={<CategoryPage />} />
                    <Route path="/bestsellers" element={<Bestsellers />} />
                    <Route path="/search" element={<SearchResults />} />

                    {/* User Account routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/account" element={<Account />} />
                </Route>
            </Routes>
        </AuthProvider>
    );
}

export default App;