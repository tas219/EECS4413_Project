import {ShoppingCart} from "lucide-react";
import {Link} from 'react-router-dom';

const CartButton = () => {
    return(
        // <button className="btn btn--primary">
            <Link to="/cart" className="cart-button">
            Cart
            <ShoppingCart size={18} />
            </Link>
        // </button>
    );
}

export default CartButton;