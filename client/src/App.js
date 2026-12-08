import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import ProductPage from "./pages/ProductPage";
import CategoryPage from "./pages/CategoryPage";
import Bestsellers from "./pages/Bestsellers";

// User Account pages
import Login from "./pages/UserAccount/Login";
import Signup from "./pages/UserAccount/Signup";
import ForgotPassword from "./pages/UserAccount/ForgotPassword";
import Account from "./pages/UserAccount/Account";

// Admin Dashboard pages
import AdminDashboard from "./pages/AdminAccount/AdminDashboard";

// Authentication context
import { AuthProvider } from "./pages/UserAccount/AuthContext";

function App() {
    return (
        <AuthProvider>
            <Routes>
                <Route
                    path="/admin"
                    element={<AdminDashboard />}
                />
                <Route element={<Layout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/products/:id" element={<ProductPage />} />
                    <Route path="/category/:id" element={<CategoryPage />} />
                    <Route path="/bestsellers" element={<Bestsellers />} />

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