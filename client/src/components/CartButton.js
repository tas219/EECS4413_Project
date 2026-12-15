import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getCartCount } from "../pages/Checkout/CheckoutStorage";

const CartButton = () => {
    const [cartCount, setCartCount] = useState(getCartCount);

    useEffect(() => {
        function updateCartCount() {
            setCartCount(getCartCount());
        }

        window.addEventListener(
            "gloriosa:cart-changed",
            updateCartCount
        );

        return () => {
            window.removeEventListener(
                "gloriosa:cart-changed",
                updateCartCount
            );
        };
    }, []);

    return (
        <Link to="/cart" className="cart-button">
            Cart

            <span className="cart-icon-wrap">
                <ShoppingCart size={18} />

                {cartCount > 0 && (
                    <span
                        className="cart-count-badge"
                        aria-label={`${cartCount} ${
                            cartCount === 1 ? "item" : "items"
                        } in cart`}
                    >
                        {cartCount > 99 ? "99+" : cartCount}
                    </span>
                )}
            </span>
        </Link>
    );
};

export default CartButton;