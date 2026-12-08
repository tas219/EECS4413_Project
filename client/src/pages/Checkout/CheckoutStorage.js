const CART_KEY = 'gloriosa.cart';
const ORDER_KEY = 'gloriosa.latestOrder';

// Read the shopping cart
export function readCart() {
    try {
        const items = JSON.parse(
            localStorage.getItem(CART_KEY) ?? '[]'
        );

        return Array.isArray(items) ? items : [];
    } catch {
        return [];
    }
}

// Get the total number of items in the cart
export function getCartCount() {
    return readCart().reduce(
        (total, item) => total + item.quantity,
        0
    );
}

// Save the shopping cart
export function saveCart(items) {
    localStorage.setItem(
        CART_KEY,
        JSON.stringify(items)
    );

    window.dispatchEvent(
        new Event('gloriosa:cart-changed')
    );

    return items;
}

// Add a product to the shopping cart
export function addToCart(product, quantity) {
    const items = readCart();

    const id = String(product._id);
    const requestedQuantity = Number(quantity);
    const stock = Number(product.quantity);

    if (
        !Number.isInteger(requestedQuantity) ||
        requestedQuantity <= 0
    ) {
        throw new Error(
            'Please enter a valid quantity.'
        );
    }

    if (!Number.isInteger(stock) || stock < 0) {
        throw new Error(
            'Product inventory is unavailable.'
        );
    }

    const existing = items.find(
        item => item.id === id
    );

    const nextQuantity =
        (existing?.quantity ?? 0) + requestedQuantity;

    if (nextQuantity > stock) {
        throw new Error(
            `Only ${stock} in stock.`
        );
    }

    const item = {
        id,
        name: product.name,
        brand: product.brandId?.name ?? '',
        imageUrl: product.imageUrl ?? '',
        unitPriceCents: Math.round(product.price * 100),
        stock,
        quantity: nextQuantity
    };

    return saveCart(
        existing
            ? items.map(current =>
                current.id === id ? item : current
            )
            : [...items, item]
    );
}

// Calculate the estimated shopping cart totals
export function getTotals(items) {
    const subtotalCents = items.reduce(
        (sum, item) =>
            sum + item.unitPriceCents * item.quantity,
        0
    );

    const shippingCents = 0;
    const taxCents = Math.round(subtotalCents * 0.13);

    return {
        subtotalCents,
        shippingCents,
        taxCents,
        totalCents:
            subtotalCents + shippingCents + taxCents
    };
}

// Canadian currency formatter
const currency = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD'
});

// Convert cents into formatted currency
export function money(cents) {
    return currency.format(cents / 100);
}

// Temporarily save a successful backend order
// for the confirmation page
export function saveConfirmation(order) {
    sessionStorage.setItem(
        ORDER_KEY,
        JSON.stringify(order)
    );
}

// Read the latest successful order confirmation
export function readConfirmation() {
    try {
        return JSON.parse(
            sessionStorage.getItem(ORDER_KEY) ?? 'null'
        );
    } catch {
        return null;
    }
}