import { useState } from "react";
import ProductCard from "./ProductCard";
import SortMenu from "./SortMenu";
import FilterMenu from "./FilterMenu";
import { buildOptions, toggleSelection, applyFilters } from "../utils/filterUtils";

const PRODUCTS_PER_PAGE = 10;
const NO_FILTERS = { categories: [], brands: [] };

const ProductList = ({ products = [], message = "" }) => {
    const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_PAGE);
    const [sortOption, setSortOption] = useState("default");
    const [selected, setSelected] = useState(NO_FILTERS);

    //build filter options
    const categoryOptions = buildOptions(products, "categoryId");
    const brandOptions = buildOptions(products, "brandId");
    
    // brand or category filter is only shown if there are more than 1 option available
    const showFilters = categoryOptions.length > 1 || brandOptions.length > 1;

    // filter then sort then slice the products
    const filteredProducts = applyFilters(products, selected);
    const sortedProducts = [...filteredProducts].sort((a, b) => {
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
    const visibleProducts = sortedProducts.slice(0, visibleCount);

    const handleToggle = (group, id) => {
        setSelected((current) => toggleSelection(current, group, id));
        setVisibleCount(PRODUCTS_PER_PAGE);
    };

    const handleClear = () => {
        setSelected(NO_FILTERS);
        setVisibleCount(PRODUCTS_PER_PAGE);
    };

    return (
        <section className="section">
            <div className="container">
                <div className="section__header">
                    <h2 className="section__title">{message}</h2>
                </div>

                <div className={showFilters ? "results-layout--filters" : undefined}>
                    {showFilters && (
                        <FilterMenu
                            categories={categoryOptions}
                            brands={brandOptions}
                            selected={selected}
                            onToggle={handleToggle}
                            onClear={handleClear}
                        />
                    )}

                    <div>
                        <div className="section__header">
                            <p>({filteredProducts.length} items)</p>
                            <SortMenu sortOption={sortOption} setSortOption={setSortOption} />
                        </div>

                        {filteredProducts.length === 0 ? (
                            <p className="results-empty">No products match your selection.</p>
                        ) : (
                            <div className="product-grid">
                                {visibleProducts.map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        )}

                        {visibleCount < filteredProducts.length && (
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
                </div>
            </div>
        </section>
    );
};

export default ProductList;
