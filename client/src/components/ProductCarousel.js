
import ProductCard from "./ProductCard";

const ProductCarousel = ({ products = [] }) => {
    return (
        <section className="section">
            <div className="container">
                <div className="section__header">
                    <h2 className="section__title">Best Sellers</h2>
                </div>

                <div className="product-row">
                    {products.map((product) => (
                        <ProductCard
                            key={product._id}
                            product={product}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ProductCarousel;