// src/App.js
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import ProductPage from "./pages/ProductPage";
import CategoryPage from "./pages/CategoryPage";
import Bestsellers from "./pages/Bestsellers";
import Cart from './pages/Checkout/Cart';
import PlaceOrder from './pages/Checkout/PlaceOrder';
import Confirmation from './pages/Checkout/Confirmation';
import Orders from './pages/Orders/Orders';
import OrderDetails from './pages/Orders/OrderDetails';
import AccountDetails, { EditProfile, Payment } from './pages/Account/AccountDetails';


function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/category/:id" element={<CategoryPage />} />
        <Route path="/bestsellers" element={<Bestsellers />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<PlaceOrder />} />
        <Route path="/confirmation" element={<Confirmation />} />
        <Route path="/orders/:filter" element={<Orders />} />
        <Route path="/orders/details/:orderNumber" element={<OrderDetails />} />
        <Route path="/account/details" element={<AccountDetails />} />
        <Route path="/account/edit" element={<EditProfile />} />
        <Route path="/account/payment" element={<Payment />} />
      </Route>
    </Routes>
  );
}

export default App;