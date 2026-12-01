
import ProductCard from "./ProductCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ProductCarousel = ({ products = [] }) => {
    return (
        <section className="section">
            <div className="container">
                <div className="section__header">
                    <h2 className="section__title">Best Sellers</h2>

                    <div className="carousel-controls">
                        <button className="icon-btn" aria-label="Previous products">
                            <ChevronLeft size={18} />
                        </button>

                        <button className="icon-btn" aria-label="Next products">
                            <ChevronRight size={18} />
                        </button>
                    </div>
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