import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ProductInfo from "../components/ProductInfo";
import ProductGallery from "../components/ProductGallery";
import { addToCart } from './Checkout/CheckoutStorage';

const ProductPage = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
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
            }
            finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const [cartError, setCartError] = useState('');
    const [cartMessage, setCartMessage] = useState('');

    function handleAddToCart(product, quantity) {
        setCartError('');
        setCartMessage('');
        
        try {
        addToCart(product, quantity);
        setCartMessage(`Added ${quantity} to your cart.`);
        } catch (error) {
            setCartError(error.message);
    }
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
                        <div>
                            <ProductInfo
                                key={product._id}
                                product={product}
                                onAddToCart={handleAddToCart}/>

                            {cartError && <p role="alert">{cartError}</p>}
                            {cartMessage && <p role="status">{cartMessage}</p>}

                        </div>
                    </div>

                </div>
            </section>
        </main>
    );
};

export default ProductPage;