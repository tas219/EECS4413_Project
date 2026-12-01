import Hero from "../components/Hero";
import ProductCarousel from "../components/ProductCarousel";

import React, { useEffect, useState } from "react";

const Home = () => {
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
        return <p>Loading best sellers...</p>;
    }

    if (error) {
        return <p>Error loading best sellers: {error}</p>;
    }

    return (
        <main>
            <Hero />
            <ProductCarousel products={bestSellers} />
        </main>
    );
};

export default Home;