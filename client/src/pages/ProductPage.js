import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import ProductInfo from "../components/ProductInfo";
import ProductGallery from "../components/ProductGallery";
import ReviewSection from "../components/ReviewSection";

const demoProduct = {
    _id: "cart-demo",
    name: "Demo Moisturizer",
    brandId: { name: "Gloriosa" },
    price: 18,
    quantity: 5,
    description: "Sample product for trying the cart."
};

const ProductPage = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (id === demoProduct._id) return;

        setLoading(true);
        setError(null);

        const fetchProduct = async () => {
            try {
                const response = await fetch(`/api/products/${id}`);
                if (!response.ok) {
                    throw new Error("Failed to fetch product with id " + id);
                }
                const data = await response.json();
                setProduct(data);
            } catch (error) {
                console.error(error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (id === demoProduct._id) {
        return (
            <main className="section">
                <div className="container">
                    <ProductInfo key={demoProduct._id} product={demoProduct} />
                </div>
            </main>
        );
    }

    if (loading) {
        return <p>Loading product...</p>;
    }

    if (error) {
        return <p>Error loading product: {error}</p>;
    }

    return (
        <main>
            <section className="section">
                <div className="container">
                    <div className="product-detail">
                        <ProductGallery imageUrl={product.imageUrl} alt={product.name} />
                        <ProductInfo key={product._id} product={product} />
                    </div>
                    <ReviewSection key={product._id} productId={product._id} />
                </div>
            </section>
        </main>
    );
};

export default ProductPage;