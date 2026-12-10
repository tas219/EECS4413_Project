import ProductList from "../components/ProductList";
import React, { useEffect, useState } from "react";

const Bestsellers = () => {

    const [bestSellers, setBestSellers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
            const fetchBestSellers = async () => {
                try {
                    const response = await fetch("/api/bestsellers");
    
                    if (!response.ok) {
                        throw new Error("Failed to fetch best sellers");
                    }
    
                    const data = await response.json();
                    setBestSellers(data);
                } catch (error) {
                    console.error(error);
                    setError(error.message);
                } finally {
                    setLoading(false);
                }
            };
    
            fetchBestSellers();
        }, []);

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (error) {
        return <p>Error loading products: {error}</p>;
    }

    return (
        <main>
            <ProductList products={bestSellers} message="Best Selling Products" />
        </main>
    );
};

export default Bestsellers;