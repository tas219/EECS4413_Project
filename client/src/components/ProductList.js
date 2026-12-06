import { useState } from "react";
import ProductCard from "./ProductCard";
import SortMenu from "./SortMenu";

const PRODUCTS_PER_PAGE = 10;

const ProductList = ({ products = [], message = "" }) => {
    const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_PAGE);
    const [sortOption, setSortOption] = useState("default");
    const visibleProducts = products.slice(0, visibleCount);
    const sortedProducts = [...visibleProducts].sort((a, b) => {
        switch (sortOption) {
            case "price-asc":
                return a.price - b.price;
            case "price-desc":
                return b.price - a.price;
            case "name-asc":
                return a.name.localeCompare(b.name);
            case "name-desc":
                return b.name.localeCompare(a.name);
            default:
                return 0;
        }
    });

    return (
        <section className="section">
            <div className="container">
                <div className="section__header">
                    <h2 className="section__title">{message}</h2>
                    <SortMenu sortOption={sortOption} setSortOption={setSortOption} />
                </div>
                <div className="section__header">
                    <p>({products.length} items)</p>
                </div>
                <div className="product-grid">
                    {sortedProducts.map((product) => (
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