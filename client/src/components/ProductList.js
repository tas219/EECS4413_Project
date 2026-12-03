import { useState } from "react";
import ProductCard from "./ProductCard";

const PRODUCTS_PER_PAGE = 10;

const ProductList = ({ products = [], message = "" }) => {
    const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_PAGE);
    const visibleProducts = products.slice(0, visibleCount);

    return (
        <section className="section">
            <div className="container">
                <div className="section__header">
                    <h2 className="section__title">{message} Products</h2>
                    
                </div>
                <div className="section__header">
                    <p>({products.length} items)</p>
                </div>
                <div className="product-grid">
                    {visibleProducts.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>

                {visibleCount < products.length && (
                    <div className="section__footer">
                        <button
                            className="btn btn--outline"
                            onClick={() => setVisibleCount((count) => count + PRODUCTS_PER_PAGE)}
                        >
                            View More
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
};

export default ProductList;