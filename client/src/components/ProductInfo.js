import { useState } from "react";
import QuantitySelector from "./QuantitySelector";

// At or below this many items left, the stock message turns pink
const LOW_STOCK_THRESHOLD = 5;

const ProductInfo = ({ product, onAddToCart }) => {
    const [quantity, setQuantity] = useState(1);

    const soldOut = product.quantity <= 0;
    const lowStock = !soldOut && product.quantity <= LOW_STOCK_THRESHOLD;

    let stockText = `${product.quantity} in stock`;
    if (soldOut) stockText = "Sold out";
    else if (lowStock) stockText = `Only ${product.quantity} left`;

    const handleAddToCart = () => {
        // will be implemented later
        if (onAddToCart) onAddToCart(product, quantity);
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

            <p className="product-info__description">Product Description: {product.description}</p>
        </div>
    );
};

export default ProductInfo;