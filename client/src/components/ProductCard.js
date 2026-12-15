import {Link} from 'react-router-dom';

const LOW_STOCK_THRESHOLD = 10;

const ProductCard = ({ product }) => {
    const soldOut = product.quantity <= 0;
    const lowStock = !soldOut && product.quantity <= LOW_STOCK_THRESHOLD;

    let stockText = "";
    if (soldOut) stockText = "Sold out";
    else if (lowStock) stockText = "Low stock";

    return (
        <Link to={`/products/${product._id}`} className="product-card">
        <div className="product-card__image-wrap">
            <img className={`product-card__image ${soldOut ? "product-card__image_soldout" : ""}`} src={product.imageUrl} alt={product.name} />
            {(soldOut || lowStock) && <div className={`corner-text ${soldOut ? "corner-text__soldout" : ""}`}>{stockText}</div>}
        </div>
        <p className="product-card__brand">{product.brandId?.name}</p>
        <p className="product-card__name">{product.name}</p>
        <p className="product-card__price">${product.price.toFixed(2)}</p>
        </Link>
    );
} 

export default ProductCard;