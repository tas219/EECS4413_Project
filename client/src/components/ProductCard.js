import {Link} from 'react-router-dom';

const ProductCard = ({ product }) => {
    return (
        <Link to={`/products/${product._id}`} className="product-card">
        <div className="product-card__image-wrap">
            <img className="product-card__image" src={product.imageUrl} alt={product.name} />
        </div>
        <p className="product-card__brand">{product.brandId?.name}</p>
        <p className="product-card__name">{product.name}</p>
        <p className="product-card__price">${product.price.toFixed(2)}</p>
        </Link>
    );
} 

export default ProductCard;