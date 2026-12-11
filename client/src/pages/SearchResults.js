import ProductList from "../components/ProductList";
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get("keyword")?.trim() ?? "";
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!keyword) {
            setProducts([]);
            setLoading(false);
            return;
        }

        const fetchSearchResults = async () => {
            setLoading(true);
            setError(null);

            try {
                const query = new URLSearchParams({ keyword });
                const response = await fetch(`/api/products/search?${query.toString()}`);
                if (!response.ok) {
                    throw new Error("Failed to fetch search results");
                }
                const data = await response.json();
                setProducts(data);
            } catch (error) {
                console.error(error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchSearchResults();
    }, [keyword]);

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (error) {
        return <p>Error loading products: {error}</p>;
    }

    return (
        <main>
            <ProductList products={products} message={`Search results for "${keyword}"`} />
        </main>
    );
};

export default SearchResults;