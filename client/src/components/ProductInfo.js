import { useState } from "react";
import QuantitySelector from "./QuantitySelector";
import { addToCart } from "../pages/Checkout/CheckoutStorage";

const LOW_STOCK_THRESHOLD = 10;

const ProductInfo = ({ product }) => {
    const [quantity, setQuantity] = useState(1);
    const [feedback, setFeedback] = useState("");

    const soldOut = product.quantity <= 0;
    const lowStock = !soldOut && product.quantity <= LOW_STOCK_THRESHOLD;

    let stockText = `${product.quantity} in stock`;
    if (soldOut) stockText = "Sold out";
    else if (lowStock) stockText = `Only ${product.quantity} left`;

    const handleAddToCart = () => {
        try {
            addToCart(product, quantity);
            setFeedback(`Added ${quantity} to your cart.`);
        } catch (error) {
            setFeedback(error.message);
        }
    };

    return (
        <div className="product-info">
            <h1 className="product-info__name">
                <span className="product-info__brand">{product.brandId?.name}</span>
                {product.name}
            </h1>

            <p className="product-info__price">${product.price.toFixed(2)}</p>

            <p className={`stock-message${soldOut || lowStock ? " stock-message--low" : ""}`}>
                {stockText}
            </p>

            <div className="product-info__actions">
                <QuantitySelector
                    value={quantity}
                    onChange={setQuantity}
                    min={1}
                    max={product.quantity}
                />

                <button
                    type="button"
                    className="btn btn--primary"
                    onClick={handleAddToCart}
                    disabled={soldOut}
                >
                    Add to Cart
                </button>
            </div>

            <p role="status">{feedback}</p>

            <p className="product-info__description">
                Product Description: {product.description}
            </p>
        </div>
    );
};

export default ProductInfo;