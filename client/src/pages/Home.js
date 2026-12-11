import Hero from "../components/Hero";
import ProductCarousel from "../components/ProductCarousel";
import ProductList from "../components/ProductList";
import React, { useEffect, useState } from "react";

const Home = () => {
   const [bestSellers, setBestSellers] = useState([]);
   const [allProducts, setAllProducts] = useState([]);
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

    useEffect(() => {
        const fetchAllProducts = async () => {
            try {
                const response = await fetch("/api/products");

                if (!response.ok) {
                    throw new Error("Failed to fetch products");
                }

                const data = await response.json();
                setAllProducts(data);
            } catch (error) {
                console.error(error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAllProducts();
    }, []);

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (error) {
        return <p>Error loading products: {error}</p>;
    }

    return (
        <main>
            <Hero />
            <ProductCarousel products={bestSellers} />
            <ProductList products={allProducts} message="All Products" />
        </main>
    );
};

export default Home;