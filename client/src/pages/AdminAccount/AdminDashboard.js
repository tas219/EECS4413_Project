
import React, { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../UserAccount/AuthContext";
import AdminSidebar from "./AdminSidebar";
import "./admin.css";

const emptyProduct = {
    name: "",
    description: "",
    price: "",
    quantity: "",
    categoryId: "",
    brandId: "",
    imageUrl: "",
    bestseller: false
};

function AdminDashboard() {
    const { user, loading, logout } = useAuth();

    const [activePage, setActivePage] = useState("Overview");
    const [stats, setStats] = useState({});
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);

    const [options, setOptions] = useState({
        categories: [],
        brands: []
    });

    const [newProduct, setNewProduct] = useState(emptyProduct);
    const [showProductForm, setShowProductForm] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);

    const [stockValues, setStockValues] = useState({});
    const [stockFilter, setStockFilter] = useState("all");

    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    // Authentication headers
    const authHeaders = useCallback(() => ({
        headers: {
            Authorization:
                `Bearer ${localStorage.getItem("gloriosaToken")}`
        }
    }), []);

    // Handle API errors
    const handleError = useCallback((err) => {
        if (
            err.response?.status === 401 ||
            err.response?.status === 403
        ) {
            logout();
            return;
        }

        setError(
            err.response?.data?.message ||
            "Something went wrong."
        );
    }, [logout]);

    // Load data from MongoDB
    const loadData = useCallback(async () => {
        try {
            const config = authHeaders();

            const [
                dashboard,
                productList,
                customerList,
                productOptions
            ] = await Promise.all([
                axios.get("/api/admin/dashboard", config),
                axios.get("/api/admin/products", config),
                axios.get("/api/admin/customers", config),
                axios.get("/api/admin/product-options", config)
            ]);

            setStats(dashboard.data);
            setProducts(productList.data);
            setCustomers(customerList.data);
            setOptions(productOptions.data);

            setStockValues(
                Object.fromEntries(
                    productList.data.map(product => [
                        product._id,
                        product.quantity
                    ])
                )
            );

        } catch (err) {
            handleError(err);
        }
    }, [authHeaders, handleError]);

    useEffect(() => {
        if (!loading && user?.role === "admin") {
            loadData();
        }
    }, [user, loading, loadData]);

    // Switch between admin pages
    const changePage = (page) => {
        setActivePage(page);
        setSearch("");
        setError("");
        setMessage("");
        setStockFilter("all");
        setEditingCustomer(null);
        setShowProductForm(false);
        setNewProduct(emptyProduct);
    };

    // Open add product form
    const openProductForm = () => {
        changePage("Products");
        setShowProductForm(true);
    };

    // Add a new product
    const handleAddProduct = async (e) => {
        e.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await axios.post(
                "/api/admin/products",
                {
                    ...newProduct,
                    price: Number(newProduct.price),
                    quantity: Number(newProduct.quantity)
                },
                authHeaders()
            );

            setNewProduct(emptyProduct);
            setShowProductForm(false);
            setMessage("Product added successfully.");

            await loadData();

        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    // Update inventory quantity
    const handleUpdateStock = async (id) => {
        setError("");
        setMessage("");

        const quantity = Number(stockValues[id]);

        if (
            stockValues[id] === "" ||
            !Number.isInteger(quantity) ||
            quantity < 0
        ) {
            setError("Please enter a valid stock quantity.");
            return;
        }

        setBusy(true);

        try {
            await axios.patch(
                `/api/admin/products/${id}/stock`,
                { quantity },
                authHeaders()
            );

            setMessage("Inventory updated successfully.");

            await loadData();

        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    // Update customer information
    const handleUpdateCustomer = async (e) => {
        e.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await axios.patch(
                `/api/admin/customers/${editingCustomer._id}`,
                {
                    firstName: editingCustomer.firstName,
                    lastName: editingCustomer.lastName,
                    email: editingCustomer.email
                },
                authHeaders()
            );

            setEditingCustomer(null);
            setMessage("Customer updated successfully.");

            await loadData();

        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    // Protect admin route
    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    // Inventory statistics
    const totalUnits = products.reduce(
        (total, product) => total + Number(product.quantity),
        0
    );

    const inStockCount = products.filter(
        product => product.quantity >= 10
    ).length;

    const lowStockCount = products.filter(
        product => product.quantity > 0 && product.quantity < 10
    ).length;

    const outOfStockCount = products.filter(
        product => product.quantity === 0
    ).length;

    // Search products
    const filteredProducts = products.filter(product =>
        `${product.name} ${product.brandId?.name || ""} ${
            product.categoryId?.name || ""
        }`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    // Filter inventory
    const filteredInventory = filteredProducts.filter(product => {
        if (stockFilter === "in-stock") {
            return product.quantity >= 10;
        }

        if (stockFilter === "low-stock") {
            return product.quantity > 0 && product.quantity < 10;
        }

        if (stockFilter === "out-of-stock") {
            return product.quantity === 0;
        }

        return true;
    });

    // Search customers
    const filteredCustomers = customers.filter(customer =>
        `${customer.firstName} ${customer.lastName} ${customer.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    // Determine stock status
    const getStockStatus = (quantity) => {
        if (quantity === 0) {
            return {
                label: "Out of stock",
                className: "admin-out-of-stock"
            };
        }

        if (quantity < 10) {
            return {
                label: "Low stock",
                className: "admin-low-stock"
            };
        }

        return {
            label: "In stock",
            className: "admin-in-stock"
        };
    };

    const pageDescriptions = {
        Overview: "A little insight. A lot of growth.",
        Products: "Manage your GLORIOSA product catalogue.",
        Inventory: "Monitor stock levels and manage availability.",
        Customers: "View and manage customer accounts.",
        Orders: "View and manage customer orders.",
        Discounts: "Manage promotions and discount codes.",
    };

    return (
        <div className="admin-layout">

            <AdminSidebar
                activePage={activePage}
                setActivePage={changePage}
            />

            <div className="admin-main">

                {/* HEADER */}
                <header className="admin-header">
                    <span>Admin / {activePage}</span>

                    <div className="admin-profile">
                        <strong>{user.firstName}</strong>
                        <small>Administrator</small>
                    </div>
                </header>

                <main className="admin-content">

                    {/* PAGE HEADING */}
                    <div className="admin-page-heading">
                        <div>
                            <h1>
                                {activePage === "Overview"
                                    ? "Dashboard"
                                    : activePage}
                            </h1>

                            <p>{pageDescriptions[activePage]}</p>
                        </div>

                        {(activePage === "Overview" ||
                          activePage === "Products") && (
                            <button
                                className="admin-primary"
                                onClick={openProductForm}
                            >
                                + Add Product
                            </button>
                        )}

                        {activePage === "Inventory" && (
                            <button
                                className="admin-secondary"
                                onClick={loadData}
                            >
                                ↻ Refresh Inventory
                            </button>
                        )}
                    </div>

                    {/* FEEDBACK */}
                    {error && (
                        <p className="admin-error" role="alert">
                            {error}
                        </p>
                    )}

                    {message && (
                        <p className="admin-success" role="status">
                            {message}
                        </p>
                    )}

                    {/* ========================= */}
                    {/* OVERVIEW                  */}
                    {/* ========================= */}

                    {activePage === "Overview" && (
                        <>
                            <div className="admin-stat-grid">

                                <div className="admin-stat-card">
                                    <span>Total sales</span>
                                    <h2>—</h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Orders</span>
                                    <h2>—</h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Low-stock products</span>
                                    <h2>
                                        {stats.lowStock === undefined
                                            ? "—"
                                            : lowStockCount}
                                    </h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Customers</span>
                                    <h2>{stats.customers ?? "—"}</h2>
                                </div>

                            </div>

                            <div className="admin-analytics">

                                <section className="admin-panel">
                                    <h3>Sales performance</h3>

                                    <div className="admin-empty">
                                        Sales analytics will be available
                                        after checkout is implemented.
                                    </div>
                                </section>

                                <section className="admin-panel">
                                    <h3>Low-stock products</h3>

                                    {products
                                        .filter(
                                            p => p.quantity > 0 &&
                                                 p.quantity < 10
                                        )
                                        .slice(0, 5)
                                        .map(product => (
                                            <div
                                                className="admin-product-row"
                                                key={product._id}
                                            >
                                                <span>{product.name}</span>

                                                <strong>
                                                    {product.quantity} left
                                                </strong>
                                            </div>
                                        ))}

                                    {lowStockCount === 0 && (
                                        <p className="admin-empty">
                                            No low-stock products.
                                        </p>
                                    )}

                                    <button
                                        className="admin-text-button"
                                        onClick={() => {
                                            changePage("Inventory");
                                            setStockFilter("low-stock");
                                        }}
                                    >
                                        Manage inventory →
                                    </button>
                                </section>

                            </div>

                            <section className="admin-panel">
                                <h3>Recent orders</h3>

                                <div className="admin-empty">
                                    Order history is pending checkout
                                    integration.
                                </div>
                            </section>
                        </>
                    )}

                    {/* ========================= */}
                    {/* PRODUCTS                  */}
                    {/* ========================= */}

                    {activePage === "Products" && (
                        <>

                            {/* ADD PRODUCT FORM */}
                            {showProductForm && (
                                <section className="admin-panel">

                                    <h3>Add new product</h3>

                                    <form
                                        className="admin-form"
                                        onSubmit={handleAddProduct}
                                    >

                                        {[
                                            ["name", "Product name", "text"],
                                            ["price", "Price ($)", "number"],
                                            ["quantity", "Initial quantity", "number"],
                                            ["imageUrl", "Image URL", "text"]
                                        ].map(([field, label, type]) => (
                                            <label key={field}>
                                                {label}

                                                <input
                                                    type={type}
                                                    required
                                                    min={
                                                        type === "number"
                                                            ? 0
                                                            : undefined
                                                    }
                                                    step={
                                                        field === "price"
                                                            ? "0.01"
                                                            : field === "quantity"
                                                                ? "1"
                                                                : undefined
                                                    }
                                                    value={newProduct[field]}
                                                    onChange={e =>
                                                        setNewProduct({
                                                            ...newProduct,
                                                            [field]: e.target.value
                                                        })
                                                    }
                                                />
                                            </label>
                                        ))}

                                        <label>
                                            Description

                                            <textarea
                                                required
                                                value={newProduct.description}
                                                onChange={e =>
                                                    setNewProduct({
                                                        ...newProduct,
                                                        description: e.target.value
                                                    })
                                                }
                                            />
                                        </label>

                                        <label>
                                            Category

                                            <select
                                                required
                                                value={newProduct.categoryId}
                                                onChange={e =>
                                                    setNewProduct({
                                                        ...newProduct,
                                                        categoryId: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    Select category
                                                </option>

                                                {options.categories.map(category => (
                                                    <option
                                                        key={category._id}
                                                        value={category._id}
                                                    >
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label>
                                            Brand

                                            <select
                                                required
                                                value={newProduct.brandId}
                                                onChange={e =>
                                                    setNewProduct({
                                                        ...newProduct,
                                                        brandId: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    Select brand
                                                </option>

                                                {options.brands.map(brand => (
                                                    <option
                                                        key={brand._id}
                                                        value={brand._id}
                                                    >
                                                        {brand.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label className="admin-checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={newProduct.bestseller}
                                                onChange={e =>
                                                    setNewProduct({
                                                        ...newProduct,
                                                        bestseller: e.target.checked
                                                    })
                                                }
                                            />

                                            Mark as bestseller
                                        </label>

                                        <div className="admin-form-actions">

                                            <button
                                                className="admin-primary"
                                                type="submit"
                                                disabled={busy}
                                            >
                                                {busy
                                                    ? "Saving..."
                                                    : "Save Product"}
                                            </button>

                                            <button
                                                type="button"
                                                className="admin-secondary"
                                                onClick={() => {
                                                    setShowProductForm(false);
                                                    setNewProduct(emptyProduct);
                                                }}
                                            >
                                                Cancel
                                            </button>

                                        </div>
                                    </form>
                                </section>
                            )}

                            {/* PRODUCT CATALOGUE */}
                            <section className="admin-panel">

                                <div className="admin-panel-heading">
                                    <h3>
                                        All products ({products.length})
                                    </h3>

                                    <input
                                        className="admin-search"
                                        placeholder="Search products..."
                                        value={search}
                                        onChange={e =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="admin-table-wrapper">
                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>Product</th>
                                                <th>Brand</th>
                                                <th>Category</th>
                                                <th>Price</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredProducts.map(product => (
                                                <tr key={product._id}>

                                                    <td>
                                                        <div className="admin-product-cell">
                                                            <img
                                                                src={product.imageUrl}
                                                                alt={product.name}
                                                            />

                                                            {product.name}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        {product.brandId?.name || "—"}
                                                    </td>

                                                    <td>
                                                        {product.categoryId?.name || "—"}
                                                    </td>

                                                    <td>
                                                        ${Number(product.price).toFixed(2)}
                                                    </td>

                                                    <td>
                                                        <button
                                                            className="admin-secondary"
                                                            onClick={() => {
                                                                changePage("Inventory");
                                                                setSearch(product.name);
                                                            }}
                                                        >
                                                            Manage Stock
                                                        </button>
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    {filteredProducts.length === 0 && (
                                        <p className="admin-empty">
                                            No products found.
                                        </p>
                                    )}

                                </div>
                            </section>
                        </>
                    )}

                    {/* ========================= */}
                    {/* INVENTORY                 */}
                    {/* ========================= */}

                    {activePage === "Inventory" && (
                        <>

                            {/* INVENTORY STATISTICS */}
                            <div className="admin-inventory-grid">

                                <div className="admin-stat-card">
                                    <span>Total units</span>
                                    <h2>{totalUnits}</h2>
                                    <small>Across all products</small>
                                </div>

                                <div className="admin-stat-card">
                                    <span>In stock</span>
                                    <h2 className="inventory-green">
                                        {inStockCount}
                                    </h2>
                                    <small>10 or more units</small>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Low stock</span>
                                    <h2 className="inventory-orange">
                                        {lowStockCount}
                                    </h2>
                                    <small>1–9 units remaining</small>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Out of stock</span>
                                    <h2 className="inventory-red">
                                        {outOfStockCount}
                                    </h2>
                                    <small>Requires restocking</small>
                                </div>

                            </div>

                            {/* STOCK OVERVIEW */}
                            <section className="admin-panel">

                                <h3>Stock availability</h3>

                                <div className="admin-stock-bar">

                                    <div
                                        className="stock-bar-green"
                                        style={{
                                            width: `${
                                                products.length
                                                    ? inStockCount /
                                                      products.length * 100
                                                    : 0
                                            }%`
                                        }}
                                    />

                                    <div
                                        className="stock-bar-orange"
                                        style={{
                                            width: `${
                                                products.length
                                                    ? lowStockCount /
                                                      products.length * 100
                                                    : 0
                                            }%`
                                        }}
                                    />

                                    <div
                                        className="stock-bar-red"
                                        style={{
                                            width: `${
                                                products.length
                                                    ? outOfStockCount /
                                                      products.length * 100
                                                    : 0
                                            }%`
                                        }}
                                    />

                                </div>

                                <div className="admin-stock-legend">

                                    <span>
                                        <i className="legend-green" />
                                        In stock ({inStockCount})
                                    </span>

                                    <span>
                                        <i className="legend-orange" />
                                        Low stock ({lowStockCount})
                                    </span>

                                    <span>
                                        <i className="legend-red" />
                                        Out of stock ({outOfStockCount})
                                    </span>

                                </div>
                            </section>

                            {/* INVENTORY TABLE */}
                            <section className="admin-panel">

                                <div className="admin-panel-heading">
                                    <h3>Manage inventory</h3>

                                    <div className="admin-inventory-filters">

                                        <input
                                            className="admin-search"
                                            placeholder="Search inventory..."
                                            value={search}
                                            onChange={e =>
                                                setSearch(e.target.value)
                                            }
                                        />

                                        <select
                                            className="admin-filter"
                                            value={stockFilter}
                                            onChange={e =>
                                                setStockFilter(e.target.value)
                                            }
                                        >
                                            <option value="all">
                                                All products
                                            </option>

                                            <option value="in-stock">
                                                In stock
                                            </option>

                                            <option value="low-stock">
                                                Low stock
                                            </option>

                                            <option value="out-of-stock">
                                                Out of stock
                                            </option>
                                        </select>

                                    </div>
                                </div>

                                <div className="admin-table-wrapper">

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>Product</th>
                                                <th>Current stock</th>
                                                <th>Status</th>
                                                <th>New quantity</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredInventory.map(product => {

                                                const status = getStockStatus(
                                                    product.quantity
                                                );

                                                return (
                                                    <tr key={product._id}>

                                                        <td>
                                                            <div className="admin-product-cell">
                                                                <img
                                                                    src={product.imageUrl}
                                                                    alt={product.name}
                                                                />

                                                                {product.name}
                                                            </div>
                                                        </td>

                                                        <td>
                                                            <strong>
                                                                {product.quantity}
                                                            </strong>
                                                            {" "}units
                                                        </td>

                                                        <td>
                                                            <span
                                                                className={status.className}
                                                            >
                                                                {status.label}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <input
                                                                className="admin-stock-input"
                                                                type="number"
                                                                min="0"
                                                                step="1"
                                                                aria-label={`New quantity for ${product.name}`}
                                                                value={
                                                                    stockValues[product._id] ?? ""
                                                                }
                                                                onChange={e =>
                                                                    setStockValues({
                                                                        ...stockValues,
                                                                        [product._id]:
                                                                            e.target.value
                                                                    })
                                                                }
                                                            />
                                                        </td>

                                                        <td>
                                                            <button
                                                                className="admin-secondary"
                                                                disabled={
                                                                    busy ||
                                                                    Number(stockValues[product._id]) ===
                                                                    product.quantity
                                                                }
                                                                onClick={() =>
                                                                    handleUpdateStock(product._id)
                                                                }
                                                            >
                                                                Update Stock
                                                            </button>
                                                        </td>

                                                    </tr>
                                                );
                                            })}
                                        </tbody>

                                    </table>

                                    {filteredInventory.length === 0 && (
                                        <p className="admin-empty">
                                            No matching products found.
                                        </p>
                                    )}

                                </div>
                            </section>
                        </>
                    )}

                    {/* ========================= */}
                    {/* CUSTOMERS                 */}
                    {/* ========================= */}

                    {activePage === "Customers" && (
                        <>

                            {editingCustomer && (
                                <section className="admin-panel">

                                    <h3>Edit customer</h3>

                                    <form
                                        className="admin-form"
                                        onSubmit={handleUpdateCustomer}
                                    >

                                        {[
                                            ["firstName", "First name"],
                                            ["lastName", "Last name"],
                                            ["email", "Email"]
                                        ].map(([field, label]) => (
                                            <label key={field}>
                                                {label}

                                                <input
                                                    required
                                                    type={
                                                        field === "email"
                                                            ? "email"
                                                            : "text"
                                                    }
                                                    value={editingCustomer[field]}
                                                    onChange={e =>
                                                        setEditingCustomer({
                                                            ...editingCustomer,
                                                            [field]: e.target.value
                                                        })
                                                    }
                                                />
                                            </label>
                                        ))}

                                        <div className="admin-form-actions">

                                            <button
                                                className="admin-primary"
                                                type="submit"
                                                disabled={busy}
                                            >
                                                Save Changes
                                            </button>

                                            <button
                                                className="admin-secondary"
                                                type="button"
                                                onClick={() =>
                                                    setEditingCustomer(null)
                                                }
                                            >
                                                Cancel
                                            </button>

                                        </div>
                                    </form>
                                </section>
                            )}

                            <section className="admin-panel">

                                <div className="admin-panel-heading">
                                    <h3>
                                        Customer accounts ({customers.length})
                                    </h3>

                                    <input
                                        className="admin-search"
                                        placeholder="Search customers..."
                                        value={search}
                                        onChange={e =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="admin-table-wrapper">

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Joined</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredCustomers.map(customer => (
                                                <tr key={customer._id}>

                                                    <td>
                                                        {customer.firstName}{" "}
                                                        {customer.lastName}
                                                    </td>

                                                    <td>{customer.email}</td>

                                                    <td>
                                                        {customer.createdAt
                                                            ? new Date(
                                                                customer.createdAt
                                                              ).toLocaleDateString()
                                                            : "—"}
                                                    </td>

                                                    <td>
                                                        <button
                                                            className="admin-secondary"
                                                            onClick={() =>
                                                                setEditingCustomer({
                                                                    ...customer
                                                                })
                                                            }
                                                        >
                                                            Edit
                                                        </button>
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>

                                    </table>

                                    {filteredCustomers.length === 0 && (
                                        <p className="admin-empty">
                                            No customers found.
                                        </p>
                                    )}

                                </div>
                            </section>
                        </>
                    )}

                    {/* ========================= */}
                    {/* ORDERS                    */}
                    {/* ========================= */}

                    {activePage === "Orders" && (
                        <section className="admin-panel">

                            <h3>Order history</h3>

                            <div className="admin-empty">
                                Orders will appear here once checkout
                                is implemented.
                            </div>

                        </section>
                    )}

                    {/* ========================= */}
                    {/* DISCOUNTS                 */}
                    {/* ========================= */}

                    {["Discounts"].includes(activePage) && (
                        <section className="admin-panel">

                            <h3>{activePage}</h3>

                            <div className="admin-empty">
                                Coming soon.
                            </div>

                        </section>
                    )}

                </main>
            </div>
        </div>
    );
}

export default AdminDashboard;
