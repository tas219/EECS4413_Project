import ProductList from "../components/ProductList";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const CategoryPage = () => {
    const { id } = useParams();
    const [category, setCategory] = useState(null);
    const [categoryProducts, setCategoryProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCategory = async () => {
            try {
                const response = await fetch(`/api/categories/${id}`);
                if (!response.ok) {
                    throw new Error("Failed to fetch category");
                }
                const data = await response.json();
                setCategory(data);
            } catch (error) {
                console.error(error);
                setError(error.message);
            }
        };

        fetchCategory();
    }, [id]);

    useEffect(() => {
        const fetchCategoryProducts = async () => {
            try {
                const response = await fetch(`/api/products/category/${id}`);

                if (!response.ok) {
                    throw new Error("Failed to fetch products");
                }

                const data = await response.json();
                setCategoryProducts(data);
            } catch (error) {
                console.error(error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCategoryProducts();
    }, [id]);

    if (loading) {
        return <p>Loading products...</p>;
    }

    if (error) {
        return <p>Error loading products: {error}</p>;
    }

    return (
        <main>
            <ProductList key={category._id} products={categoryProducts} message={category.name + " Products"} />
        </main>
    );
};

export default CategoryPage;