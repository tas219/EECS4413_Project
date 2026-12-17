import { statusLabels } from "../Orders/OrderDisplay";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../UserAccount/AuthContext";
import AdminSidebar from "./AdminSidebar";
import "./admin.css";
import DiscountForm from '../../components/DiscountForm';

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

const emptyAddress = {
    address: "",
    city: "",
    province: "",
    postalCode: "",
    phone: ""
};

const emptyFilters = {
    customerId: "",
    productId: "",
    from: "",
    to: ""
};

const provinces = [
    "AB", "BC", "MB", "NB", "NL", "NS", "NT",
    "NU", "ON", "PE", "QC", "SK", "YT"
];

const currency = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD"
});

function money(cents) {
    return currency.format(Number(cents ?? 0) / 100);
}

function formatDate(date) {
    return date
        ? new Date(date).toLocaleDateString("en-CA")
        : "—";
}

function AddressFields({ title, address, onChange }) {
    return (
        <fieldset>
            <legend>{title}</legend>

            {[
                ["address", "Street Address"],
                ["city", "City"],
                ["province", "Province"],
                ["postalCode", "Postal Code"],
                ["phone", "Phone Number"]
            ].map(([field, label]) => (
                <label key={field}>
                    {label}

                    {field === "province" ? (
                        <select
                            required
                            value={address[field] ?? ""}
                            onChange={e =>
                                onChange({
                                    ...address,
                                    [field]: e.target.value
                                })
                            }
                        >
                            <option value="">Select province</option>

                            {provinces.map(province => (
                                <option key={province} value={province}>
                                    {province}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <input
                            required
                            type={field === "phone" ? "tel" : "text"}
                            value={address[field] ?? ""}
                            onChange={e =>
                                onChange({
                                    ...address,
                                    [field]: e.target.value
                                })
                            }
                        />
                    )}
                </label>
            ))}
        </fieldset>
    );
}

function AddressDisplay({ title, address }) {
    return (
        <div>
            <h4>{title}</h4>

            {address ? (
                <>
                    <p>{address.address}</p>

                    <p>
                        {address.city}, {address.province}{" "}
                        {address.postalCode}
                    </p>

                    <p>{address.phone}</p>
                </>
            ) : (
                <p>No address available.</p>
            )}
        </div>
    );
}

// Sales Performance
function SalesPerformance({ days, onView }) {
    const revenue = days.reduce((sum, day) => sum + day.revenueCents, 0);
    const count = days.reduce((sum, day) => sum + day.orders, 0);
    const maximum = Math.max(100, ...days.map(day => day.revenueCents));
    return (
        <section className="admin-panel admin-sales-chart">
            <div className="admin-panel-heading">
                <h3>Sales performance</h3>
                <span>Last 7 days (UTC)</span>
            </div>
            <div className="admin-order-summary">
                <div className="admin-order-summary-card"><span>Total revenue (Last 7 days)</span><strong>{money(revenue)}</strong></div>
                <div className="admin-order-summary-card"><span>Total orders</span><strong>{count}</strong></div>
            </div>
            {days.length ? (
                <div className="admin-chart-bars" aria-label="Daily sales revenue">
                    {days.map(day => (
                        <div className="admin-chart-day" key={day.date}>
                            <span>{money(day.revenueCents)}</span>
                            <div className="admin-chart-track">
                                <div className="admin-chart-bar" style={{ height: `${day.revenueCents / maximum * 100}%` }} />
                            </div>
                            <span>{new Date(day.date + "T00:00:00Z").toLocaleDateString("en-CA", { weekday: "short", timeZone: "UTC" })}</span>
                        </div>
                    ))}
                </div>
            ) : <p>Sales data unavailable.</p>}
            <button className="admin-primary" onClick={onView}>View Sales History</button>
        </section>
    );
}

function AdminDashboard() {
    const { user, loading, logout } = useAuth();

    const [activePage, setActivePage] = useState("Overview");

    const [stats, setStats] = useState({});
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [orders, setOrders] = useState([]);

    const [selectedOrder, setSelectedOrder] = useState(null);
    const orderDetailsRef = useRef(null);
    const selectedOrderNumber = selectedOrder?.orderNumber;

    useEffect(() => {
        if (selectedOrderNumber) {
            orderDetailsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [selectedOrderNumber]);

    const [orderFilters, setOrderFilters] = useState(emptyFilters);
    const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
    const [showSalesFilters, setShowSalesFilters] = useState(false);

    const [orderLoading, setOrderLoading] = useState(false);
    const [orderPage, setOrderPage] = useState(0);
    const [hasMoreOrders, setHasMoreOrders] = useState(false);

    const [options, setOptions] = useState({
        categories: [],
        brands: []
    });

    const [editingProduct, setEditingProduct] = useState(null);
    const [newProduct, setNewProduct] = useState(emptyProduct);
    const [showProductForm, setShowProductForm] = useState(false);

    const [editingCustomer, setEditingCustomer] = useState(null);

    const [stockValues, setStockValues] = useState({});
    const [stockFilter, setStockFilter] = useState("all");

    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const authHeaders = useCallback(() => ({
        headers: {
            Authorization:
                `Bearer ${localStorage.getItem("gloriosaToken")}`
        }
    }), []);

    const handleError = useCallback(err => {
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

    // Load dashboard information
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

    // Load sales history
    const loadOrders = useCallback(
        async (filters = emptyFilters, page = 0) => {
            setOrderLoading(true);
            setError("");
            setSelectedOrder(null);
            setOrders([]);
            setHasMoreOrders(false);

            try {
                const params = Object.fromEntries(
                    Object.entries(filters).filter(
                        ([, value]) => value !== ""
                    )
                );

                const response = await axios.get(
                    "/api/admin/orders",
                    {
                        ...authHeaders(),
                        params: {
                            ...params,
                            skip: page * 25,
                            limit: 25
                        }
                    }
                );

                const results = Array.isArray(response.data)
                    ? response.data
                    : response.data.orders ?? [];

                setOrders(results);
                setOrderPage(page);
                setAppliedFilters({ ...filters });

                setHasMoreOrders(
                    typeof response.data.total === "number"
                        ? (page + 1) * 25 < response.data.total
                        : results.length === 25
                );

            } catch (err) {
                handleError(err);
            } finally {
                setOrderLoading(false);
            }
        },
        [authHeaders, handleError]
    );

    async function updateOrderStatus(order, status) {
        if (busy || order.status === status) return;
        setBusy(true); setError(""); setMessage("");
        try {
            const { data } = await axios.patch(`/api/admin/orders/${encodeURIComponent(order.orderNumber)}/status`, { status }, authHeaders());
            setOrders(previous => previous.map(item => item.orderNumber === data.orderNumber ? { ...item, status: data.status } : item));
            setSelectedOrder(previous => previous?.orderNumber === data.orderNumber ? { ...previous, status: data.status } : previous);
            setMessage("Order status updated successfully.");
            await loadData();
        } catch (err) { handleError(err); } finally { setBusy(false); }
    }

    function statusSelect(order) {
        return <select className="admin-status-select" aria-label={`Status for order ${order.orderNumber}`} value={order.status} disabled={busy} onChange={e => updateOrderStatus(order, e.target.value)}>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>;
    }

    // Switch dashboard sections
    function changePage(page) {
        setActivePage(page);
        setSearch("");
        setError("");
        setMessage("");
        setStockFilter("all");
        setEditingCustomer(null);
        setShowProductForm(false);
        setEditingProduct(null);
        setNewProduct(emptyProduct);
        setSelectedOrder(null);
        setShowSalesFilters(false);

        if (page === "Orders") {
            setOrderFilters(emptyFilters);
            setAppliedFilters(emptyFilters);
            loadOrders(emptyFilters);
        }
    }

    function openProductForm() {
        changePage("Products");
        setShowProductForm(true);
    }

    // Add a new product
    async function handleAddProduct(e) {
        e.preventDefault();

        if (busy) return;

        setBusy(true);
        setError("");
        setMessage("");

        try {
            await axios[editingProduct ? "patch" : "post"](
                editingProduct ? `/api/admin/products/${editingProduct}` : "/api/admin/products",
                {
                    ...newProduct,
                    price: Number(newProduct.price),
                    quantity: Number(newProduct.quantity)
                },
                authHeaders()
            );

            setNewProduct(emptyProduct);
            setShowProductForm(false);
            setEditingProduct(null);
            setMessage(editingProduct ? "Product updated successfully." : "Product added successfully.");

            await loadData();

        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    }

    // Update product stock
    async function handleUpdateStock(id) {
        if (busy) return;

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
    }

    // Open a customer account
    function openCustomer(customer) {
        setError("");
        setMessage("");

        setEditingCustomer({
            ...customer,

            shippingAddress: {
                ...emptyAddress,
                ...customer.shippingAddress
            },

            billingAddress: {
                ...emptyAddress,
                ...customer.billingAddress
            },

            paymentMethodId:
                customer.paymentMethodId ?? "payment_approved"
        });
    }

    // Update customer information
    async function handleUpdateCustomer(e) {
        e.preventDefault();

        if (busy || !editingCustomer) return;

        setError("");
        setMessage("");

        const postalCodePattern = /^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i;

        const cleanAddress = address => {
            const cleaned = Object.fromEntries(
                Object.keys(emptyAddress).map(key => [
                    key,
                    String(address[key] ?? "").trim()
                ])
            );

            cleaned.province = cleaned.province.toUpperCase();

            const postal = cleaned.postalCode
                .replace(/\s/g, "")
                .toUpperCase();

            cleaned.postalCode =
                `${postal.slice(0, 3)} ${postal.slice(3)}`.trim();

            return cleaned;
        };

        const shippingAddress = cleanAddress(
            editingCustomer.shippingAddress
        );

        const billingAddress = cleanAddress(
            editingCustomer.billingAddress
        );

        for (const address of [shippingAddress, billingAddress]) {
            if (
                Object.values(address).some(value => value === "") ||
                !provinces.includes(address.province) ||
                !postalCodePattern.test(address.postalCode)
            ) {
                setError(
                    "Please enter valid shipping and billing addresses."
                );
                return;
            }
        }

        setBusy(true);

        try {
            const response = await axios.patch(
                `/api/admin/customers/${editingCustomer._id}`,
                {
                    firstName: editingCustomer.firstName.trim(),
                    lastName: editingCustomer.lastName.trim(),
                    email: editingCustomer.email.trim().toLowerCase(),
                    shippingAddress,
                    billingAddress,
                    paymentMethodId: editingCustomer.paymentMethodId
                },
                authHeaders()
            );

            const updated = response.data;

            const addressesSaved = [
                ["shippingAddress", shippingAddress],
                ["billingAddress", billingAddress]
            ].every(([key, address]) =>
                Object.keys(emptyAddress).every(
                    field => updated[key]?.[field] === address[field]
                )
            );

            if (
                !addressesSaved ||
                updated.paymentMethodId !== editingCustomer.paymentMethodId
            ) {
                setError(
                    "Some account information was not saved. Check the backend customer update implementation."
                );
            } else {
                setEditingCustomer(null);
                setMessage("Customer updated successfully.");
            }

            await loadData();

        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    }

    // View a customer's purchase history
    function viewCustomerOrders(customerId) {
        const filters = {
            ...emptyFilters,
            customerId
        };

        setActivePage("Orders");
        setEditingCustomer(null);
        setOrderFilters(filters);
        setShowSalesFilters(false);
        setMessage("");

        loadOrders(filters);
    }

    // Apply sales filters
    function handleFilterOrders(e) {
        e.preventDefault();

        if (
            orderFilters.from &&
            orderFilters.to &&
            orderFilters.from > orderFilters.to
        ) {
            setError(
                "The end date must not be before the start date."
            );
            return;
        }

        loadOrders(orderFilters);
    }

    function clearSalesFilters() {
        setOrderFilters(emptyFilters);
        loadOrders(emptyFilters);
    }

    // Retrieve individual order details
    async function viewOrderDetails(orderNumber) {
        setError("");
        setBusy(true);
        setSelectedOrder(null);

        try {
            const response = await axios.get(
                `/api/admin/orders/${encodeURIComponent(orderNumber)}`,
                authHeaders()
            );

            setSelectedOrder(
                response.data.order ?? response.data
            );

        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    }

    // Protect administrator access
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

    // Include both low-stock and out-of-stock products
    const stockAlertProducts = products
        .filter(product => product.quantity < 10)
        .sort((a, b) => a.quantity - b.quantity);

    const stockAlertCount = stockAlertProducts.length;

    const filteredProducts = products.filter(product =>
        `${product.name} ${product.brandId?.name || ""} ${product.categoryId?.name || ""
            }`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const filteredInventory = filteredProducts.filter(product => {
        if (stockFilter === "stock-alerts") {
            return product.quantity < 10;
        }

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

    const filteredCustomers = customers.filter(customer =>
        `${customer.firstName} ${customer.lastName} ${customer.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const activeFilterCount = Object.values(appliedFilters)
        .filter(value => value !== "").length;

    function getStockStatus(quantity) {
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
    }

    const pageDescriptions = {
        Overview: "A little insight. A lot of growth.",
        Products: "Manage your GLORIOSA product catalogue.",
        Inventory: "Monitor stock levels and manage availability.",
        Customers: "View and manage customer accounts.",
        Orders: "View sales history and customer orders.",
        Discounts: "Manage discount codes and communications."
    };

    return (
        <div className="admin-layout">

            <AdminSidebar
                activePage={activePage}
                setActivePage={changePage}
            />

            <div className="admin-main">

                <header className="admin-header">
                    <span>Admin / {activePage}</span>

                    <div className="admin-profile">
                        <strong>{user.firstName}</strong>
                        <small>Administrator</small>
                    </div>
                </header>

                <main className="admin-content">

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

                    {/* OVERVIEW */}

                    {activePage === "Overview" && (
                        <>
                            <div className="admin-stat-grid">

                                <div className="admin-stat-card">
                                    <span>Total sales</span>

                                    <h2>
                                        {stats.totalSalesCents === undefined
                                            ? "—"
                                            : money(stats.totalSalesCents)}
                                    </h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Orders</span>
                                    <h2>{stats.orders ?? "—"}</h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Stock alerts</span>
                                    <h2>{stockAlertCount}</h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Customers</span>
                                    <h2>{stats.customers ?? "—"}</h2>
                                </div>

                            </div>

                            <div className="admin-analytics">

                                <SalesPerformance days={stats.salesByDay ?? []} onView={() => changePage("Orders")} />

                                <section className="admin-panel">

                                    <h3>Stock Alerts</h3>

                                    <p>
                                        {outOfStockCount} out of stock ·{" "}
                                        {lowStockCount} low stock
                                    </p>

                                    {stockAlertProducts
                                        .slice(0, 5)
                                        .map(product => (
                                            <div
                                                className="admin-product-row"
                                                key={product._id}
                                            >
                                                <span>{product.name}</span>

                                                <strong
                                                    className={
                                                        product.quantity === 0
                                                            ? "admin-out-of-stock"
                                                            : "admin-low-stock"
                                                    }
                                                >
                                                    {product.quantity === 0
                                                        ? "Out of stock"
                                                        : `${product.quantity} left`}
                                                </strong>
                                            </div>
                                        ))}

                                    {stockAlertCount === 0 && (
                                        <p className="admin-empty">
                                            All products have sufficient stock.
                                        </p>
                                    )}

                                    <button
                                        className="admin-text-button"
                                        onClick={() => {
                                            changePage("Inventory");
                                            setStockFilter("stock-alerts");
                                        }}
                                    >
                                        Manage inventory →
                                    </button>

                                </section>

                            </div>

                            <section className="admin-panel">
                                <h3>Customer Accounts</h3>

                                <p>
                                    View customer information, payment
                                    methods and purchase history.
                                </p>

                                <button
                                    className="admin-secondary"
                                    onClick={() => changePage("Customers")}
                                >
                                    Manage Customers
                                </button>
                            </section>
                        </>
                    )}

                    {/* PRODUCTS */}

                    {activePage === "Products" && (
                        <>
                            {showProductForm && (
                                <section className="admin-panel">

                                    <h3>{editingProduct ? "Edit product" : "Add new product"}</h3>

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
                                                {busy ? "Saving..." : "Save Product"}
                                            </button>

                                            <button
                                                type="button"
                                                className="admin-secondary"
                                                onClick={() => {
                                                    setShowProductForm(false);
                                                    setEditingProduct(null);
                                                    setNewProduct(emptyProduct);
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>

                                </section>
                            )}

                            <section className="admin-panel">

                                <div className="admin-panel-heading">
                                    <h3>All products ({products.length})</h3>


                                    <input
                                        className="admin-search"
                                        placeholder="Search products..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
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
                                                        <button className="admin-primary" onClick={() => {
                                                            setEditingProduct(product._id);
                                                            setNewProduct({ ...emptyProduct, ...Object.fromEntries(Object.keys(emptyProduct).map(key => [key, product[key] ?? emptyProduct[key]])), categoryId: product.categoryId?._id ?? product.categoryId ?? "", brandId: product.brandId?._id ?? product.brandId ?? "" });
                                                            setShowProductForm(true);
                                                            window.scrollTo({ top: 0, behavior: "smooth" });
                                                        }}>Edit Product</button>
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

                    {/* INVENTORY */}

                    {activePage === "Inventory" && (
                        <>
                            <div className="admin-stat-grid">

                                <div className="admin-stat-card">
                                    <span>Total units</span>
                                    <h2>{totalUnits}</h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>In stock</span>
                                    <h2>{inStockCount}</h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Low stock</span>
                                    <h2>{lowStockCount}</h2>
                                </div>

                                <div className="admin-stat-card">
                                    <span>Out of stock</span>
                                    <h2>{outOfStockCount}</h2>
                                </div>

                            </div>

                            <section className="admin-panel">

                                <div className="admin-panel-heading">

                                    <h3>Inventory Management</h3>

                                    <input
                                        className="admin-search"
                                        placeholder="Search inventory..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />

                                    <select
                                        value={stockFilter}
                                        onChange={e =>
                                            setStockFilter(e.target.value)
                                        }
                                    >
                                        <option value="all">
                                            All products
                                        </option>

                                        <option value="stock-alerts">
                                            Stock alerts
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

                                <div className="admin-table-wrapper">

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>Product</th>
                                                <th>Current Stock</th>
                                                <th>Status</th>
                                                <th>New Quantity</th>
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
                                                            {product.quantity}
                                                        </td>

                                                        <td>
                                                            <span className={status.className}>
                                                                {status.label}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                step="1"
                                                                aria-label={
                                                                    `Stock for ${product.name}`
                                                                }
                                                                value={
                                                                    stockValues[product._id] ??
                                                                    product.quantity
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
                                                                className="admin-primary"
                                                                disabled={busy}
                                                                onClick={() =>
                                                                    handleUpdateStock(product._id)
                                                                }
                                                            >
                                                                Update
                                                            </button>
                                                        </td>

                                                    </tr>
                                                );
                                            })}
                                        </tbody>

                                    </table>

                                    {filteredInventory.length === 0 && (
                                        <p className="admin-empty">
                                            No matching inventory.
                                        </p>
                                    )}

                                </div>

                            </section>
                        </>
                    )}

                    {/* CUSTOMERS */}

                    {activePage === "Customers" && (
                        <>
                            {editingCustomer && (
                                <section className="admin-panel">

                                    <h3>Edit Customer Account</h3>

                                    <form
                                        className="admin-form admin-customer-form"
                                        onSubmit={handleUpdateCustomer}
                                    >
                                        <h4 className="admin-section-label">Personal Information</h4>
                                        {[
                                            ["firstName", "First Name"],
                                            ["lastName", "Last Name"],
                                            ["email", "Email"]
                                        ].map(([field, label]) => (
                                            <label key={field} className={field === "email" ? "admin-full-width" : undefined}>
                                                {label}

                                                <input
                                                    required
                                                    type={
                                                        field === "email"
                                                            ? "email"
                                                            : "text"
                                                    }
                                                    value={editingCustomer[field] ?? ""}
                                                    onChange={e =>
                                                        setEditingCustomer({
                                                            ...editingCustomer,
                                                            [field]: e.target.value
                                                        })
                                                    }
                                                />
                                            </label>
                                        ))}

                                        <h4 className="admin-section-label">Addresses</h4>
                                        <AddressFields
                                            title="Shipping Address"
                                            address={editingCustomer.shippingAddress}
                                            onChange={address =>
                                                setEditingCustomer({
                                                    ...editingCustomer,
                                                    shippingAddress: address
                                                })
                                            }
                                        />

                                        <AddressFields
                                            title="Billing Address"
                                            address={editingCustomer.billingAddress}
                                            onChange={address =>
                                                setEditingCustomer({
                                                    ...editingCustomer,
                                                    billingAddress: address
                                                })
                                            }
                                        />

                                        <label className="admin-full-width">
                                            Payment Method

                                            <select
                                                value={editingCustomer.paymentMethodId}
                                                onChange={e =>
                                                    setEditingCustomer({
                                                        ...editingCustomer,
                                                        paymentMethodId: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="payment_approved">
                                                    Approved
                                                </option>

                                                <option value="payment_declined">
                                                    Declined
                                                </option>
                                            </select>
                                        </label>

                                        <div className="admin-form-actions">

                                            <button
                                                className="admin-primary"
                                                type="submit"
                                                disabled={busy}
                                            >
                                                {busy ? "Saving..." : "Save Changes"}
                                            </button>

                                            <button
                                                className="admin-secondary"
                                                type="button"
                                                onClick={() => setEditingCustomer(null)}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                className="admin-secondary"
                                                type="button"
                                                onClick={() =>
                                                    viewCustomerOrders(editingCustomer._id)
                                                }
                                            >
                                                View Purchase History
                                            </button>

                                        </div>
                                    </form>

                                </section>
                            )}

                            <section className="admin-panel">

                                <div className="admin-panel-heading">
                                    <h3>Customers ({customers.length})</h3>

                                    <input
                                        className="admin-search"
                                        placeholder="Search customers..."
                                        value={search}
                                        onChange={e => setSearch(e.target.value)}
                                    />
                                </div>

                                <div className="admin-table-wrapper">

                                    <table className="admin-table">

                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Joined</th>
                                                <th>Actions</th>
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
                                                        {formatDate(customer.createdAt)}
                                                    </td>

                                                    <td>
                                                        <button
                                                            className="admin-secondary"
                                                            onClick={() =>
                                                                openCustomer(customer)
                                                            }
                                                        >
                                                            Edit
                                                        </button>

                                                        {" "}

                                                        <button
                                                            className="admin-secondary"
                                                            onClick={() =>
                                                                viewCustomerOrders(customer._id)
                                                            }
                                                        >
                                                            Purchase History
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

                    {/* ORDERS AND SALES HISTORY */}

                    {activePage === "Orders" && (
                        <>
                            <section className="admin-panel">

                                <div className="admin-panel-heading">

                                    <h3>Sales History</h3>

                                    <button
                                        type="button"
                                        className="admin-secondary"
                                        aria-expanded={showSalesFilters}
                                        onClick={() =>
                                            setShowSalesFilters(previous => !previous)
                                        }
                                    >
                                        {showSalesFilters
                                            ? "Hide Filters"
                                            : activeFilterCount > 0
                                                ? `Show Filters (${activeFilterCount})`
                                                : "Show Filters"}
                                    </button>

                                </div>

                                {showSalesFilters && (
                                    <form
                                        className="admin-form admin-sales-filters"
                                        onSubmit={handleFilterOrders}
                                    >
                                        <label>
                                            Customer

                                            <select
                                                value={orderFilters.customerId}
                                                onChange={e =>
                                                    setOrderFilters({
                                                        ...orderFilters,
                                                        customerId: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    All customers
                                                </option>

                                                {customers.map(customer => (
                                                    <option
                                                        key={customer._id}
                                                        value={customer._id}
                                                    >
                                                        {customer.firstName}{" "}
                                                        {customer.lastName}
                                                        {" — "}
                                                        {customer.email}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label>
                                            Product

                                            <select
                                                value={orderFilters.productId}
                                                onChange={e =>
                                                    setOrderFilters({
                                                        ...orderFilters,
                                                        productId: e.target.value
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    All products
                                                </option>

                                                {products.map(product => (
                                                    <option
                                                        key={product._id}
                                                        value={product._id}
                                                    >
                                                        {product.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label>
                                            Start Date

                                            <input
                                                type="date"
                                                value={orderFilters.from}
                                                onChange={e =>
                                                    setOrderFilters({
                                                        ...orderFilters,
                                                        from: e.target.value
                                                    })
                                                }
                                            />
                                        </label>

                                        <label>
                                            End Date

                                            <input
                                                type="date"
                                                min={orderFilters.from || undefined}
                                                value={orderFilters.to}
                                                onChange={e =>
                                                    setOrderFilters({
                                                        ...orderFilters,
                                                        to: e.target.value
                                                    })
                                                }
                                            />
                                        </label>

                                        <div className="admin-form-actions">

                                            <button
                                                className="admin-primary"
                                                type="submit"
                                                disabled={orderLoading || busy}
                                            >
                                                Apply Filters
                                            </button>

                                            <button
                                                className="admin-secondary"
                                                type="button"
                                                disabled={orderLoading || busy}
                                                onClick={clearSalesFilters}
                                            >
                                                Clear Filters
                                            </button>

                                        </div>
                                    </form>
                                )}

                                {activeFilterCount > 0 && (
                                    <div className="admin-active-filters">

                                        <span className="admin-filter-count">
                                            {activeFilterCount} active{" "}
                                            {activeFilterCount === 1
                                                ? "filter"
                                                : "filters"}
                                        </span>

                                        <button
                                            className="admin-secondary"
                                            disabled={orderLoading || busy}
                                            onClick={clearSalesFilters}
                                        >
                                            Clear Filters
                                        </button>

                                    </div>
                                )}

                                {orderLoading ? (
                                    <p>Loading orders...</p>
                                ) : (
                                    <>
                                        <div className="admin-order-summary">
                                            <div className="admin-order-summary-card">
                                                <span>Orders on this page</span>
                                                <strong>{orders.length}</strong>
                                            </div>
                                            <div className="admin-order-summary-card">
                                                <span>Order total on this page</span>
                                                <strong>{money(orders.reduce((sum, order) => sum + Number(order.totals?.totalCents ?? 0), 0))}</strong>
                                            </div>
                                        </div>

                                        <div className="admin-table-wrapper">

                                            <table className="admin-table">

                                                <thead>
                                                    <tr>
                                                        <th>Order Number</th>
                                                        <th>Customer</th>
                                                        <th>Date</th>
                                                        <th>Status</th>
                                                        <th>Total</th>
                                                        <th>Action</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {orders.map(order => (
                                                        <tr key={order.orderNumber}>

                                                            <td>
                                                                {order.orderNumber}
                                                            </td>

                                                            <td>
                                                                {order.customer?.firstName}{" "}
                                                                {order.customer?.lastName}

                                                                <br />

                                                                <small>
                                                                    {order.customer?.email}
                                                                </small>
                                                            </td>

                                                            <td>
                                                                {formatDate(order.createdAt)}
                                                            </td>

                                                            <td>{statusSelect(order)}</td>

                                                            <td>
                                                                {money(
                                                                    order.totals?.totalCents
                                                                )}
                                                            </td>

                                                            <td>
                                                                <button
                                                                    className="admin-secondary"
                                                                    disabled={busy}
                                                                    onClick={() =>
                                                                        viewOrderDetails(
                                                                            order.orderNumber
                                                                        )
                                                                    }
                                                                >
                                                                    View Details
                                                                </button>
                                                            </td>

                                                        </tr>
                                                    ))}
                                                </tbody>

                                            </table>

                                            {orders.length === 0 && (
                                                <p className="admin-empty">
                                                    {error
                                                        ? "Unable to display orders."
                                                        : "No matching orders found."}
                                                </p>
                                            )}

                                        </div>

                                        {(orderPage > 0 || hasMoreOrders) && (
                                            <div className="admin-form-actions">

                                                <button
                                                    className="admin-secondary"
                                                    disabled={orderPage === 0 || busy}
                                                    onClick={() =>
                                                        loadOrders(
                                                            appliedFilters,
                                                            orderPage - 1
                                                        )
                                                    }
                                                >
                                                    Previous
                                                </button>

                                                <span>
                                                    Page {orderPage + 1}
                                                </span>

                                                <button
                                                    className="admin-secondary"
                                                    disabled={!hasMoreOrders || busy}
                                                    onClick={() =>
                                                        loadOrders(
                                                            appliedFilters,
                                                            orderPage + 1
                                                        )
                                                    }
                                                >
                                                    Next
                                                </button>

                                            </div>
                                        )}
                                    </>
                                )}

                            </section>

                            {/* INDIVIDUAL ORDER DETAILS */}

                            {selectedOrder && (
                                <section
                                    className="admin-panel"
                                    ref={orderDetailsRef}
                                    style={{ scrollMarginTop: "24px" }}
                                >

                                    <div className="admin-panel-heading">

                                        <h3>
                                            Order {selectedOrder.orderNumber}
                                        </h3>

                                        <button
                                            className="admin-secondary"
                                            onClick={() => setSelectedOrder(null)}
                                        >
                                            Close Details
                                        </button>

                                    </div>

                                    <p>
                                        <strong>Customer:</strong>{" "}
                                        {selectedOrder.customer?.firstName}{" "}
                                        {selectedOrder.customer?.lastName}
                                    </p>

                                    <p>
                                        <strong>Email:</strong>{" "}
                                        {selectedOrder.customer?.email}
                                    </p>

                                    <p>
                                        <strong>Order Date:</strong>{" "}
                                        {formatDate(selectedOrder.createdAt)}
                                    </p>

                                    <p>
                                        <strong>Status:</strong>{" "}
                                        {statusSelect(selectedOrder)}
                                    </p>

                                    <AddressDisplay
                                        title="Shipping Address"
                                        address={selectedOrder.shippingAddress}
                                    />

                                    <AddressDisplay
                                        title="Billing Address"
                                        address={selectedOrder.billingAddress}
                                    />

                                    <h3>Purchased Products</h3>

                                    <div className="admin-table-wrapper">

                                        <table className="admin-table">

                                            <thead>
                                                <tr>
                                                    <th>Product</th>
                                                    <th>Quantity</th>
                                                    <th>Unit Price</th>
                                                    <th>Total</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {(selectedOrder.items ?? []).map(item => (
                                                    <tr key={item.productId}>

                                                        <td>
                                                            <div className="admin-product-cell">

                                                                {item.imageUrl && (
                                                                    <img
                                                                        src={item.imageUrl}
                                                                        alt={item.name}
                                                                    />
                                                                )}

                                                                {item.name}

                                                            </div>
                                                        </td>

                                                        <td>{item.quantity}</td>

                                                        <td>
                                                            {money(item.unitPriceCents)}
                                                        </td>

                                                        <td>
                                                            {money(
                                                                item.unitPriceCents *
                                                                item.quantity
                                                            )}
                                                        </td>

                                                    </tr>
                                                ))}
                                            </tbody>

                                        </table>

                                    </div>

                                    <h3>Order Totals</h3>

                                    <p>
                                        Subtotal:{" "}
                                        {money(selectedOrder.totals?.subtotalCents)}
                                    </p>

                                    <p>
                                        Tax:{" "}
                                        {money(selectedOrder.totals?.taxCents)}
                                    </p>

                                    <p>
                                        Shipping:{" "}
                                        {money(selectedOrder.totals?.shippingCents)}
                                    </p>

                                    <p>
                                        <strong>
                                            Total:{" "}
                                            {money(selectedOrder.totals?.totalCents)}
                                        </strong>
                                    </p>

                                </section>
                            )}
                        </>
                    )}

                    {/* DISCOUNTS */}

                    {activePage === "Discounts" && (
                        <section className="admin-panel">
                            <h3>Discount Communications</h3>
                            <DiscountForm />

                        </section>
                    )}

                </main>

            </div>

        </div>
    );
}

export default AdminDashboard;
